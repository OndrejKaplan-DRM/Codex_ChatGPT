import { asset } from './assets.js'
import { glRenderer, initialAngles } from './renderer.js'
import { worlds as bodies } from './worlds.js'

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

export function createViewer(container, onZoom) {
  const view=container.querySelector('.world')
  const canvas=view.querySelector('canvas'), still=view.querySelector('img')
  let gl, selected=6, textures, request=0
  let zoom=1, angles=[], running=true, active=true, velocity=0, tiltVelocity=0
  let tracking=false, lastInput=0, lastDraw=0, frame, lastTime=0, tourTime=null
  const pointers=new Map()
  function init() {
    try { gl=glRenderer(canvas) } catch { gl=null }
    container.classList.toggle('static',!gl)
  }
  init()
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    gl=null
    textures=null
    container.classList.add('static')
    schedule()
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    init()
    select(selected)
  })
  let radius=1, radiusPx=1
  function resize(){
    const width=container.clientWidth, height=container.clientHeight
    if(!width||!height)return
    const saturn=selected===6
    const phone=matchMedia('(max-width:760px), (max-aspect-ratio:4/5)').matches && innerHeight>555
    const widthLimit=saturn?.221:selected===7?.277:.338
    const heightLimit=saturn?.389:selected===7?.218:selected===0?.37:phone?.428:.415
    radius=Math.min(width*widthLimit,height*heightLimit)
    // Keep the viewport fixed while dollying in. The lens fades its outer edge.
    const w=width*1.024, h=height*1.03
    const fastDpr=Math.min(devicePixelRatio*1.5,2,1680/Math.max(w,h))
    const budget=(saturn && tourTime===null ? 970000 : 410000)
    const dpr=gl?.software ? Math.min(fastDpr,Math.sqrt(budget/(w*h))) : fastDpr
    view.style.width=w+'px'
    view.style.height=h+'px'
    if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr)
    if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr)
    radiusPx=canvas.width*radius/w
    lastDraw=-Infinity
    still.style.width=radius*(saturn?2200/480:selected===7?2500/560:1360/560)+'px'
    schedule()
  }
  new ResizeObserver(resize).observe(container)
  function draw(t) {
    frame=0
    if(!active)return
    const dt=clamp((t-lastTime)*.001,0,.085)
    lastTime=t
    const animated=running&&gl&&textures&&!reduced.matches&&!tracking
    const inertia=Math.abs(velocity)>.0005 || Math.abs(tiltVelocity)>.09
    if(!tracking && (animated||inertia)) {
      if(animated && t-lastInput>1100) angles[2]-=Math.sign(bodies[selected].rotation)*dt*.005
      angles[2]+=velocity*dt
      angles[1]=clamp(angles[1]+tiltVelocity*dt,-88,88)
      const decay=Math.exp(-dt*5.7)
      velocity*=decay
      tiltVelocity*=decay
    }
    let factor=zoom
    let pose=angles
    if(tourTime!==null && !reduced.matches) {
      factor*=selected===6 ? .825+.14*tourTime : .85+.22*tourTime
      pose=[angles[0],angles[1]+(selected===6?-15.75:8)*Math.sin(tourTime*Math.PI),angles[2]]
    }
    const showModel=gl&&textures
    // Never queue a second software frame while the previous draw is busy.
    const interval=gl?.software ? (tracking||inertia?45:selected===6 && tourTime===null?560:175) : 33
    const due = !animated&&!tracking&&!inertia || t-lastDraw>=interval || (!gl?.software && (tracking||inertia))
    if(showModel && due && gl.ready()){
      gl.draw(selected,textures,radiusPx*factor,pose)
      lastDraw=t
    }
    const ready=!!showModel && Number.isFinite(lastDraw)
    canvas.hidden=!ready
    still.hidden=ready
    still.style.transform='translate(-50%, -50%) scale('+factor+')'
    if(animated || inertia || tracking || (showModel && due && lastDraw!==t)) schedule()
  }
  function schedule(){
    if(!frame && active)frame=requestAnimationFrame(draw)
  }
  function magnify(target){
    zoom=clamp(target,.48,2.4)
    lastDraw=-Infinity
    onZoom(zoom)
    container.classList.toggle('magnified',zoom>1.12)
    schedule()
  }
  function reset(){
    velocity=tiltVelocity=0
    angles=[...initialAngles[selected]]
    lastInput=performance.now()
    lastDraw=-Infinity
    magnify(1)
  }
  async function select(index,dir=0){
    const token=++request
    selected=index
    textures=null
    still.src=asset('stills/'+bodies[index].id+'.webp')
    canvas.hidden=true
    still.hidden=false
    reset()
    resize()
    view.getAnimations().forEach(a=>a.cancel())
    if(dir&&!reduced.matches) {
      view.animate([
        {opacity:0,translate:(-50+dir*27)+'% -50%',scale:'.42',filter:'blur(8px)'},
        {opacity:1,translate:'-50% -50%',scale:'1',filter:'blur(0px)'}
      ],{duration:880,easing:'cubic-bezier(.16,.76,.21,1)'})
    }
    if(!gl)return
    try {
      const tex=await gl.load(index)
      if(token!==request)return
      textures=tex
      lastDraw=-Infinity
      container.classList.remove('static')
    } catch { if(token===request)container.classList.add('static') }
    schedule()
  }
  function adjust(dx,dy){
    const theta=angles[0]*Math.PI/180
    angles[2]-=(dx*Math.cos(theta)-dy*Math.sin(theta))/(radius*zoom*5.7)
    angles[1]=clamp(angles[1]+(dy*Math.cos(theta)+dx*Math.sin(theta))*50/(radius*zoom),-88,88)
    lastInput=performance.now()
    schedule()
  }
  function span(){
    const [a,b]=[...pointers.values()]
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  container.addEventListener('pointerdown', e=>{
    if(e.button!==0||e.target.closest('button'))return
    if(!gl&&e.pointerType==='mouse')return
    container.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp})
    tracking=true
    velocity=tiltVelocity=0
    container.classList.add('dragging')
  })
  container.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return
    const prev=pointers.get(e.pointerId)
    const len=pointers.size===2?span():0
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp})
    if(len>0){
      magnify(zoom*span()/len)
      return
    }
    const old=[...angles]
    adjust(e.clientX-prev.x,e.clientY-prev.y)
    const dt=clamp(e.timeStamp-prev.t,12,100)/1000
    velocity=clamp((angles[2]-old[2])/dt,-.4,.4)
    tiltVelocity=clamp((angles[1]-old[1])/dt,-75,75)
  })
  container.addEventListener('lostpointercapture',e=>{
    pointers.delete(e.pointerId)
    if(pointers.size)return
    tracking=false
    container.classList.remove('dragging')
    if(performance.now()-lastInput>80||reduced.matches) velocity=tiltVelocity=0
    schedule()
  })
  container.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||e.target.closest('button'))return
    e.preventDefault()
    magnify(zoom*Math.exp(-e.deltaY*(e.deltaMode?.04:.00135)))
  },{passive:false})
  container.addEventListener('dblclick',e=>{ if(!e.target.closest('button'))reset() })
  return {select,reset,adjust,
    zoomBy:delta=>magnify(zoom*delta),
    show:v=>{active=v;if(v){resize();schedule()}},
    play:v=>{running=v;schedule()},
    tour:v=>{
      const changed=(tourTime===null)!==(v===null)
      tourTime=v
      if(changed)resize()
      if(v!==null && !reduced.matches)schedule()
    },
  }
}
