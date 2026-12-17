import { createElement, MapPin, Orbit, Eclipse, Stars, Clock, Play, Pause, LocateFixed, Plus, Minus, ChevronLeft, ChevronRight, RotateCw, ArrowUpRight, Search } from 'lucide'
import { DAY, MIN, DEG, clamp, observer, horizonRotation, targets, starCoordinates, apparent, light, crossings, eclipseAfter, adjacentEclipse, eclipseFrame, shadowRoute, movingStar, yearsFromJ2000 } from './observatoryPhysics.js'
import { skyNames, skyStars, paintSky, eclipseRenderer } from './observatoryRender.js'
import './observatory.css'

const places = [
  ['Praha', 50.0755, 14.4378], ['Burgos', 42.3439, -3.6969], ['Oviedo', 43.36, -5.85],
  ['Palma', 39.57, 2.65], ['Reykjavík', 64.15, -21.94], ['Brno', 49.2, 16.61],
  ['Ostrava', 49.82, 18.26], ['Bratislava', 48.15, 17.11], ['Tromsø', 69.65, 18.96],
  ['Káhira', 30.04, 31.24], ['Nairobi', -1.29, 36.82], ['Sydney', -33.87, 151.21],
  ['Santiago', -33.45, -70.67], ['Honolulu', 21.31, -157.86], ['New York', 40.71, -74.01]
]
const icon = (node,size=18) => createElement(node, {width:size,height:size,'aria-hidden':'true','stroke-width':1.7}).outerHTML
const button = (cmd, label, node, text='') =>
  '<button type="button" data-obs="'+cmd+'" title="'+label+'" aria-label="'+label+'">'+(node?icon(node):'')+text+'</button>'
const dateLabel = new Intl.DateTimeFormat('cs-CZ',{dateStyle:'long',timeZone:'UTC'})
const clock = ms => new Date(ms).toISOString().slice(11,19)
const iso = ms => new Date(ms).toISOString().slice(0,10)
const num = (x,k=1) => x.toLocaleString('cs-CZ',{minimumFractionDigits:k,maximumFractionDigits:k})
const deg = a => num(a)+'°'
const percent = f => f>=1?'100 %':f>.9995?'> 99,9 %':f>0&&f<.0005?'< 0,1 %':num(f*100)+' %'
const dayStart = t => Math.floor(t/DAY)*DAY
const labelKind = {total:'Úplné',annular:'Prstencové',partial:'Částečné',penumbral:'Polostínové'}
const fold = s => s.normalize('NFD').replace(/\p{Diacritic}|\s/gu,'').toLowerCase()
const objects = [...targets,...skyStars]
const searchKeys = objects.map(o=>fold(o.name+(o.hip?' HIP '+o.hip+' '+(skyNames[o.c]||''):'')))
const reset = {x:0,y:0,turn:0,zoom:1}
const solar2026 = Date.UTC(2026,7,12)
const lunar2026 = Date.UTC(2026,7,28)

