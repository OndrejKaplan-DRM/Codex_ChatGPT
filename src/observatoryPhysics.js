import {
  Body, Observer, Equator, Horizon, Illumination, MoonPhase, Rotation_EQJ_HOR,
  SearchLocalSolarEclipse, SearchLunarEclipse, SearchRiseSet, GeoMoon, GeoVector,
  ObserverVector, RotationAxis, KM_PER_AU, Libration,
} from 'astronomy-engine'

export const DAY = 86400000
export const MIN = 60000
export const DEG = Math.PI / 180
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const observer = (lat, lon) => new Observer(lat, lon, 0)
export const horizonRotation = (time, obs) => Rotation_EQJ_HOR(new Date(time), obs).rot
export const targets = [
  ['sun', 'Slunce', '#ffd487'], ['moon', 'Měsíc', '#d2e6ff'],
  ['mercury', 'Merkur', '#e2c6af'], ['venus', 'Venuše', '#f9e1b4'],
  ['mars', 'Mars', '#ff9778'], ['jupiter', 'Jupiter', '#ffe4c2'],
  ['saturn', 'Saturn', '#ffd99e'], ['uranus', 'Uran', '#a8fff9'],
  ['neptune', 'Neptun', '#82adff'], ['pluto', 'Pluto', '#dbbfa9'],
].map(([id,name,color]) => ({id, name, color, body: id[0].toUpperCase()+id.slice(1)}))

export function eqj(raDeg, decDeg) {
  const a = raDeg*DEG, d = decDeg*DEG, c = Math.cos(d)
  return [c*Math.cos(a), c*Math.sin(a), Math.sin(d)]
}

// North, west, zenith. The east side of a chart held overhead is on the left.
export function rotate([x,y,z], r) {
  return [r[0][0]*x + r[1][0]*y + r[2][0]*z,
    r[0][1]*x + r[1][1]*y + r[2][1]*z,
    r[0][2]*x + r[1][2]*y + r[2][2]*z]
}

export function starCoordinates(unitVector, matrix) {
  const [n,w,u]=rotate(unitVector,matrix)
  return {alt:Math.asin(clamp(u,-1,1))/DEG, az:(360-Math.atan2(w,n)/DEG)%360}
}

export function apparent(body, ms, obs, refract=false) {
  const date = new Date(ms)
  const eq = Equator(body,date,obs,true,true)
  const h = Horizon(date,obs,eq.ra,eq.dec,refract?'normal':undefined)
  return {alt:h.altitude, az:h.azimuth, distance:eq.dist*KM_PER_AU, ra:eq.ra, dec:eq.dec}
}

export function light(body,ms) {
  const t=new Date(ms), l=Illumination(body,t)
  return {fraction:l.phase_fraction, mag:l.mag, phase:body==='Moon'?MoonPhase(t):null}
}

export function crossings(body, start, obs) {
  return [1,-1].map(dir => {
    const t=SearchRiseSet(body,obs,dir,new Date(start),1)
    return t ? t.date.getTime() : null
  })
}

// Area of intersection of two circles divided by the area of the target circle.
export function obscuration(d,r,R) {
  if (d>=r+R) return 0
  if (d<=Math.abs(r-R)) return Math.min(1,(R/r)**2)
  const a=Math.acos(clamp((d*d+r*r-R*R)/(2*d*r),-1,1))
  const b=Math.acos(clamp((d*d+R*R-r*r)/(2*d*R),-1,1))
  return clamp((a*r*r+b*R*R-d*r*Math.sin(a))/(Math.PI*r*r),0,1)
}

export function eclipseAfter(type, ms, obs) {
  const solar=type==='sun'
  const event=solar ? SearchLocalSolarEclipse(new Date(ms),obs) : SearchLunarEclipse(new Date(ms))
  const peak=+(solar ? event.peak.time : event.peak).date
  const contacts=[]
  function mark(code, at, name) {
    if(at!==undefined) contacts.push({code,at,name,alt:apparent(solar?Body.Sun:Body.Moon,at,obs,true).alt})
  }
  if(solar) {
    const total=event.kind==='total'?'úplné':'prstencové'
    mark('C1',+event.partial_begin.time.date,'Začátek zákrytu')
    if(event.total_begin) mark('C2',+event.total_begin.time.date,'Začátek '+total+' fáze')
    mark('MAX',peak,'Maximum')
    if(event.total_end) mark('C3',+event.total_end.time.date,'Konec '+total+' fáze')
    mark('C4',+event.partial_end.time.date,'Konec zákrytu')
  } else {
    mark('P1',peak-event.sd_penum*MIN,'Vstup do polostínu')
    if(event.sd_partial) mark('U1',peak-event.sd_partial*MIN,'Vstup do plného stínu')
    if(event.sd_total) mark('U2',peak-event.sd_total*MIN,'Začátek úplné fáze')
    mark('MAX',peak,'Maximum')
    if(event.sd_total) mark('U3',peak+event.sd_total*MIN,'Konec úplné fáze')
    if(event.sd_partial) mark('U4',peak+event.sd_partial*MIN,'Výstup z plného stínu')
    mark('P4',peak+event.sd_penum*MIN,'Výstup z polostínu')
  }
  return {type,kind:event.kind,peak,contacts,coverage:event.obscuration,
    start:contacts[0].at-5*MIN, end:contacts.at(-1).at+5*MIN}
}

