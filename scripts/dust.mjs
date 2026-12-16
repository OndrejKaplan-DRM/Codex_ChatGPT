// Seeded domain-warped fractal noise for the distant dust behind the star field.
import { writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
let seed=3563
function random(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
}
const vals=Float32Array.from({length:256*256},random)
function noise(x,y) {
  let i=Math.floor(x), j=Math.floor(y)
  x-=i; y-=j
  const dx=x*x*(3-2*x), dy=y*y*(3-2*y)
  const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
  return (vals[a+c]*(1-dx)+vals[b+c]*dx)*(1-dy)+(vals[a+d]*(1-dx)+vals[b+d]*dx)*dy
}
function fractal(x,y,n=9,r=.59) {
  let a=.55,t=0
  for(let i=0;i<n;++i) {
    t+=(noise(x,y)-.5)*a
    const xp=1.6*x+1.235*y+400.321
    y=1.6*y-1.235*x-326.635
    x=xp
    a*=r
  }
  return t
}
const W=2880,H=1800
const out=Buffer.alloc(W*H*3)
const clamp=(v)=>Math.max(0,Math.min(1,v))
for(let y=0;y<H;y++) for(let x=0;x<W;x++){
  const u=x/W,v=y/H, i=3*(y*W+x)
  const f=fractal(u*4,v*3,6)
  const axis=v+u*.88-1.11 + .16*f
  const envelope=Math.exp(-axis*axis*9)
  const ribbon=Math.exp(-axis*axis*80)
  const a=fractal(u*5+12.6,v*4+10.11)
  const b=fractal(24*u+f*1.1,18*v+a*.97,8,.69)
  const c=fractal(10*u+a*.86+8,8*v+f*1.36+1,9,.65)
  const d=fractal(80*u+30,80*v-2,6,.68)
  const density=(.28+.65*clamp(a+.35+b*.88+c*1.08))*(.8+1.34*d)
  const gap=clamp(1.09-Math.abs(b)*1.32+Math.min(0,c)*1.45)
  const dust=(.8*envelope+1.12*ribbon)*density*gap
  const halo=.85*clamp(1-Math.hypot((u-.71)*1.43,v-.44)*1.68)
  const visible=.22+.78*clamp(u*2.7-.53)
  const g=(1.1*random()-.5)+dust*(1.9*random()-.9)
  const nebula=visible*(dust*35+halo*19)
  const tint=clamp(.05+.76*Math.sin(u*11+v*1.36+3*f)+c*1.4)
  out[i]=Math.round(3+nebula*(.315+.31*tint)+g)
  out[i+1]=Math.round(6+nebula*(.555+.079*tint)+g)
  out[i+2]=Math.round(12+nebula*(.926+.019*tint)+1.4*g)
}
const ppm=Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),out])
mkdirSync('scratch',{recursive:true})
writeFileSync('scratch/dust.ppm',ppm)
execFileSync('convert',['scratch/dust.ppm','-quality','92','public/dust.webp'])
