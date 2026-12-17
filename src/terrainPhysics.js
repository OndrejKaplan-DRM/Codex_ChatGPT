import { HelioVector, RotationAxis, Rotation_EQJ_HOR, Observer, KM_PER_AU } from 'astronomy-engine'
import { phobos, deimos } from './terrainMoons.js'

export const DAY = 86400000
export const RAD = Math.PI/180
export const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x))
export const normalize = v => mul(v,1/Math.hypot(...v))
const mul = (a,v)=>a.map(x=>v*x)
const add = (a,b)=>a.map((x,i)=>x+b[i])
const sub = (a,b)=>a.map((x,i)=>x-b[i])
const dot = (a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const cross = ([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
export const stations = {
  earth: {name:'Země', radius:6371, gravity:9.8, days:1, sites:[
    ['Alpské jezero',46.45,8.25,'alpine'],['Písečné moře',23.4,11,'dunes'],
    ['Tropické ostrovy',-16.5,-151.7,'reef'],['Pobřežní město',37.8,-122.4,'city']
  ]},
  mars: {name:'Mars', radius:3389.5, gravity:3.71, days:1.02749, sites:[
    ['Úpatí stolové hory',-4.6,137.4,'mesa'],['Černé duny',18.4,77.5,'dunes']
  ]},
  mercury: {name:'Merkur', radius:2439.4, gravity:3.7, days:175.94, sites:[
    ['Okraj pánve',30.5,163,'basin'],['Soustava srázů',-20,28,'scarp']
  ]},
  venus: {name:'Venuše', radius:6051.8, gravity:8.87, days:116.75, sites:[
    ['Lávová pláň',-7.5,303,'lava'],['Vrásněná vysočina',15,95,'scarp']
  ]},
  moon: {name:'Měsíc', radius:1737.4, gravity:1.624, days:29.53, sites:[
    ['Přivrácená strana',.7,23.5,'mare'],['Země u obzoru',5,77,'basin'],
    ['Odvrácená strana',-22,176,'mare']
  ]}
}
export const angularDiameter=(radius,km)=>2*Math.asin(radius/km)/RAD
export const jump=(t,g,v=3.2)=>Math.max(0,t*(v-.5*g*t))

// EQJ to a local right-handed frame: east, zenith, south.
export function axes(id,lat,lon,t) {
  const d=new Date(t)
  if (id==='earth') {
    const m=Rotation_EQJ_HOR(d,new Observer(lat,lon,0)).rot
    return [m.map(v=>-v[1]),m.map(v=>v[2]),m.map(v=>-v[0])]
  }
  const {north,ra,spin}=RotationAxis(id[0].toUpperCase()+id.slice(1),d)
  const pole=[north.x,north.y,north.z]
  const x=[-Math.sin(ra*15*RAD),Math.cos(ra*15*RAD),0]
  const q=(lon+spin)*RAD, a=lat*RAD
  const meridian=add(mul(x,Math.cos(q)),mul(cross(pole,x),Math.sin(q)))
  const up=add(mul(meridian,Math.cos(a)),mul(pole,Math.sin(a)))
  const east=cross(pole,meridian)
  return [east,up,cross(east,up)]
}

// Cubic Hermite interpolation with positions and velocities from JPL Horizons.
export function marsSatellite(data,t){
  const u=(t-Date.UTC(2026,3,20)+69184)/1200000
  if(u<0 || u>data.length/6-1)return null
  const i=Math.min(Math.floor(u),data.length/6-2), x=u-i
  return [0,1,2].map(j=>{
    const k=6*i+j
    return ((1+2*x)*data[k]+x*1200*data[k+3])*(1-x)**2
      +((3-2*x)*data[k+6]+(x-1)*1200*data[k+9])*x*x
  })
}

function helio(name,t) {
  const v=HelioVector(name,new Date(t))
  return mul([v.x,v.y,v.z],KM_PER_AU)
}

export function localSky(id, site, time) {
  const {radius,sites}=stations[id]
  const [,lat,lon]=sites[site]
  const basis=axes(id,lat,lon,time)
  const world=helio(id[0].toUpperCase()+id.slice(1),time)
  function project(vec,name,r){
    const fromEye=sub(vec,mul(basis[1],radius))
    const range=Math.hypot(...fromEye)
    const dir=basis.map(e=>dot(e,fromEye)/range)
    return {name,range,dir,az:Math.atan2(dir[0],-dir[2]),alt:Math.asin(clamp(dir[1],-1,1)),diam:angularDiameter(r,range)}
  }
  const sun=project(mul(world,-1),'Slunce',695700)
  const companions=[]
  if (id==='earth') companions.push(project(sub(helio('Moon',time),world),'Měsíc',1737.4))
  if (id==='moon') companions.push(project(sub(helio('Earth',time),world),'Země',6371))
  if (id==='mars'){
    for(const [data,name,r] of [[phobos,'Phobos',11.08],[deimos,'Deimos',6.2]]){
      const vec=marsSatellite(data,time)
      if(vec)companions.push(project(vec,name,r))
    }
  }
  return {sun,companions,basis}
}

// Locate a complete daylight interval bracketing the chosen date. Boundaries
// correspond to the Sun's centre at an ideal horizon, ignoring refraction.
export function daylight(id, site) {
  const cycle=DAY*stations[id].days
  const epoch=Date.UTC(2026,3,23)
  const height=t=>localSky(id,site,t).sun.alt
  function crossing(a,b,threshold=0) {
    const rising=height(a)<threshold
    for(let i=0;i<27;i++){
      const m=(a+b)/2
      if((height(m)<threshold)===rising)a=m
      else b=m
    }
    return (a+b)/2
  }
  const spans=[]
  let rise=null, before=epoch-cycle*2, positive=height(before)>0
  for(let i=1;i<=240;i++){
    const t=epoch+cycle*(-2+i/60), day=height(t)>0
    if(!positive&&day)rise=crossing(before,t)
    if(positive&&!day&&rise!==null)spans.push([rise,crossing(before,t)])
    positive=day
    before=t
  }
  const [start,end]=spans.sort((a,b)=>Math.abs(a[0]+a[1]-2*epoch)-Math.abs(b[0]+b[1]-2*epoch))[0]
  let lo=start,hi=end
  for(let k=0;k<30;k++){
    const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3
    if(height(a)<height(b))lo=a
    else hi=b
  }
  const noon=(lo+hi)/2
  const angle=(id==='earth'?9:id==='mars'?5:15)*RAD
  const sunset=crossing(noon,end,angle)
  const sunrise=crossing(start,noon,angle)
  return {start,end,noon,sunset,sunrise,first:start-cycle*.235,last:end+cycle*.235}
}