function markup(){
  return `<div class="ob-head">
    <div class="ob-modes">${button('sky','Mapa oblohy',Stars,'Obloha')}${button('sun','Zatmění Slunce',Eclipse,'Zatmění Slunce')}${button('moon','Zatmění Měsíce',Orbit,'Zatmění Měsíce')}</div>
    <div class="ob-route" hidden>
      <label for="ob-route">Najdi hranici úplného zatmění · 12. 8. 2026</label>
      <div>${button('prague','Praha 12. srpna 2026',null,'Praha')}<input id="ob-route" type="range" min="0" max="1000" value="0" aria-label="Přesun z Prahy do Burgosu v okamžiku místního maxima">${button('spain','Burgos 12. srpna 2026',null,'Burgos')}</div>
    </div>
    <div class="ob-place">${icon(MapPin)}<select aria-label="Místo pozorování">${places.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}<option value="route" disabled>Na trase</option></select>
    <span class="ob-coords"></span></div>
  </div>
  <div class="ob-main">
    <div class="ob-view">
      <canvas tabindex="0" aria-label="Obloha"></canvas>
      <div class="ob-zoom">${button('plus','Přiblížit',Plus)}${button('reset','Celý pohled',LocateFixed)}${button('minus','Oddálit',Minus)}${button('turn','Otočit mapu o 45°',RotateCw)}</div>
      <div class="ob-status"></div>
    </div>
    <aside class="ob-panel">
      <section class="ob-sky">
        <div class="ob-find">${icon(Search,16)}<input type="search" autocomplete="off" placeholder="Hvězda, planeta nebo HIP…" aria-label="Hledat na obloze"><div class="ob-results" hidden></div></div>
        <small class="ob-kind"></small><h2 class="ob-name"></h2>
        <div class="ob-stats"></div>
        <div class="ob-rise"></div>
        <div class="ob-distance"></div>
        <div class="ob-layers"><label><input type="checkbox" checked name="lines"> Spojnice</label><label><input type="checkbox" checked name="names"> Názvy</label></div>
        ${button('open','Otevřít těleso',ArrowUpRight,'Prozkoumat těleso')}
        <p>Střed mapy leží přímo nad hlavou. Přibliž kolečkem, posouvej tahem a vyber si hvězdu.</p>
        <p class="ob-note">ESA Hipparcos · IAU WGSN<br>Hvězdy do 6 mag i ve dne. Velikosti značek a barvy jsou ilustrační.</p>
      </section>
      <section class="ob-event" hidden>
        <div class="ob-paging">${button('prev','Předchozí zatmění',ChevronLeft)}<strong></strong>${button('next','Další zatmění',ChevronRight)}</div>
        <small class="ob-kind"></small><h2 class="ob-name"></h2>
        <div class="ob-stats"></div>
        <div class="ob-contacts"></div>
        <p class="ob-lesson"></p>

        <p class="ob-note"></p>
      </section>
    </aside>
  </div>
  <div class="ob-time">
    <div class="ob-clock">${icon(Clock,16)}<time></time><input type="date" min="1800-01-01" max="2200-12-31" aria-label="Datum UTC"><span></span></div>
    <div class="ob-controls">
      ${button('play','Přehrát',Play)}<select aria-label="Rychlost času"></select>
      ${button('back','Krok zpět',ChevronLeft)}${button('step','Krok vpřed',ChevronRight)}
    </div>
    <div class="ob-track"><input type="range" min="0" aria-label="Čas UTC"><div></div></div>
    ${button('now','Aktuální čas',null,'Teď')}${button('max','Přejít na maximum',null,'Maximum')}
  </div>`
}

