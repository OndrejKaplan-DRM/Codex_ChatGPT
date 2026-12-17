import { createElement, X, Play, Pause, Radio, Focus, Info, Orbit, RotateCcw, Move, ArrowDownToLine, Rocket, Crosshair, RefreshCw } from 'lucide'
import { lensRenderer } from './blackHoleRender.js'
import { observer, progressAt, radiusAt, horizon } from './blackHolePhysics.js'
import './blackHole.css'

const svg=(icon,size=18)=>createElement(icon,{'aria-hidden':'true',width:size,height:size,'stroke-width':1.7}).outerHTML
const button=(id,label,icon,text='',cls='')=>`<button class="${cls}" data-bh="${id}" title="${label}" aria-label="${label}">${svg(icon)}${text}</button>`
const fmt=(n,d=2)=>n.toLocaleString('cs-CZ',{maximumFractionDigits:d})
const clock=s=>{
  const ticks=Math.round(100*s)
  return [Math.floor(ticks/60/100),Math.floor(ticks/100)%60,ticks%100].map(n=>String(n).padStart(2,'0')).join(':').replace(/:(\d\d)$/,',$1')
}
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
const precise=n=>n>0 && n<.001?n.toExponential(2).replace('.',','):fmt(n,3)
const stages=[
  [12,'Start'],[3,'Okraj disku'],[1.5,'Fotonová sféra'],[1,'Horizont'],[.02,'Konec'],
]

function layout(){
  return `
    <canvas aria-label="Pohled do gravitační čočky. Tažením se rozhlížej, kolečkem měň přiblížení."></canvas>
    <div class="bh-shade"></div>
    <div class="bh-top">
      <div class="bh-name"><span>Model Sagittarius A*</span><h2>Poslední signál</h2></div>
      <div class="bh-switch" role="group" aria-label="Pozorovatel">
        ${button('fall','Volný pád',ArrowDownToLine,'Volný pád')}
        ${button('hover','Vznášení ve stejném poloměru',Rocket,'Vznášení')}
      </div>
      <div class="bh-tools">
        ${button('disk','Zobrazit nebo skrýt disk',Orbit)}
        ${button('center','Obnovit pohled',Focus)}
        ${button('info','Jak funguje model',Info)}
        ${button('exit','Zavřít simulaci',X)}
      </div>
    </div>
    <div class="bh-look">${button('turn','Otočit se o 180°',RefreshCw,'<span data-read="look"></span>')}</div>
    <p class="bh-fallback"  hidden>WebGL 2 není k dispozici. Pokus s vysílačem funguje i bez obrazu.</p>
    <div class="bh-deck">
      <div class="bh-copy">
        <span class="bh-label" data-read="stage"></span>
        <p data-read="caption"></p>
        <span class="bh-move">${svg(Move,14)} Tažením se rozhlédni</span>
      </div>
      <div class="bh-stats">
        <div><small>Poloměr</small><strong data-read="radius"></strong></div>
        <div><small data-read="timeLabel"></small><strong data-read="time"></strong></div>
        <div><small>Slapový rozdíl na 2 m</small><strong data-read="tide"></strong></div>
      </div>
      <div class="bh-comms">
        <div class="bh-label">${svg(Crosshair,15)} Cíl 1 až 2 %</div>
        <p role="status" data-read="receipt"></p>
        ${button('send','Vyslat signál',Radio,'Vyslat signál')}
      </div>
      <div class="bh-playback">
        ${button('play','Spustit pád',Play)}
        <div class="bh-track">
          <input type="range" min="0" max="1" step="0.0001" value="0" aria-label="Průběh pádu">
          ${stages.map(([r,s])=>`<button style="left:${progressAt(r)*100}%" data-place="${r}" title="${fmt(r)} Rₛ">${s}</button>`).join('')}
        </div>
        <button data-bh="rate" title="Rychlost přehrávání" aria-label="Rychlost přehrávání">1×</button>
      </div>
    </div>
    <aside class="bh-info" hidden>
      <div><h3>Co právě vidíš</h3>${button('back','Zpět k pokusu',X)}</div>
      <p>Nech loď volně padat z klidu ve 12 Rₛ. Pošli ven krátký radiální pulz. Cílem je, aby daleký přijímač naměřil pouhé jedno až dvě procenta vyslané frekvence. Pokus můžeš opakovat i posuvníkem. Čas přijetí běží od příjmu prvního pulzu ze startu.</p>
      <h4>Stejné místo, jiný pohled</h4>
      <p>Při vznášení se přepneš k jinému pozorovateli. Drží stálý poloměr díky tahu motorů. Porovnej velikost stínu i frekvenci s volným pádem. Pod fotonovou sférou při vznášení automaticky otočíme kameru ven. Ve směru k centru bys mohl mít před sebou jen tmu. Nad horizontem závisí rudý posuv na gravitaci i pohybu vysílače. Na horizontu už žádný motor vznášení neumožní.</p>
      <h4>Co měří přístroje</h4>
      <p>Rₛ je poloměr horizontu, zde asi 12,7 milionu km. Poloměr určuje obvod kružnice dělený 2π. Palubní čas je v minutách a sekundách od startu. Slapový rozdíl říká, jak moc se liší zrychlení dvou volně padajících bodů 2 m od sebe ve směru pádu.</p>
      <h4>Meze modelu</h4>
      <p>Hmotnost 4,30 milionu Sluncí vychází z měření drah hvězd týmem <a href="https://arxiv.org/abs/2112.07478" target="_blank" rel="noopener">GRAVITY / ESO</a>. Počítáme s černou dírou bez rotace i náboje. Ohyb světla vychází ze Schwarzschildovy geometrie. Obloha, barvy, záře i tenký disk od 3 do 10 Rₛ jsou ilustrace. Nejde o snímek skutečného objektu.</p>
      <p>Průběh je zpomalený v okolí horizontu a zrychlený na začátku. Záběr se automaticky rozšiřuje. Klávesou mezerník přehrávání zastavíš nebo obnovíš, šipkami se posuneš v pádu. Příjem signálu v dálce počítáme pro ideální přijímač bez omezení citlivosti.</p>
    </aside>`
}

