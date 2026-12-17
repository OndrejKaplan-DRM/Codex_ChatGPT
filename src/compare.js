import { asset } from './assets.js'
import { ArrowLeftRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, createElement } from 'lucide'
import { worlds as bodies } from './worlds.js'
import './compare.css'

const icon = node => createElement(node, { 'aria-hidden': 'true' }).outerHTML
const fmt = (n, decimals = 2) => n.toLocaleString('cs-CZ', { maximumFractionDigits: decimals })
const short = n => n.toLocaleString('cs-CZ', { maximumSignificantDigits: 3 })
const exponential = (value, units) => {
  const exponent = Math.floor(Math.log10(value))
  return `${short(value / 10 ** exponent)} · 10<sup>${exponent}</sup> ${units}`
}
const volume = body => Math.PI / 6 * body.diameter ** 3 // km³
const metrics = [
  {
    label: 'Průměr', value: b => b.diameter, format: v => fmt(v,4) + ' km',
    note: 'Střední průměr odpovídá kouli se stejným objemem. Prstence se do něj nepočítají.',
  },
  {
    label: 'Objem', value: volume, format: v => exponential(v, 'km³'),
    note: 'Objem počítáme ze středního průměru. Při dvojnásobném průměru vzroste objem osmkrát.',
  },
  {
    label: 'Hmotnost', value: b => b.mass, format: v => exponential(v, 'kg'),
    note: 'Porovnáváme hmotnost samotných těles bez jejich měsíců.',
  },
  {
    label: 'Hustota', value: b => b.mass == null ? null : b.mass / volume(b) / 1e12, format: v => fmt(v, 3) + ' g/cm³',
    note: 'Průměrnou hustotu získáme dělením hmotnosti objemem. Pro srovnání má voda hustotu přibližně 1 g/cm³.',
  },
  {
    label: 'Gravitace', value: b => b.gravity, format: v => short(v) + ' m/s²',
    note: 'U malých těles a měsíců počítáme gravitační zrychlení na povrchu koule. Vliv rotace vynecháváme.',
  },
  {
    label: 'Doba rotace', value: b => b.rotation == null ? null : Math.abs(b.rotation), format: v => fmt(v) + ' h',
    note: 'Jedno otočení v pozemských hodinách. U malých těles je perioda orientační. U Slunce záleží na šířce, zde počítáme s 16°.',
  },
  {
    label: 'Doba oběhu', value: b => b.period, format: v => fmt(v) + ' d',
    note: 'Oběh v pozemských dnech. U měsíců kolem mateřského tělesa, u ostatních kolem Slunce.',
  },
]

// Still images include space for rings and atmospheric glow. Correct equatorial
// radii for flattening to preserve the same km/pixel across both oblate bodies.
const polarRatios = [1, 1, 1, .99665, .9941, .9351, .902, .977, .983]
function geometry(index) {
  const equator = bodies[index].diameter / Math.cbrt(polarRatios[index] ?? 1)
  const pixel = equator / (index === 6 ? 960 : 1120)
  return { equator, width: pixel * (index === 6 ? 2200 : index === 7 ? 2500 : 1360), height: pixel * (index === 7 ? 2500 : 1360) }
}

