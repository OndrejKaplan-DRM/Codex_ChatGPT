import { createElement, X, Play, Pause, BookOpen, RotateCcw } from 'lucide'
import './interior.css'

// Offset from the outer reference sphere in km. Boundaries are illustrative,
// especially inside the giants. See INTERIOR.md for every assumption.
const models = {
  earth: {
    name:'Země', radius:6378, accent:'#8ce6ff',
    note:'Řez pevninou. Kůra je pod oceánem tenčí. Rozhraní pláště a jádra je v modelu dopočtené ze zaokrouhlených údajů NASA.',
    layers:[
      [0,'Pevninská kůra','#48b1d0','30 km','průměr pod pevninou','Zdá se ti naše kůra příliš tenká? Zkus ji trefit posuvníkem. Na dně oceánu by ti na její překonání stačilo v průměru asi pět kilometrů.'],
      [30,'Plášť','#d4542a','≈ 2 900 km','tloušťka pláště','Teď projíždíš nejmohutnější vrstvou Země. Zkus se odtud jediným tahem dostat do středu. Kolik cesty ti ještě zabere samotné jádro?'],
      [2857,'Vnější jádro','#ff9c2a','≈ 2 300 km','tloušťka vrstvy','Železo a nikl jsou tady tekuté. Pohyb vodivého kovu v rotující Zemi pomáhá vytvářet její magnetické pole. U Jupiteru tuhle roli převezme jiná látka.'],
      [5157,'Vnitřní jádro','#fff0ac','1 221 km','poloměr jádra','Představ si pevnou kouli ze železa a niklu. Teplota tu přitom dosahuje až přibližně 5 400 °C. Srovnej ji s teplotou viditelné vrstvy Slunce.']
    ]
  },
  sun: {
    name:'Slunce', radius:700000, accent:'#ffc36c',
    note:'Nula leží u viditelného povrchu. Začátek zářivé zóny jsme pro názornost položili do 30 % hloubky. Fotosféru kreslíme silnou přibližně 400 km. Vyšší atmosféru řez vynechává.',
    layers:[
      [0,'Fotosféra','#ffd359','≈ 5 500 °C','teplota fotosféry','Na snímcích této vrstvy najdeš sluneční skvrny. Tato tenká vrstva vyzařuje většinu viditelného světla Slunce. Pod sebou máš žhavé plazma.'],
      [400,'Konvektivní zóna','#ef6b15','< 2 mil. °C','teplota v této zóně','Obrovské bubliny horkého plazmatu tu stoupají vzhůru k fotosféře. Zkus pokračovat proti směru přenosu energie.'],
      [210000,'Zářivá zóna','#ffad19','≈ 170 000 let','odhad doby přenosu energie','Záření uvnitř této vrstvy stále mění směr. Uvedená doba je přibližný odhad cesty energie od jádra k hornímu okraji konvektivní zóny.'],
      [562000,'Jádro','#fffaca','≈ 15 mil. °C','teplota jádra','Právě tady se z vodíku tvoří helium. Díky této jaderné fúzi Slunce září. Hustota u středu dosahuje asi 150 gramů na centimetr krychlový.']
    ]
  },
  mars: {
    name:'Mars', radius:3390, accent:'#ffa285',
    note:'Jedna možná geometrie z rozsahů uvedených NASA. Zvolili jsme 30 km pro kůru a 1 800 km pro poloměr jádra.',
    layers:[
      [0,'Kůra','#ee8a52','10 až 50 km','rozsah tloušťky','Mars vděčí za načervenalou barvu oxidaci železa v povrchových horninách a prachu. Jakou část planety zabírá kůra?'],
      [30,'Plášť','#a93621','1 240 až 1 880 km','rozsah tloušťky','Pod kůrou pokračuje skalnatý plášť. Přepni na Zemi a sleduj, o kolik kilometrů se změní stejný díl cesty.'],
      [1590,'Jádro','#ffc05d','1 500 až 2 100 km','rozsah poloměru','V jádru Marsu najdeme železo, nikl a síru. Dnes Mars globální magnetické pole nemá. Části kůry na jihu ale nesou stopy dávného pole.']
    ]
  },
  jupiter: {
    name:'Jupiter', radius:69911, accent:'#ffcb9c', schematic:true,
    note:'U obra kreslíme orientační zóny. Přechody jsou postupné a poloha rozptýleného jádra je ilustrativní. Povrch k přistání tu není.',
    layers:[
      [0,'Oblačná obálka','#e3b58a','H₂ a He','hlavní složky','V atmosféře vodíku a helia víří oblaka vody a čpavku. Při dalším sestupu roste tlak i teplota.'],
      [7500,'Kapalný vodík','#ac6654','H₂','stlačený vodík','Představ si oceán, jehož hlavní složkou je vodík. Při větší hloubce a rostoucím tlaku se jeho vlastnosti dál mění.'],
      [34956,'Kovový vodík','#6fa3ac','≈ ½ cesty','možný nástup vodivosti','Tlak může uvolnit elektrony a kapalný vodík pak vede proud podobně jako kov. Proudění v této oblasti zřejmě pomáhá vytvářet silné magnetické pole.'],
      [53000,'Rozptýlené jádro','#f2ca99','Juno','gravitační měření','Měření sondy Juno naznačují, že těžší látky jsou částečně rozpuštěné v okolí. Ostrou hranici jádra bys tu hledal těžko.']
    ]
  },
  uranus: {
    name:'Uran', radius:25559, accent:'#94f8ea', schematic:true,
    note:'Jedna představa ledového obra. Šířky barevných zón jsou zvolené pro ilustraci. Podíl hmotnosti neurčuje tloušťku vrstvy.',
    layers:[
      [0,'Atmosféra','#8cdce3','CH₄','metan v atmosféře','V atmosféře převládají vodík a helium. Metan pohlcuje část červeného světla a pomáhá vysvětlit modrozelenou barvu Uranu.'],
      [4500,'Horká tekutina','#168aa7','≥ 80 %','podíl na hmotnosti planety','Ledový obr může být překvapivě horký. Většinu jeho hmotnosti podle modelu tvoří hustá tekutina obsahující vodu, metan a čpavek.'],
      [21500,'Kamenné jádro','#e4c39f','≈ 5 000 °C','teplota v blízkosti jádra','V tomto modelu leží pod horkou směsí malé skalnaté jádro. Zkus ve stejné poměrné hloubce nahlédnout do Jupiteru.']
    ]
  }
}
const format = n => Math.round(n).toLocaleString('cs-CZ')
const svg = icon => createElement(icon, {width:18,height:18,'aria-hidden':'true'}).outerHTML
const tau = Math.PI*2
const src = id => 'https://science.nasa.gov/'+id+'/'+(id==='jupiter'?'jupiter-facts':'facts')+'/'