function chapter(s,hover,atEnd){
  if(hover && s.r<1.5)return ['Vznášení pod fotonovou sférou','Ve směru ven uvidíš celou oblohu v jediném okně. Posuň se blíž k horizontu a sleduj, jak se okno zavírá.']
  if(hover)return ['Na tahu motorů','Zkus vyslat stejný pulz jako při pádu. Stojíš vůči centru, a tak k posuvu přispívá jen gravitace.']
  if(atEnd)return ['Konec modelu','Tady výpočet zastavujeme. Vrať se k horizontu a zkus poslat poslední zprávu ještě před ním.']
  if(s.r<.2)return ['Slapové síly','Nohy padají rychleji než hlava. Při polovičním poloměru je rozdíl zrychlení osmkrát větší.']
  if(s.r<1)return ['Uvnitř','Otoč se. Světlo zvenčí tě pořád může dostihnout. Tvoje odpověď už ven nedorazí.']
  if(s.r===1)return ['Horizont událostí','Žádná zeď, žádný náraz. I paprsek vyslaný přesně ven už zůstane na horizontu.']
  if(s.r<1.5)return ['Pod fotonovou sférou','Přepni na vznášení a sleduj stín. Vrať se do pádu ve stejném místě. Který pulz bude červenější?']
  if(s.r<=3)return ['Fotonová sféra','Na 1,5 Rₛ může světlo obíhat po kružnici. Stačí nepatrná odchylka a z této dráhy se vychýlí.']
  if(s.r<8)return ['Druhá strana disku','Světlý oblouk nad stínem je obraz vzdálené části disku. Její světlo se k tobě stáčí kolem černé díry.']
  return ['Pád z klidu','Spusť pád a načasuj poslední zprávu. Kdy ji vzdálená anténa zachytí na pouhém jednom až dvou procentech původní frekvence?']
}

