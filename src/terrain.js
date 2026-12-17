import { createElement, X, Play, Pause, Sun, Moon, Sunrise, Sunset, ArrowUpRight, Move, LocateFixed, Aperture, Info, ArrowUp, Mountain, Rocket, Plus, Minus, RotateCcw } from 'lucide'
import { stations, clamp, daylight, localSky, jump, RAD } from './terrainPhysics.js'
import { terrainRenderer } from './terrainRender.js'
import './terrain.css'

const svg=i=>createElement(i,{'aria-hidden':'true',width:18,height:18,'stroke-width':1.65}).outerHTML
const btn=(k,i,t,label='')=>`<button data-t="${k}" title="${t}" aria-label="${t}">${svg(i)}${label}</button>`
const num=(n,d=1)=>n.toLocaleString('cs-CZ',{maximumFractionDigits:d,minimumFractionDigits:d})
const phases={sunrise:[Sunrise,'Ráno'],noon:[Sun,'Poledne'],sunset:[Sunset,'Večer'],last:[Moon,'Noc']}
const notes={
  earth:'Při nízkém Slunci prochází světlo delší cestou atmosférou. Více modrého světla se rozptýlí stranou. Zkus posunout čas za západ a sleduj, jak zhasnou poslední odlesky.',
  mars:'Zkus večer přiblížit Slunce. Jemný prach propouští modrou složku hlavně v jeho blízkosti. Podobnou modrou záři zachytilo vozítko Curiosity v kráteru Gale.',
  mercury:'Černá obloha i v poledne. Merkur má jen řídkou exosféru. Přibliž si Slunce a pak přepni na Zemi. Stejné zvětšení ukáže rozdíl velikostí kotouče.',
  venus:'Pod hustou vrstvou oblaků je světlo rozptýlené. Poloha vypočteného Slunce se proto ukazuje jen jako směr. Srovnej azimut jeho východu a západu se Zemí.',
  moon:'Přepni mezi přivrácenou a odvrácenou stranou. Na jedné z nich se Země drží skoro na místě, na druhé ji neuvidíš ani po celém lunárním dni. Příčinou je vázaná rotace.'
}

