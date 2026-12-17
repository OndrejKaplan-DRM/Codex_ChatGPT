import * as T from 'three'
import { stations, clamp } from './terrainPhysics.js'

const mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
const field=new Float32Array(65536)
function randomSequence(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const random=randomSequence(43706)
for(let i=0;i<field.length;i++)field[i]=random()*2-1
function noise(x,z){
  const a=Math.floor(x),b=Math.floor(z), u=x-a,v=z-b
  const i=a&255,j=(a+1)&255,k=(b&255)<<8,l=((b+1)&255)<<8
  const tx=u*u*(3-2*u)
  return mix(mix(field[i+k],field[j+k],tx),mix(field[i+l],field[j+l],tx), v*v*(3-2*v))
}
function rough(x,z,n=5) {
  let s=0,m=.59
  for(let i=0;i<n;++i){
    s+=noise(x,z)*m
    const a=1.7*x-1.22*z
    z=1.22*x+1.7*z+9.1
    x=a+21.4
    m*=.55
  }
  return s
}

// Seamless multi-frequency relief. R is coarse mottling, G and B are slope,
// A is sub-centimetre grit. Neither this field nor the relief is a photograph.
export function makeRelief(){
  const n=512, rgba=new Uint8Array(n*n*4), map=new Float32Array(n*n)
  const rand=randomSequence(72757)
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){
    let h=0, m=.55
    for(let i=4;i<=256;i*=2) {
      const px=x*i/n,pz=z*i/n,u=x/n,v=z/n
      const a=mix(noise(px,pz),noise(px-i,pz),u)
      const b=mix(noise(px,pz-i),noise(px-i,pz-i),u)
      h+=m*mix(a,b,v)
      m*=.62
    }
    const p=z*n+x
    map[p]=h
    rgba[p*4]=clamp(h*190+128,0,255)
    rgba[p*4+3]=255*rand()
  }
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){
    const p=z*n+x
    rgba[p*4+1]=clamp((map[z*n+(x+1)%n]-map[p])*1600+128,0,255)
    rgba[p*4+2]=clamp((map[((z+1)%n)*n+x]-map[p])*1600+128,0,255)
  }
  const texture=new T.DataTexture(rgba,n,n)
  texture.wrapT=texture.wrapS=T.RepeatWrapping
  texture.minFilter=T.LinearMipMapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}

function landform(id,kind,seed){
  const earth=id==='earth'
  const craters=[], rand=randomSequence(971+seed)
  if(['mare','basin','lava'].includes(kind)) {
    craters.push([13,-26,15],[-7,-6,3],[2,-3,.43],[-1.3,-1.7,.32],[-110,-80,45])
    for(let i=0;i<80;i++){
      const r=rand()**3*16+1, a=rand()*6.28, d=r+6+rand()*200
      craters.push([Math.cos(a)*d,Math.sin(a)*d,r])
    }
  }
  return (x,z)=>{
    const d=Math.hypot(x,z)
    const p=rough(x*.008+seed,z*.008)
    const b=rough(x*.054,z*.054+seed,4)
    const q=rough(x*.48+seed,z*.48,3)
    const far=smooth(55,970,d)
    const fw=smooth(0,125,d)
    const mountain=rough(x*.002+seed,z*.002)
    let h=0
    if(earth && kind!=='dunes'){
      const sea=kind!=='alpine'
      const coast=z+12+32*p
      h=mix(2+z*.18+x*.046,coast*.21,smooth(0,35,d))
      h=clamp(h,-5,9)
      if(kind==='reef'){
        h=clamp(h,-2,2)-.024*(d-25)
        h+=Math.max(0,1-Math.hypot(x-65,z+110)/49)*15
        h+=Math.max(0,1-Math.hypot(x+123,z+173)/105)*44
      } else {
        const opposite=(-z+Math.abs(x)*.24+74*p-(sea?120:95))
        h+=Math.max(0,opposite)*.18
        if(sea)h=Math.min(9,h)
        h+=Math.max(0,Math.abs(x)-28)*.18*fw*(sea?.18:1)
      }
      const ridge=1-Math.abs(rough(x*.006+3,z*.006,6))
      h+=far*(mountain*.76+ridge*.77+p*.23+b*.06-.19)*(sea?175:379)
      if(!sea)h+=fw*(3*b+9*p)
      h+=b*.6+q*.17
    } else {
      h=far*(.40+mountain+p*.45+b*.087)*(kind==='scarp'?305:kind==='mare'?78:kind==='lava'?99:kind==='basin'?146:230)
      h+=fw*(12*p+2*b)
      if(kind==='dunes'){
        const t=x*.062+z*.094+noise(x*.023,z*.023)*1.3
        h+=smooth(0,30,d)*(Math.sin(t)*3+Math.sin(2*t+.45)*.7+Math.sin(t*.34)*2)
        h+=Math.sin(t*46)*.045+q*.075
      } else if (kind==='mesa'||kind==='scarp') {
        const mesa=smooth(.14,.37,p+.17*b+mountain*.4)
        const serration=Math.sin(p*32)*.3+Math.sin(b*50)*.1
        h+=smooth(23,140,d)*(mesa*43+serration+Math.max(0,Math.abs(x)-.46*d)*.092)
        h+=b*.45+q*.19
      } else {
        h+=b*1.1+q*.24
        for(const [a,c,r] of craters){
          const dx=Math.abs(x-a), dz=Math.abs(z-c)
          if(dx>1.5*r||dz>1.5*r)continue
          const v=Math.sqrt(dx*dx+dz*dz)/r
          h+=r*(.09*Math.exp(-42*(v-1)**2)-Math.max(0,1-v*v)*.27)
        }
      }
    }
    // Place a pass towards the setting Sun so its disc clears the skyline.
    const along=x/Math.max(1,-z)
    const pass=(1-smooth(.058,earth?.62:.5,Math.abs(along+p*.11+.08)))*smooth(9,65,-z)
    const airless=id==='moon'||id==='mercury'
    const depth=airless?.36:kind==='lava'?.21:earth?.8:.91
    return h*(1-depth*pass)
  }
}

