import { packedModels } from './shapeModels.js'

// Meshes use +Y north and a diameter of two along the longest Cartesian
// dimension. For NASA models, keep the original UV islands and normals.
function unpack([count, data]) {
  const bytes = Uint8Array.from(atob(data), c=>c.charCodeAt(0))
  const words = new Int16Array(bytes.buffer)
  const values=(start,end,scale)=>Float32Array.from(words.subarray(start*count,end*count), v=>v/scale)
  return {
    positions:values(0,3,32767),
    normals:values(3,6,32767),
    uv:values(6,8,16384),
    indices:new Uint16Array(bytes.buffer,count*16),
  }
}

// Visual approximations only. Axial ratios loosely follow published dimensions.
// The smaller impacts and worn relief are synthetic, not surveyed surface data.
const rocks = {
  phobos:  [.67,.83,.078, 17],
  deimos:  [.69,.81,.053, 30],
  pallas:  [.78,.97,.023, 42],
  halley:  [.51,.54,.116, 65],
  '67p':   [.55,.65,.082, 79],
}
export const irregularIds = [...new Set([...Object.keys(packedModels),...Object.keys(rocks)])]

function rockyShape(id) {
  const [ys,zs,rough,seed]=rocks[id]
  let r=seed
  const rand=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296)
  const craters=id==='phobos'?[[.06,.24,.969,.39]]:[]
  const count=id==='pallas'?68:id==='deimos'?10:22
  for (let i=0;i<count;++i) {
    const y=rand()*2-1, r=Math.sqrt(1-y*y), a=rand()*Math.PI*2
    craters.push([r*Math.sin(a),y,r*Math.cos(a),.045+.15*rand()**3])
  }
  const waves = Array.from({length:10},(_,i)=>{
    const f=3.1*1.63**i
    return [rand()*f,rand()*f,-rand()*f,rand()*6.28,rough*.63**i]
  })
  return (x,y,z)=>{
    let scale=1
    for (let i=0;i<waves.length;i++) {
      const w=waves[i]
      scale+=Math.sin(x*w[0]+y*w[1]+z*w[2]+w[3])*w[4]
    }
    for (let i=0;i<craters.length;++i) {
      const c=craters[i]
      const d=(2-2*(x*c[0]+y*c[1]+z*c[2]))/(c[3]*c[3])
      if (d<1.6) scale+=c[3]*(.088*Math.exp(-32*(d-.9)**2)-.43*Math.max(0,1-d)**2)
    }
    const cut=id==='67p' ? 1-.62*Math.exp(-16*(x-.15)**2) : 1
    const bend=id==='67p' ? .24*Math.tanh(3.7*(x-.18)) : id==='halley' ? .1*Math.cos(4*x) : 0
    return [x*scale, y*scale*ys*cut+bend, z*scale*zs*cut]
  }
}

export function shapeGeometry(id, segments=72) {
  if (packedModels[id]) return unpack(packedModels[id])
  const nx=Math.min(320,Math.max(16,Math.floor(segments)))
  const ny=Math.ceil(nx/2)
  const positions=new Float32Array((nx+1)*(ny+1)*3)
  const normals=new Float32Array(positions.length)
  const uv=new Float32Array((nx+1)*(ny+1)*2)
  const indices=new Uint16Array(nx*ny*6)
  const shape=rocks[id] ? rockyShape(id) : null
  const polar=id==='ceres'?.925:id==='enceladus'?.969:id==='tethys'?.98:1
  const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity]
  let k=0
  for (let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
    const a=j*(nx+1)+i
    const u=i/nx, v=j/ny, theta=2*Math.PI*(u-.5), phi=Math.PI*(.5-v)
    const x=Math.sin(theta)*Math.cos(phi),y=Math.sin(phi),z=Math.cos(theta)*Math.cos(phi)
    const p=shape ? shape(x,y,z) : [x,y*polar,z]
    positions.set(p,3*a)
    normals.set([x,y/polar,z],3*a)
    uv.set([u,v],2*a)
    for(let d=0;d<3;d++){
      lo[d]=Math.min(lo[d],p[d])
      hi[d]=Math.max(hi[d],p[d])
    }
    if (i<nx && j<ny) {
      const b=a+nx+1
      indices.set([a,b,a+1,b,b+1,a+1],k)
      k+=6
    }
  }
  if(shape){
    // Re-centre and normalize the model. Central differences wrap at the
    // antimeridian so there is no seam in the local slope.
    const radius=Math.max(...hi.map((v,i)=>v-lo[i]))/2
    for(let j=1;j<ny;j++) for(let i=0;i<=nx;i++) {
      const a=j*(nx+1)+i
      const dx=3*(nx+1)
      const l=i?3*(a-1):3*(a+nx-1), r=i<nx?3*(a+1):3*(a-nx+1)
      const vx=positions[3*a+dx]-positions[3*a-dx], vy=positions[3*a+dx+1]-positions[3*a-dx+1], vz=positions[3*a+dx+2]-positions[3*a-dx+2]
      const ux=positions[r]-positions[l], uy=positions[r+1]-positions[l+1], uz=positions[r+2]-positions[l+2]
      const x=vy*uz-vz*uy, y=vz*ux-vx*uz, z=vx*uy-vy*ux
      const n=Math.hypot(x,y,z) || 1
      normals.set([x/n,y/n,z/n],3*a)
    }
    for(let i=0;i<positions.length;i++)positions[i]=(positions[i]-(lo[i%3]+hi[i%3])/2)/radius
  }
  return {positions,normals,uv,indices}
}
