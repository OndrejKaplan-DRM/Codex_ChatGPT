import { worlds, byId, indexOf } from './worlds.js'
import { asset } from './assets.js'
import { icon, round, lengthKm } from './ui.js'
import './catalog.css'

const all = worlds.map((_, i) => i)
const ids = group => all.filter(i => worlds[i].group === group)
const main = all.filter(i => ['planet', 'star'].includes(worlds[i].group))
const children = id => ids('moon').filter(i => worlds[i].parent === id)
const systems = [...new Set(ids('moon').map(i => worlds[i].parent))]
const fold = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
const aliases = { moon: 'luna', halley: '1p halleyova kometa', '67p': 'čurjumov gerasimenko churyumov gerasimenko rosetta', bennu: '101955 osiris rex', arrokoth: 'ultima thule 2014 mu69 486958' }
const label = b => b.group === 'moon' ? 'Měsíc · '+byId[b.parent].name : b.type
const keywords = worlds.map(b => fold([b.name, b.id, label(b), aliases[b.id], b.type, b.group==='moon'?b.parent:''].join(' ')))
const thumb = b => `<img alt="" src="${asset('thumbs/'+b.id+'.webp')}" draggable="false">`
const groups = [
  ['all', 'Vše', all],
  ['main', 'Slunce a planety', main],
  ['moon', 'Měsíce', ids('moon')],
  ['dwarf', 'Trpasličí planety', ids('dwarf')],
  ['asteroid', 'Malá tělesa', ids('asteroid')],
  ['comet', 'Komety', ids('comet')],
]
const key = 'orbita.favorites.v1'
const favorites = new Set()
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(saved)) for (const id of saved) if (byId[id]) favorites.add(id)
  } catch { /* An offline file may lack persistent storage. */ }
}
restore()