export function createObservatory(container,{onSelect}={}){
  const root=document.createElement('div')
  root.className='observatory'
  root.hidden=true
  root.innerHTML=markup()
  container.append(root)
  const $=q=>root.querySelector(q)
  const control=n=>$('[data-obs="'+n+'"]')
  const canvas=$('canvas'), location=$('.ob-place select'), range=$('.ob-track input')
  const date=$('.ob-clock input'), speed=$('.ob-controls select'), search=$('.ob-find input'), results=$('.ob-results')
  const view={...reset,lines:true,names:true}
  const route=$('#ob-route')
  let mode='sky', ms=Date.now(), obs, event, selected=targets[1], hits=[], day, start, end, frameId, last, drag
  const paintEclipse=eclipseRenderer(render)
  const resize=new ResizeObserver(()=>render())
  resize.observe(canvas)

  function setPlace(index){
    if(index!=='route')route.value=index===1?1000:0
    const site=shadowRoute(Number(route.value))
    const [,lat,lon]=places[index]||['',site.lat,site.lon]
    route.setAttribute('aria-valuetext',num(site.lat,3)+'° severní šířky, '+num(site.lon,3)+'° východní délky')
    obs=observer(lat,lon)
    location.value=index
    $('.ob-coords').textContent=num(Math.abs(lat),2)+'° '+(lat>=0?'S':'J')+'   '+num(Math.abs(lon),2)+'° '+(lon>=0?'V':'Z')
    day=undefined
  }
  function stop(){
    cancelAnimationFrame(frameId)
    frameId=null
    control('play').innerHTML=icon(Play)
    control('play').title=control('play').ariaLabel='Přehrát'
  }
  function tick(t){
    if(t-last>=32){
      ms+=Math.min(t-last,150)*Number(speed.value)
      last=t
      if(event && ms>=end){ms=end;stop()}
      if(ms>=Date.UTC(2201,0)){ms=Date.UTC(2201,0)-1000;stop()}
      render()
    }
    if(frameId)frameId=requestAnimationFrame(tick)
  }
  function jump(at){
    stop()
    ms=clamp(at,event?start:Date.UTC(1800,0),event?end:Date.UTC(2201,0)-1000)
    render()
  }
  function timeline(){
    start=event?.start ?? dayStart(ms)
    end=event?.end ?? start+DAY-1000
    range.max=end-start
    range.step=event?1000:MIN
    $('.ob-track div').innerHTML=(event?[clock(start),clock(event.peak),clock(end)]:['00 h','06 h','12 h','18 h','24 h']).map(x=>'<span>'+x+'</span>').join('')
  }
  function switchTo(type, e){
    stop()
    mode=type
    day=undefined
    event=e
    hits=[]
    Object.assign(view,reset)
    const sky=type==='sky'
    for(const n of ['sky','sun','moon'])control(n).setAttribute('aria-pressed',mode===n)
    $('.ob-route').hidden=type!=='sun'
    $('.ob-event').hidden=control('max').hidden=sky
    $('.ob-sky').hidden=date.hidden=control('turn').hidden=control('now').hidden=!sky
    speed.innerHTML=(sky?[[1,'1×'],[60,'1 min/s'],[600,'10 min/s'],[3600,'1 h/s']]:[[1,'1×'],[10,'10×'],[60,'60×'],[240,'240×']]).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')
    speed.selectedIndex=2
    canvas.ariaLabel=sky?'Mapa oblohy, posun šipkami':'Simulace zatmění '+(type==='sun'?'Slunce':'Měsíce')
    if(!sky){
      event??=eclipseAfter(type,type==='sun'?solar2026:lunar2026,obs)
      ms=event.peak
      $('.ob-paging strong').textContent=dateLabel.format(ms)
      $('.ob-event .ob-name').textContent=labelKind[event.kind]+' zatmění'
      $('.ob-contacts').innerHTML=event.contacts.map(({code,name,at,alt})=>`
        <button data-ob-time="${at}" title="${name} · výška ${deg(alt)}">
          <b>${code}</b><span>${name}</span><time>${clock(at)}${dayStart(ms)!==dayStart(at)?'<sup>'+(at<ms?'−1':'+1')+'</sup>':''}</time><em>${deg(alt)}</em>
        </button>`).join('')
      route.classList.toggle('ob-away',dayStart(ms)!==solar2026||!['0','1','route'].includes(location.value))
      $('.ob-event .ob-note').textContent=type==='sun'?'Povrch SDO/HMI z 10. 5. 2024 a korona jsou ilustrace. Pro pozorování očima použij brýle ISO 12312-2.':'Kontakty platí pro celou Zemi. Barva stínu je ilustrační.'
      const c2=event.contacts.find(t=>t.code==='C2'),c3=event.contacts.find(t=>t.code==='C3')
      $('.ob-lesson').textContent=type==='moon'?'Přepni místo. Kde je při maximu Měsíc nad obzorem? Červená oblast ukazuje plný zemský stín.':
        c2?'Mezi C2 a C3 uplyne '+num((c3.at-c2.at)/1000,0)+' s. Zpomal čas a sleduj okraj Slunce.':
        'Posouvej se z Prahy do Burgosu. Čas skočí na místní maximum. Kde zmizí poslední srpek?'
    }
    timeline()
    render()
  }
  function skyInfo(coords){
    const o=selected
    const a=coords[o.id]||starCoordinates(movingStar(o,yearsFromJ2000(ms)),horizonRotation(ms,obs))
    const stats=[['Výška',deg(a.alt)],['Azimut',deg(a.az)]]
    if(o.hip){
      stats.push(['Jasnost V',num(o.mag,2)+' mag'],['Katalog','HIP '+o.hip])
    }else{
      const data=o.id==='moon'?a:light(o.body,ms)
      stats.push(['Jasnost',num(data.mag,2)+' mag'],['Osvětleno',percent(data.fraction)])
    }
    $('.ob-sky .ob-kind').textContent=o.hip?'Hvězda · '+(skyNames[o.c]||o.c||'Hipparcos'):'Sluneční soustava'
    $('.ob-sky .ob-name').textContent=o.name
    $('.ob-sky .ob-stats').innerHTML=statList(stats)
    control('open').hidden=!!o.hip||!onSelect
    const distance=$('.ob-distance')
    distance.hidden=!o.hip
    if(o.hip){
      distance.textContent=o.parallax>0&&o.error>0&&o.error<o.parallax/10?
        'Přibližná vzdálenost '+num(1000/o.parallax,1)+' pc · paralaxa '+num(o.parallax,2)+' ± '+num(o.error,2)+' mas':
        'Vzdálenost z této paralaxy nelze spolehlivě odhadnout.'
    }
    $('.ob-status').textContent=o.name+' · '+(a.alt<0?'pod obzorem':deg(a.alt)+' nad obzorem')
  }
  function statList(rows){
    return rows.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('')
  }
  function render(){
    if(root.hidden)return
    canvas.classList.toggle('ob-magnified',view.zoom>1&&!event)
    $('.ob-clock span').textContent=clock(ms)+' UTC'
    const stamp=$('.ob-clock time')
    stamp.hidden=!event
    if(event)stamp.textContent=new Date(ms).toLocaleDateString('cs-CZ',{timeZone:'UTC'})
    if(!event && day!==dayStart(ms)){
      day=dayStart(ms)
      date.value=iso(ms)
      timeline()
      const rise=$('.ob-rise')
      rise.hidden=!!selected.hip
      if(!selected.hip){
        rise.innerHTML=crossings(selected.body,day,obs).map((t,i)=>'<button data-ob-time="'+t+'" '+(t?'':'disabled')+'>'+(i?'Západ':'Východ')+' '+(t?clock(t).slice(0,5):'—')+'</button>').join('')
      }
    }
    range.value=ms-start
    range.setAttribute('aria-valuetext',clock(ms)+' UTC')
    if(event){
      const f=eclipseFrame(mode,ms,obs)
      paintEclipse(canvas,f,mode==='sun',view.zoom)
      $('.ob-event .ob-kind').textContent=(mode==='sun'?'Slunce':'Měsíc')+' · '+(f.alt<-f.radius?'pod obzorem':f.alt<f.radius?'na obzoru':'nad obzorem')
      $('.ob-event .ob-stats').innerHTML=statList([[mode==='sun'?'Zakryto':'V plném stínu',percent(f.covered)],['Výška',deg(f.alt)]])
      $('.ob-status').textContent=(f.alt<-f.radius?'Pod obzorem':mode==='moon'?'Polostín i stín '+percent(f.partial):'Zakryto '+percent(f.covered))+'  ·  '+deg(f.alt)+'  ·  Ø '+num(120*f.radius,1)+'′'
      for(const row of $('.ob-contacts').children)row.classList.toggle('ob-active',Math.abs(Number(row.dataset.obTime)-ms)<1000)
    }else{
      const coords=Object.fromEntries(targets.map(o=>[o.id,{...o,...apparent(o.body,ms,obs)}]))
      Object.assign(coords.moon,light('Moon',ms))
      hits=paintSky(canvas,ms,obs,coords,view,selected.id)
      skyInfo(coords)
    }
    control('plus').disabled=view.zoom>=(event?3:8)
    control('minus').disabled=view.zoom<=1
  }
  function zoom(k,x=0,y=0){
    const z=view.zoom
    view.zoom=clamp(z*k,1,event?3:8)
    if(event)return render()
    const base=(Math.min(canvas.clientWidth,canvas.clientHeight)-52)/2
    if(view.zoom===1)view.x=view.y=0
    else move(x*(1/view.zoom-1/z)/base,y*(1/view.zoom-1/z)/base)
    render()
  }
  function move(x,y){
    view.x=clamp(view.x+x,-1,1)
    view.y=clamp(view.y+y,-1,1)
  }
  function select(o,bySearch=false){
    selected=o
    results.hidden=true
    search.value=''
    day=undefined
    if(!o.hip&&onSelect)control('open').ariaLabel='Prozkoumat '+o.name
    if(bySearch)Object.assign(view,reset)
    render()
  }
  function find(){
    const term=fold(search.value)
    const matching=objects.filter((o,i)=>searchKeys[i].includes(term)).slice(0,10)
    results.innerHTML=matching.map(o=>'<button data-ob-id="'+o.id+'">'+o.name+'<span>'+(o.hip?'HIP '+o.hip:'')+'</span></button>').join('') || '<p>Žádná shoda</p>'
    results.hidden=false
  }
  function hit(x,y){
    let best,score=Infinity
    for(const p of hits){
      const dx=Math.abs(p.x-x),dy=Math.abs(p.y-y)
      if(p.w&&dx<=p.w&&dy<=p.h)return p.obj
      const d=Math.hypot(dx,dy)/(p.r+2)
      if(d<score&&d<1){best=p.obj;score=d}
    }
    return best
  }
  root.addEventListener('click',e=>{
    if(!e.target.closest('.ob-find'))results.hidden=true
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.dataset.obTime)return jump(Number(btn.dataset.obTime))
    if(btn.dataset.obId)return select(objects.find(o=>o.id===btn.dataset.obId),true)
    const cmd=btn.dataset.obs
    switch(cmd){
      case 'sky': case 'sun': case 'moon': if(cmd!==mode)switchTo(cmd);break
      case 'prague': case 'spain':setPlace(cmd==='prague'?0:1);switchTo('sun');break
      case 'prev': case 'next':{
        const next=adjacentEclipse(mode,event.peak,cmd==='next'?1:-1,obs)
        if(next)switchTo(mode,next)
        break
      }
      case 'now':jump(Date.now());break
      case 'max':jump(event.peak);break
      case 'play':
        if(frameId)return stop()
        if(event&&ms>=end)ms=start
        btn.innerHTML=icon(Pause)
        btn.title=btn.ariaLabel='Pozastavit'
        last=performance.now()
        frameId=requestAnimationFrame(tick)
        break
      case 'back':case 'step':jump(ms+(cmd==='step'?1:-1)*(event?1000:10*MIN));break
      case 'reset':Object.assign(view,reset);render();break
      case 'plus': case 'minus':zoom(cmd==='plus'?1.5:1/1.5);break
      case 'turn':view.turn+=45*DEG;render();break
      case 'open':stop();onSelect?.(selected.id,ms);break
    }
  })
  root.addEventListener('change',e=>{
    const el=e.target
    if(el===location){
      setPlace(Number(location.value))
      if(event)switchTo(mode,eclipseAfter(mode,event.peak-DAY,obs))
      else render()
    }else if(el===date){
      if(el.value&&el.validity.valid)jump(el.valueAsNumber+ms-dayStart(ms))
      else date.value=iso(ms)
    }else if(el.type==='checkbox'){
      view[el.name]=el.checked
      render()
    }
  })
  route.oninput=()=>{
    setPlace(route.value==='0'?0:route.value==='1000'?1:'route')
    switchTo('sun')
  }
  range.oninput=()=>jump(start+Number(range.value))
  search.oninput=search.onfocus=find
  search.onkeydown=e=>{
    if(e.key==='Escape'){results.hidden=true;search.blur()}
    if(e.key==='Enter')results.querySelector('button')?.click()
  }
  $('.ob-find').onfocusout=e=>{if(!$('.ob-find').contains(e.relatedTarget))results.hidden=true}
  canvas.onwheel=e=>{
    e.preventDefault()
    zoom(Math.exp(-.002*e.deltaY),e.offsetX-canvas.clientWidth/2,e.offsetY-canvas.clientHeight/2)
  }
  canvas.onpointerdown=e=>{
    if(event)return
    drag={x:e.clientX,y:e.clientY,moved:false}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag){canvas.style.cursor=event?'default':hit(e.offsetX,e.offsetY)?'pointer':'grab';return}
    const x=e.clientX-drag.x,y=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(x,y)<4)return
    const scale=(Math.min(canvas.clientWidth,canvas.clientHeight)-52)*view.zoom/2
    move(x/scale,y/scale)
    drag={x:e.clientX,y:e.clientY,moved:true}
    render()
  }
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved){
      const o=hit(e.offsetX,e.offsetY)
      if(o)select(o)
    }
    drag=null
  }
  canvas.onpointercancel=()=>{drag=null}
  canvas.onkeydown=e=>{
    if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.5:1/1.5)
    else if(!event&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      move(((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*.12/view.zoom,((e.key==='ArrowDown')-(e.key==='ArrowUp'))*.12/view.zoom)
      render()
    }else return
    e.preventDefault()
  }
  setPlace(0)
  function hide(){stop();root.hidden=true}
  return {
    show(time){
      root.hidden=false
      if(Number.isFinite(time))ms=time
      switchTo('sky')
    },
    hide,
    destroy(){hide();resize.disconnect();root.remove()},
    eclipse(){setPlace(1);switchTo('sun')},
    seek(t){
      // Stay near totality at mid-chapter. Quantize to avoid reprojecting
      // the entire sky when the observer's time hasn't changed visibly.
      const offset=2*t-1
      const next=event ? Math.round((event.peak+offset**3*3300000)/1000)*1000 :
        Date.UTC(2026,7,12,17)+Math.round(t*400)*MIN
      if(next!==ms)jump(next)
    },
    getTime(){return ms}
  }
}