// Solar search returns eclipses above the local horizon. Lunar contacts are
// global and retained even when the Moon is below the local horizon.
export function adjacentEclipse(type,ms,direction,obs) {
  if(direction>0) return eclipseAfter(type,ms+DAY,obs)
  let days=type==='sun'?1500:370
  for(let trial=0;trial<5;trial++,days*=2) {
    let candidate=eclipseAfter(type,ms-days*DAY,obs)
    if(candidate.peak>=ms-DAY) continue
    for(let i=0;i<80;i++) {
      const after=eclipseAfter(type,candidate.peak+DAY,obs)
      if(after.peak>=ms-DAY) return candidate
      candidate=after
    }
  }
  return null
}

const components=({x,y,z})=>[x,y,z]
function tangent(target, vector, matrix) {
  const [n,w,u]=rotate(vector,matrix)
  const a=target.az*DEG,h=target.alt*DEG
  const right=-n*Math.sin(a)-w*Math.cos(a)
  const up=u*Math.cos(h)-(n*Math.cos(a)-w*Math.sin(a))*Math.sin(h)
  return Math.atan2(-up,right)
}

export function eclipseFrame(type,ms,obs) {
  const date=new Date(ms), matrix=horizonRotation(ms,obs)
  const target=apparent(type==='sun'?Body.Sun:Body.Moon,ms,obs)
  const alt=apparent(type==='sun'?Body.Sun:Body.Moon,ms,obs,true).alt
  if(type==='sun'){
    // Topocentric apparent centres, ignoring differential atmospheric refraction.
    const moon=apparent(Body.Moon,ms,obs)
    const a=target.alt*DEG,b=moon.alt*DEG,da=(moon.az-target.az)*DEG
    const distance=Math.acos(clamp(Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(da),-1,1))
    const r=Math.asin(695700/target.distance),R=Math.asin(1737.4/moon.distance)
    const m=components(Equator(Body.Moon,date,obs,false,true).vec)
    return {alt,az:target.az,radius:r/DEG,offset:distance/r,angle:tangent(target,m,matrix),
      shadow:R/r,covered:obscuration(distance,r,R)}
  }
  // Project the Earth's shadow cone onto the plane through the Moon. The
  // effective atmosphere thickness (88 km) follows Astronomy Engine.
  const sun=components(GeoVector(Body.Sun,date,true))
  const m=components(GeoMoon(date)),o=components(ObserverVector(date,obs,false))
  const u=-m.reduce((s,x,i)=>s+x*sun[i],0)/sun.reduce((s,x)=>s+x*x,0)
  const center=sun.map(x=>-x*u)
  const d=KM_PER_AU*Math.hypot(...center.map((x,i)=>x-m[i]))
  const R=6459-(695700-6459)*u, pen=6459+(695700+6459)*u, r=1737.4
  const north=components(RotationAxis(Body.Moon,date).north)
  const {elat,elon}=Libration(date)
  return {alt,az:target.az,radius:Math.asin(r/target.distance)/DEG,offset:d/r,
    angle:tangent(target,center.map((x,i)=>x-o[i]),matrix),shadow:R/r,pen:pen/r,
    covered:obscuration(d,r,R),partial:obscuration(d,r,pen),
    pole:tangent(target,north,matrix)+Math.PI/2,elat,elon}
}

// Linear interpolation of geographic coordinates, not travelled distance.
// The slider samples more finely near the narrow totality band at Burgos.
export function shadowRoute(slider) {
  const x = clamp(slider, 0, 1000)/1000
  const t = 1-(1-x)**2
  return {lat:50.0755*(1-t)+42.3439*t,lon:14.4378*(1-t)-3.6969*t}
}

// Linear motion on the tangent plane from the catalogue epoch (2000.0).
export function movingStar(star, years) {
  if(!star.motion)return star.v
  const [x,y,z]=star.v, [dx,dy,dz]=star.motion
  const a=x+dx*years,b=y+dy*years,c=z+dz*years
  const norm=Math.hypot(a,b,c)
  return [a/norm,b/norm,c/norm]
}
export const yearsFromJ2000=ms=>(ms-Date.UTC(2000,0,1,12))/(365.25*DAY)
