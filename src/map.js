import { asset } from './assets.js'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, CircleDot,
  Info, LocateFixed, Minus, Orbit, Pause, Play, Plus, RotateCcw, X, createElement } from 'lucide'
import { bodies } from './bodies.js'
import { orbit, position } from './orbits.js'
import './map.css'

const DAY = 86400000
const START = Date.UTC(1800, 0), END = Date.UTC(2051, 0) - 1
const clamp = (x, min, max) => Math.min(Math.max(x, min), max)
const mix = (a, b, t) => a + (b - a) * t
const distanceFormat = new Intl.NumberFormat('cs-CZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dateFormat = new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' })
const speeds = [1, 7, 30, 365]
const speedNames = ['1 den', '7 dní', '30 dní', '365 dní']
const overviewRadius = [0, .165, .266, .361, .461, .617, .75, .875, 1]
const diskSize = [81, 19, 27, 30, 23, 61, 50, 37, 36]
const outerAU = bodies.find(b => b.id === 'neptune').au

function icon(node) {
  const svg = createElement(node)
  svg.setAttribute('aria-hidden', 'true')
  return svg.outerHTML
}
function control(cls, title, node, text = '') {
  return `<button type="button" class="om-${cls}" title="${title}" aria-label="${title}">${icon(node)}${text}</button>`
}

// Illustration only. The main belt is a cloud of test particles, not an asteroid catalogue.
function makeBelt() {
  let seed = 9375
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  return Array.from({ length: 3300 }, () => {
    const a = rand() * Math.PI * 2, f = (rand() + rand()) / 2
    return { x: Math.cos(a), y: Math.sin(a), z: .065 * (rand() - .5), f, size: .3 + rand() ** 3 * 1.25 }
  })
}

const directions = [[1,0],[-1,0],[0,1],[0,-1],[.75,.65],[-.75,.65],[.75,-.65],[-.75,-.65]]

// Greedy label placement keeps the inner planets selectable even at the true distance scale.
function placeLabel(p, reserved, w, h) {
  const width = p.nameWidth + 12, height = 26
  const rx = p.body.id === 'saturn' ? p.radius * 1.65 : p.radius
  let best, score = Infinity
  for (let gap = 0; gap <= 140 && score > gap * .5; gap += 20) {
    for (let i = 0; i < directions.length; i++) {
      const [dx, dy] = directions[i]
      const x = p.x + dx * (rx + 6 + gap) + Math.sign(dx) * width / 2
      const y = p.y + dy * (p.radius + 4 + gap) + Math.sign(dy) * height / 2
      const l = x - width / 2, r = l + width, t = y - height / 2, b = t + height
      let cost = gap + i * 1.2 + (p.direction === i ? 0 : 7)
      if (l < 4 || r > w - 4 || t < 0 || b > h) cost += 500
      for (const rect of reserved) {
        if (l < rect.r && r > rect.l && t < rect.b && b > rect.t) cost += 160
      }
      if (cost < score) {
        score = cost
        best = { x, y, l, r, t, b, gap, i }
      }
    }
  }
  reserved.push(best)
  p.direction = best.i
  return best
}

