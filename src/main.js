import '@fontsource-variable/manrope'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-ext-400.css'
import './style.css'
import { createJump } from './jump.js'
import { worlds as bodies, indexOf } from './worlds.js'
import { createCatalog } from './catalog.js'
import { tutorial } from './cinemaScript.js'
import { createCinema } from './cinema.js'
import { createObservatory } from './observatory.js'
import { createBlackHole } from './blackHole.js'
import { createSolarLab } from './solarLab.js'
import { createTerrain } from './terrain.js'
import { createInterior } from './interior.js'
import './horizons.css'
import { createViewer } from './viewer.js'
import { sky, flyThrough } from './sky.js'
import { setSound, travel } from './sound.js'
import { icon, intro, details, about, moons } from './ui.js'
import { layout } from './layout.js'
import { createMap } from './map.js'
import { createCompare } from './compare.js'

const $=q=>document.querySelector(q)
const $$=q=>[...document.querySelectorAll(q)]
const action=name=>$('[data-action="'+name+'"]')
$('#app').innerHTML=layout()
sky($('#stars'))
const viewer=createViewer($('#scene'),value=>{
  action('in').disabled=value>=2.4
  action('out').disabled=value<=.48
})
const initial=6
let index=initial, tab='lab', sound=false, rotate=true, noticeTimer, returnTab='lab'
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const catalog=createCatalog($('.dock'),{onSelect:openBody})
const screens={}
const full=new Set(['terrain','solar','jump','blackhole','inside'])
const landing=['earth','mercury','mars','venus','moon']
let chapter=null, origin
let family=false
try{family=localStorage.getItem('orbita.family')==='true'}catch{}
document.body.classList.toggle('family',family)
const cinema=createCinema($('#cinema'),{onFrame:direct,onTakeover:()=>leaveFilm(true),onClose:()=>leaveFilm(false)})
const drawer=$('#drawer'), modal=$('#modal')