// Both the Atlas and the comparison view share the same search vocabulary,
// keyboard navigation and locally saved shortlist.
export function createPicker({id, title, onSelect}) {
  const panel = document.createElement('dialog')
  panel.className = 'catalog'
  panel.id = id + '-dialog'
  panel.setAttribute('aria-labelledby',id+'-heading')
  panel.innerHTML = `
    <div class="cat-header">
      <h2 id="${id}-heading">${title}</h2>
      <button class="cat-close round" title="Zavřít" aria-label="Zavřít">${icon('X',19)}</button>
    </div>
    <div class="cat-find">
      <label>${icon('Search',19)}
        <input autocomplete="off" type="search" autocapitalize="off" spellcheck="false"
          aria-label="Hledat název nebo soustavu" placeholder="Hledat název nebo soustavu…">
      </label>
      <label class="cat-order">${icon('ArrowDownUp',16)}
        <select aria-label="Řazení výsledků">
          <option value="default">Podle druhu</option><option value="name">Podle názvu</option>
          <option value="large">Od největších</option><option value="small">Od nejmenších</option>
        </select>
      </label>
    </div>
    <div class="cat-frame">
      <div class="cat-filters" role="group" aria-label="Filtrovat tělesa"></div>
      <div class="cat-main">
        <div class="cat-parents" role="group" aria-label="Mateřské těleso" hidden></div>
        <div class="cat-results" id="${id}"></div>
      </div>
    </div>
    <div class="cat-foot"><span role="status"></span>
      <span class="cat-feedback">${icon('Star',15)} Hvězdičkou si uložíš oblíbená tělesa</span>
      <span class="cat-hint"><kbd>↑</kbd><kbd>↓</kbd> výběr <kbd>↵</kbd> otevřít</span>
    </div>`
  document.body.append(panel)
  const find = sel => panel.querySelector(sel)
  const list = find('.cat-results')
  const input = find('input')
  const filters = find('.cat-filters')
  const parents = find('.cat-parents')
  const order = find('select')
  const feedback = find('.cat-feedback')
  let selected, kind, system, visible, cursor, initialFocus

  function paintFilters() {
    const options = [...groups, ['saved', 'Oblíbené', favorites]]
    filters.innerHTML = options.map(([code, name, set]) =>
      `<button data-kind="${code}" aria-pressed="${kind===code}">${code==='saved'? icon('Star',15):''}
        ${name}<span>${set.length??set.size}</span></button>`
    ).join('')
    parents.hidden = kind!=='moon'
    parents.innerHTML = ['',...systems].map(id =>
      `<button data-system="${id}" aria-pressed="${system===id}">${id?byId[id].name:'Všechny'}</button>`
    ).join('')
  }
  function mark(delta=0, focus=false) {
    if (!visible.length) return
    cursor = (cursor+delta+visible.length)%visible.length
    const buttons = list.querySelectorAll('button')
    buttons.forEach((b,i)=>b.classList.toggle('is-cursor',i===cursor))
    const button = buttons[cursor]
    if (focus) button.focus({preventScroll:true})
    button.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function paintList() {
    const tokens = fold(input.value).split(/\s+/)
    const pool = kind==='saved' ? all.filter(i=>favorites.has(worlds[i].id))
      : system ? children(system) : groups.find(([code])=>kind===code)[2]
    visible = pool.filter(i=>tokens.every(term=>keywords[i].includes(term)))
    if (order.value==='name') visible.sort((a,b)=>worlds[a].name.localeCompare(worlds[b].name, 'cs'))
    else if (order.value!=='default') visible.sort((a,b)=>(worlds[a].diameter-worlds[b].diameter)*(order.value==='large'?-1:1))
    list.innerHTML = visible.map(i=>{
      const b = worlds[i]
      return `<div class="cat-row">
        <button data-choice="${i}" aria-current="${i===selected}" title="${b.name} · ${b.type}">
          ${thumb(b)}<span><b>${b.name}</b><small>${label(b)}</small></span>
          <em title="Střední průměr">⌀ ${lengthKm(b.diameter)}</em>
        </button>
        <label title="Oblíbené · ${b.name}">
          <input type="checkbox" data-star="${i}" aria-label="Oblíbené · ${b.name}" ${favorites.has(b.id)?'checked':''}>
          ${icon('Star',16)}
        </label>
      </div>`
    }).join('')
    if (!visible.length) {
      const blank = kind==='saved' && !favorites.size
      list.innerHTML=`<div class="cat-empty">${icon(blank?'Star':'Search',32)}<strong>${blank?'Oblíbené zatím nemáš':'Žádná shoda'}</strong>
        <span>${blank?'Tělesa si uložíš hvězdičkou u jejich názvu.':'Vyzkoušej jiné jméno nebo uvolni filtr.'}</span>
        <button data-reset>Ukázat všechna tělesa</button></div>`
    }
    find('[role=status]').textContent = 'Zobrazeno '+visible.length+' z '+worlds.length
    list.scrollTop=0
    cursor = 0
    if (input.value) mark()
  }
  function reset() {
    kind='all'
    system=''
    order.value='default'
    input.value=''
    paintFilters()
    paintList()
  }
  function hide() {
    if(panel.open) panel.close()
  }
  function choose(i) {
    hide()
    onSelect(i)
  }
  find('.cat-close').onclick=hide
  panel.addEventListener('click',e=>{
    e.stopPropagation()
    const btn=e.target.closest('button')
    if(btn){
      const {kind:group,system:parent,choice,reset:clear}=btn.dataset
      if(clear!==undefined) reset()
      if(choice!==undefined) choose(+choice)
      if(group!==undefined||parent!==undefined){
        kind=group??'moon'
        system=parent??''
        for(const b of filters.children)b.setAttribute('aria-pressed',String(kind===b.dataset.kind))
        for(const b of parents.children)b.setAttribute('aria-pressed',String(system===b.dataset.system))
        parents.hidden=kind!=='moon'
        if(!parents.hidden)parents.scrollLeft=parent===undefined?0:parents.scrollLeft
        paintList()
        btn.scrollIntoView({block:'nearest',inline:'nearest'})
      }
    } else if(e.target===panel) {
      const b=panel.getBoundingClientRect()
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)hide()
    }
  })
  input.oninput=paintList
  order.onchange=paintList
  list.addEventListener('change',e=>{
    const i=Number(e.target.dataset.star)
    if(!worlds[i])return
    const b=worlds[i]
    if(e.target.checked)favorites.add(b.id)
    else favorites.delete(b.id)
    let persistent=true
    try { localStorage.setItem(key,JSON.stringify([...favorites])) } catch { persistent=false }
    feedback.textContent = persistent ? b.name+(e.target.checked?' · přidáno do oblíbených':' · odebráno z oblíbených'):'Uloženo jen pro toto otevření'
    find('[data-kind="saved"] span').textContent=favorites.size
    if(kind==='saved')paintList()
  })
  panel.addEventListener('keydown',e=>{
    e.stopPropagation()
    const button=e.target.closest('button[data-choice]')
    if(!visible.length || e.target!==input && !button) return
    if(button) cursor=visible.indexOf(+button.dataset.choice)
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      mark(e.key==='ArrowDown'?1:-1,!!button)
    }
    if(e.target===input && e.key==='Enter' && !e.isComposing){
      e.preventDefault()
      choose(visible[cursor])
    }
  })
  function open(index,parentId='') {
    selected=index
    reset()
    if(systems.includes(parentId)){
      kind='moon';system=parentId
      paintFilters()
      paintList()
    }
    panel.showModal()
    initialFocus=matchMedia('(pointer:coarse)').matches?find('.cat-close'):input
    initialFocus.focus({preventScroll:true})
    const group=find('[data-kind][aria-pressed=true]')
    group?.scrollIntoView({block:'nearest',inline:'nearest'})
    if(system)find('[data-system][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
    find('.cat-results button[aria-current=true]')?.scrollIntoView({block:'nearest'})
  }
  return {open,hide,panel}
}

