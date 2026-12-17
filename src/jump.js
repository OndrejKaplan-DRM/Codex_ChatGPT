import { solveJump, BENNU } from './ballistics.js'
import { asset } from './assets.js'
import { shapeGeometry } from './shapes.js'
import { createElement, X, RotateCcw, ArrowLeftRight, Plus, Minus, Play, Pause, Target, BookOpen } from 'lucide'
import './jump.css'

const svg=i=>createElement(i,{'aria-hidden':'true',width:18,height:18,'stroke-width':1.7}).outerHTML
const btn=(id,label,content,cl='')=>`<button data-j="${id}" title="${label}" aria-label="${label}" class="${cl}">${content}</button>`
const num=(v,n=1)=>v.toLocaleString('cs-CZ',{maximumFractionDigits:n})
const duration=t=>t>=3600?Math.floor(t/3600)+' h '+Math.floor(t%3600/60)+' min':Math.floor(t/60)+' min '+Math.floor(t%60)+' s'
const outcome={impact:'Návrat',orbit:'Oběžná dráha',escape:'Únik'}
const PI=Math.PI, TAU=2*PI
const accent='#8eeaff', other='#ffc485'
const input=(id,label,min,max,step,v)=>`<label class="j-param"><span>${label}<output></output></span><input aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-j="${id}"></label>`