function toast(text){
  const el=$('#notice')
  el.textContent=text
  el.hidden=false
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>el.hidden=true,2300)
}
function updateAction(name,label,symbol,size){
  const button=action(name)
  button.setAttribute('aria-label',label)
  button.title=label
  button.innerHTML=icon(symbol,size)
}
function showMotion(el){
  if(reduce.matches)return
  el.getAnimations().forEach(a=>a.cancel())
  el.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:480,easing:'ease-out'})
}
function highlight(){catalog.highlight(index)}
function feature(id){
  if(landing.includes(id))return ['terrain','Přistát','Rocket']
  if(id==='sun')return ['solar','Snímky SDO','Sun']
  if(id==='bennu')return ['jump','Odrazit se','Rocket']
  if(['jupiter','uranus'].includes(id))return ['inside','Do nitra','CircleDot']
  return ['compare','Porovnat','Columns2']
}
function select(next,direction=0){
  if(direction)travel(bodies[next].id)
  index=next
  const body=bodies[index]
  viewer.select(index,direction)
  $('#scene').setAttribute('aria-label',body.name+' · tažením otáčej, kolečkem přibliž')
  $('#copy').innerHTML=intro(index)
  $('#moons').innerHTML=moons(index)
  $('#explore').dataset.body=body.id
  if(direction){
    showMotion($('#copy'))
    showMotion($('#moons'))
    if(!reduce.matches)flyThrough($('#scene'),direction)
  }
  const [,label,symbol]=feature(body.id)
  action('feature').innerHTML=icon(symbol,17)+label
  action('feature').hidden=family && feature(body.id)[0]==='compare'
  if(!cinema.isActive())highlight()
}
function step(n){select(catalog.step(index,n),n)}
function openBody(i){
  if(!bodies[i])return
  openTab('explore')
  select(i,i===index?0:i>index?1:-1)
}
function navigate(id){openBody(indexOf(id))}
function closeExperiment(){openTab(returnTab)}
function init(name){
  const mount=$('#'+name), opts={onExit:closeExperiment}
  switch(name){
    case 'map':return createMap(mount,{onSelect:navigate})
    case 'compare':return createCompare(mount,{onSelect:openBody})
    case 'observatory':return createObservatory(mount,{onSelect:navigate})
    case 'jump':return createJump(mount,opts)
    case 'solar':return createSolarLab(mount,opts)
    case 'blackhole':return createBlackHole(mount,opts)
    case 'terrain':return createTerrain(mount,{...opts,onJump:()=>openTab('jump')})
    case 'inside':return createInterior(mount,opts)
  }
}
function openTab(next,id,force=false){
  if(next===tab&&!force)return
  if(!full.has(tab))returnTab=tab
  screens[tab]?.hide()
  $('#'+tab).hidden=true
  tab=next
  const root=$('#'+tab)
  root.hidden=false
  $('#head').hidden=full.has(tab)
  document.body.dataset.tab=tab
  for(const button of $$('#head nav [data-tab]')){
    if(button.dataset.tab===tab)button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  }
  viewer.show(tab==='explore')
  if(tab==='explore')highlight()
  else if(tab!=='lab'){
    const screen=screens[tab]??=init(tab)
    if(tab==='compare')screen.show(index)
    else if(tab==='terrain'){
      if(!root.querySelector('canvas').getContext('webgl2',{antialias:false,alpha:false})){
        navigate(id||'mars')
        toast('Přistání vyžaduje WebGL 2. Zobrazuji těleso v atlasu.')
        return
      }
      screen.show(id||'mars',{phase:'sunset',skipLanding:cinema.isActive()||reduce.matches})
    }
    else if(tab==='inside')screen.show(id||'earth')
    else screen.show()
  }
}
function launch(next,id){
  if(next==='compare'||next==='observatory')openTab(next)
  else openTab(next,id)
}
const route={world:'explore',surface:'terrain',stars:'observatory'}
function direct(c,t){
  if(c!==chapter){
    chapter=c
    const next=route[c.visual]||c.visual
    document.body.classList.add('directed')
    openTab(next,c.body,true)
    if(next==='explore')select(indexOf(c.body))
    if(next==='observatory'&&c.id==='a3')screens.observatory.eclipse()
    if(next==='blackhole')screens.blackhole.guide()
    if(next==='map')screens.map.guide(c.body)
    if(next==='jump'&&c===tutorial.chapters[4])screens.jump.configure(-1,true)
    if(!reduce.matches)$('#'+tab).animate([{opacity:0},{opacity:1}],{duration:480})
  }
  if(tab==='explore')viewer.tour(t)
  else if(tab==='jump'&&c.id==='a5'){
    const second=t>=.5
    screens.jump.configure(second?-1:1,t<.69)
    screens.jump.seek(second?(t-.5)*2:t*2)
  }
  else if(tab==='map')screens.map.seek(Date.UTC(2026,0,1)+t*86400000*360)
  else if(tab==='observatory')screens.observatory.seek?.(t)
  else screens[tab]?.seek?.(t)
}
function inert(on){
  for(const el of $$('#app>main,#head,#resume'))el.inert=on
}
function startFilm(mode){
  origin={tab,index}
  chapter=null
  $('#resume').hidden=true
  inert(true)
  if(mode==='first')cinema.openEpisode('000')
  else if(mode==='resume')cinema.resume()
  else cinema.show()
}
function leaveFilm(take){
  inert(false)
  document.body.classList.remove('directed')
  viewer.tour(null)
  chapter=null
  if(take){
    returnTab='lab'
    if(full.has(tab))$('#'+tab+' [tabindex="-1"]')?.focus({preventScroll:true})
  }else{
    const previous=full.has(origin.tab)?'lab':origin.tab
    if(index!==origin.index)select(origin.index)
    openTab(previous)
  }
  if(tab==='map')screens.map.guide(null)
  if(tab==='explore')highlight()
  $('#resume').hidden=!take
}
function dialog(type){
  const detail=type==='details'
  const panel=detail?drawer:modal
  const inner=panel.querySelector('div')
  panel.dataset.type=type
  inner.innerHTML=detail?details(index):about()
  panel.showModal()
  panel.scrollTop=0
  inner.scrollTop=0
}
for(const panel of [drawer,modal]){
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return
    const box=panel.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close()
  })
}
async function toggleSound(){
  try{
    sound=await setSound(!sound)
    updateAction('sound',sound?'Ztlumit zvuk':'Zapnout zvuk',sound?'AudioLines':'VolumeX',19)
    action('sound').setAttribute('aria-pressed',sound)
    toast(sound?'Zvuk zapnutý':'Zvuk vypnutý')
  }catch{toast('Zvuk v tomto prohlížeči není k dispozici.')}
}
if(!document.fullscreenEnabled)action('fullscreen').hidden=true
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{toast('Celá obrazovka není k dispozici.')}
}
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement
  updateAction('fullscreen',on?'Zmenšit okno':'Celá obrazovka',on?'Minimize':'Maximize',18)
})
function parameters(on){
  $('.parameters').hidden=!on
  $('.text-facts').hidden=on
  action('parameters').setAttribute('aria-pressed',on)
  action('facts').setAttribute('aria-pressed',!on)
}
function toggleFamily(){
  family=!family
  document.body.classList.toggle('family',family)
  try{localStorage.setItem('orbita.family',String(family))}catch{}
  action('family').setAttribute('aria-checked',String(family))
  action('feature').hidden=family&&feature(bodies[index].id)[0]==='compare'
  if(family&&tab==='compare')openTab('explore')
  $('#resume').hidden=true
}
const commands={
  family:toggleFamily,
  home:()=>openTab('lab'),cinema:()=>startFilm(),tour:()=>startFilm('first'),
  resume:()=>startFilm('resume'),dismiss:()=>{$('#resume').hidden=true},
  feature:()=>launch(feature(bodies[index].id)[0],bodies[index].id),
  prev:()=>step(-1),next:()=>step(1),
  details:()=>dialog('details'),about:()=>dialog('about'),
  facts:()=>parameters(false),parameters:()=>parameters(true),
  close:()=>[drawer,modal].forEach(el=>el.close()),
  sound:toggleSound,fullscreen,
  in:()=>viewer.zoomBy(1.25),out:()=>viewer.zoomBy(.8),reset:viewer.reset
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||!button.closest('#head,#lab,#explore,#modal,#resume'))return
  const {action,tab:next,index:idx,go,id}=button.dataset
  if(go)launch(go,id)
  if(next)openTab(next)
  if(idx!==undefined)openBody(+idx)
  if(Object.hasOwn(commands,action))commands[action]()
})
document.addEventListener('keydown',e=>{
  if(cinema.isActive()||$('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,textarea'))return
  if(e.key==='Escape'&&tab==='jump')return closeExperiment()
  if(tab!=='explore')return
  if(e.key==='/'){e.preventDefault();catalog.open()}
  if(e.key==='ArrowRight')step(1)
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='+'||e.key==='=')commands.in()
  if(e.key==='-')commands.out()
  if(e.key.toLowerCase()==='r')viewer.reset()
  if((e.key===' '||e.key.toLowerCase()==='p')&&!e.repeat){
    if(e.key===' '&&e.target.closest('button:focus-visible'))return
    e.preventDefault()
    rotate=!rotate
    viewer.play(rotate)
    toast(rotate?'Rotace spuštěna':'Rotace pozastavena')
  }
})
window.addEventListener('resize',()=>{if(tab==='explore'&&!cinema.isActive())highlight()})
viewer.show(false)
select(index)
document.body.dataset.tab=tab
