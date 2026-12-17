import { stars, constellations } from './observatoryCatalog.js'
import { eqj, rotate, horizonRotation, DEG, clamp, movingStar, yearsFromJ2000 } from './observatoryPhysics.js'
import { asset } from './assets.js'

const TAU=Math.PI*2
const named=stars.map(([ra,dec,mag,bv,id,name,c,pmra,pmdec,parallax,error])=>{
  const a=ra*DEG,d=dec*DEG,k=DEG/3600000
  // pmra includes the cos(dec) factor. Use the local east and north basis.
  const motion=[-Math.sin(a)*pmra-Math.cos(a)*Math.sin(d)*pmdec,
    Math.cos(a)*pmra-Math.sin(a)*Math.sin(d)*pmdec,Math.cos(d)*pmdec].map(v=>v*k)
  return {
  v:eqj(ra,dec), id:'hip'+id, hip:id, name:name||'HIP '+id,
  ra:(ra+360)%360,dec,mag,bv,c, proper:!!name,motion,parallax,error
  }
})
const figures=constellations.map(([c,name,ra,dec,lines])=>({
  c,name,v:eqj(ra,dec),lines:lines.map(row=>row.map(([a,d])=>eqj(a,d)))
}))
export const skyNames=Object.fromEntries(figures.map(f=>[f.c,f.name]))
export const skyStars=named
const colors=bv=>bv===null?'#e7ebfc':bv<0?'#abccff':bv<.45?'#d7eaff':bv<.95?'#ffefd2':bv<1.4?'#ffd3a1':'#ffaf84'

export function context(canvas) {
  const scale=Math.min(devicePixelRatio,2),w=canvas.clientWidth,h=canvas.clientHeight
  const pixels=Math.round(w*scale),height=Math.round(h*scale)
  if(canvas.width!==pixels||canvas.height!==height) {
    canvas.width=pixels
    canvas.height=height
  }
  const ctx=canvas.getContext('2d')
  ctx.setTransform(scale,0,0,scale,0,0)
  ctx.clearRect(0,0,w,h)
  return [ctx,w,h]
}

function circle(ctx,x,y,r,color,outline=false) {
  ctx.beginPath()
  ctx.arc(x,y,r,0,TAU)
  if(outline){ctx.strokeStyle=color;ctx.stroke()}
  else{ctx.fillStyle=color;ctx.fill()}
}
function glow(ctx,x,y,r,points) {
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r)
  for(const [at,color] of points) gradient.addColorStop(at,color)
  circle(ctx,x,y,r,gradient)
}