// Prepaint concentric layers once. The curls, streaks and luminosity have
// no physical units. They encode neither heat nor direction of motion.
function paint(model) {
  const page = document.createElement('canvas')
  page.width = page.height = 1440
  const g = page.getContext('2d')
  g.translate(720,720)
  let seed = 261
  const random = ()=> (seed = seed*16807%2147483647)/2147483647
  for (const [i,[start,,color]] of model.layers.entries()) {
    const radius = 716*(1-start/model.radius)
    const inner = 716*(1-(model.layers[i+1]?.[0] ?? model.radius)/model.radius)
    g.save()
    g.beginPath()
    g.arc(0,0,radius,0,tau)
    g.clip()
    const radial = g.createRadialGradient(0,0,inner,0,0,radius)
    radial.addColorStop(0, '#fff3ba')
    radial.addColorStop(.08, color)
    radial.addColorStop(.98, color)
    radial.addColorStop(1, model.schematic ? color : '#642119')
    g.fillStyle = radial
    g.fillRect(-720,-720,1440,1440)
    const shade = g.createRadialGradient(0,0,inner,0,0,radius)
    shade.addColorStop(0,'#2c020000')
    shade.addColorStop(1,model.schematic?'#010c1c38':'#27030090')
    g.fillStyle = shade
    g.fillRect(-720,-720,1440,1440)
    const noise = Math.min(20,.09*(radius-inner))
    for (let k=0;k<2400;k++) {
      const r = inner + random()*(radius-inner)
      const a = random()*tau
      const length = .01 + random()**3*.63
      g.lineWidth = .4+random()**3*16
      g.strokeStyle = random()>.5 ? '#fff2ca13' : '#10061311'
      g.beginPath()
      for (let j=0;j<=22;j++) {
        const f = a+length*j/22
        const w = r+noise*(Math.sin(f*13+r*.022)+.43*Math.sin(f*31+r*.06)+.18*Math.cos(f*67+r*.135))
        g.lineTo(Math.cos(f)*w,Math.sin(f)*w)
      }
      g.stroke()
    }
    g.restore()
  }
  g.globalCompositeOperation = 'source-atop'
  const light = g.createLinearGradient(-640,-670,640,670)
  light.addColorStop(0,'#fffae248')
  light.addColorStop(.4,'#20000800')
  light.addColorStop(1,'#090819ae')
  g.fillStyle = light
  g.fillRect(-720,-720,1440,1440)
  return page
}