export function createBlackHole(container,{onExit=()=>{}}={}){
  const root=document.createElement('section')
  root.className='bh-lab'
  root.hidden=true
  root.tabIndex=-1
  root.setAttribute('aria-label','Poslední signál')
  root.innerHTML=layout()
  container.append(root)
  const $=q=>root.querySelector(q)
  const btn=k=>$('[data-bh="'+k+'"]')
  const canvas=$('canvas'),slider=$('input'),panel=$('aside')
  const read=Object.fromEntries([...root.querySelectorAll('[data-read]')].map(e=>[e.dataset.read,e]))
  const set=(key,v)=>{ if(read[key].textContent!==v)read[key].textContent=v }
  const speeds=[1,2,4,.25,.5]
  let progress=0,playing=false,hover=false,disk=true,rate=0
  let turned=false,yaw=0,pitch=0,zoom=1,phase=0,drag=null
  let render,frame,last,dirty=true,lost=false
  const outward=s=>turned!==(hover && s.r<1.5)
  const current=()=>observer(radiusAt(progress),hover)
  function refresh(){
    if(progress>=horizon || radiusAt(progress)<=1)hover=false
    const s=current(), [title,caption]=chapter(s,hover,progress===1)
    const end=progress===1
    set('stage',title)
    set('caption',caption)
    set('look',outward(s)?'K centru':'Pohled ven')
    const near=Math.abs(s.r-1)<.00005 && s.r!==1
    set('radius',(near?(s.r>1?'> 1':'< 1'):fmt(s.r,4))+' Rₛ')
    set('timeLabel',hover?'Zrychlení motorů':'Palubní čas')
    set('time',hover?fmt(s.acceleration/1000,1)+' km/s²':clock(s.proper))
    set('tide',s.tidal<.1?fmt(s.tidal*1000,s.tidal<.001?5:3)+' mm/s²':fmt(s.tidal,2)+' m/s²')
    const play=btn('play')
    const label=playing?'Pozastavit':end?'Od začátku':'Spustit pád'
    if(play.dataset.label!==label){
      play.dataset.label=label
      play.setAttribute('aria-label',label)
      play.title=label
      play.innerHTML=svg(playing?Pause:end?RotateCcw:Play,21)
    }
    btn('hover').disabled=s.r<=1
    btn('hover').setAttribute('aria-pressed',String(hover))
    btn('fall').setAttribute('aria-pressed',String(!hover))
    btn('disk').setAttribute('aria-pressed',String(disk))
    slider.value=progress
    slider.setAttribute('aria-valuetext',read.radius.textContent)
    slider.style.setProperty('--pos',progress*100+'%')
    dirty=true
  }
  function seek(p){
    playing=false
    progress=clamp(Number(p)||0,0,1)
    refresh()
  }
  function toggle(){
    if(progress>=1)progress=0
    hover=false
    playing=!playing
    refresh()
  }
  function transmit(){
    playing=false
    refresh()
    const s=current(),f=s.frequency*100
    const success=f>=1 && f<=2
    const message=f===0?'Bez spojení. Vrať se před horizont.':[
      success?'Zásah!':f>2?'Zkus blíž.':'Zkus dál.',
      (hover?'Vznášení':'Pád')+' · '+read.radius.textContent+' → '+precise(f)+' %.',
      hover?'':'Příjem '+clock(s.receive)+'.'
    ].join(' ')
    read.receipt.dataset.success=String(success)
    set('receipt',message)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('.bh-comms').animate([{opacity:.55},{opacity:1}],{duration:380})
  }
  function toggleInfo(){
    panel.hidden=!panel.hidden
    if(!panel.hidden){playing=false;refresh();btn('back').focus()}
    else btn('info').focus()
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.dataset.place)seek(progressAt(Number(button.dataset.place)))
    switch(button.dataset.bh){
      case 'play': toggle();break
      case 'send': transmit();break
      case 'disk': disk=!disk;refresh();break
      case 'turn': turned=!turned;yaw=pitch=0;refresh();break
      case 'center': turned=false;yaw=pitch=0;zoom=1;dirty=true;break
      case 'rate': rate=(rate+1)%speeds.length;button.textContent=fmt(speeds[rate])+'×';break
      case 'hover':
      case 'fall': hover=button.dataset.bh==='hover';turned=false;yaw=pitch=0;seek(progress);break
      case 'exit': hide();onExit();break
      case 'back':
      case 'info': toggleInfo()
    }
  })
  root.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.key==='Escape'){
      e.preventDefault()
      if(!panel.hidden)toggleInfo()
      else {hide();onExit()}
    } else if(!panel.hidden)return
    else if(e.code==='Space' && !e.target.closest('button')){
      e.preventDefault()
      if(!e.repeat)toggle()
    } else if(['ArrowRight','ArrowLeft'].includes(e.key) && e.target!==slider){
      e.preventDefault()
      seek(progress+(e.key==='ArrowRight'?1:-1)*(e.shiftKey ? .0005 : .005))
    }
  })
  slider.addEventListener('input',()=>seek(slider.value))
  canvas.addEventListener('pointerdown',e=>{
    if(!panel.hidden){toggleInfo();return}
    canvas.setPointerCapture(e.pointerId)
    drag=e
    root.focus({preventScroll:true})
  })
  canvas.addEventListener('pointermove',e=>{
    if(drag?.pointerId!==e.pointerId)return
    yaw-=(e.clientX-drag.clientX)*.006/zoom
    pitch=clamp(pitch+(e.clientY-drag.clientY)*.006/zoom,-Math.PI/2,Math.PI/2)
    drag=e
    dirty=true
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.5,4)
    dirty=true
  },{passive:false})
  function initialize(){
    try{render=lensRenderer(canvas)}
    catch(error){console.warn('Čočka WebGL',error);render=null}
    $('.bh-fallback').hidden=!!render
    dirty=true
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    lost=true
    $('.bh-fallback').hidden=false
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false
    initialize()
  })
  const resize=new ResizeObserver(()=>{dirty=true})
  resize.observe(canvas)
  function loop(now){
    const dt=Math.max(0,Math.min(.2,(now-last)/1000))
    last=now
    if(playing){
      progress=Math.min(1,progress+dt*speeds[rate]/60)
      phase+=dt*speeds[rate]*.33
      if(progress>=1)playing=false
      refresh()
    }
    if(dirty && render && !lost && render.ready()){
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(w>0 && h>0){
        const scale=Math.min(devicePixelRatio,Math.sqrt((render.slow?880000:3300000)/(w*h)))
        const width=Math.round(w*scale),height=Math.round(h*scale)
        if(canvas.width!==width || canvas.height!==height){
          canvas.width=width
          canvas.height=height
        }
        const scene=Math.min(width*.76,height)
        const s=current()
        const focus=scene*zoom*1.51/(1+Math.log(12/s.r)*.69)
        render.draw(s,{x:width/2,y:height*(w<690 ? .393 : .43),focus,yaw:yaw+(outward(s)?Math.PI:0),pitch,tilt:.175,disk,phase})
        dirty=false
      }
    }
    frame=requestAnimationFrame(loop)
  }
  function show(){
    if(!root.hidden)return
    root.hidden=false
    root.focus({preventScroll:true})
    if(render===undefined)initialize()
    refresh()
    last=performance.now()
    frame=requestAnimationFrame(loop)
  }
  function hide(){
    playing=false
    panel.hidden=true
    root.hidden=true
    drag=null
    cancelAnimationFrame(frame)
  }
  function destroy(){
    hide()
    resize.disconnect()
    render?.destroy()
    root.remove()
  }
  set('receipt','Po vyslání se pád pozastaví. Pokus můžeš opakovat.')
  function guide(){
    disk=true
    turned=hover=false
    zoom=1
    yaw=pitch=0
    seek(0)
  }
  return {show,hide,seek,guide,destroy}
}