export function paintSky(canvas,ms,obs,coords,view,id) {
  const [ctx,w,h]=context(canvas)
  const base=(Math.min(w,h)-52)/2
  if(base<=1) return []
  const years=yearsFromJ2000(ms)
  const R=base*view.zoom, rot=view.turn, matrix=horizonRotation(ms,obs)
  const cx=w/2+view.x*R, cy=h/2+view.y*R
  const small=base<215
  ctx.save()
  ctx.translate(cx,cy)
  const hits=[],labels=[],reserved=[]
  function room(x,y,width,height,save=true){
    if(x-width/2<3-cx||x+width/2>w-cx-3||y-height/2<3-cy||y+height/2>h-cy-3)return false
    for(const a of reserved) if(Math.abs(x-a.x)<(width+a.w)/2+4 && Math.abs(y-a.y)<(height+a.h)/2+3) return false
    if(save)reserved.push({x,y,w:width,h:height})
    return true
  }
  function point(az,alt){
    const a=az*DEG-rot,d=R*(1-alt/90)
    return [-Math.sin(a)*d,-Math.cos(a)*d]
  }
  function drawLabel(text,x,y,font,color,offset=9,shift=true){
    ctx.font=font
    const width=ctx.measureText(text).width
    for(const [dx,dy] of shift?[[1,0],[-1,0],[0,1.65],[0,-1.65]]:[[0,0]]) {
      const px=x+dx*(width/2+offset),py=y+dy*offset
      if(!room(px,py,width,12))continue
      ctx.fillStyle=color
      ctx.strokeStyle='#041120ec'
      ctx.lineWidth=2.8
      ctx.strokeText(text,px,py)
      ctx.fillText(text,px,py)
      ctx.lineWidth=1
      return [px,py,width]
    }
  }
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.lineWidth=1
  const day=clamp((coords.sun.alt+16)/24,0,1)
  const tints=day>.68?['#091932','#0c2442','#275473']:day>.15?['#071423','#0b1c34','#553c48']:['#050c1b','#091425','#132844']
  glow(ctx,0,0,R,[[0,tints[0]],[.78,tints[1]],[1,tints[2]]])
  circle(ctx,0,0,R,'#8bd3ff9e',true)
  for(let i=0;i<360;i+=5){
    const a=i*DEG-rot,s=-Math.sin(a),c=-Math.cos(a),r=R-(i%30===0?9:i%10===0?5:3)
    ctx.strokeStyle=i%30===0?'#b4d7ff88':'#b4d7ff54'
    ctx.beginPath();ctx.moveTo(s*r,c*r);ctx.lineTo(s*R,c*R);ctx.stroke()
  }
  for(const [i,name] of ['S','SZ','Z','JZ','J','JV','V','SV'].entries()) {
    const a=rot+i*Math.PI/4,x=Math.sin(a)*(R+16),y=-Math.cos(a)*(R+16)
    drawLabel(name,x,y,i%2===0?'700 13px "Manrope Variable"':'11px "IBM Plex Mono"',i%2===0?'#d3eaff':'#98adc2',0,false)
  }
  ctx.save()
  ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.clip()
  ctx.setLineDash([2,5])
  for(const k of [1/3,2/3])circle(ctx,0,0,k*R,'#8bbde448',true)
  ctx.strokeStyle='#8bbde437'
  for(let a=0;a<Math.PI;a+=Math.PI/4){
    const x=Math.sin(a+rot)*R,y=Math.cos(a+rot)*R
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(-x,-y);ctx.stroke()
  }
  ctx.setLineDash([])
  for(const [i,n] of [60,30].entries()){
    const k=R*(i+1)/3
    ctx.font='10px "IBM Plex Mono"'
    ctx.fillStyle='#98b6cc9e';ctx.fillText(n+'°',13,-k)
  }
  const s=Math.sin(rot),c=Math.cos(rot)
  function project(v){
    const [north,west,up]=rotate(v,matrix)
    if(up<-.15)return null
    const k=2/Math.PI*R*Math.acos(clamp(up,-1,1))/Math.max(.0000001,Math.hypot(north,west))
    return [(west*c+north*s)*k,(west*s-north*c)*k,up]
  }
  if(view.lines){
    ctx.beginPath()
    for(const shape of figures)for(const edge of shape.lines){
      let last=false
      for(const v of edge){
        const p=project(v)
        if(p){if(last)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])}
        last=!!p
      }
    }
    ctx.lineWidth=.8
    ctx.strokeStyle='#69b3eb62'
    ctx.stroke();ctx.lineWidth=1
  }
  for(const star of named){
    const pos=project(movingStar(star,years))
    if(!pos||pos[2]<0)continue
    const [x,y]=pos
    if(x+cx<-6||x+cx>w+6||y+cy<-6||y+cy>h+6)continue
    const r=clamp((6.3-star.mag)*.36,.42,3)*Math.min(1.42,Math.sqrt(R/330))
    const color=colors(star.bv)
    if(star.mag<1.8)glow(ctx,x,y,r*6,[[0,color+'c4'],[.25,color+'30'],[1,color+'00']])
    ctx.globalAlpha=clamp((7-star.mag)/5,.24,1)
    circle(ctx,x,y,r,color)
    ctx.globalAlpha=1
    if(star.id===id)circle(ctx,x,y,8,'#c7e9ff',true)
    hits.push({x:x+cx,y:y+cy,obj:star,r:Math.max(3,r*3)})
    if(star.id===id||star.proper&&star.mag<1.75+Math.log(view.zoom))labels.push({obj:star,x,y})
  }
  const objects=Object.values(coords).filter(p=>p.alt>=0).sort((a,b)=>(b.id===id)-(a.id===id))
  const points=objects.map(obj=>{
    const [x,y]=point(obj.az,obj.alt)
    const r=(obj.id==='sun'||obj.id==='moon'?8:4.7)*(small?.85:1)
    return {obj,x,y,r}
  })
  for(const {obj,x,y,r} of points.reverse()){
    const {color}=obj
    glow(ctx,x,y,r*5,[[0,color+'ce'],[.3,color+'36'],[1,color+'00']])
    circle(ctx,x,y,r+1.25,'#040c18')
    circle(ctx,x,y,r,color)
    if(obj.id==='moon') {
      ctx.fillStyle='#0a1626'
      ctx.beginPath()
      const wax=obj.phase<180
      ctx.arc(x,y,r,-Math.PI/2,Math.PI/2,wax)
      ctx.ellipse(x,y,Math.abs(1-2*obj.fraction)*r,r,0,Math.PI/2,-Math.PI/2,wax===(obj.fraction<.5))
      ctx.fill()
    }
    if(obj.id===id){
      ctx.lineWidth=1.2
      circle(ctx,x,y,r+5,'#c5edff',true)
      ctx.lineWidth=1
    }
    reserved.push({x,y,w:2*r+2,h:2*r+2})
    hits.push({x:x+cx,y:y+cy,obj,r:r+8})
  }
  ctx.restore()
  for(const {obj,x,y,r} of points.reverse()){
    const label=drawLabel(obj.name,x,y,'650 '+(small?11:13)+'px "Manrope Variable"',obj.id===id?'#ffffff':obj.color,r+6)
    if(label) hits.push({x:label[0]+cx,y:label[1]+cy,obj,w:label[2]/2,h:9})
  }
  if(view.names)for(const {obj,x,y} of labels.sort((a,b)=>(b.obj.id===id)-(a.obj.id===id))) {
    const label=drawLabel(obj.name,x,y,'500 '+(small?10:12)+'px "Manrope Variable"',obj.id===id?'#ffffff':'#c3d5ec',7)
    if(label)hits.push({x:label[0]+cx,y:label[1]+cy,obj,w:label[2]/2,h:8})
  }
  if(view.lines&&view.names)for(const fig of figures){
    const p=project(fig.v)
    if(!p||p[2]<.12)continue
    drawLabel(fig.name.toUpperCase(),p[0],p[1],(small?9:10)+'px "IBM Plex Mono"','#83b2d8ab',0,false)
  }
  ctx.restore()
  return hits
}