export function createCompare(container, { onSelect }) {
  const root = document.createElement('section')
  root.className = 'cmp'
  root.hidden = true
  root.setAttribute('aria-label', 'Porovnání těles ve společném měřítku')
  const selector = side => `
    <div class="cmp-selector">
      <button class="cmp-pick" aria-haspopup="listbox" aria-controls="cmp-list-${side}" aria-expanded="false">
        <img alt=""><span></span>${icon(ChevronDown)}
      </button>
      <div class="cmp-options" id="cmp-list-${side}" role="listbox" aria-label="Výběr tělesa" hidden>
        ${bodies.map(b => `<button role="option" tabindex="-1"><img src="${asset('thumbs/'+b.id+'.webp')}" alt="">${b.name}${icon(Check)}</button>`).join('')}
      </div>
    </div>`
  const world = `
    <button class="cmp-world">
      <span class="cmp-sky">
        <img alt="" draggable="false">
        <span class="cmp-lens" hidden><img alt=""><span></span></span>
      </span>
      <span class="cmp-link">Prozkoumat ${icon(ArrowUpRight)}</span>
    </button>`
  root.innerHTML = `
    <div class="cmp-layout">
      <div class="cmp-tools">
        ${selector(0)}
        <button class="cmp-swap" title="Prohodit tělesa" aria-label="Prohodit tělesa">${icon(ArrowLeftRight)}</button>
        ${selector(1)}
      </div>
      <div class="cmp-stage">
        ${world}${world}
        <div class="cmp-readout">
          <div class="cmp-result" aria-live="polite" aria-atomic="true"></div>
          <div class="cmp-measure">
            <button title="Předchozí veličina" aria-label="Předchozí veličina">${icon(ChevronLeft)}</button>
            <span></span>
            <button title="Další veličina" aria-label="Další veličina">${icon(ChevronRight)}</button>
          </div>
        </div>
      </div>
      <div class="cmp-data" role="group" aria-label="Volba veličiny pro výpočet poměru">
        ${metrics.map(({ label }) => `<button class="cmp-stat"><span></span><i></i><b>${label}</b><i></i><span></span></button>`).join('')}
      </div>
      <p class="cmp-note"></p>
    </div>`
  container.append(root)
  const find = selector => root.querySelector(selector)
  const all = selector => Array.from(root.querySelectorAll(selector))
  const selectors = all('.cmp-selector')
  const worlds = all('.cmp-world')
  const rows = all('.cmp-stat')
  const field = find('.cmp-sky')
  let pair = [6, 3], metric = 0, lastShown = null
  let open = null

  function resize() {
    if (root.hidden || !field.offsetWidth || !field.offsetHeight) return
    const dims = pair.map(geometry)
    const scale = Math.min(
      field.clientWidth / Math.max(...dims.map(g => g.width)),
      field.clientHeight / Math.max(...dims.map(g => g.height)),
    )
    worlds.forEach((world, side) => {
      const g = dims[side]
      const img = world.querySelector('img')
      // Transform a fixed-width bitmap so sub-pixel worlds stay centred.
      img.style.transform = `translate(-50%, -50%) scale(${g.width * scale / 400})`
      const diameter = g.equator * scale
      world.classList.toggle('cmp-tiny', diameter < 36)
      world.style.setProperty('--diameter', diameter + 'px')
      // Show a separately labelled inset when the true disc all but disappears.
      const lens = world.querySelector('.cmp-lens')
      lens.hidden = diameter >= 4
      if (!lens.hidden) {
        const zoom = Math.max(1, Math.floor(28 / diameter))
        const enlarged = lens.querySelector('img')
        enlarged.src = img.src
        enlarged.style.width = g.width * scale * zoom + 'px'
        lens.querySelector('span').textContent = 'Výřez ' + zoom + '×'
      }
    })
  }
  new ResizeObserver(resize).observe(field)

  function measure(next, direction=1) {
    metric = (next + metrics.length) % metrics.length
    while (rows[metric].hidden) metric = (metric + metrics.length + direction) % metrics.length
    rows.forEach((row, i) => row.setAttribute('aria-pressed', metric === i))
    const { label, note, value } = metrics[metric]
    const [big, small] = pair.map(i => bodies[i]).sort((a, b) => value(b) - value(a))
    const ratio = value(big) / value(small)
    const multiplier = ratio < 1.01 ? fmt(ratio, 3) : short(ratio)
    find('.cmp-result').innerHTML = `<span>${big.name} <i>/</i> ${small.name}</span>
      <strong class="${ratio > 99999 ? 'cmp-long' : ''}">${multiplier}<small>×</small></strong>`
    find('.cmp-measure span').textContent = label
    find('.cmp-note').textContent = note
  }

  function paint() {
    pair.forEach((index, side) => {
      const { name, id } = bodies[index]
      const selector = selectors[side]
      const trigger = selector.querySelector('.cmp-pick')
      trigger.querySelector('img').src = asset('thumbs/'+id+'.webp')
      trigger.querySelector('span').textContent = name
      trigger.setAttribute('aria-label', `${side ? 'Pravé' : 'Levé'} těleso, ${name}. Změnit`)
      selector.querySelectorAll('[role=option]').forEach((option, i) => {
        option.setAttribute('aria-selected', index === i)
      })
      const world = worlds[side]
      world.setAttribute('aria-label', 'Prozkoumat těleso ' + name)
      world.dataset.body = id
      world.querySelector('img').src = asset('stills/'+id+'.webp')
    })
    rows.forEach((row, i) => {
      const { label, value, format } = metrics[i]
      const values = pair.map(id => value(bodies[id]))
      row.hidden = values.includes(null)
      if (row.hidden) return
      row.querySelectorAll('span').forEach((cell, j) => cell.innerHTML = format(values[j]))
      row.querySelectorAll('i').forEach((bar, j) => {
        bar.style.setProperty('--part', values[j] / Math.max(...values) * 100 + '%')
      })
      row.setAttribute('aria-label', label + '. ' + pair.map((id, j) => bodies[id].name + ' ' + row.querySelectorAll('span')[j].textContent).join(', '))
    })
    measure(metric)
    resize()
  }

  function close(focus = false) {
    if (!open) return
    const { list, trigger } = open
    open = null
    trigger.setAttribute('aria-expanded', 'false')
    list.hidden = true
    if (focus) trigger.focus({ preventScroll: true })
  }
  selectors.forEach((selector, side) => {
    const trigger = selector.querySelector('.cmp-pick')
    const list = selector.querySelector('.cmp-options')
    const items = Array.from(list.children)
    function focus(i) {
      items[i].focus({ preventScroll: true })
      items[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    function toggle() {
      if (!list.hidden) return close(true)
      close()
      open = { trigger, list, selector }
      trigger.setAttribute('aria-expanded', 'true')
      list.hidden = false
      focus(pair[side])
    }
    trigger.addEventListener('click', toggle)
    items.forEach((item, index) => {
      item.addEventListener('click', () => {
        if (pair[1 - side] === index) pair.reverse()
        else pair[side] = index
        close(true)
        paint()
      })
    })
    selector.addEventListener('keydown', e => {
      const keys = ['ArrowUp', 'ArrowDown', 'Home', 'End', 'Escape']
      if (!keys.includes(e.key)) return
      e.stopPropagation()
      e.preventDefault()
      if (e.key === 'Escape') return close(true)
      if (list.hidden) return toggle()
      const current = items.indexOf(document.activeElement)
      const delta = e.key === 'ArrowDown' ? 1 : -1
      focus(e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (current + delta + items.length) % items.length)
    })
    worlds[side].addEventListener('click', () => onSelect(pair[side]))
  })
  function outside(e) {
    if (open && !open.selector.contains(e.target)) close()
  }
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
  find('.cmp-swap').addEventListener('click', () => {
    pair.reverse()
    paint()
  })
  all('.cmp-measure button').forEach((button, i) => button.addEventListener('click', () => measure(metric + (i ? 1 : -1), i ? 1 : -1)))
  rows.forEach((row, i) => row.addEventListener('click', () => measure(i)))
  return {
    show(index) {
      if (index !== lastShown && bodies[index]) {
        lastShown = index
        pair = [index, index === 3 ? 5 : 3]
        metric = 0
      }
      root.hidden = false
      root.scrollTop = 0
      paint()
    },
    hide() {
      close()
      root.hidden = true
    },
  }
}
