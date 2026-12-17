import '@fontsource-variable/manrope'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-ext-400.css'
import './style.css'
import { createJump } from './jump.js'
import { bodies } from './bodies.js'
import { createViewer } from './viewer.js'
import { sky, flyThrough } from './sky.js'
import { setSound, travel } from './sound.js'
import { icon, intro, pad, details, about, moons, moonDetails } from './ui.js'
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
let index=initial, tab='explore', sound=false, rotate=true, map, comparison
let jump
let tour=false, playing=false, elapsed=0, lastTime=0, animation, noticeTimer
const stopDuration=18000
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const segments=$$('.timeline i')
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
function highlight(){
  const carousel=$('.carousel')
  const buttons=$$('.carousel button')
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
  const selected=buttons[index]
  const target=selected.offsetLeft+(selected.clientWidth-carousel.clientWidth)/2
  carousel.scrollTo({left:target,behavior:reduce.matches?'instant':'smooth'})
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
  if(tour){
    elapsed=0
    lastTime=performance.now()
    $('.story').innerHTML=`<div class="eyebrow">Zastávka ${pad(index+1)} / 09 <i></i> ${body.type}</div>
      <h2>${body.name}</h2><p>${body.tour}</p>`
    showMotion($('.story'))
    segments.forEach((s,i)=>s.style.transform='scaleX('+(i<index?1:0)+')')
    action('back').disabled=index===0
    updateAction('forward',index===8?'Dokončit prohlídku':'Další zastávka',index===8?'Check':'ChevronRight',21)
    viewer.tour(0)
  } else highlight()
}
function step(n){
  if(tour && index+n<0)return
  if(tour && index+n>8)return stopTour(true)
  select((index+n+bodies.length)%bodies.length,n)
}
function tick(t){
  if(!playing)return
  elapsed+=Math.max(0,Math.min(t-lastTime,200))
  lastTime=t
  const fraction=Math.min(elapsed/stopDuration,1)
  segments[index].style.transform='scaleX('+fraction+')'
  viewer.tour(fraction)
  if(fraction>=1)step(1)
  if(playing)animation=requestAnimationFrame(tick)
}
function playTour(on){
  playing=on
  lastTime=performance.now()
  cancelAnimationFrame(animation)
  updateAction('pause',on?'Pozastavit prohlídku':'Pokračovat v prohlídce',on?'Pause':'Play',18)
  viewer.play(on)
  if(on)animation=requestAnimationFrame(tick)
}
function startTour(){
  tour=true
  $('#explore').classList.add('in-tour')
  $('.guided').hidden=false
  select(0,-1)
  playTour(true)
  action('pause').focus({preventScroll:true})
}
function stopTour(completed=false){
  playTour(false)
  viewer.play(rotate)
  viewer.tour(null)
  tour=false
  $('#explore').classList.remove('in-tour')
  $('.guided').hidden=true
  viewer.reset()
  highlight()
  if(completed)toast('Cesta od Slunce k Neptunu je za tebou.')
  action('tour').focus({preventScroll:true})
}
function openBody(i){
  openTab('explore')
  select(i,i>=index?1:-1)
}
function openTab(next){
  if(tour)stopTour()
  if(next===tab)return
  if(tab==='jump')jump.hide()
  if(tab==='map')map.hide()
  if(tab==='compare')comparison.hide()
  $('#'+tab).hidden=true
  tab=next
  $('#'+tab).hidden=false
  $$('#head nav button').forEach(button=>{
    if(button.dataset.tab===tab)button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  })
  document.body.dataset.tab=tab
  viewer.show(tab==='explore')
  $('#head').hidden=tab==='jump'
  if(tab==='jump'){
    jump??=createJump($('#jump'),{onExit:()=>openTab('explore')})
    jump.show()
  } else if(tab==='map'){
    map??=createMap($('#map'),{onSelect:id=>openBody(bodies.findIndex(body=>body.id===id))})
    map.show()
  } else if(tab==='compare'){
    comparison??=createCompare($('#compare'),{onSelect:openBody})
    comparison.show(index)
  } else highlight()
}
function dialog(type,k){
  if(tour&&playing)playTour(false)
  const detail=type==='details'
  const panel=detail?drawer:modal
  const inner=panel.querySelector('div')
  panel.dataset.type=type
  inner.innerHTML=detail?details(index):type==='about'?about():moonDetails(index,k)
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
const commands={
  home:()=>{openTab('explore');select(initial)},
  tour:startTour,pause:()=>playTour(!playing),stop:()=>stopTour(),
  prev:()=>step(-1),next:()=>step(1),back:()=>step(-1),forward:()=>step(1),
  details:()=>dialog('details'),about:()=>dialog('about'),
  facts:()=>parameters(false),parameters:()=>parameters(true),
  close:()=>[drawer,modal].forEach(el=>el.close()),
  sound:toggleSound,fullscreen,
  in:()=>viewer.zoomBy(1.25),out:()=>viewer.zoomBy(.8),reset:viewer.reset
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||button.closest('#map,#compare'))return
  const {action,tab:next,index:idx}=button.dataset
  if(action?.startsWith('moon-'))return dialog('moon',Number(action.slice(5)))
  if(next)openTab(next)
  if(idx!==undefined)select(+idx,+idx===index?0:+idx>index?1:-1)
  if(commands[action])commands[action]()
})
document.addEventListener('keydown',e=>{
  if(tab!=='explore'||drawer.open||modal.open||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape'&&tour)stopTour()
  if(e.key==='ArrowRight')step(1)
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='+'||e.key==='=')commands.in()
  if(e.key==='-')commands.out()
  if(e.key.toLowerCase()==='r')viewer.reset()
  if((e.key===' '||e.key.toLowerCase()==='p')&&!e.repeat){
    if(e.key===' '&&e.target.closest('button:focus-visible')&&e.target!==action('pause'))return
    e.preventDefault()
    if(tour)playTour(!playing)
    else{
      rotate=!rotate
      viewer.play(rotate)
      toast(rotate?'Rotace spuštěna':'Rotace pozastavena')
    }
  }
})
window.addEventListener('resize',()=>{if(tab==='explore'&&!tour)highlight()})
select(index)