// Non-uniform sampling keeps the landing site dense. Walk and mesh use
// exactly the same diagonal inside each cell, including the crater rims.
function relief(id,kind,site,low){
  const f=landform(id,kind,site*29+({earth:6,mars:6,moon:93,mercury:37,venus:181})[id])
  const n=low?176:288
  const coord=i=>{
    const v=(i-n*.5)/(n*.5)
    return Math.sign(v)*(17*Math.abs(v)+178*v*v+2010*v**8)
  }
  const axis=Array.from({length:n+1},(_,i)=>coord(i))
  const positions=[],indices=[], heights=[]
  for(let z=0;z<=n;z++)for(let x=0;x<=n;x++){
    const i=x+z*(n+1)
    const h=f(axis[x],axis[z])
    heights.push(h)
    positions.push(axis[x],h,axis[z])
    if(z<n&&x<n)indices.push(i,i+n+1,i+1,i+n+1,i+n+2,i+1)
  }
  const g=new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.computeVertexNormals()
  function locate(val){
    let a=0,b=n
    while(a+1<b){
      const m=(a+b)>>1
      if(axis[m]<val)a=m
      else b=m
    }
    return [a,clamp((val-axis[a])/(axis[b]-axis[a]),0,1)]
  }
  function height(x,z){
    const [a,u]=locate(x),[b,v]=locate(z),i=a+b*(n+1)
    return u+v<=1?heights[i]*(1-u-v)+heights[i+1]*u+heights[i+n+1]*v:
      heights[i+1]*(1-v)+heights[i+n+1]*(1-u)+heights[i+n+2]*(u+v-1)
  }
  return {g,height}
}

