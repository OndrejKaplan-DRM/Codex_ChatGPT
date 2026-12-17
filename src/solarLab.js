import { asset } from './assets.js'
import { days, reports, original, reportUrl, position } from './solarData.js'
import { createElement, X, Play, Pause, Crosshair, Plus, Minus, Maximize, BookOpen, ChevronsLeftRight, ChevronDown, ArrowLeftRight } from 'lucide'
import './solarLab.css'

const channels = {
  Ic: ['Fotosféra', 'HMI · 6173 Å', 'Tmavé skvrny jsou chladnější než okolí. Silné magnetické pole tam omezuje přenos tepla. Oranžový odstín je umělý.'],
  M: ['Magnetogram', 'HMI · pole', 'Černá a bílá značí opačnou polaritu složky magnetického pole ve směru pohledu. Šedá může skrývat i silné pole natočené napříč.'],
  171: ['Koróna', 'AIA · 171 Å', 'V tomto extrémně ultrafialovém pásmu vyniká záření železa Fe IX. Sleduj oblouky v koróně nad skvrnami. Zlaté zbarvení je ilustrativní.'],
  304: ['Chromosféra', 'AIA · 304 Å', 'Extrémní ultrafialové záření helia He II odhaluje chromosféru a přechodovou oblast. Všimni si výběžků u okraje. Červená je umělá.']
}
const filters = ['Ic','M','171','304']
const icon = i => createElement(i, {width:18,height:18,'stroke-width':1.7,'aria-hidden':'true'}).outerHTML
const btn = (key,title,svg,text='') => `<button data-sol="${key}" aria-label="${title}" title="${title}">${icon(svg)}${text}</button>`
const link = (url, label) => `<a href="${url}" rel="noopener noreferrer" target="_blank">${label}</a>`
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const time = (frame, ch) => ['M','Ic'].includes(ch) ? '12:00' : frame[ch][0]
const credits = 'NASA/SDO &amp; AIA, HMI science teams'
const selectors = ['Levá', 'Pravá'].map((side,i)=>`<label class="sl-pick">
  <small></small><select aria-label="${side} vrstva">${filters.map(ch=>`<option value="${ch}">${channels[ch][0]}</option>`).join('')}</select>${icon(ChevronDown)}
</label>`)

// All four frames share the same disk diameter on screen. HMI's JPEG has
// no FITS header, so its limb is estimated separately from the AIA scale.
function geometry(frame, ch) {
  const values = frame[ch]
  if (values.length === 2) return { x: 2048, y: 2048, r: values[1] }
  const [l,r,t,b] = values
  return { x: (4096+l-r)/2, y: (4096+t-b)/2, r: 2048-(l+r+t+b)/4 }
}

// Apply the illustration palette once to the archived grayscale EUV frames.
// No normalization per day, so the palette never changes during playback.
function tint(image, ch) {
  if (ch !== '171' && ch !== '304') return image
  const layer = document.createElement('canvas')
  layer.width = layer.height = image.naturalWidth
  const ctx = layer.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0,0,layer.width,layer.height)
  const rgb = pixels.data
  const lut = Array.from({length:256},(_,i) => {
    const f = i/255
    return ch === '171' ? [i*1.65, i*1.08+i*f*.13, i*f*1.07] : [i*1.9, i*(.16+f*.9), i*f*f*.98]
  })
  for (let i=0; i<rgb.length; i+=4) {
    const color = lut[rgb[i]]
    rgb[i] = color[0]
    rgb[i+1] = color[1]
    rgb[i+2] = color[2]
  }
  ctx.putImageData(pixels, 0, 0)
  return layer
}