function lunarSurface(source,libration) {
  const tmp=document.createElement('canvas'),out=document.createElement('canvas')
  tmp.width=source.naturalWidth;tmp.height=source.naturalHeight
  const context=tmp.getContext('2d')
  context.drawImage(source,0,0)
  const pixels=context.getImageData(0,0,tmp.width,tmp.height)
  const N=640
  out.width=N;out.height=N
  const ctx=out.getContext('2d')
  const raster=ctx.createImageData(N,N)
  const lat=libration.elat*DEG,s=Math.sin(lat),c=Math.cos(lat)
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const x=(i+.5)*2/N-1,y=1-(j+.5)*2/N
    if(x*x+y*y>=1)continue
    const z=Math.sqrt(1-x*x-y*y)
    const u=.5+(Math.atan2(x,z*c-y*s)+libration.elon*DEG)/TAU
    const v=.5-Math.asin(y*c+z*s)/Math.PI
    const p=4*(Math.floor(u*tmp.width)+Math.floor(v*tmp.height)*tmp.width)
    const b=4*(i+j*N)
    for(let k=0;k<3;k++)raster.data[b+k]=pixels.data[p+k]*(1.18+.21*z)
    raster.data[b+3]=255
  }
  ctx.putImageData(raster,0,0)
  return out
}