export function createMap(container, { onSelect }) {
  const el = document.createElement('section')
  el.className = 'orrery'
  el.hidden = true
  el.setAttribute('aria-label', 'Dráhy planet')
  el.innerHTML = `
    <div class="om-space" tabindex="0" role="group" aria-label="Pohled na dráhy planet. Šipkami pohled natočíš, klávesami plus a minus přiblížíš nebo oddálíš.">
      <canvas aria-hidden="true"></canvas>
    </div>
    <div class="om-tools">
      <div class="om-scale om-glass" role="group" aria-label="Měřítko vzdáleností">
        <button type="button" aria-pressed="true" title="Upravené vzdálenosti">Přehled</button>
        <button type="button" aria-pressed="false" title="Skutečné poměry vzdáleností">V měřítku</button>
      </div>
      ${control('help', 'O mapě a ovládání', Info)}
      <aside class="om-notes om-glass" hidden>
        ${control('close', 'Zavřít nápovědu', X)}
        <strong>Jak číst mapu</strong>
        <p>V přehledu má každá dráha vlastní měřítko. Druhý režim zachovává poměr vzdáleností. Pro nejlepší srovnání zvol pohled shora.</p>
        <p>Velikosti těles jsou ilustrační, stejně jako pás planetek mezi Marsem a Jupiterem. Měřítko vlevo dole platí ve vodorovném směru v rovině oběhu Země. Jedna astronomická jednotka (au) měří přibližně 150 milionů kilometrů.</p>
        <p>Tažením měníš úhel pohledu. Kolečkem nebo dvěma prsty přibližuješ. Pro posun táhni dvěma prsty nebo drž Shift a táhni myší.</p>
        <small>Polohy podle modelu JPL pro roky 1800–2050 jsou přibližné. U Země sledujeme těžiště soustavy Země a Měsíce.</small>
      </aside>
    </div>
    <div class="om-ruler" hidden>
      <span></span>
      <small>Zvětšená tělesa</small>
    </div>
    ${control('tilt', 'Pohled shora', CircleDot, '<span>Pohled shora</span>')}
    <div class="om-zoom om-glass">
      ${control('plus', 'Přiblížit', Plus)}
      ${control('reset', 'Obnovit pohled', LocateFixed)}
      ${control('minus', 'Oddálit', Minus)}
    </div>
    <div class="om-time om-glass">
      ${control('date', 'Zvolit datum a čas', CalendarDays, '<span><b></b><small></small></span>')}
      <i></i>
      <div class="om-playback">
        ${control('back', 'Předchozí den', ChevronLeft)}
        ${control('play', 'Spustit simulaci', Play)}
        ${control('forward', 'Další den', ChevronRight)}
      </div>
      <label class="om-speed" title="Rychlost a směr času">
        <span></span>${icon(ChevronDown)}
        <select aria-label="Rychlost a směr času">
          ${[1, -1].map(sign => `
            <optgroup label="${sign > 0 ? 'Dopředu' : 'Zpět'}">
              ${speeds.map((n,i) => `<option value="${sign*n}">${speedNames[i]} / s</option>`).join('')}
            </optgroup>`).join('')}
        </select>
      </label>
      <i></i>
      ${control('today', 'Nastavit aktuální čas', RotateCcw, '<span>Dnes</span>')}
      <form class="om-picker om-glass" hidden>
        ${control('close', 'Zavřít výběr data', X)}
        <label>Datum a čas v UTC<input type="datetime-local" lang="cs" min="1800-01-01T00:00" max="2050-12-31T23:59" required></label>
        <button type="submit">Nastavit</button>
      </form>
    </div>
  `
  container.append(el)
  const $ = sel => el.querySelector(sel)
  const canvas = $('canvas'), ctx = canvas.getContext('2d')
  const space = $('.om-space'), picker = $('.om-picker'), notes = $('.om-notes')
  const play = $('.om-play'), speed = $('.om-speed select'), tilt = $('.om-tilt'), ruler = $('.om-ruler')
  const pointers = new Map(), belt = makeBelt()
  const controller = new AbortController()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const listen = (target, event, fn, options) => target.addEventListener(event, fn, { ...options, signal: controller.signal })

  let w, h, cx, cy, bounds, portrait, halfW, halfH
  let view, target, transition, frame, lastTime, running = false, date = clamp(Date.now(), START, END)
  let dragging = false, hovered, focused
  const planets = bodies.map((body, index) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'om-body'
    btn.setAttribute('aria-label', 'Prozkoumat těleso ' + body.name)
    btn.innerHTML = `<img draggable="false" src="${asset('thumbs/'+body.id+'.webp')}" alt=""><span>${body.name}<small></small></span>`
    space.append(btn)
    const p = { body, index, btn, name: btn.querySelector('span'), info: btn.querySelector('small') }
    btn.onclick = () => { if (!dragging) onSelect(body.id) }
    btn.onpointerenter = e => { if (e.pointerType === 'mouse') { hovered = p; redraw() } }
    btn.onpointerleave = () => { if (hovered === p) { hovered = null; redraw() } }
    btn.onfocus = () => { if (btn.matches(':focus-visible')) { focused = p; redraw() } }
    btn.onblur = () => { focused = null; redraw() }
    return p
  })

  function resetView(scale = 0) {
    const ratio = portrait ? halfW / halfH : halfH / halfW
    return { angle: 1.01, elevation: Math.asin(clamp(ratio, .24, .9)), x: 0, y: 0, zoom: 1, scale }
  }
  function resize() {
    if (el.hidden || !el.offsetWidth || !el.offsetHeight) return
    const first = !w || w !== el.offsetWidth || h !== el.offsetHeight
    w = el.offsetWidth
    h = el.offsetHeight
    const pr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = w * pr
    canvas.height = h * pr
    ctx.setTransform(pr, 0, 0, pr, 0, 0)
    const compact = w < 640
    halfW = (w - (compact ? 46 : 104)) / 2
    halfH = Math.max(60, (h - (h < 450 ? 120 : 165)) / 2)
    portrait = halfW < halfH
    cx = w / 2
    cy = h / 2 - (compact || h < 450 ? 10 : 24)
    if (first) {
      changeView(resetView(target?.scale), false)
    }
    const rect = el.getBoundingClientRect()
    bounds = ['.om-tools', '.om-tilt', '.om-zoom', '.om-time'].map(sel => {
      const box = $(sel).getBoundingClientRect()
      return { t: box.top - rect.top - 5, l: box.left - rect.left - 5, r: box.right - rect.left + 5, b: box.bottom - rect.top + 5 }
    })
    for (const p of planets) {
      ctx.font = getComputedStyle(p.name).font || 'bold 14px sans-serif'
      p.nameWidth = Math.ceil(ctx.measureText(p.body.name).width)
    }
    redraw()
  }

  function redraw() {
    if (!frame && !el.hidden && w) frame = requestAnimationFrame(render)
  }
  function changeView(next, animate = true) {
    const duration = animate && !reduced.matches ? 420 : 0
    transition = duration ? { from: view, start: performance.now(), duration } : null
    target = { ...target, ...next }
    if (!duration) view = target
    const top = target.elevation >= Math.PI / 2 - .01
    const title = top ? 'Šikmý pohled' : 'Pohled shora'
    if (tilt.title !== title) {
      tilt.title = title
      tilt.setAttribute('aria-label', title)
      tilt.innerHTML = icon(top ? Orbit : CircleDot) + '<span>' + title + '</span>'
    }
    redraw()
  }

  function render(now) {
    frame = null
    if (transition) {
      const t = clamp((now - transition.start) / transition.duration, 0, 1)
      view = {}
      for (const k in target) view[k] = mix(transition.from[k], target[k], 1 - (1 - t) ** 3)
      if (t >= 1) transition = null
    }
    if (running) {
      const dt = clamp(now - lastTime, 0, 100)
      lastTime = now
      setDate(date + dt * Number(speed.value) * DAY / 1000)
      if (date === START || date === END) playback(false)
    }

    const { angle, elevation, zoom, scale } = view
    const cos = Math.cos(angle), sin = Math.sin(angle), depth = Math.sin(elevation), height = Math.cos(elevation)
    // Fit the projected ellipse along the long axis of the screen.
    const roll = portrait ? -1.32 : (1 - depth) * -.23
    const cr = Math.cos(roll), sr = Math.sin(roll)
    const radius = Math.min(halfW / Math.hypot(cr, sr * depth), halfH / Math.hypot(sr, cr * depth))
    const size = radius * zoom
    const originX = cx + view.x, originY = cy + view.y
    function project(point, scale) {
      const u = (point.x * cos - point.y * sin) * scale
      const v = -((point.x * sin + point.y * cos) * depth + point.z * height) * scale
      return { x: originX + u * cr - v * sr, y: originY + v * cr + u * sr }
    }

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#d1d9e266'
    ctx.globalAlpha = mix(1, clamp(zoom / 5, .25, 1), scale)
    const dustSize = clamp(radius / 540, .65, 1.2)
    for (const particle of belt) {
      const r = mix(.526 + particle.f * .056, (2.12 + particle.f * 1.18) / outerAU, scale)
      const { x, y } = project(particle, r * size)
      const side = particle.size * dustSize
      ctx.fillRect(x, y, side, side)
    }
    ctx.globalAlpha = 1
    ruler.hidden = scale < .99
    if (!ruler.hidden) {
      // Inverse projection of a horizontal screen interval into the ecliptic.
      const pxPerAU = size / (outerAU * Math.hypot(cr, sr / depth))
      const max = Math.min(w * .3, 125) / pxPerAU
      const step = 10 ** Math.floor(Math.log10(max))
      const units = step * (max >= step * 5 ? 5 : max >= step * 2 ? 2 : 1)
      const caption = ruler.firstElementChild
      caption.style.width = units * pxPerAU + 'px'
      caption.textContent = units.toLocaleString('cs-CZ') + ' au'
    }

    const selected = dragging ? null : hovered || focused
    const reserved = [...bounds]
    const positions = []
    for (const p of planets) {
      const { body, index } = p
      const pos = position(body.id, date)
      const au = Math.hypot(pos.x, pos.y, pos.z)
      const factor = body.au ? size * mix(overviewRadius[index] / body.au, 1 / outerAU, scale) : 0
      const { x, y } = project(pos, factor)
      const shrink = index < 5 ? clamp(zoom / (index === 0 ? 8 : 3), .2, 1) : 1
      const diameter = diskSize[index] * clamp(radius / 585, .49, 1.2) * clamp(zoom ** .23, .8, 1.55) * mix(1, shrink, scale)
      p.x = x
      p.y = y
      p.radius = diameter / 2
      p.dist = au
      if (body.au) drawOrbit(body.id, project, factor, x, y, selected === p)
      const shown = x >= 0 && x <= w && y >= 0 && y <= h
      p.btn.hidden = !shown
      if (!shown) continue
      const margin = Math.max(6, p.radius + 1)
      const rx = body.id === 'saturn' ? 1.65 * margin : margin
      reserved.push({ l: x - rx, r: x + rx, t: y - margin, b: y + margin })
      positions.push(p)
    }
    for (const p of positions) {
      const { x, y, radius, btn, info, name, body } = p
      const active = selected === p
      const label = placeLabel(p, reserved, w, h)
      const dx = label.x - x, dy = label.y - y
      if (label.gap) {
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(clamp(x, label.l, label.r), clamp(y, label.t, label.b))
        ctx.strokeStyle = active ? '#acdfff' : '#abc8ec88'
        ctx.lineWidth = .8
        ctx.stroke()
      }
      const hit = Math.max(radius * 2, scale > .9 ? 12 : 26)
      btn.style.transform = `translate3d(${x - hit/2}px,${y - hit/2}px,0)`
      btn.style.width = btn.style.height = hit + 'px'
      const fraction = body.id === 'saturn' ? .45 : body.au ? .85 : .8
      btn.firstElementChild.style.width = radius * 2 / fraction + 'px'
      btn.classList.toggle('is-lit', active)
      name.style.transform = `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`
      if (active && body.au) info.textContent = distanceFormat.format(p.dist) + ' au'
    }

    if (running || transition) redraw()
  }

  function drawOrbit(id, project, factor, x, y, active) {
    const path = orbit(id, date, Math.max(240, Math.ceil(128 * Math.sqrt(view.zoom))))
    let nearest = 0, separation = Infinity
    ctx.beginPath()
    for (let i = 0; i < path.length; i++) {
      const q = project(path[i], factor)
      path[i] = q
      const d = (x - q.x) ** 2 + (y - q.y) ** 2
      if (d < separation) {
        nearest = i
        separation = d
      }
      ctx.lineTo(q.x, q.y)
    }
    ctx.strokeStyle = active ? '#a4ddff70' : '#b0c9ee38'
    ctx.lineWidth = active ? 1.15 : .9
    ctx.stroke()
    // Weight the arc itself, independent of camera tilt and projected curvature.
    const count = path.length - 1
    const trail = Math.round(count * .28)
    const at = k => path[(nearest + count - k) % count]
    ctx.lineCap = 'round'
    for (let k = trail; k > 0; k--) {
      const a = at(k), b = at(k-1)
      const glow = (1 - (k-1)/trail) ** 2
      ctx.strokeStyle = active ? '#c1f3ff' : '#a2d9ff'
      ctx.globalAlpha = glow * (active ? 1 : .86)
      ctx.lineWidth = .65 + glow * (active ? 3.1 : 1.6)
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
    ctx.lineCap = 'butt'
    ctx.globalAlpha = 1
    if(active) {
      const k = Math.round(count * .075)
      const a=at(k+1), b=at(k)
      ctx.save()
      ctx.translate(b.x,b.y)
      ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x))
      ctx.beginPath()
      ctx.moveTo(-6,-5); ctx.lineTo(5,0); ctx.lineTo(-6,5)
      ctx.lineWidth=2; ctx.stroke(); ctx.restore()
    }
  }

  function setDate(ms) {
    date = clamp(ms, START, END)
    const instant = new Date(date)
    const label = dateFormat.format(instant)
    if ($('.om-date b').textContent !== label) $('.om-date b').textContent = label
    $('.om-date small').textContent = instant.toISOString().slice(11, 16) + ' UTC'
    $('.om-back').disabled = date === START
    $('.om-forward').disabled = date === END
    redraw()
  }
  function playback(start) {
    running = start
    lastTime = performance.now()
    const label = running ? 'Pozastavit simulaci' : 'Spustit simulaci'
    play.setAttribute('aria-label', label)
    play.title = label
    play.innerHTML = icon(running ? Pause : Play)
    redraw()
  }
  function closeDialogs() {
    notes.hidden = picker.hidden = true
    $('.om-help').setAttribute('aria-expanded', 'false')
    $('.om-date').setAttribute('aria-expanded', 'false')
  }
  $('.om-help').onclick = () => {
    const open = notes.hidden
    closeDialogs()
    notes.hidden = !open
    $('.om-help').setAttribute('aria-expanded', String(open))
  }
  $('.om-date').onclick = () => {
    const open = picker.hidden
    closeDialogs()
    if (open) {
      playback(false)
      picker.hidden = false
      $('.om-date').setAttribute('aria-expanded', 'true')
      const input = $('input')
      input.value = new Date(date).toISOString().slice(0, 16)
      input.focus()
    }
  }
  for (const btn of el.querySelectorAll('.om-close')) btn.onclick = closeDialogs
  picker.onsubmit = e => {
    e.preventDefault()
    const ms = Date.parse($('input').value + 'Z')
    if (!Number.isFinite(ms)) return
    setDate(ms)
    closeDialogs()
    $('.om-date').focus()
  }
  listen(el, 'pointerdown', e => {
    if (!e.target.closest('.om-picker,.om-date,.om-notes,.om-help')) closeDialogs()
  })
  listen(el, 'keydown', e => {
    if (e.key === 'Escape' && (!notes.hidden || !picker.hidden)) {
      e.stopPropagation()
      const trigger = notes.hidden ? $('.om-date') : $('.om-help')
      closeDialogs()
      trigger.focus()
    }
  })
  speed.value = '7'
  speed.onchange = () => {
    const n = Number(speed.value)
    $('.om-speed span').textContent = (n < 0 ? '−' : '') + speedNames[speeds.indexOf(Math.abs(n))] + ' / s'
  }
  speed.onchange()
  play.onclick = () => {
    if (!running && (date === START && +speed.value < 0 || date === END && +speed.value > 0)) {
      speed.value = String(-Number(speed.value))
      speed.onchange()
    }
    playback(!running)
  }
  $('.om-back').onclick = () => { playback(false); setDate(date - DAY) }
  $('.om-forward').onclick = () => { playback(false); setDate(date + DAY) }
  $('.om-today').onclick = () => { playback(false); setDate(Date.now()) }

  function zoomBy(factor, x = cx, y = cy, animate = true) {
    const zoom = clamp(target.zoom * factor, .54, 100)
    const ratio = zoom / target.zoom
    changeView({ zoom, x: (x - cx) * (1 - ratio) + target.x * ratio, y: (y - cy) * (1 - ratio) + target.y * ratio }, animate)
  }
  $('.om-plus').onclick = () => zoomBy(1.7)
  $('.om-minus').onclick = () => zoomBy(1 / 1.7)
  $('.om-reset').onclick = () => changeView(resetView(target.scale))
  tilt.onclick = () => {
    const elevation = target.elevation >= Math.PI / 2 - .01 ? resetView().elevation : Math.PI / 2
    changeView({ elevation, x: 0, y: 0, zoom: 1 })
  }
  const scales = el.querySelectorAll('.om-scale button')
  scales.forEach((btn, i) => {
    btn.onclick = () => {
      scales.forEach(item => item.setAttribute('aria-pressed', String(btn === item)))
      changeView({ scale: i, x: 0, y: 0, zoom: 1 })
    }
  })
  function rotate(dx, dy) {
    changeView({ angle: target.angle + dx * .006, elevation: clamp(target.elevation + dy * .004, .12, Math.PI / 2) }, false)
  }
  listen(space, 'keydown', e => {
    switch (e.key) {
      case 'ArrowUp': rotate(0, 30); break
      case 'ArrowDown': rotate(0, -30); break
      case 'ArrowLeft': rotate(-30, 0); break
      case 'ArrowRight': rotate(30, 0); break
      case '+': case '=': zoomBy(1.4); break
      case '-': zoomBy(1 / 1.4); break
      case 'Home': $('.om-reset').click(); break
      default: return
    }
    e.stopPropagation()
    e.preventDefault()
  })
  listen(space, 'wheel', e => {
    e.preventDefault()
    const box = space.getBoundingClientRect()
    zoomBy(Math.exp(clamp(-e.deltaY * (e.deltaMode ? .06 : .002), -.8, .8)), e.clientX - box.left, e.clientY - box.top, false)
  }, { passive: false })

  listen(space, 'pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return
    if (!pointers.size) dragging = false
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    e.target.setPointerCapture(e.pointerId)
  })
  listen(space, 'pointermove', e => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1]
    if (!dragging && Math.hypot(dx, dy) < 4) return
    dragging = true
    space.classList.add('is-moving')
    const second = [...pointers.values()].find(point => point !== prev)
    if (second) {
      const [x, y] = second
      const old = Math.hypot(prev[0] - x, prev[1] - y), next = Math.hypot(e.clientX - x, e.clientY - y)
      const box = space.getBoundingClientRect()
      if (old > 1) zoomBy(next / old, (x + prev[0]) / 2 - box.left, (y + prev[1]) / 2 - box.top, false)
      changeView({ x: target.x + dx / 2, y: target.y + dy / 2 }, false)
    } else if (e.shiftKey) changeView({ x: target.x + dx, y: target.y + dy }, false)
    else rotate(dx, dy)
    pointers.set(e.pointerId, [e.clientX, e.clientY])
  })
  function release(e) {
    pointers.delete(e.pointerId)
    if (pointers.size) return
    space.classList.remove('is-moving')
    if (dragging) {
      // Suppress a synthetic planet click after dragging it, including on touch.
      setTimeout(() => { if (!pointers.size) { dragging = false; redraw() } }, 0)
    }
  }
  listen(space, 'lostpointercapture', release)
  listen(space, 'pointercancel', release)
  listen(space, 'pointerup', release)
  const observer = new ResizeObserver(resize)
  observer.observe(el)
  document.fonts.ready.then(() => { if (!controller.signal.aborted) resize() })
  setDate(date)
  closeDialogs()

  function hide() {
    playback(false)
    el.hidden = true
    closeDialogs()
    hovered = focused = null
    pointers.clear()
    dragging = false
    space.classList.remove('is-moving')
    cancelAnimationFrame(frame)
    frame = null
  }
  return {
    show() {
      el.hidden = false
      resize()
    },
    hide,
    guide(id) {
      focused = planets.find(p=>p.body.id===id)
      if(id)changeView(resetView(),false)
      else redraw()
    },
    seek(ms) { setDate(ms) },
    destroy() {
      hide()
      observer.disconnect()
      controller.abort()
      el.remove()
    }
  }
}