export function createSolarLab(container, {onExit} = {}) {
  const root = document.createElement('section')
  root.className = 'solar-lab'
  root.hidden = true
  root.tabIndex = -1
  root.setAttribute('aria-label','Sluneční observatoř')
  root.innerHTML = `
    <header>
      <div><small>NASA / SDO  ·  05 — 12 / 05 / 2024</small><h2>Sluneční observatoř</h2></div>
      <div>${btn('info','Snímky, měření a zdroje',BookOpen,'<span>Zdroje</span>')}${btn('exit','Zavřít observatoř',X)}</div>
    </header>
    <div class="sl-body">
      <div class="sl-view">
        <canvas aria-label="Porovnání dvou měření slunečního disku"></canvas>
        <div class="sl-line" tabindex="0" role="slider" aria-label="Rozhraní vrstev" aria-valuemin="0" aria-valuemax="100">
          <span>${icon(ChevronsLeftRight)}</span>
        </div>
        <div class="sl-scale"><i></i> Země v měřítku</div>
        <div class="sl-zoom">
          ${btn('minus','Oddálit', Minus)}<output></output>${btn('plus','Přiblížit', Plus)}${btn('reset','Celý disk', Maximize)}
        </div>
        <div class="sl-status" role="status" hidden></div>
      </div>
      <aside>
        <div class="sl-heading"><small>Aktivní oblast</small><h3>AR 3664</h3></div>
        <div class="sl-pair">${selectors[0]}${btn('switch','Prohodit vrstvy',ArrowLeftRight)}${selectors[1]}</div>
        <div class="sl-guide"></div>
        ${btn('lock','Sledovat oblast AR 3664',Crosshair,'<span>Zaměřit AR 3664</span>')}
        <div class="sl-reading"><small></small><div class="sl-bars"></div><p></p></div>
      </aside>
    </div>
    <footer>${btn('play','Přehrát osm dní',Play)}
      <div class="sl-date"><strong></strong><small>12 h UTC · snímek dne</small></div>
      <div class="sl-days" role="group" aria-label="Květen 2024">
        ${days.map((frame,i)=>`<button data-day="${i}" aria-label="${i+5}. května 2024">${frame.d}</button>`).join('')}
      </div>
    </footer>
    <dialog aria-label="Snímky, měření a zdroje"><div>${btn('close','Zavřít zdroje',X)}<article></article></div></dialog>`
  container.append(root)
  const get = selector => root.querySelector(selector)
  const control = key => get(`[data-sol="${key}"]`)
  const view = get('.sl-view'), canvas = get('canvas'), ctx = canvas.getContext('2d')
  const divider = get('.sl-line'), modal = get('dialog'), status = get('.sl-status')
  const picks = [...root.querySelectorAll('select')]
  const dayBtns = [...root.querySelectorAll('[data-day]')]
  const selected = ['Ic','171']
  let day = 4, split = .5, zoom = 1, cx = 0, cy = 0, locked = false
  let pendingDay, pair, sequence = 0, timer, loading, animation, playing = false
  const cache = new Map(), pointers = new Map()
  const ref = () => .455*Math.min(view.clientWidth, view.clientHeight)
  function plot() {
    if (root.hidden || !pair) return
    const width = view.clientWidth, height = view.clientHeight
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    if (!width || !height) return
    if (canvas.width !== Math.round(width*dpr)) canvas.width = Math.round(width*dpr)
    if (canvas.height !== Math.round(height*dpr)) canvas.height = Math.round(height*dpr)
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.fillStyle = '#000'
    ctx.fillRect(0,0,width,height)
    const r = ref()*zoom
    const x = width/2-cx*r, y = height/2-cy*r
    for (let side=0;side<2;side++) {
      const {image, geo} = pair[side]
      const unit = r/geo.r
      ctx.save()
      ctx.beginPath()
      ctx.rect(side ? split*width : 0,0,width*(side ? 1-split : split),height)
      ctx.clip()
      // Exclude the archive's embedded bottom caption on the HMI JPEGs.
      const fraction = geo.r > 1800 ? .972 : 1
      ctx.drawImage(image,0,0,image.width,image.height*fraction,x-geo.x*unit,y-geo.y*unit,4096*unit,4096*unit*fraction)
      ctx.restore()
    }
    const p = position(day)
    if (!locked && zoom < 2) {
      const ax = x+p.x*r, ay = y+p.y*r
      ctx.beginPath()
      ctx.arc(ax,ay,.2*r,0,2*Math.PI)
      ctx.strokeStyle = '#fff8'
      ctx.setLineDash([3,5])
      ctx.stroke()
      ctx.setLineDash([])
      const direction = ax > width*.7 ? -1 : 1
      const tx = ax + direction*r*.16, ty = ay+r*.22
      ctx.font = 'bold 12px monospace'
      ctx.fillStyle = '#091019df'
      ctx.fillRect(tx-(direction < 0 ? 64 : 0),ty-12,64,23)
      ctx.fillStyle = '#fff'
      ctx.fillText('AR 3664',tx + (direction < 0 ? -57 : 7),ty+4)
    }
    divider.style.left = `${100*split}%`
    divider.setAttribute('aria-valuenow',Math.round(100*split))
    get('.sl-scale i').style.width = `${2*r*12756/1400000}px`
    get('output').textContent = zoom.toFixed(1).replace('.',',')+'×'
    control('minus').disabled = zoom <= 1
    control('plus').disabled = zoom >= 8
    control('lock').setAttribute('aria-pressed',locked)
    control('lock').querySelector('span').textContent = locked ? 'Zpět na celý disk' : 'Zaměřit AR 3664'
    view.classList.toggle('sl-detail',zoom > 1)
  }

  async function load(frame,ch) {
    const file = 'solar/'+frame.d+'-'+ch+'.webp'
    if (!cache.has(file)) {
      const img = new Image()
      img.src = asset(file)
      cache.set(file,img.decode().then(()=>({
        image:tint(img,ch), geo:geometry(frame,ch)
      })).catch(err=>{cache.delete(file); throw err}))
      if (cache.size > 4) cache.delete(cache.keys().next().value)
    }
    return cache.get(file)
  }
  function updateText() {
    picks.forEach((select,i)=>{
      select.value = selected[i]
      select.previousElementSibling.textContent = channels[selected[i]][1]
      select.parentElement.dataset.filter = selected[i]
    })
    dayBtns.forEach((el,i)=>el.setAttribute('aria-pressed',day===i))
    get('.sl-date strong').textContent = (day+5)+'. května 2024'
    const [a,b] = selected
    const observation = [a,b].includes('M') ?
      'Najdeš pod tmavými skvrnami obě polarity? Černá a bílá ukazují opačné směry pole v ose pohledu.' :
      [a,b].includes('Ic') ?
      'Co září nad tmavou skvrnou? Přetáhni dělicí čáru přes skupinu skvrn a porovnej fotosféru s ultrafialovým snímkem.' :
      'Které detaily kopírují skvrny a které vybíhají nad okraj disku? Porovnej chladnější a teplejší oblasti atmosféry.'
    get('.sl-guide').innerHTML = `<p>${observation}</p><small>Výklad vrstev a časy ve zdrojích</small>`
    get('.sl-reading small').textContent = 'Počet skvrn v oblasti · NOAA'
    get('.sl-bars').innerHTML = reports.slice(0,8).map(([,,count],i)=>
      `<div class="${i===day?'sl-active':''}"><i style="height:${count/81*100}%"></i><span>${count}</span></div>`).join('')
    get('.sl-reading p').textContent = `${day+5}. 5. · hlášení v 00:30 UTC · ${reports[day][2]} skvrn`
  }
  function play(value) {
    clearTimeout(timer)
    playing = value
    const button = control('play')
    button.innerHTML = icon(playing ? Pause : Play)
    button.title = playing ? 'Pozastavit' : 'Přehrát osm dní'
    button.setAttribute('aria-label',button.title)
    if (playing && pair) timer = setTimeout(()=>refresh((day+1)%days.length),1500)
  }
  async function refresh(next = day) {
    if (root.hidden) return
    clearTimeout(timer)
    clearTimeout(loading)
    pendingDay=next
    const request = ++sequence
    const frame = days[next]
    loading = setTimeout(()=>{status.hidden=false; status.textContent='Načítám snímky…'},180)
    try {
      const images = await Promise.all(selected.map(ch=>load(frame,ch)))
      if (request !== sequence) return
      clearTimeout(loading)
      pendingDay=undefined
      status.hidden = true
      day = next
      pair = images
      if (locked) {
        const pos = position(day)
        cx = pos.x
        cy = pos.y
      }
      updateText()
      plot()
      if (playing) play(true)
    } catch {
      if (request !== sequence) return
      clearTimeout(loading)
      play(false)
      pendingDay=undefined
      pair = null
      ctx.clearRect(0,0,canvas.width,canvas.height)
      status.hidden = false
      status.innerHTML = '<button>Snímky se nenačetly. Zkusit znovu</button>'
      status.firstElementChild.onclick = ()=>refresh(next)
    }
  }

  function explain() {
    play(false)
    const frame = days[day]
    get('article').innerHTML = `
      <small>${day+5}. května 2024 · ${credits}</small><h3>Jak číst snímky</h3>
      ${selected.map((ch,i)=>`<h4>${i===0?'Vlevo':'Vpravo'} · ${channels[ch][0]}</h4>
        ${link(original(frame,ch),channels[ch][1]+' · '+time(frame,ch)+' UTC')}
        <p>${channels[ch][2]}</p>`).join('')}
      <p>Jeden den představují dva různé pohledy kolem poledne. U HMI uvádíme čas v názvu souboru, u AIA začátek pozorování. Průměry disků jsou zarovnané přibližně. Barva ani jas samy neurčují teplotu.</p>
      <p>${link('https://sdo.gsfc.nasa.gov/data/channels.php','NASA · pásma HMI a AIA')} · ${link('https://science.nasa.gov/sun/sunspots/','NASA · skvrny')} · ${link('https://soho.nascom.nasa.gov/data/realtime/image-description.html','SOHO · čtení polarity')}</p>
      <h4>Co znamená kroužek?</h4>
      <p>Odhad středu oblasti AR 3664 vychází z poloh uvedených pro dvě sousední půlnoci. Kroužek slouží k orientaci. Počet skvrn v grafu pochází z denního hlášení vydaného v 00:30 UTC za předchozí den. Polední snímek může vypadat jinak.</p>
      <p>${link('https://www.swpc.noaa.gov/products/solar-region-summary','USAF/NOAA · SRS')} · ${[day+5,day+6].map(d=>link(reportUrl(d),d+'. 5.')).join(' · ')}</p>
      <p>Modrá tečka ilustruje poměr průměrů ${link('https://science.nasa.gov/earth/facts/','Země (12 756 km)')} a ${link('https://science.nasa.gov/sun/facts/','Slunce (asi 1,4 mil. km)')}. Při přiblížení se zvětší spolu s diskem.</p>
      <h4>Ovládání</h4>
      <p>Táhni za dělicí čáru. Přibliž kolečkem nebo dvěma prsty, zvětšený obraz posouvej tahem. Šipky na dělicí čáře mění poměr vrstev. Tlačítko se zaměřovačem udrží vybranou oblast uprostřed i při přehrávání.</p>
      `
    modal.showModal()
  }

  function focusArea(follow) {
    cancelAnimationFrame(animation)
    locked = follow
    const target = follow ? position(day) : {x:0,y:0}
    const from = {x:cx,y:cy,z:zoom}
    const start = performance.now()
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
    const step = now=>{
      const t = instant ? 1 : 1 - (1-clamp((now-start)/480,0,1))**3
      zoom = from.z + ((follow ? 4 : 1)-from.z)*t
      cx = from.x+(target.x-from.x)*t
      cy = from.y+(target.y-from.y)*t
      plot()
      if (t < 1) animation = requestAnimationFrame(step)
    }
    step(start)
  }
  function pan(x,y) {
    const limit = Math.min(1,1.4*(zoom-1))
    cx = clamp(x,-limit,limit)
    cy = clamp(y,-limit,limit)
    plot()
  }
  function enlarge(factor,x=0,y=0) {
    cancelAnimationFrame(animation)
    const old = zoom
    zoom = clamp(zoom*factor,1,8)
    if (zoom < 2) locked = false
    const shift = (1/old-1/zoom)/ref()
    if (locked) plot()
    else pan(cx+x*shift,cy+y*shift)
  }
  function slide(x) { split = clamp(x,0,1); plot() }
  function pointer(e) {
    const rect = view.getBoundingClientRect()
    return {x:e.clientX-rect.left,y:e.clientY-rect.top}
  }
  function span() {
    const [a,b] = pointers.values()
    return Math.max(Math.hypot(a.x-b.x,a.y-b.y),1)
  }
  let drag
  view.onpointerdown = e=>{
    if (e.target.closest('button,.sl-zoom,.sl-status') || e.button !== 0 || !pair) return
    const p = pointer(e)
    view.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,p)
    drag = pointers.size > 1 ? 'zoom' : (zoom===1 || Math.abs(p.x-split*view.clientWidth)<26 ? 'split':'pan')
  }
  view.onpointermove = e=>{
    const old = pointers.get(e.pointerId)
    if (!old) return
    const p = pointer(e)
    const distance = pointers.size > 1 ? span() : 1
    pointers.set(e.pointerId,p)
    if (pointers.size > 1) {
      const [a,b] = pointers.values()
      enlarge(span()/distance,(a.x+b.x-view.clientWidth)/2,(a.y+b.y-view.clientHeight)/2)
    } else if (drag==='split') slide(p.x/view.clientWidth)
    else if (drag==='pan') {
      cancelAnimationFrame(animation)
      locked = false
      pan(cx-(p.x-old.x)/ref()/zoom,cy-(p.y-old.y)/ref()/zoom)
    }
  }
  view.onlostpointercapture = e=>pointers.delete(e.pointerId)
  view.onwheel = e=>{
    e.preventDefault()
    const p = pointer(e)
    enlarge(Math.exp(-e.deltaY*.002),p.x-view.clientWidth/2,p.y-view.clientHeight/2)
  }
  divider.onkeydown = e=>{
    const delta = {ArrowLeft:-.025,ArrowRight:.025,Home:-1,End:1}[e.key]
    if (delta) { e.preventDefault(); e.stopPropagation(); slide(split+delta) }
  }
  control('play').onclick = ()=>play(!playing)
  control('lock').onclick = ()=>focusArea(!locked)
  control('reset').onclick = ()=>{ slide(.5); focusArea(false) }
  control('minus').onclick = ()=>enlarge(1/1.5)
  control('plus').onclick = ()=>enlarge(1.5)
  control('exit').onclick = ()=>onExit?.()
  control('info').onclick = explain
  control('close').onclick = ()=>modal.close()
  modal.onclick = e=>{ if (e.target===modal) modal.close() }
  control('switch').onclick = ()=>{ selected.reverse();refresh() }
  picks.forEach((select,i)=>{
    select.onchange = ()=>{
      if (selected[1-i] === select.value) selected[1-i] = selected[i]
      selected[i] = select.value
      refresh()
    }
  })
  dayBtns.forEach((b,i)=>{ b.onclick = ()=>{play(false); refresh(i)} })
  function keys(e) {
    if (root.hidden || modal.open || root.closest('[inert]')) return
    if (e.key==='Escape') {
      e.stopPropagation()
      onExit?.()
    }
  }
  const resize = new ResizeObserver(plot)
  function show() {
    if (!root.hidden) return
    if(root.closest('[inert]')){
      selected[0]='Ic'
      selected[1]='171'
      day=0
      zoom=1
      cx=cy=0
      split=.5
      locked=false
    }
    root.hidden = false
    root.focus({preventScroll:true})
    resize.observe(view)
    document.addEventListener('keydown',keys,true)
    updateText()
    refresh()
  }
  function hide() {
    ++sequence
    play(false)
    clearTimeout(loading)
    cancelAnimationFrame(animation)
    modal.close()
    root.hidden = true
    pointers.clear()
    resize.disconnect()
    document.removeEventListener('keydown',keys,true)
    cache.clear()
    pair = null
    canvas.width = canvas.height = 1
  }
  function seek(progress) {
    const i = Math.round(clamp(progress,0,1)*(days.length-1))
    if (root.hidden) day = i
    else if ((pendingDay??day)!==i) {play(false);refresh(i)}
  }
  return {show,hide,seek,destroy(){hide();root.remove()}}
}