export function eclipseRenderer(redraw) {
  const sun=new Image(),moon=new Image()
  let surface, key
  sun.onload=moon.onload=redraw
  sun.src=asset('solar/10-Ic.webp')
  moon.src=asset('textures/moon.jpg')
  return function paint(canvas,frame,solar,zoom) {
    const [ctx,w,h]=context(canvas)
    const r=Math.min(w,h)*.304*zoom
    if(!r)return
    const x=r*frame.offset*Math.cos(frame.angle),y=r*frame.offset*Math.sin(frame.angle)
    ctx.save()
    ctx.translate(w/2,h/2)
    if(solar){
      const darkness=frame.covered**8
      const limb=clamp((frame.covered-.93)/.07,0,1)
      ctx.globalAlpha=.84-.73*darkness
      glow(ctx,0,0,r*2.7,[[0,'#ffb34e'],[.36,'#ff8634ae'],[.52,'#ee6d2636'],[1,'#ff612100']])
      ctx.globalAlpha=1
      if(limb>0){
        ctx.globalAlpha=limb
        glow(ctx,0,0,r*2.2,[[0,'#ffffff'],[.45,'#e7f2ffdc'],[.57,'#abc8ef51'],[.8,'#8ebeff0c'],[1,'#a6dcff00']])
        ctx.save()
        ctx.scale(r,r)
        for(let i=0;i<780;i++){
          const a=i*TAU/780, k=.5+.3*Math.cos(a*2.5)+.1*Math.cos(a*13)+.1*Math.sin(a*71)
          const b=.98+k*(.8+.18*Math.cos(23*a))
          const g=ctx.createLinearGradient(0,.96,0,b)
          g.addColorStop(0,'#d7edff7a')
          g.addColorStop(1,'#d7edff00')
          ctx.save();ctx.rotate(a)
          ctx.lineWidth=.006; ctx.strokeStyle=g
          ctx.beginPath();ctx.moveTo(0,.97);ctx.lineTo(.09*k,b);ctx.stroke();ctx.restore()
        }
        ctx.restore()
        ctx.globalAlpha=1
      }
      circle(ctx,0,0,r,'#ffd57b')
      if(sun.naturalWidth){
        // HMI Ic, 10 May 2024. The limb radius is 1882.75 px at 4096 px.
        const size=r*4096/1882.75
        ctx.save()
        ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip()
        ctx.drawImage(sun,-size/2,-size*2048.5/4096,size,size)
        ctx.restore()
      }
      circle(ctx,x,y,r*frame.shadow,'#03060c')
      circle(ctx,x,y,r*frame.shadow,'#93b7e82d',true)
    }else{
      if(moon.naturalWidth){
        const loc=frame.elat.toFixed(0)+'/'+frame.elon.toFixed(0)
        if(loc!==key){surface=lunarSurface(moon,frame);key=loc}
      }
      ctx.save()
      ctx.rotate(frame.pole)
      if(surface)ctx.drawImage(surface,-r,-r,r*2,r*2)
      else circle(ctx,0,0,r,'#b3baca')
      ctx.restore()
      ctx.save()
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.clip()
      const k=frame.shadow/frame.pen
      ctx.globalCompositeOperation='multiply'
      glow(ctx,x,y,frame.pen*r,[[0,'#390b09'],[k*.6,'#933526'],[k*.86,'#bf5b36'],[k-.022,'#8e3b2b'],[k,'#703b35'],[k+.025,'#a49d98'],[k+.18,'#c7c2bf'],[1,'#ffffff']])
      ctx.restore()
    }
    // Local up is vertical. The shadow geometry remains inspectable after sunset.
    if(frame.alt*r/frame.radius<h/2){
      const lineY=clamp(r*frame.alt/frame.radius,-h/2,h/2)
      ctx.fillStyle='#04080f99';ctx.fillRect(-w/2,lineY,w,h/2-lineY)
      if(lineY>-h/2&&lineY<h/2) {
        ctx.fillStyle='#c9d8e398';ctx.fillRect(-w/2,lineY,w,1)
        ctx.font='12px "Manrope Variable"';ctx.fillText('Obzor',12-w/2,lineY-7)
      }
    }
    ctx.restore()
  }
}