function treeGeometry(palm,rand){
  const pos=[]
  if(palm){
    for(let k=0;k<14;k++){
      const a=k*2.399,dx=Math.sin(a),dz=Math.cos(a),r=.35+rand()*.23
      function pt(t,w){
        const h=1+.09*Math.sin(t*4.4)-t*t*(k*.026)-Math.abs(w)*.47
        return [r*t*dx+w*dz,h,r*t*dz-w*dx]
      }
      for(let j=0;j<10;j++){
        const t=j/10,w=.048*Math.sin(Math.PI*(t+.05))
        for(const d of [-1,1])pos.push(...pt(t,0),...pt(t+.15,w*d),...pt(t+.099,0))
      }
    }
  } else {
    for(let k=0;k<6;k++){
      const r=.18-k*.024, h=.20+k*.123
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6+k*2.4, dr=r*(.72+rand()*.42)
        pos.push(0,h+.25,0,Math.cos(a+.6)*dr,h+.03,Math.sin(a+.6)*dr,Math.cos(a)*dr,h-.07*rand(),Math.sin(a)*dr)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.computeVertexNormals()
  return g
}

export function buildLand(scene,id,site,material,low=false){
  const kind=stations[id].sites[site][3]
  const {g,height}=relief(id,kind,site,low)
  const rand=randomSequence(337+site*7)
  const group=new T.Group()
  scene.add(group)
  const mesh=(g,mat)=>group.add(new T.Mesh(g,material(mat)))
  mesh(g,0)
  const wet=id==='earth'&&kind!=='dunes'
  const palm=kind==='reef'
  if(wet)mesh(new T.PlaneGeometry(3900,3900).rotateX(-Math.PI/2),1)
  function batch(geometry,n,type){
    const obj=new T.InstancedMesh(geometry,material(type),n)
    const box=new T.Object3D()
    group.add(obj)
    obj.count=0
    return (x,y,z,dx,dy,dz,rot=rand()*6.28,tilt=0)=>{
      box.position.set(x,y,z)
      box.rotation.set(tilt,rot,tilt*.3)
      box.scale.set(dx,dy,dz)
      box.updateMatrix()
      obj.setMatrixAt(obj.count++,box.matrix)
    }
  }
  function polar(range,offset){
    const a=rand()*6.283,d=offset+rand()**2*range
    return [d*Math.cos(a),d*Math.sin(a)]
  }
  const count=low?(wet?210:390):(wet?620:1660)
  for(let i=0;i<3;i++){
    const geom=new T.IcosahedronGeometry(1,0)
    const coords=geom.attributes.position
    for(let j=0;j<coords.count;j++){
      const x=coords.getX(j),y=coords.getY(j),z=coords.getZ(j)
      const m=.89+.31*noise(x*5+i,y*7+z)
      coords.setXYZ(j,x*m,(y+.15*x)*m,z*m)
    }
    geom.computeVertexNormals()
    const add=batch(geom,count,2)
    for(let j=0;j<count;j++){
      const [x,z]=polar(i===0?9:i===1?52:330,.72),y=height(x,z)
      const r=(.015+rand()**3*.087)*(i===0?1:i===1?3.9:12)*(kind==='dunes'?.25:1)
      if(wet&&y<-.15||r>.22&&Math.hypot(x,z)<6)continue
      add(x,y,z,r*(1+rand()),r*(.22+rand()*.62),r,rand()*6.283,rand()*.6)
    }
  }
  if(wet){
    const num=low?(palm?120:270):(palm?270:1360)
    const trunk=batch(new T.CylinderGeometry(.013,.027,1,6).translate(0,.5,0),num,3)
    const leaf=batch(treeGeometry(palm,rand),num,4)
    for(let i=0;i<num;i++){
      const [x,z]=polar(palm?155:280,5)
      const y=height(x,z)
      if(y<.3||y>70||kind==='city'&&z<0)continue
      if(z<0&&Math.abs(x)<.25*Math.abs(z)+2.5)continue
      const h=2+rand()*7
      trunk(x,y-.2,z,h,h,h,0)
      leaf(x,y-.2,z,h,h,h)
    }
    const blades=[]
    for(let i=0;i<10;i++){
      const x=rand()-.5,z=rand()-.5
      blades.push(x,0,z,x+.1,0,z+.04,x+.28,.5+rand()*.7,z+.2)
    }
    const grass=new T.BufferGeometry()
    grass.setAttribute('position',new T.Float32BufferAttribute(blades,3))
    grass.computeVertexNormals()
    const blade=batch(grass,low?650:4200,5)
    for(let i=0;i<(low?650:4200);i++){
      const [x,z]=polar(52,.4),y=height(x,z)
      if(y<.12||palm&&y<1.6)continue
      const h=.08+rand()*.32
      blade(x,y-.03,z,h,h,h)
    }
    if(kind==='city'){
      const house=batch(new T.BoxGeometry(1,1,1).translate(0,.5,0),700,6)
      for(let i=0;i<700;i++){
        const x=(i%35-17)*17, z=-145-Math.floor(i/35)*16
        const y=height(x,z)
        if(y<-.1||y>52)continue
        const h=12+rand()**3*140*Math.exp(-Math.abs(x)/165)
        house(x,y-5,z,7+rand()*9,h,8+rand()*8,0)
      }
    }
  }
  return {group,height,wet,kind,dispose(){
    group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
    scene.remove(group)
  }}
}
