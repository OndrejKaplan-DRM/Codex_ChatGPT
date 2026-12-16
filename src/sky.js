export function sky(canvas) {
  function draw() {
    const w=innerWidth, h=innerHeight, scale=Math.min(2,devicePixelRatio)
    canvas.width=w*scale
    canvas.height=h*scale
    const ctx=canvas.getContext('2d')
    ctx.scale(scale,scale)
    let seed=5
    function random() {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    }
    function star(x,y,r,alpha,shade){
      ctx.globalAlpha=alpha
      if(r>.94){
        const halo=ctx.createRadialGradient(x,y,0,x,y,9*r)
        halo.addColorStop(0,'rgba('+shade+',.7)')
        halo.addColorStop(.21,'rgba(115,170,255,.19)')
        halo.addColorStop(1,'rgba(84,127,255,0)')
        ctx.fillStyle=halo
        ctx.fillRect(x-9*r,y-9*r,18*r,18*r)
      }
      ctx.fillStyle='rgb('+shade+')'
      ctx.beginPath()
      ctx.arc(x,y,r,0,Math.PI*2)
      ctx.fill()
      if(r>1.3){
        ctx.globalAlpha=alpha*.46
        ctx.fillRect(x-.28,y-r*3,.56,r*6)
        ctx.fillRect(x-r*3,y-.28,r*6,.56)
      }
    }
    for(let i=0;i<w*h/255;i++) {
      const x=random()*w,y=random()*h
      const strength=random()
      const a=(.205+random()*.66)*(.48+.52*Math.min(1,x/w*1.9))
      const r=.31+Math.pow(strength,6)*.52+(strength>.994?.71:0)
      const shade=random()>.79?'159,197,255':random()>.91?'255,209,146':'230,240,255'
      star(x,y,r,a,shade)
    }
    for(let i=0;i<w*h/370;i++){
      const u=random(),v=1.1-.88*u+(random()+random()+random()-1.5)*.216
      star(w*u,h*v,.2+.39*random(),(.08+.45*random())*u,'220,226,255')
    }
  }
  draw()
  let pending
  window.addEventListener('resize',()=>{clearTimeout(pending);pending=setTimeout(draw,120)})
}

// A short parallax transition, centred on the destination. The streaks are
// painted once so the compositor can move them independently of WebGL.
export function flyThrough(element, direction){
  const sky=document.querySelector('#stars')
  const box=element.getBoundingClientRect()
  const x=box.left+box.width*.5, y=box.top+box.height*.485
  const origin=x+'px '+y+'px'
  sky.style.transformOrigin=origin
  sky.getAnimations().forEach(a=>a.cancel())
  sky.animate([
    {transform:'scale(1)'},
    {transform:'scale(1.12)',opacity:.46,offset:.29},
    {transform:'scale(1)',opacity:1}
  ],{duration:980,easing:'ease-in-out'})
  document.querySelector('#streaks')?.remove()
  const streaks=document.createElement('canvas')
  streaks.id='streaks'
  streaks.setAttribute('aria-hidden','true')
  streaks.width=innerWidth
  streaks.height=innerHeight
  const ctx=streaks.getContext('2d')
  for(let i=0;i<650;i++){
    const a=Math.random()*innerWidth, b=Math.random()*innerHeight
    const stretch=.016+Math.random()**3*.063
    const tx=a-(a-x)*stretch, ty=b-(b-y)*stretch
    const c=ctx.createLinearGradient(tx,ty,a,b)
    c.addColorStop(0,'rgba(100,160,255,0)')
    c.addColorStop(1,'rgba(220,237,255,'+(.085+Math.random()*.58)+')')
    ctx.lineWidth=.25+Math.random()*.85
    ctx.strokeStyle=c
    ctx.beginPath()
    ctx.moveTo(tx,ty)
    ctx.lineTo(a,b)
    ctx.stroke()
  }
  sky.after(streaks)
  streaks.style.transformOrigin=origin
  streaks.animate([
    {transform:'scale(.64)',opacity:0},
    {transform:'scale(1)',opacity:.85,offset:.4},
    {transform:'scale(1.68)',opacity:0}
  ],{duration:740,easing:'cubic-bezier(.27,.49,.5,1)',direction:direction<0?'reverse':'normal'}).onfinish=()=>streaks.remove()
}