export function createTerrain(container,{onExit,onJump}={}){
  const root=document.createElement('section')
  root.className='terrain'
  root.hidden=true
  root.innerHTML=`
    <canvas tabindex="0" aria-label="Povrch ve 3D, táhni prstem nebo myší pro rozhlížení"></canvas>
    <div class="tr-top">
      <div class="tr-place">
        <small>Na povrchu · Ilustrace</small>
        <div><select aria-label="Těleso">${Object.entries(stations).map(([k,b])=>`<option value="${k}">${b.name}</option>`).join('')}</select>
        <select aria-label="Stanoviště"></select></div>
        <p class="tr-utc"></p>
      </div>
      <div class="tr-row">
        ${btn('focus',Aperture,'Zaostřit na střední vzdálenost','<span>Zaostřit</span>')}
        ${btn('info',Info,'Co pozoruji?')}
        ${btn('depart',Rocket,'Vzlétnout','<span>Vzlet</span>')}
        ${btn('exit',X,'Ukončit ihned')}
      </div>
    </div>
    <div class="tr-card" hidden>
      <b></b><p></p><p></p>
      <p>Obzor je geometrický. Terén, barvy a jas jsou ilustrace. Polohy kotoučů jsou spočítané pro stanoviště. Zvětšení mění celé zorné pole. Volba Zaostřit zvýrazní terén 8 až 24 metrů před kamerou. Obloha zůstane ostrá.</p>
      ${onJump?btn('lab',ArrowUpRight,'Otevřít laboratoř skoku','Skok na Bennu'):''}
    </div>
    <div class="tr-sights"></div>
    <div class="tr-zoom">
      ${btn('plus',Plus,'Přiblížit')}<output></output>${btn('minus',Minus,'Oddálit')}
      ${btn('reset',RotateCcw,'Zpět na místo přistání')}
    </div>
    <div class="tr-hud"><span></span><i></i><span></span></div>
    <div class="tr-stick" aria-label="Chůze tažením">${svg(Move)}<i></i></div>
    <div class="tr-jump">${btn('jump',ArrowUp,'Vyskočit','<span>Skok</span>')}<output></output></div>
    <div class="tr-bottom">
      <div class="tr-panel">
        ${btn('play',Play,'Přehrát čas')}
        <div class="tr-timeline">
          <div>${Object.entries(phases).map(([k,[i,t]])=>btn(k,i,t,t)).join('')}</div>
          <input type="range" min="0" max="10000" aria-label="Čas na stanovišti">
        </div>
      </div>
      <p>Rozhlédnutí tahem · WASD chůze · Shift běh · Mezerník skok · Kolečko zoom</p>
    </div>
    <div class="tr-flight">${btn('skip',Mountain,'Přeskočit přistání','Přeskočit přistání')}</div>`
  container.append(root)
  const $=s=>root.querySelector(s), button=k=>$('[data-t="'+k+'"]')
  const canvas=$('canvas'), [bodySelect,siteSelect]=root.querySelectorAll('select')
  const line=$('input'), sights=$('.tr-sights'), card=$('.tr-card'), stick=$('.tr-stick')
  const keys=new Set(), abort=new AbortController()
  let engine,id,site,cycle,t,sky,phase,playing,raf,last,flight,air,track,zoom=1
  let focused=false
  function setFocus(value){
    focused=value
    button('focus').setAttribute('aria-pressed',String(value))
  }
  let yaw=0,pitch=0,x=0,z=0,stride=0,sx=0,sz=0,drag=null,thumb=null
  function setPlay(b){
    playing=b
    button('play').innerHTML=svg(b?Pause:Play)
    button('play').ariaLabel=button('play').title=b?'Pozastavit čas':'Přehrát čas'
  }
  function frameTarget(){
    if(track<0)return
    const a=track===0?sky.sun:sky.companions[track-1]
    if(!a)return
    yaw=a.az
    pitch=clamp(a.alt,-.10,1.56)
  }
  function updateTime(value){
    t=value
    sky=localSky(id,site,t)
    engine.illuminate(sky)
    line.value=10000*(t-cycle.first)/(cycle.last-cycle.first)
    $('.tr-utc').textContent=new Date(t).toISOString().slice(0,16).replace('T','  ')+' UTC'
    const bodies=[sky.sun,...sky.companions]
    if(sights.childElementCount!==bodies.length)sights.innerHTML=bodies.map((a,i)=>btn('aim'+i,LocateFixed,a.name,'<span></span>')).join('')
    bodies.forEach((a,i)=>{
      const b=sights.children[i]
      b.setAttribute('aria-pressed',String(i===track))
      b.querySelector('span').textContent=a.name+' · '+(a.alt<0?'pod obzorem':num(a.diam,a.diam<.1?3:2)+'°')
      b.title=a.name+' · výška '+num(a.alt/RAD)+'° · průměr '+num(a.diam,3)+'°'
    })
    for(const k in phases)button(k).setAttribute('aria-pressed',String(Math.abs(t-cycle[k])<2000))
    frameTarget()
  }
  function setPhase(k){
    phase=k
    track=k==='last'?-1:0
    setPlay(false)
    updateTime(cycle[k])
    if(k==='last'){yaw=sky.sun.az;pitch=.12}
  }
  function reset(){
    x=z=stride=air=sx=sz=0
    zoom=1
    setPhase('sunset')
  }
  function locate(body,index,k,skip){
    id=body
    site=index
    bodySelect.value=id
    siteSelect.innerHTML=stations[id].sites.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')
    siteSelect.value=index
    cycle=daylight(id,site)
    engine.locate(id,site,localSky(id,site,cycle.sunset).sun.az)
    card.querySelector('b').textContent=stations[id].name+' · '+stations[id].sites[site][0]
    card.querySelector('p').textContent=notes[id]
    const g=stations[id].gravity
    card.querySelector('p+p').textContent='Při odrazu 3,2 m/s vyskočíš do výšky '+num(3.2**2/(2*g),2)+' m. Na rovinu dopadneš za '+num(6.4/g,2)+' s. Tíhové zrychlení '+num(g,3)+' m/s².'
    x=z=air=stride=0
    setPhase(k)
    fly(skip?null:'in')
  }
  function fly(mode){
    flight=mode?{mode,u:0}:null
    $('.tr-flight').hidden=!mode
    root.classList.toggle('tr-flying',!!mode)
    button('skip').textContent=mode==='out'?'Přeskočit vzlet':'Přeskočit přistání'
  }
  function tick(now){
    const dt=clamp((now-last)*.001,0,.1)
    last=now
    if(playing){
      updateTime(Math.min(cycle.last,t+dt*(cycle.last-cycle.first)/115))
      if(t>=cycle.last)setPlay(false)
    }
    const running=keys.has('ShiftLeft')||keys.has('ShiftRight')
    const forward=+keys.has('KeyW')-keys.has('KeyS')-sz
    const right=+keys.has('KeyD')-keys.has('KeyA')+sx
    if(!flight){
      const turn=+keys.has('ArrowRight')-keys.has('ArrowLeft')
      const look=+keys.has('ArrowUp')-keys.has('ArrowDown')
      if(turn||look){
        track=-1
        yaw+=turn*dt*1.6/zoom
        pitch=clamp(pitch+look*dt*1.2/zoom,-1.55,1.55)
      }
      const step=dt*(running?12:3.8)/Math.max(1,Math.hypot(forward,right))
      x=clamp(x+step*(Math.sin(yaw)*forward+Math.cos(yaw)*right),-175,175)
      z=clamp(z+step*(-Math.cos(yaw)*forward+Math.sin(yaw)*right),-175,175)
      stride+=step*Math.min(1,Math.hypot(forward,right))*4.1
    }
    let rise=0
    if(air){
      air+=dt
      rise=jump(air,stations[id].gravity)
      if(!rise)air=0
    }
    const point={x,y:engine.height(x,z)+1.66+rise+.034*Math.sin(stride),z}
    let actualPitch=pitch,actualYaw=yaw
    if(flight){
      flight.u=Math.min(1,flight.u+dt/5.5)
      const u=flight.mode==='in'?1-flight.u:flight.u
      const ease=u*u*(3-2*u)
      const heading=yaw-.48*u
      const sign=flight.mode==='in'?-1:1
      point.x+=Math.sin(heading)*ease*175*sign
      point.z-=Math.cos(heading)*ease*175*sign
      const ground=engine.height(point.x,point.z)
      point.y=Math.max(point.y,ground+1.66)+ease*(26+86*u)
      actualPitch=pitch*(1-ease)-.45*ease-.17*Math.sin(Math.PI*u)
      actualYaw-=u*.44
      if(flight.u>=1){
        if(flight.mode==='out'){leave();return}
        fly(null)
      }
    }
    const fov=engine.draw(point,actualYaw,actualPitch,zoom,dt,focused)
    $('.tr-zoom output').textContent=num(zoom,zoom%1?1:0)+'×'
    $('.tr-jump output').textContent=rise?num(rise,2)+' m':num(stations[id].gravity,2)+' m/s²'
    $('.tr-hud span').textContent='AZ '+num((actualYaw/RAD%360+360)%360,0)+'°  ·  ALT '+num(actualPitch/RAD)+'°'
    $('.tr-hud span:last-child').textContent='ZORNÉ POLE '+num(fov,1)+'°'
    raf=requestAnimationFrame(tick)
  }
  function leave(){hide();onExit?.()}
  function changeZoom(k){zoom=clamp(zoom*k,1,32)}
  function doJump(){if(!air&&!flight)air=.000001}
  root.addEventListener('click',e=>{
    const k=e.target.closest('button')?.dataset.t
    if(!k)return
    e.stopPropagation()
    if(k==='exit'||k==='skip'&&flight?.mode==='out')return leave()
    if(k==='skip')fly(null)
    if(k==='depart'){zoom=1;setPlay(false);card.hidden=true;fly('out')}
    if(k==='info')card.hidden=!card.hidden
    if(k==='focus')setFocus(!focused)
    if(k==='jump')doJump()
    if(k==='reset')reset()
    if(k==='lab'){hide();onJump?.();return}
    if(k==='plus'||k==='minus')changeZoom(k==='plus'?2:.5)
    if(k in phases)setPhase(k)
    if(k==='play'){
      if(!playing&&t>=cycle.last)updateTime(cycle.first)
      setPlay(!playing)
    }
    if(k.startsWith('aim')){track=Number(k.slice(3));updateTime(t)}
    canvas.focus({preventScroll:true})
  })
  line.oninput=()=>{setPlay(false);updateTime(cycle.first+line.valueAsNumber/10000*(cycle.last-cycle.first))}
  bodySelect.onchange=()=>locate(bodySelect.value,0,phase,true)
  siteSelect.onchange=()=>locate(id,+siteSelect.value,phase,true)
  canvas.onwheel=e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0018))}
  canvas.onpointerdown=e=>{
    if(flight)fly(null)
    card.hidden=true
    canvas.focus()
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return
    const k=1.2/canvas.clientHeight/zoom
    track=-1
    for(const b of sights.children)b.setAttribute('aria-pressed','false')
    yaw-=k*(e.clientX-drag.x)
    pitch=clamp(pitch+k*(e.clientY-drag.y),-1.566,1.566)
    drag.x=e.clientX
    drag.y=e.clientY
  }
  canvas.onlostpointercapture=()=>{drag=null}
  stick.onpointerdown=e=>{thumb=e.pointerId;stick.setPointerCapture(thumb);stick.onpointermove(e)}
  stick.onpointermove=e=>{
    if(thumb!==e.pointerId)return
    const r=stick.getBoundingClientRect()
    sx=clamp((e.clientX-r.left-r.width/2)/25,-1,1)
    sz=clamp((e.clientY-r.top-r.height/2)/25,-1,1)
    stick.querySelector('i').style.transform='translate('+sx*19+'px,'+sz*19+'px)'
  }
  stick.onlostpointercapture=()=>{sx=sz=0;thumb=null;stick.querySelector('i').style.transform=''}
  const options={signal:abort.signal,capture:true}
  window.addEventListener('keydown',e=>{
    if(root.hidden||root.closest('[inert]')||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'){
      e.stopPropagation()
      if(!card.hidden)card.hidden=true
      else leave()
      return
    }
    if(e.target.closest?.('input,select,button')&&!e.code.startsWith('Key'))return
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight','Space'].includes(e.code))return
    e.preventDefault()
    e.stopPropagation()
    keys.add(e.code)
    if(e.code==='Space'&&!e.repeat)doJump()
  },options)
  window.addEventListener('keyup',e=>keys.delete(e.code),options)
  window.addEventListener('blur',()=>keys.clear(),options)
  function show(body='earth',opts={}){
    hide()
    root.hidden=false
    engine??=terrainRenderer(canvas)
    setFocus(false)
    zoom=1
    const site=opts.site??0
    locate(body,site,opts.phase??'sunset',opts.skipLanding??matchMedia('(prefers-reduced-motion: reduce)').matches)
    last=performance.now()
    canvas.focus({preventScroll:true})
    tick(last)
  }
  function hide(){
    cancelAnimationFrame(raf)
    root.hidden=card.hidden=true
    keys.clear()
    sx=sz=0
  }
  // Cinema samples the late afternoon through twilight, independent of frame rate.
  function seek(progress){
    if(root.hidden||!Number.isFinite(progress))return
    const a=cycle.sunset-(cycle.end-cycle.sunset)*.5
    const b=cycle.end+(cycle.last-cycle.end)*.13
    const value=a+(b-a)*clamp(progress,0,1)
    if(Math.abs(value-t)<(b-a)/720)return
    updateTime(value)
  }
  return {show,hide,seek,destroy(){hide();abort.abort();engine?.destroy();root.remove()}}
}
