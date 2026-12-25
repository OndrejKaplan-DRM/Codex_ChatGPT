(() => {
  'use strict'
  const $ = sel => document.querySelector(sel)
  const {world, star} = Art
  const {icon, badge} = Scene
  const game = $('#game'), stage = $('#stage'), dock = $('#dock'), panel = $('#panel')
  const ids = worlds.map((_,i)=>i)
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const key = 'orbita.deti.v1'
  const prefs = {sound:true, voice:true, hard:false, motion:!media.matches}
  const seen = new Set()
  let mode, from='discover', planet=0, page=0, quiz, memory, orbitTime=0, orbitPaused=false
  const timers = new Set()
  let orbitFrame = 0

  try {
    const saved = JSON.parse(localStorage.getItem(key))
    for (const k in prefs) if (typeof saved?.[k]==='boolean') prefs[k]=saved[k]
    if (Array.isArray(saved?.seen)) for (const v of saved.seen) if (ids.includes(v)) seen.add(v)
  } catch { /* Storage is optional, including under file://. */ }
  function save() {
    try { localStorage.setItem(key,JSON.stringify({...prefs,seen:[...seen]})) } catch {}
  }
  function config() {
    Sound.config(prefs.sound,prefs.voice)
    document.body.classList.toggle('still', !prefs.motion)
    const b = $('#sound')
    b.innerHTML = icon(prefs.sound?'sound':'silent')
    b.setAttribute('aria-label',prefs.sound?'Vypnout zvuk':'Zapnout zvuk')
    b.setAttribute('aria-pressed',String(prefs.sound))
  }
  function later(fn,ms) {
    const timer=setTimeout(()=>{ timers.delete(timer); fn() },ms)
    timers.add(timer)
  }
  function announce(s, speak=true) {
    $('#announce').textContent = s
    if (speak && !panel.open) Sound.say(s)
  }
  function shuffle(arr) {
    const a=arr.slice()
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1))
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  const action = (act,label,content,cls='',attrs='') =>
    `<button type="button" class="${cls}" data-act="${act}" aria-label="${label}" ${attrs}>${content}</button>`
  const round = (act,label,id=act) => action(act,label,icon(id),'round')
  const home = () => round('home','Zpět na mapu')
  const art = (i,small=false) => `<span class="body-art" style="--color:${worlds[i].color}">${world(i,{small})}</span>`
  const badgeStar = () => `<span class="collected">${star()}</span>`
  const count = () => action('album',`Moje hvězdičky, ${seen.size} z 9`,`${star()}<b>${seen.size} <span>/</span> 9</b>`,'score')

  function burst(button, many=false) {
    if (!prefs.motion || !button) return
    const box=button.getBoundingClientRect()
    const n=many?35:13
    for(let i=0;i<n;i++) {
      const el=document.createElement('i')
      const a=i/n * Math.PI*2, length=(.5 + Math.random()*.7)*(many?275:110)
      el.style.cssText=`left:${box.x+box.width*.5}px;top:${box.y+box.height*.45}px;--dx:${Math.cos(a)*length}px;--dy:${Math.sin(a)*length}px;--r:${i*53}deg;--t:${.57+Math.random()*.35}s;background:${['#ffe55d','#fff7cc','#76eeff','#ff9ed6'][i%4]}`
      el.addEventListener('animationend',()=>el.remove(),{once:true})
      $('#particles').append(el)
    }
  }

  function nav() {
    dock.className = 'modes'
    dock.innerHTML = [['discover','Objevuj'],['quiz','Hádej'],['memory','Pexeso']].map(([id,name]) =>
      action(id,name,badge(id)+`<span>${name}</span>`,'pill '+id,`aria-pressed="${mode===id}"`)
    ).join('')
  }
  function enter(next, title, first=false) {
    Sound.stopSpeech()
    timers.forEach(clearTimeout)
    timers.clear()
    cancelAnimationFrame(orbitFrame)
    mode = next
    game.dataset.mode = mode
    document.body.dataset.mode = mode
    $('#leftTools').innerHTML = mode==='discover' ? count() : home()
    $('h1').innerHTML = title
    if(!first) $('h1').focus({preventScroll:true})
    stage.replaceChildren()
    dock.onclick=null
    dock.replaceChildren()
    dock.className=''
    if (['discover','quiz','memory'].includes(mode)) nav()
    if (!first && prefs.motion) stage.animate([{opacity:.42,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'})
  }

  // Positions are relative to the map, never to the page. A different layout
  // on a narrow phone preserves reading order without a horizontal pan.
  const layout = [
    // x, y, diameter, portrait diameter
    [13.8,43.5,17.4,21.8],
    [33.7,27,7.8,15.2], [50,19.5,10.2,19.1], [67.8,25,11.3,20], [86.4,19.7,9.1,17.3],
    [33.5,72,13.4,23.5], [51.1,67,11.2,17.9], [69.7,72.7,10.1,19], [86.4,65,10.2,18.9]
  ]
  function map(first=false) {
    enter('discover','<span>Sluneční <em>soustava</em></span>',first)
    const trail = `<svg class="trail wide" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
        <path d="M142 217 C219 218 231 130 337 135 S411 91 500 98 S584 152 678 125 S804 75 864 98 Q971 135 1045 38"/>
        <path d="M142 217 C217 217 238 362 335 360 S422 301 511 335 S621 395 697 364 S804 300 864 325 Q968 380 1030 282"/>
      </svg><svg class="trail narrow" viewBox="0 0 300 450" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 57Q100 36 150 57T250 57Q319 69 307 132M-16 168Q9 209 50 207T150 207T250 207Q298 210 310 249M-8 379Q8 354 50 357T150 357T250 357"/>
      </svg>`
    stage.innerHTML = trail + layout.map(([x,y,d,p],i)=>{
      const name=worlds[i].name
      const style=`style="--x:${x}%;--y:${y}%;--d:${d};--p:${p};--col:${i%3};--row:${Math.floor(i/3)};--delay:-${i*.72}s"`
      return action('visit', name, art(i) + `<span class="label">${name}</span>` + (seen.has(i)?badgeStar():''),
        'planet at-'+i,`data-id="${i}" ${style}`)
    }).join('') +
      action('orbit','Jak planety obíhají kolem Slunce',Scene.rocket(),'ship') +
      action('help','Kosmonaut radí',Scene.astronaut(),'guide') +
      `<div class="flag-site" aria-hidden="true">${Scene.flag()}</div>`
  }

  const order = ['Naše hvězda','První','Druhá','Třetí','Čtvrtá','Pátá','Šestá','Sedmá','Osmá']
  function companions(i) {
    if (i===3 || i===4) {
      return Array.from({length:i===3?1:2},(_,j)=>`<span class="moon-path m${j}"><i></i></span>`).join('')
    }
    if (i===6) return '<span class="ice"><i></i><i></i><i></i></span>'
    if (i===8 || i===2) return '<span class="breeze"><i></i><i></i><i></i></span>'
    return ''
  }
  function reader(i, origin) {
    planet=i
    page=0
    if (origin) from=origin
    const fresh=!seen.has(i)
    seen.add(i)
    save()
    enter('reader',`<em>${worlds[i].name}</em>`)
    if(from==='album') $('#leftTools').innerHTML=count()
    if(from==='orbit') $('#leftTools').innerHTML=action('orbit','Zpět na oběžné dráhy',Scene.rocket(),'round back-ship')
    stage.innerHTML=`<div class="reader">
        ${action('page','Další zajímavost o tělese '+worlds[i].name,art(i)+companions(i),'hero at-'+i,`style="--color:${worlds[i].color}"`)}
        <section class="story">
          <div class="ordinal">${star()} ${order[i]}${i?' planeta od Slunce':''}</div>
          <p id="fact"></p>
          <div class="story-tools">
            ${action('repeat','Poslechnout znovu',icon('sound'),'round read')}
            ${action('page','Další zajímavost',icon('page')+'Povídej','pill discover')}
            <div class="dots"></div>
          </div>
        </section>
      </div>`
    dock.className='tour'
    dock.innerHTML=ids.map(n=>action('visit',worlds[n].name,art(n,true),'stop at-'+n,`data-id="${n}" aria-pressed="${n===i}"`)).join('')
    Sound.fx('world',i)
    fact()
    if (fresh) {
      burst($('.ordinal .star'))
      if (seen.size===ids.length) {
        later(()=>{Sound.fx('win'); burst($('.hero'),true)},520)
      }
    }
  }
  function fact() {
    const text=worlds[planet].facts[page]
    $('#fact').textContent=text
    $('.dots').innerHTML=[0,1,2].map(n=>action('fact','Zajímavost '+(n+1),'<i></i>','dot',`data-id="${n}" aria-pressed="${n===page}"`)).join('')
    announce(worlds[planet].name + '. ' + text)
    if (prefs.motion) {
      $('#fact').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280})
      $('.hero .body-art').animate([{transform:'rotate(0)'},{transform:`rotate(${planet===7?85:8}deg) scale(1.05)`},{transform:'rotate(0)'}],{duration:planet===7?1750:510})
    }
  }

  function album() {
    enter('album','Moje <em>hvězdičky</em>')
    const next = ids.find(i=>!seen.has(i))
    stage.innerHTML=`<div class="stickers">${ids.map(i=>action('visit',worlds[i].name+(seen.has(i)?', objeveno':', ještě neobjeveno'),
      art(i,true)+star(seen.has(i)), 'sticker at-'+i,`data-id="${i}"`)).join('')}</div>`
    dock.className='single'
    dock.innerHTML=next===undefined ? action('home','Zpět na mapu',icon('home')+'Všech 9 je tvých!','pill quiz') :
      action('visit','Objevit další těleso',Scene.rocket()+ 'Letíme dál','pill discover',`data-id="${next}"`)
    if(next===undefined) {Sound.fx('win'); burst($('.stickers'),true)}
    announce(next===undefined?'Hurá! Máš všech devět hvězdiček!':'Za každou návštěvu dostaneš hvězdičku. Kam poletíme?')
  }

  function startQuiz() {
    quiz = {rounds:shuffle(ids).slice(0,5),index:0,lock:false}
    enter('quiz','<em>Hádej!</em>')
    question()
  }
  function question() {
    const {index,rounds}=quiz
    const id=rounds[index], target=worlds[id]
    const choices=shuffle([id,...shuffle(ids.filter(n=>n!==id)).slice(0,prefs.hard?3:2)])
    const prompt=prefs.hard ? target.riddles[Math.floor(Math.random()*target.riddles.length)] : 'Najdeš stejný obrázek?'
    quiz.lock=false
    quiz.prompt=prompt
    stage.innerHTML=`<div class="challenge ${prefs.hard?'hard':''}">
      <div class="progress" aria-label="${index} z 5">${rounds.map((_,j)=>star(index>j)).join('')}</div>
      <div class="question">
        ${action('repeat','Přečíst hádanku',icon('sound'),'round read')}
        <strong>${prompt}</strong>
        ${action('hint','Obrázková nápověda',prefs.hard?icon('hint'):art(id,true),'sample at-'+id+(prefs.hard?' concealed':''))}
      </div>
      <div class="answers">${choices.map(n=> action('answer',worlds[n].name,
        art(n)+`<span class="label">${worlds[n].name}</span>`,'option at-'+n,`data-id="${n}"`)).join('')}
      </div></div>`
    announce(prompt)
  }
  function hint() {
    const button=$('.sample')
    if(button.classList.contains('concealed')) {
      button.classList.remove('concealed')
      button.innerHTML=art(quiz.rounds[quiz.index],true)
    }
    if(prefs.motion) button.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],{duration:420})
  }
  function answer(i,button) {
    if(quiz.lock) return
    if(i!==quiz.rounds[quiz.index]) {
      Sound.fx('miss')
      announce('Zkus to ještě jednou.')
      if (prefs.motion) button.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:270})
      hint()
      return
    }
    quiz.lock=true
    button.classList.add('correct')
    button.insertAdjacentHTML('beforeend',`<span class="tick">${icon('check')}</span>`)
    document.querySelectorAll('.progress svg')[quiz.index].outerHTML=star()
    Sound.fx('star')
    burst(button)
    announce('Ano! ' + worlds[i].name + '!')
    later(()=>{
      if(++quiz.index===quiz.rounds.length) finish('quiz')
      else { question(); $('.option').focus({preventScroll:true}) }
    },1550)
  }

  function startMemory() {
    enter('memory','<em>Pexeso</em>')
    const pairs=prefs.hard?6:3
    const pictures=shuffle(ids).slice(0,pairs)
    memory={deck:shuffle([...pictures,...pictures]), pairs, matched:0, flipped:[], lock:false}
    stage.innerHTML=`<div class="board ${prefs.hard?'hard':''}">${memory.deck.map((id,i)=>
      action('flip','Karta '+(i+1),`<span class="tile">
          <span class="back">${star()}</span>
          <span class="front at-${id}">${art(id,true)}</span>
        </span>`,'card',`data-id="${i}"`)).join('')}</div>`
    announce('Otoč dvě kartičky. Najdeš stejné obrázky?')
  }
  function flip(i,button) {
    if (memory.lock || button.classList.contains('up')) return
    const id = memory.deck[i]
    button.classList.add('up')
    button.setAttribute('aria-label',worlds[id].name)
    Sound.fx('turn')
    memory.flipped.push(button)
    if(memory.flipped.length===1) {announce(worlds[id].name);return}
    const [a,b]=memory.flipped
    memory.lock=true
    const match=memory.deck[Number(a.dataset.id)]===id
    if(match) {
      memory.matched++
      later(()=>{
        for(const node of [a,b]) {
          node.classList.add('paired')
          node.setAttribute('aria-label',worlds[id].name+', dvojice')
          node.setAttribute('aria-disabled','true')
          burst(node)
        }
        Sound.fx('star')
        announce('Dvojice! '+worlds[id].name+'!')
        memory.flipped=[]
        memory.lock=false
        if(memory.matched===memory.pairs) later(()=>finish('memory'),1180)
      },350)
    } else {
      announce(worlds[id].name)
      later(()=>{
        for(const node of [a,b]) {
          node.classList.remove('up')
          node.setAttribute('aria-label','Karta '+(Number(node.dataset.id)+1))
        }
        Sound.fx('page')
        memory.flipped=[]
        memory.lock=false
      },1320)
    }
  }
  function finish(which) {
    enter('finish','<em>Hurá!</em>')
    const won=which==='memory'?'Všechny dvojice jsou spolu!':'Všech pět hádanek je vyřešeno!'
    stage.innerHTML=`<div class="victory"><div class="trophy">${Scene.astronaut()}${star()}${star()}${star()}</div><h2>${won}</h2></div>`
    dock.className='single'
    dock.innerHTML=action('home','Domů',icon('home')+'Domů','pill discover')+action(which,'Ještě jednou',icon('again')+'Ještě jednou','pill quiz')
    Sound.fx('win')
    announce('Hurá! '+won)
    burst($('.trophy'),true)
  }

  // A deliberately compressed orbit theatre. Angular speed decreases with
  // distance, but neither times nor radii use a shared physical scale.
  function orbit(resume=false) {
    enter('orbit','Kolem <em>Slunce</em>')
    if(!resume) {orbitTime=0;orbitPaused=!prefs.motion}
    const radius = i => 15.5 + (i-1)*4.1
    stage.innerHTML=`<div class="system">${ids.slice(1).map(i=>`<i style="--diam:${radius(i)*2}%"></i>`).join('')}
      ${ids.map(i=>action('visit',worlds[i].name,art(i,true),'satellite at-'+i,`data-id="${i}" style="--size:${layout[i][2]}"`)).join('')}</div>`
    dock.className='single'
    const bodies=[...stage.querySelectorAll('button')]
    const phases=[0,3.8,1.8,5.3,.28,2.7,1.02,4.35,5.95]
    let last = 0
    function draw(now) {
      if(last && !orbitPaused && !panel.open) orbitTime+=Math.min(.08,(now-last)/1000)
      last=now
      bodies.forEach((b,i)=>{
        if (!i) return
        const angle=phases[i]-orbitTime*.40/(1+(i-1)*.52)
        b.style.left = 50+radius(i)*Math.cos(angle)+'%'
        b.style.top = 50+radius(i)*Math.sin(angle)+'%'
      })
      if(!orbitPaused && !panel.open) orbitFrame=requestAnimationFrame(draw)
    }
    function controls() {
      dock.innerHTML=action('pause',orbitPaused?'Spustit oběh':'Zastavit oběh',icon(orbitPaused?'play':'pause')+(orbitPaused?'Spustit':'Zastavit'),'pill discover') +
        action('discover','Zpět na mapu',icon('home')+'Mapa','pill memory')
    }
    dock.onclick=e=>{
      if(!e.target.closest('[data-act=pause]')) return
      orbitPaused=!orbitPaused
      cancelAnimationFrame(orbitFrame)
      last=0
      controls()
      draw(performance.now())
      $('[data-act=pause]').focus({preventScroll:true})
    }
    controls()
    draw(performance.now())
    announce('Všech osm planet krouží kolem Slunce. Merkur ho oběhne nejrychleji.')
  }

  function help() {
    dialog('Ahoj, objeviteli!',`<div class="help">
      ${action('next','Objevit planetu',art(3,true)+'<span>Ťukni na planetu a poslechni si její příběh.</span>','tip')}
      ${action('album','Moje hvězdičky',star()+'<span>Za každou návštěvu nového místa získáš hvězdičku.</span>','tip')}
      ${action('orbit','Kolem Slunce',Scene.rocket()+'<span>Raketou se podíváš, jak planety obíhají kolem Slunce.</span>','tip')}
    </div>`)
    Sound.say('Ahoj! Ťukni na planetu a získej hvězdičku. Raketa ti ukáže, jak planety obíhají kolem Slunce.')
  }

  function dialog(title,content) {
    const last=panel.querySelector(':focus')?.dataset.act
    panel.innerHTML=`<div class="panel-top"><h2 id="panelTitle">${title}</h2>${round('close','Zavřít')}</div>${content}`
    if(!panel.open) {
      Sound.stopSpeech()
      panel.showModal()
    } else panel.querySelector(`[data-act="${last || 'close'}"]`)?.focus({preventScroll:true})
  }
  function settings() {
    const toggle=(k,img,text)=>action(k,text,
      `${icon(img)}<span>${text}</span><b class="switch"></b>`,
      'setting',`role="switch" aria-checked="${prefs[k]}"`)
    const voice = Sound.hasVoice()
    dialog('Nastavení',`<div class="settings">
      <h3>Obtížnost her</h3>
      <div class="levels">
        ${action('easy','Lehčí, 3 až 4 roky',star()+'3–4 roky','level',`aria-pressed="${!prefs.hard}"`)}
        ${action('hard','Těžší, 5 až 7 let',star()+'5–7 let','level',`aria-pressed="${prefs.hard}"`)}
      </div>
      <p>${prefs.hard?'Slovní hádanky a šest dvojic.':'Obrázkové hádanky a tři dvojice.'} Změna obtížnosti spustí nové kolo.</p>
      ${toggle('sound','sound','Zvuk')}
      ${voice?toggle('voice','page','Čtení nahlas'):'<p>Pro čtení nahlas je potřeba český hlas uložený v zařízení. Prohlížeč ho teď nenabízí.</p>'}
      ${toggle('motion','motion','Animace')}
      ${document.fullscreenEnabled?action('fullscreen','Celá obrazovka',icon('full')+(document.fullscreenElement?'Zmenšit obrazovku':'Celá obrazovka'),'setting'):''}
      ${mode==='discover'?action('help','Kosmonaut radí',Scene.astronaut()+'Kosmonaut radí','setting help-link'):''}
      <p>Velikosti, vzdálenosti, barvy a rychlosti jsou upravené pro hru. Hvězdičky se ukládají jen v tomto prohlížeči.</p>
    </div>`)
  }

  function togglePref(k) {
    prefs[k]=!prefs[k]
    if(k==='voice' && prefs.voice) prefs.sound=true
    config()
    save()
    Sound.unlock()
    if(k==='motion') {
      $('#particles').replaceChildren()
      if(mode==='orbit') orbitPaused=!prefs.motion
    }
    if(panel.open) settings()
    if(k==='sound' && prefs.sound) {
      Sound.fx('tap')
      if (!panel.open) repeat()
    }
  }
  function repeat() {
    if(mode==='reader') fact()
    if(mode==='quiz') announce(quiz.prompt)
  }
  function leaveDialog() {
    Sound.stopSpeech()
    panel.close()
  }
  panel.addEventListener('close',()=>{
    if(mode==='orbit') orbit(true)
    if(mode==='reader' || mode==='quiz') repeat()
  })
  document.addEventListener('fullscreenchange',()=>{if(panel.open) settings()})
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-act]')
    if(!button || button.getAttribute('aria-disabled')==='true') return
    const {act}=button.dataset, i=Number(button.dataset.id)
    Sound.unlock()
    if (!['sound','flip','visit','answer','orbit','page','fact','repeat','hint'].includes(act)) Sound.fx('tap')
    if(panel.open && ['next','album','orbit','home'].includes(act)) leaveDialog()
    switch(act) {
      case 'sound': case 'motion': case 'voice': togglePref(act); break
      case 'fullscreen':
        (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())
          .catch(()=>{ $('#announce').textContent='Celá obrazovka tu není dostupná.' })
        break
      case 'easy': case 'hard':
        if(prefs.hard !== (act==='hard')) {
          prefs.hard=act==='hard'
          save()
          if(mode==='quiz') startQuiz()
          if(mode==='memory') startMemory()
          settings()
        }
        break
      case 'help': help(); break
      case 'settings': settings(); break
      case 'close': leaveDialog(); break
      case 'home': map(); break
      case 'discover':
      case 'next':
        if (mode==='discover') reader(ids.find(n=>!seen.has(n))??0,'discover')
        else map()
        break
      case 'album': album(); break
      case 'visit': reader(i,mode==='reader'?from:mode); break
      case 'orbit': Sound.fx('zoom');orbit(mode==='reader');break
      case 'page': case 'fact':
        page=act==='fact'?i:(page+1)%3
        Sound.fx('world',planet)
        burst($('.hero'))
        fact()
        if(act==='fact') $('.dot[aria-pressed=true]').focus({preventScroll:true})
        break
      case 'repeat':
        if(!prefs.sound) {togglePref('sound');break}
        if(!Sound.hasVoice() || !prefs.voice) {
          if(mode==='quiz') hint()
          else Sound.fx('world',planet)
        }
        repeat()
        break
      case 'quiz': startQuiz(); break
      case 'hint': Sound.fx('tap');hint();break
      case 'answer': answer(i,button);break
      case 'memory': startMemory(); break
      case 'flip': flip(i,button);break
    }
  })
  document.addEventListener('keydown',e=>{
    if(panel.open || e.altKey || e.ctrlKey || e.metaKey) return
    if(e.key==='Escape' && mode!=='discover') {map();return}
    if(mode==='reader' && (e.key==='ArrowRight' || e.key==='ArrowLeft')) {
      e.preventDefault()
      Sound.unlock()
      reader((planet+(e.key==='ArrowRight'?1:8))%9)
    }
  })
  Scene.start()
  $('#settings').innerHTML=icon('settings')
  config()
  map(true)
})()