function collection(index) {
  const b=worlds[index]
  if(b.group==='moon')return [indexOf(b.parent),...children(b.parent)]
  if(b.group==='dwarf')return ids('dwarf')
  if(['comet','asteroid'].includes(b.group))return [...ids('asteroid'),...ids('comet')]
  return main
}

export function createCatalog(dock,{onSelect}) {
  const picker=createPicker({id:'atlas-catalog',title:'Katalog těles',onSelect})
  let current=6
  let group=[]
  dock.innerHTML=`<button class="cat-launch" aria-haspopup="dialog" aria-controls="atlas-catalog-dialog"
    title="Katalog těles (/)" aria-label="Katalog všech těles">
      ${icon('Grid2x2',21)} <span>Katalog</span> <small>${worlds.length}</small></button>
    ${round('prev','Předchozí těleso (←)','ChevronLeft',22)}
    <div class="carousel"></div>
    ${round('next','Další těleso (→)','ChevronRight',22)}`
  const track=dock.querySelector('.carousel')
  function open() {picker.open(current)}
  function step(index,delta) {
    const list=collection(index)
    return list[(list.indexOf(index)+delta+list.length)%list.length]
  }
  dock.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    e.stopPropagation()
    if(btn.classList.contains('cat-launch'))open()
    else if(btn.dataset.index!==undefined)onSelect(+btn.dataset.index)
    else onSelect(step(current,btn.dataset.action==='prev'?-1:1))
  })
  function highlight(index) {
    if(!worlds[index])return
    current=index
    const next=collection(index)
    if(group.join()!==next.join()){
      group=next
      track.innerHTML=group.map(i=>`<button data-index="${i}" title="${worlds[i].name}" aria-label="${worlds[i].name}">
        <span>${thumb(worlds[i])}</span><b>${worlds[i].name}</b></button>`).join('')
    }
    for(const btn of track.children)btn.setAttribute('aria-pressed',String(+btn.dataset.index===index))
    const selected=track.querySelector('[aria-pressed=true]')
    track.scrollTo({
      left:selected.offsetLeft+(selected.clientWidth-track.clientWidth)/2,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',
    })
  }
  const atlas=dock.closest('main')||dock.parentElement
  atlas.addEventListener('click',e=>{
    const related=e.target.closest('[data-related]')
    if(related) {
      e.stopPropagation()
      related.closest('dialog').close()
      onSelect(+related.dataset.related)
      return
    }
    const btn=e.target.closest('[data-system-index]')
    if(!btn)return
    e.stopPropagation()
    picker.open(current,worlds[+btn.dataset.systemIndex].id)
  })
  return {highlight,hide:picker.hide,step,open}
}