// Orthographic view of the pole. Only the UV field comes from the NASA
// mesh. The collision surface and its outline use the same reference sphere.
async function rock(){
  const img=new Image()
  img.src=asset('textures/bennu.jpg')
  await img.decode()
  function layer(width,height){
    const c=document.createElement('canvas')
    c.width=width;c.height=height
    return c.getContext('2d',{willReadFrequently:true})
  }
  const src=layer(img.width,img.height)
  src.drawImage(img,0,0)
  const {data:tex}=src.getImageData(0,0,img.width,img.height)
  const n=900, target=layer(n,n), out=target.createImageData(n,n)
  const {positions:p,uv,indices}=shapeGeometry('bennu')
  const points=[]
  for(let i=0;i<p.length;i+=3){
    const r=Math.hypot(p[i],p[i+1],p[i+2])
    points.push([(1+p[i]/r)*n/2,(1+p[i+2]/r)*n/2,p[i+1]/r,uv[i/3*2],uv[i/3*2+1]])
  }
  for(let i=0;i<indices.length;i+=3){
    const [a,b,c]=[points[indices[i]],points[indices[i+1]],points[indices[i+2]]]
    if(a[2]+b[2]+c[2]<0)continue
    const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if(!det)continue
    for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<Math.min(n,Math.max(a[1],b[1],c[1]));y++){
      for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<Math.min(n,Math.max(a[0],b[0],c[0]));x++){
        const s=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det
        const t=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det
        const u=1-s-t
        if(Math.min(s,t,u)<-.001)continue
        const tx=Math.min(img.width-1,Math.floor(Math.abs(a[3]*s+b[3]*t+c[3]*u)*img.width))
        const ty=Math.min(img.height-1,Math.floor(Math.abs(a[4]*s+b[4]*t+c[4]*u)*img.height))
        const o=4*(y*n+x), j=4*(ty*img.width+tx)
        for(let l=0;l<3;l++)out.data[o+l]=tex[j+l]*1.18
        out.data[o+3]=255
      }
    }
  }
  target.putImageData(out,0,0)
  return target.canvas
}
export function createJump(el,{onExit}){
  el.innerHTML=`
    <div class="j-nav">${btn('exit','Zpět',svg(X))}<strong>ORBITA</strong> <span> / </span> Laboratoř <i></i>${btn('help','Fyzika a zdroje',svg(BookOpen)+'<span>Jak to funguje</span>')}</div>
    <div class="j-wrap">
      <div class="j-form">
        <div class="j-tag">101955 · BENNU</div>
        <h1>Skok na Bennu</h1>
        <p class="j-intro">Stačí stejný odraz na útěk oběma směry? Změň směr a sleduj, kam tě odnese rotace.</p>
        <div class="j-modes">${btn('lab','Vlastní let','Experiment')}${btn('goal','Zasáhni maják',svg(Target)+' Výzva')}</div>
        <div class="j-panel">
          ${input('speed','Rychlost odrazu',0,35,.1,15)}
          ${input('angle','Úhel nad obzorem',0,90,1,30)}
          ${input('height','Výška plošiny',0,100,1,2)}
          <div class="j-modes">${btn('east','Po rotaci','Po rotaci')}${btn('west','Proti rotaci','Proti rotaci')}</div>
          <div class="j-switch"><label><input type="checkbox" checked data-j="spin"> Rotace</label><label><input type="checkbox" checked data-j="twin"> Obě dráhy</label></div>
          <div class="j-actions">${btn('launch','Odrazit',svg(Play)+' Odrazit','j-primary')}${btn('reverse','Obrátit směr',svg(ArrowLeftRight))}${btn('reset','Původní nastavení',svg(RotateCcw))}</div>
        </div>
      </div>
      <div class="j-view">
        <div class="j-top"><div class="j-modes">${btn('space','Inerciální soustava','Z vesmíru')}${btn('ground','Soustava rotující s tělesem','S povrchem')}</div><div>${btn('minus','Oddálit',svg(Minus))}${btn('plus','Přiblížit',svg(Plus))}</div></div>
        <div class="j-space"><canvas aria-label="Pohled shora na obě dráhy v rovině rovníku Bennu"></canvas></div>
        <div class="j-meter"></div>
        <div class="j-clock">${btn('play','Přehrát nebo pozastavit',svg(Play))}<input data-j="time" type="range" aria-label="Čas od odrazu" min="0" max="1" step=".0001" value="0"><output></output></div>
        <div class="j-result" aria-live="polite"></div>
      </div>
    </div>
    <dialog class="j-help">${btn('close','Zavřít',svg(X),'close round')}<h2>Kdo ti přidal rychlost?</h2>
      <p>Na rovníku Bennu se už před odrazem pohybuješ se zemí pod nohama. Vesmír měří součet téhle rychlosti a odrazu. Po rotaci získáš náskok, opačným směrem jej nejdřív smažeš. Vypni rotaci a zkus oba pokusy znovu.</p>
      <h3>Jak se udržet na oběžné dráze</h3>
      <p>Zvol plošinu 15 m, úhel 0°, rychlost 3,8 cm/s po rotaci. Po jednom oběhu se vrátíš na původní místo v prostoru. Plošina mezitím ujede. Přepni na pohled s povrchem a sleduj rozdíl.</p>
      <h3>Kde končí model</h3>
      <p>Počítáme přesný kuželosečkový pohyb v centrálním poli koule. Výška plošiny se měří od rovníku. Návrat znamená protnutí povrchu, tečnou dráhu považujeme za mezní oběžnou. Únik nastane při nezáporné měrné energii. U dlouhých letů ukazujeme jen začátek. Animace zrychluje čas rovnoměrně.</p>
      <p>Skutečný Bennu je nepravidelný. Nerovnosti, nepravidelné gravitační pole, vliv Slunce, plošinu po vzletu a další překážky zanedbáváme. Povrch je textura <a href="https://science.nasa.gov/resource/bennu-3d-model/" target="_blank" rel="noopener">modelu NASA VTAD</a> přenesená na kouli. Maják je herní cíl.</p>
      <p><a href="https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=101955&amp;phys-par=1" target="_blank" rel="noopener">JPL SBDB</a> uvádí průměr 484,44 m, gravitační parametr 4,8904 m³/s² a periodu 4,296061 h. V modelu bereme tuto periodu jako konstantní.</p>
    </dialog>`
  const $=s=>el.querySelector(s), control=k=>$('[data-j="'+k+'"]')
  const canvas=$('canvas'), ctx=canvas.getContext('2d'), help=$('dialog')
  let image, active=false,playing=false,ground=false,sign=1,goal=false,time=0,last=0,zoom=1,turn=0
  let tracks,paths,limit,predicted=false,raf=0,drag,attempt=0,target=-70
  const mark=(k,on)=>control(k).setAttribute('aria-pressed',String(on))
  const value=k=>+control(k).value
  const check=k=>control(k).checked
  const deg=x=>x*180/PI
  const abbrev=(n)=>num(n,0)+'°'
  const setPlaying=on=>{
    playing=on
    last=performance.now()
    control('play').innerHTML=svg(on?Pause:Play)
    control('launch').innerHTML=svg(on?Pause:Play)+(on?' Pauza':time>0&&time<limit?' Pokračovat':' Odrazit')
    if(on)run()
  }
  function report(){
    const a=tracks[0],b=tracks[1]
    const main=goal&&!predicted?'Kam dopadneš?':outcome[a.outcome]
    const landing=a.outcome==='impact'?duration(a.finish.t)+' · '+abbrev(Math.abs(deg(a.longitude)))+(a.longitude<0?' proti rotaci':' po rotaci'):a.outcome==='orbit'?'Oběh '+duration(a.period):'Přebytek energie '+num(a.energy*1000,2)+' mJ/kg'
    let note=a.cropped?'Zobrazen let do osminásobku výchozího poloměru.':''
    if(goal&&predicted){
      const error=Math.abs((deg(a.longitude)-target+540)%360-180)
      note=a.longitude===null?'Bez dopadu. Uprav rychlost.':(error<=4?'Zásah! ':'Minul jsi. ')+'Od středu '+num(error*PI*BENNU.radius/180)+' m · Pokus '+attempt
    }else if(goal)note='Maják je '+abbrev(Math.abs(target))+' proti rotaci. Tolerance ±4°.'
    else if(!check('spin'))note='Bez rotace mají obě dráhy stejnou energii.'
    else if(a.outcome!==b.outcome)note='Opačný směr → '+outcome[b.outcome].toLowerCase()+'. Zkus vypnout rotaci.'
    else if(!note)note='Mez úniku pro zvolený úhel a směr je '+num(a.threshold*100,2)+' cm/s.'
    $('.j-result').innerHTML=`<div><b>${main}</b><span>${goal&&!predicted?'Zvol parametry a odraz se.':landing}</span></div><p>${note}</p>`
  }
  function recalc(){
    time=0;predicted=false
    tracks=[sign,-sign].map(s=>solveJump({speed:value('speed')/100,height:value('height'),angle:value('angle'),spin:check('spin'),sign:s}))
    limit=Math.max(1,tracks[0].duration)
    setPlaying(false)
    for(const [k,v] of [['speed',num(value('speed'))+' cm/s'],['height',value('height')+' m'],['angle',value('angle')+'°']])control(k).parentElement.querySelector('output').textContent=v
    for(const [k,on] of [['goal',goal],['lab',!goal],['east',sign===1],['west',sign===-1]])mark(k,on)
    control('twin').disabled=goal
    control('time').disabled=goal
    control('play').disabled=goal
    $('.j-intro').textContent=goal?'Dopadni do vyznačeného pásma u majáku. Změň rychlost nebo úhel. Výsledek poznáš po dopadu.':'Stačí stejný odraz na útěk oběma směry? Změň směr a sleduj, kam tě odnese rotace.'
    cache();report();paint()
  }
  function cache(){
    mark('space',!ground);mark('ground',ground)
    paths=tracks.map(a=>Array.from({length:361},(_,i)=>a.at(a.duration*i/360,ground)))
  }
  function paint(){
    if(!active)return
    const dpr=Math.min(devicePixelRatio,2),w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
    const a=tracks[0],r=Math.min(w*.211,h*.29)*zoom,x=w*.5,y=h*.535
    const phase=ground?0:time*a.omega
    const point=(angle,d)=>[x+Math.sin(angle+turn)*d,y-Math.cos(angle+turn)*d]
    const project=p=>point(Math.atan2(p.y,p.x),p.r*r/a.R)
    const text=(s,X,Y,c='#c8d7e9',align='center')=>{
      ctx.font='12px "IBM Plex Mono",monospace';ctx.textAlign=align;ctx.fillStyle=c
      ctx.shadowColor='#030912';ctx.shadowBlur=6;ctx.fillText(s,X,Y);ctx.shadowBlur=0
    }
    function dot(X,Y,c,s){
      ctx.beginPath();ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=s*2.7
      ctx.arc(X,Y,s,0,TAU);ctx.fill();ctx.shadowBlur=0
    }
    ctx.strokeStyle='#adcfef30';ctx.lineWidth=1
    for(let i=2;i<12;i++){
      ctx.beginPath();ctx.arc(x,y,r*i,0,TAU);ctx.stroke()
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(phase+turn)
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle='#414352';ctx.fill()
    ctx.save();ctx.clip()
    if(image)ctx.drawImage(image,-r,-r,r*2,r*2)
    ctx.restore()
    ctx.rotate(-phase-turn)
    const shade=ctx.createRadialGradient(-r*.57,-r*.55,0,-r*.43,-r*.46,r*1.52)
    shade.addColorStop(0,'#ffecce24');shade.addColorStop(.38,'#88765a0e');shade.addColorStop(.59,'#11192363');shade.addColorStop(.8,'#040813f7');shade.addColorStop(1,'#111c31')
    ctx.fillStyle=shade;ctx.fill()
    ctx.strokeStyle='#ccdeff44';ctx.stroke()
    ctx.restore()
    for(let n=0;n<36;n++){
      const p=phase+n*PI/18
      ctx.beginPath();ctx.moveTo(...point(p,r+3));ctx.lineTo(...point(p,r+(n%3===0?11:6)))
      ctx.strokeStyle=n===0?'white':'#d7e0f47a';ctx.stroke()
    }
    if(goal){
      ctx.beginPath();ctx.arc(x,y,r+3,turn+phase+(target-4)*PI/180-PI/2,turn+phase+(target+4)*PI/180-PI/2)
      ctx.lineWidth=8;ctx.strokeStyle='#71f8a6';ctx.stroke()
      const [tx,ty]=point(phase+target*PI/180,r+24)
      text('MAJÁK',tx,ty,'#71f8a6')
    }
    const start=point(phase,r)
    dot(...start,'#fff',3.3)
    const [sx,sy]=point(phase,r+24)
    text('0°',sx,sy+4,'#fff')
    for(let i=1;i>=0;i--){
      if(i&&(!check('twin')||goal))continue
      const t=tracks[i], col=i?other:accent
      const f=t.duration?Math.min(time/t.duration,1):1
      const pos=t.at(time,ground)
      const trail=(full)=>{
        ctx.beginPath()
        paths[i].forEach((p,k)=>{
          if(full||k/360<=f)ctx.lineTo(...project(p))
        })
        if(!full)ctx.lineTo(...project(pos))
        ctx.setLineDash(full?[3,5]:[]);ctx.strokeStyle=col+(full?'ab':'ff');ctx.lineWidth=full?1.4:i?1.5:2.4;ctx.stroke()
        ctx.setLineDash([])
      }
      if(!goal)trail(true)
      trail(false)
      const landed=t.outcome==='impact'&&!t.cropped&&time>t.duration
      const [px,py]=landed?point(t.longitude+phase,r):project(pos)
      dot(px,py,col,i?4:5)
      const [lx,ly]=project(paths[i][100])
      if(!goal&&ly>15&&ly<h-12&&lx>40&&lx<w-40&&Math.hypot(lx-x,ly-y)>r+18)text((i?-sign:sign)===1?'PO ROTACI':'PROTI ROTACI',lx,ly-10,col)
    }
    const p=a.at(time),height=Math.max(0,p.r-a.R)
    const markLength=10**Math.floor(Math.log10(95*a.R/r))
    ctx.fillStyle='#b8c5d6';ctx.fillRect(15,h-12,r*markLength/a.R,1)
    text(markLength+' m',15,h-21,'#b8c5d6','left')
    $('.j-meter').innerHTML=`<span>Výška <b>${num(height)} m</b></span><span>Rychlost v prostoru <b>${num(p.speed*100)} cm/s</b></span><span>Mez úniku v místě <b>${num(Math.sqrt(2*BENNU.mu/p.r)*100)} cm/s</b></span>`
    control('time').value=time/limit
    $('.j-clock output').textContent=duration(time)
  }
  function run(){
    cancelAnimationFrame(raf)
    if(!playing||!active)return
    raf=requestAnimationFrame(t=>{
      time=Math.min(limit,time+Math.min(.2,(t-last)/1000)*limit/(goal?6:15))
      last=t
      if(time>=limit){setPlaying(false);predicted=true;report()}
      paint();run()
    })
  }
  function play(){
    if(time>=limit||!time){time=0;if(goal){attempt++;predicted=false;report()}}
    if(!playing&&matchMedia('(max-width:820px)').matches)el.scrollTo({top:0,behavior:'smooth'})
    setPlaying(!playing)
  }
  function scale(f){zoom=Math.max(.16,Math.min(3,zoom*f));paint()}
  function reset(){
    sign=1;zoom=1;turn=0;ground=false
    control('speed').value=15;control('angle').value=30;control('height').value=2
    control('spin').checked=control('twin').checked=true
    recalc()
  }
  const actions={
    exit:onExit,plus:()=>scale(1.33),minus:()=>scale(1/1.33),
    east:()=>{sign=1;recalc()},west:()=>{sign=-1;recalc()},
    help:()=>{setPlaying(false);help.showModal()},close:()=>help.close(),
    reverse:()=>{sign*=-1;recalc();play()},
    reset,launch:play,play,goal:()=>{goal=true;attempt=0;target=-[45,60,90,110,140][Math.floor(Math.random()*5)];reset()},
    lab:()=>{goal=false;reset()},
    space:()=>{ground=false;cache();paint()},ground:()=>{ground=true;cache();paint()}
  }
  el.addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.j;if(k)actions[k]()})
  el.addEventListener('input',e=>{
    if(e.target===control('time')){setPlaying(false);time=limit*value('time');paint()}
    else recalc()
  })
  canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX}
  canvas.onpointermove=e=>{if(drag!==undefined){turn+=(e.clientX-drag)*.009;drag=e.clientX;paint()}}
  canvas.onlostpointercapture=()=>drag=undefined
  canvas.ondblclick=()=>{turn=0;zoom=1;paint()}
  new ResizeObserver(paint).observe(canvas)
  rock().then(img=>{image=img;paint()}).catch(()=>{})
  return {
    show(){active=true;goal=false;el.scrollTop=0;reset()},
    hide(){active=false;setPlaying(false);help.close()},
    configure(direction,relative){
      if(sign!==direction){sign=direction;recalc()}
      if(ground!==relative){ground=relative;cache()}
    },
    seek(t){if(playing)setPlaying(false);time=t*limit;paint()}
  }
}