export function createInterior(container,{onExit}={}) {
  const panel = document.createElement('section')
  panel.className = 'core-trip'
  panel.hidden = true
  panel.tabIndex = -1
  panel.setAttribute('aria-label','Výprava do nitra')
  panel.innerHTML = `
    <header>
      <h2>Výprava do nitra</h2>
      <nav aria-label="Porovnat ve stejné poměrné hloubce">
        ${Object.entries(models).map(([k,v])=>`<button data-world="${k}" style="--sphere:${v.accent}"><i></i>${v.name}</button>`).join('')}
      </nav>
      <button class="ct-exit" aria-label="Zavřít výpravu" title="Zavřít výpravu">${svg(X)}</button>
    </header>
    <div class="ct-panes">
      <div class="ct-view">
        <canvas aria-label="Ilustrativní řez tělesem. Táhni směrem ke středu nebo k okraji."></canvas>
        <small>Ilustrační řez</small>
        <div class="ct-caption"></div>
        <div class="ct-drag">Táhni sondou ke středu</div>
      </div>
      <aside>
        <small class="ct-count"></small>
        <h3></h3>
        <div class="ct-fact"><strong></strong><span></span></div>
        <p class="ct-text"></p>
        <div class="ct-layers"></div>
        <button class="ct-info">${svg(BookOpen)} Model a zdroje</button>
      </aside>
    </div>
    <footer>
      <button class="ct-play" aria-label="Spustit sestup">${svg(Play)}</button>
      <div class="ct-depth"><small>Hloubka v modelu</small><strong></strong></div>
      <div class="ct-slide">
        <input aria-label="Poměrná hloubka" type="range" min="0" max="100000" value="0">
        <div><small>Okraj</small><output></output><small>Střed</small></div>
      </div>
    </footer>
    <dialog aria-label="Původ údajů a omezení modelu">
      <div><button class="ct-close" aria-label="Zavřít popis modelu">${svg(X)}</button><article></article></div>
    </dialog>
  `
  container.append(panel)
  const get = selector=>panel.querySelector(selector)
  const stage = get('.ct-view'), canvas = get('canvas'), g = canvas.getContext('2d')
  const slider = get('input'), play = get('.ct-play'), modal = get('dialog')
  const buttons = [...panel.querySelectorAll('[data-world]')]
  let id, model, layer, art, depth = 0, angle = -.56, animation, playing = false, pointer = null
  let width, height, radius
  const stop = ()=>{
    cancelAnimationFrame(animation)
    playing = false
    play.innerHTML = svg(depth===1?RotateCcw:Play)
    play.title = depth===1?'Znovu od povrchu':'Spustit sestup'
    play.setAttribute('aria-label',play.title)
  }
  const end = i=>model.layers[i+1]?.[0] ?? model.radius
  const layerAt = t=>model.layers.findLastIndex(([start])=>start<=t*model.radius+1e-8)
  const fraction = t=>(100*t).toLocaleString('cs-CZ',{maximumFractionDigits:2})+' %'
  function render() {
    if (!radius || panel.hidden || !art) return
    const px = canvas.width/width
    g.setTransform(px,0,0,px,canvas.width/2,canvas.height/2)
    g.clearRect(-width,-height,width*2,height*2)
    const circle = r=>{g.beginPath();g.arc(0,0,r,0,tau)}
    const aura = g.createRadialGradient(0,0,radius*.98,0,0,radius*1.16)
    aura.addColorStop(0,model.accent+'70')
    aura.addColorStop(.24,model.accent+'1b')
    aura.addColorStop(1,model.accent+'00')
    g.fillStyle = aura
    circle(radius*1.16);g.fill()
    const size = radius*720/716
    g.drawImage(art,-size,-size,size*2,size*2)
    g.save()
    g.strokeStyle = '#d9ecff50'
    g.lineWidth = 1
    for (let i=0;i<120;i++) {
      g.beginPath()
      g.moveTo(radius+10,0)
      g.lineTo(radius+(i%10===0?19:13),0)
      g.stroke()
      g.rotate(tau/120)
    }
    g.restore()
    const outer = radius*(1-model.layers[layer][0]/model.radius)
    const inner = radius*(1-end(layer)/model.radius)
    g.strokeStyle = '#fffae5be'
    g.lineWidth = 1
    if (model.schematic) g.setLineDash([3,5])
    circle(outer);g.stroke()
    if (inner>0) {circle(inner);g.stroke()}
    g.setLineDash([])
    const dist = radius*(1-depth)
    g.rotate(angle)
    g.lineWidth = 2
    g.strokeStyle = '#09081369'
    g.beginPath();g.moveTo(0,0);g.lineTo(radius+18,0);g.stroke()
    g.lineWidth = 1
    g.strokeStyle = '#fff9'
    g.setLineDash([3,5])
    g.beginPath();g.moveTo(0,0);g.lineTo(dist,0);g.stroke()
    g.setLineDash([])
    g.lineWidth = 1.8
    g.strokeStyle = 'white'
    g.beginPath();g.moveTo(dist,0);g.lineTo(radius+18,0);g.stroke()
    g.translate(dist,0)
    circle(12);g.fillStyle='#0c1527';g.fill();g.stroke()
    circle(5);g.fillStyle=model.accent;g.fill()
  }
  function resize() {
    if(panel.hidden) return
    width = stage.clientWidth
    height = stage.clientHeight
    const dpr = Math.min(2,window.devicePixelRatio || 1)
    canvas.width = width*dpr
    canvas.height = height*dpr
    radius = Math.max(0, Math.min(width,height)*.5-32)
    render()
  }
  const observer = new ResizeObserver(resize)
  function set(t) {
    if (!model || !Number.isFinite(t)) return
    depth = Math.max(0,Math.min(1,t))
    const i = layerAt(depth)
    if (layer!==i) {
      layer = i
      const [,name,,fact,unit,text] = model.layers[i]
      get('.ct-count').textContent = model.name+'  /  '+(i+1)+' z '+model.layers.length
      get('h3').textContent = name
      get('.ct-caption').textContent = model.name+' · '+name
      get('.ct-fact strong').textContent = fact
      get('.ct-fact span').textContent = unit
      get('.ct-text').textContent = text
      panel.querySelectorAll('.ct-layers button').forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
    }
    const distance = format(depth*model.radius)+' km'
    slider.value = Math.round(depth*100000)
    slider.style.setProperty('--pos',depth*100+'%')
    slider.setAttribute('aria-valuetext',distance+' · '+model.layers[layer][1])
    get('.ct-depth strong').textContent = distance
    get('output').textContent = fraction(depth)+' cesty'
    if (!playing && (depth===1 || play.title==='Znovu od povrchu')) stop()
    render()
  }
  function aim(t) {
    stop()
    const start = depth
    const now = performance.now()
    const fly = time=>{
      const elapsed = Math.min(1,(time-now)/600)
      set(start+(t-start)*elapsed*elapsed*(3-2*elapsed))
      if (elapsed < 1) animation = requestAnimationFrame(fly)
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) set(t)
    else animation = requestAnimationFrame(fly)
  }
  function select(key) {
    stop()
    id = Object.hasOwn(models,key) ? key : 'earth'
    model = models[id]
    panel.style.setProperty('--core',model.accent)
    for (const el of buttons) el.setAttribute('aria-pressed',el.dataset.world===id)
    const list = get('.ct-layers')
    list.innerHTML = model.layers.map(([a,name,c],i)=>`
      <button style="--zone:${c}"><i></i>${name}
        <small>${model.schematic ? '≈ '+Math.round(a/model.radius*100)+' %' : format(a)+' km'}</small>
      </button>`).join('')
    ;[...list.children].forEach((el,i)=>{
      el.title = 'Přejít doprostřed vrstvy'
      el.onclick = ()=>aim((model.layers[i][0]+end(i))/(2*model.radius))
    })
    layer = -1
    art = paint(model)
    set(depth)
  }
  // Give even a paper-thin shell a full reading interval in automatic mode.
  play.onclick = ()=>{
    if (playing) return stop()
    stop()
    if (depth===1) set(0)
    playing = true
    play.innerHTML = svg(Pause)
    play.title = 'Pozastavit sestup'
    play.setAttribute('aria-label',play.title)
    const first = layerAt(depth)
    const start = first + (depth*model.radius-model.layers[first][0])/(end(first)-model.layers[first][0])
    const now = performance.now()
    const tick = time=>{
      const progress = start+Math.max(0,time-now)/7400
      const i = Math.floor(progress)
      if (i>=model.layers.length) {set(1);stop();return}
      const from = model.layers[i][0]
      set((from+(progress-i)*(end(i)-from))/model.radius)
      animation = requestAnimationFrame(tick)
    }
    animation = requestAnimationFrame(tick)
  }
  buttons.forEach(el=>{el.onclick = ()=>select(el.dataset.world)})
  slider.oninput = ()=>{stop();set(slider.value/100000)}
  function move(e) {
    if (pointer!==e.pointerId || !radius) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX-rect.left-width/2, y = e.clientY-rect.top-height/2
    angle = Math.atan2(y,x)
    const r = Math.hypot(x,y)
    set(r<4 ? 1 : 1-r/radius)
  }
  canvas.onpointerdown = e=>{
    if (pointer!==null || e.button!==0) return
    stop()
    pointer = e.pointerId
    canvas.setPointerCapture(pointer)
    move(e)
  }
  canvas.onpointermove = move
  canvas.onlostpointercapture = ()=>{pointer=null}
  get('.ct-info').onclick = ()=>{
    stop()
    get('article').innerHTML = `
      <small>${model.name} · orientační poloměr ${format(model.radius)} km</small>
      <h3>Co ukazuje řez</h3>
      <p>${model.note}</p>
      <p>Všechny barvy, textury a pohyb sondy jsou ilustrace. Zóny jsou zjednodušené. Hloubku měříme od okraje modelové koule. Čísla ve výkladu popisují celou vrstvu nebo její část. Sonda v daném bodě nic neměří.</p>
      <p>Táhni po řezu nebo použij posuvník. Čísla u vrstev ukazují, kde každá začíná. Tlačítkem přejdeš doprostřed zvolené vrstvy. Přepnutí tělesa zachová poměrnou hloubku. Při automatickém sestupu dostane každá vrstva stejně času.</p>
      <p><a href="${src(id)}" target="_blank" rel="noopener noreferrer">NASA Science · ${model.name}</a> — rozměry a stavba tělesa. Rozpis použitých hodnot najdeš v souboru INTERIOR.md.</p>`
    modal.showModal()
  }
  get('.ct-exit').onclick = ()=>onExit?.()
  get('.ct-close').onclick = ()=>modal.close()
  modal.onclick = e=>{if (e.target===modal) modal.close()}
  function keydown(e) {
    if (panel.hidden || panel.closest('[inert]') || modal.open) return
    if (e.key==='Escape') { e.stopPropagation(); onExit?.() }
  }
  function show(key='earth') {
    if (!panel.hidden && key===id) return
    panel.hidden = false
    panel.focus({preventScroll:true})
    depth = 0
    angle = -.56
    select(key)
    resize()
    observer.observe(stage)
    document.addEventListener('keydown',keydown,true)
  }
  function hide() {
    stop()
    modal.close()
    pointer = null
    panel.hidden = true
    observer.disconnect()
    document.removeEventListener('keydown',keydown,true)
    art = null
    canvas.width = canvas.height = 1
  }
  function seek(t) { if (!panel.hidden) { if(playing) stop();set(t) } }
  return {show,hide,seek,destroy(){hide();panel.remove()}}
}
