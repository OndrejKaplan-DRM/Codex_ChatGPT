import {createElement, Orbit as OrbitLogo, ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Captions,
  CirclePlay, ListVideo, Play, Pause, Headphones, Hand, SlidersHorizontal, X,
  Search, FastForward, SkipBack, SkipForward, ListMusic, RotateCcw, Volume2, VolumeX,
  ExternalLink, Clapperboard, ChevronRight, Film, MousePointer2 } from 'lucide'
import {asset} from './assets.js'
import {byId as bodies} from './worlds.js'
import {episodes, sources} from './episodes.js'
import {tutorial, timeline, clock, pad} from './cinemaScript.js'
import {createVoice,audioCues} from './cinemaVoice.js'
import './cinema.css'

const escape = s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]))
const searchKey = text=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const icon = (i,n=18)=>createElement(i,{'aria-hidden':'true','stroke-width':1.7,width:n,height:n}).outerHTML
const button = (cmd,label,i,text='',cls='')=>
  `<button type="button" class="cn-button ${cls}" data-cn="${cmd}" title="${label}" aria-label="${label}">${icon(i)}${text?'<span>'+text+'</span>':''}</button>`
const limit=(v,min,max)=>Math.min(max,Math.max(min,v))
const storageKey='orbita.cinema.v1'
const programme=[tutorial,...episodes]
const family=()=>document.body.classList.contains('family')
const visible=e=>!family()||e===tutorial||e?.audience==='Rodiny'
function labelFor(c){
  const name=bodies[c.body]?.name
  switch(c.visual){
    case 'inside':return name+' · schematický řez'
    case 'jump':return 'Bennu · model na rovníku'
    case 'surface':return name+' · ilustrační krajina'
    case 'blackhole':return 'Sagittarius A* · model bez rotace'
    case 'stars':return c.id==='a3'?'Burgos · 12. 8. 2026 · simulace':'Obloha · Hipparcos'
    case 'map':return 'Dráhy planet · upravené vzdálenosti'
    case 'solar':return 'SDO · 5. až 12. května 2024'
    default:return name+' · 3D model'
  }
}
const audience=['Všechny','Rodiny','Objevitelé','Znalci','Rozkoukané']
const timeLabel = seconds=>Math.max(1,Math.round(seconds/60))+' min'
const byId=id=>programme.find(item=>item.id===id)
const lengths=new Map()
function duration(episode) {
  if(!lengths.has(episode.id)){
    lengths.set(episode.id,timeline(episode,audioCues).total)
  }
  return lengths.get(episode.id)
}

function initialData(){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey))
    if(data?.positions && typeof data.positions==='object' && !Array.isArray(data.positions))return data
  }catch{ /* Private browsing can block storage, keep playing in memory. */ }
  return {positions:{},last:null}
}

const panelTabs=[
  ['chapters','Kapitoly',ListVideo],['transcript','Přepis',Captions],
  ['sources','Zdroje',BookOpen],['settings','Přehrávání',SlidersHorizontal],
]

// All UI is rendered inside the container. Scene rendering stays in the app,
// so taking over a film never opens a second copy of the experiment.
export function createCinema(container, {onFrame=()=>{},onTakeover=()=>{},onClose=()=>{}}={}) {
  const saved=initialData()
  const $=selector=>container.querySelector(selector)
  const $$=selector=>[...container.querySelectorAll(selector)]
  const voice=createVoice(voiceChanged)
  let mode='closed', film, track, block, cue, elapsed=0, running=false
  let panel='', quiz=null, returnToPlay=false, hideTimer, raf, spokenAt=0, lineEnded=false
  let speed=1, withCaptions=true, withQuiz=true
  let filter=0, query='', lastTick=0, lastSaved=0, restoreFocus=null
  let focusTarget, lastMessage=''
  container.classList.add('cinema')
  container.hidden=true
  container.tabIndex=-1
  container.setAttribute('role','dialog')
  container.setAttribute('aria-modal','true')
  container.setAttribute('aria-label','Kino')
  container.innerHTML=`
    <div class="cn-library" hidden>
      <div class="cn-shelf">
        <header class="cn-heading">
          <h1>${icon(Film,26)} Kino</h1>
          <div class="cn-line">
            ${button('settings','Nastavení přehrávání',Headphones,'','cn-audio-label')}
            ${button('close','Zavřít kino',X)}
          </div>
        </header>
        <div class="cn-feature"></div>
        <section class="cn-shows">
          <div class="cn-index">
            <h2>Výpravy <span></span></h2>
            <label class="cn-find">${icon(Search,16)}<input type="search" placeholder="Hledej název nebo číslo" aria-label="Hledat výpravu" autocomplete="off"></label>
          </div>
          <div class="cn-filter" role="group" aria-label="Filtrovat výpravy">
            ${audience.map((name,i)=>`<button type="button" data-cn="filter" data-audience="${i}">${name}</button>`).join('')}
          </div>
          <div class="cn-episodes"></div>
        </section>
      </div>
    </div>
    <div class="cn-film" hidden>
      <header class="cn-toolbar">
        ${button('library','Zpět na výběr',ArrowLeft)}
        <div class="cn-heading-film"><small></small><strong></strong></div>
        ${button('take','Převzít řízení',Hand,'Převzít řízení','cn-take')}
        ${button('close','Ukončit kino',X)}
      </header>
      <span class="cn-location"></span>
      <div class="cn-subtitles">
        <p class="cn-subtitle"></p>
        <p class="cn-summary"></p>
      </div>
      <footer class="cn-foot">
        <div class="cn-title"><small></small><strong></strong><time></time></div>
        <div class="cn-seek">
          <div class="cn-scale"></div>
          <input type="range" min="0" max="1000" value="0" aria-label="Pozice výpravy">
        </div>
        <div class="cn-controls">
          <div class="cn-line">
            ${button('chapters','Kapitoly',ListVideo,'Kapitoly','cn-labelled')}
            ${button('sources','Zdroje',BookOpen,'Zdroje','cn-labelled cn-source-btn')}
          </div>
          <div class="cn-line cn-central">
            ${button('prev','Předchozí kapitola',SkipBack)}
            ${button('toggle','Pozastavit',Pause,'','cn-toggle')}
            ${button('next','Další kapitola',SkipForward)}
          </div>
          <div class="cn-line cn-options">
            ${button('captions','Titulky',Captions)}
            <button type="button" class="cn-speed" data-cn="speed" title="Rychlost výkladu"></button>
            ${button('settings','Hlas a přehrávání',SlidersHorizontal)}
          </div>
        </div>
      </footer>
      <div class="cn-tip" role="status" hidden></div>
    </div>
    <div class="cn-shade" hidden>
      <section class="cn-panel">
        <div class="cn-row"><h2></h2>${button('dismiss','Zavřít panel',X)}</div>
        <div class="cn-tabs">${panelTabs.map(([key,title,i])=>button(key,title,i,title)).join('')}</div>
        <div class="cn-content"></div>
      </section>
    </div>
    <div class="cn-break" hidden><section></section></div>`

  function persist(){
    try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{ /* memory only */ }
  }
  function mark(){
    if(!track||!film||mode!=='film')return
    const here=track.chapters[block]
    saved.last=film.id
    saved.positions[film.id]={block,cue,fraction:(here.start+elapsed)/track.total}
    persist()
  }
  function openShell(){
    if(!isActive())restoreFocus=document.activeElement
    container.hidden=false
    container.focus({preventScroll:true})
  }
  function isActive(){return mode!=='closed'}
  function showLibrary(){
    openShell()
    stop()
    mark()
    mode='library'
    $('.cn-library').hidden=false
    $('.cn-film').hidden=$('.cn-break').hidden=$('.cn-shade').hidden=true
    panel=''
    if(family()){
      filter=0
      $('.cn-find input').value=query=''
    }
    const recent=byId(saved.last)
    const savedChapter=recent?.chapters[saved.positions[saved.last]?.block]
    const tutorialName=saved.positions['000']?'Pokračovat v průvodci':'Spustit průvodce'
    $('.cn-feature').innerHTML=`
      <div class="cn-hero">
        <img src="${asset('stills/earth.webp')}" alt="">
        <div>
          <small>${icon(OrbitLogo,15)} Seznámení s Orbitou · ${timeLabel(duration(tutorial))}</small>
          <h2>První let</h2>
          <p>${tutorial.blurb}${family()?' Pro porovnání těles vypni v nabídce ? rodinný režim.':''}</p>
          ${button('tutorial',tutorialName,Play,tutorialName,'cn-primary')}
        </div>
      </div>
      ${recent&&visible(recent)&&savedChapter&&recent!==tutorial?`<button type="button" class="cn-recent" data-cn="resume">
        ${icon(CirclePlay,29)}<span><small>Pokračovat · ${recent.id}</small><strong>${escape(recent.title)}</strong><span>${escape(savedChapter.title)}</span></span>${icon(ChevronRight)}
      </button>`:''}`
    updateLibrary()
    updateAudioStatus()
    $('.cn-library').scrollTop=0
  }

  function updateLibrary(){
    const normalized=searchKey(query.trim())
    const matches=episodes.filter(item=>visible(item)&&
      (filter===0||audience[filter]===item.audience||filter===4&&saved.positions[item.id]) &&
      searchKey([item.id,item.title,item.blurb,...item.chapters.map(c=>c.title)].join(' ')).includes(normalized))
    $$('.cn-filter button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===filter)))
    const total=episodes.filter(visible).length
    $('.cn-index h2 span').textContent=matches.length===total?String(total):matches.length+' / '+total
    $('.cn-episodes').innerHTML=matches.map(item=>{
      const bookmark=saved.positions[item.id]
      const progress=limit(Number(bookmark?.fraction)||0,0,1)
      const cover=item.cover||item.chapters[0].body
      return `<button type="button" class="cn-card" data-cn="episode" data-id="${item.id}">
        <div class="cn-meta"><small>${item.id} · ${escape(item.audience)}</small><span>${icon(Clock3,14)}${timeLabel(duration(item))}</span></div>
        <h3>${escape(item.title)}</h3>
        <p>${escape(item.blurb)}</p>
        <div class="cn-card-foot">
          <span>${icon(Play,14)}${bookmark?'Pokračovat':'Přehrát'}</span>
          <img loading="lazy" src="${asset('thumbs/'+cover+'.webp')}" alt="">
        </div>
        ${bookmark?`<i style="width:${progress*100}%"></i>`:''}
      </button>`
    }).join('') || `<div class="cn-empty">${icon(Clapperboard,30)}<p>${!query&&filter===4?'Tady najdeš své nedokončené výpravy.':'Takovou výpravu jsme nenašli.'}</p>
         ${button('reset','Zobrazit všechny výpravy',RotateCcw,'Zobrazit všechny','cn-labelled')}</div>`
  }

  function updateAudioStatus(){
    const btn=$('.cn-audio-label')
    const status=voice.enabled?'Český hlas':'Titulky'
    btn.innerHTML=icon(voice.enabled?Headphones:Captions)+`<span>${status}</span>`
    btn.title='Nastavení výkladu · '+voice.status
  }
  function voiceChanged(){
    updateAudioStatus()
    if(panel==='settings')fillPanel()
    if(mode!=='film')return
    if(!voice.enabled && !panel)announce(voice.status)
    updateButtons()
  }
  function announce(message){
    if(lastMessage===message)return
    lastMessage=message
    const tip=$('.cn-tip')
    tip.hidden=false
    tip.textContent=message
    setTimeout(()=>{if(lastMessage===message)tip.hidden=true},3800)
  }

  function start(id, fromBeginning=false){
    const next=byId(pad(id,3))
    if(!next||!visible(next))return false
    openShell()
    stop()
    mark()
    mode='film'
    panel=''
    quiz=null
    film=next
    track=timeline(film,audioCues)
    const bookmark=fromBeginning?null:saved.positions[film.id]
    $('.cn-library').hidden=$('.cn-break').hidden=$('.cn-shade').hidden=true
    $('.cn-film').hidden=false
    $('.cn-heading-film small').textContent=film===tutorial?'Průvodce':'Výprava '+film.id+' · '+film.audience
    $('.cn-heading-film strong').textContent=film.title
    $('.cn-scale').innerHTML=track.chapters.map(({length})=>`<i style="flex:${length}"><b></b></i>`).join('')
    $('.cn-seek input').max=String(Math.ceil(track.total))
    const bookmarkBlock=Number.isInteger(bookmark?.block)?bookmark.block:0
    const bookmarkCue=Number.isInteger(bookmark?.cue)?bookmark.cue:0
    goTo(bookmarkBlock,bookmarkCue,true)
    if(!voice.enabled)announce(voice.status)
    return true
  }
  function stop(){
    voice.stop()
    cancelAnimationFrame(raf)
    running=false
    lineEnded=false
    clearTimeout(hideTimer)
  }
  function hide(){
    const active=isActive()
    stop()
    mark()
    mode='closed'
    panel=''
    quiz=null
    container.hidden=true
    if(active)restoreFocus?.focus?.({preventScroll:true})
  }
  function close(){
    hide()
    onClose()
  }
  function takeControl(){
    const chapter=track?.chapters[block]?.chapter
    if(!chapter)return
    hide()
    onTakeover(chapter)
  }

  function goTo(chapterIndex, cueIndex=0, play=running){
    stop()
    quiz=null
    $('.cn-break').hidden=true
    block=limit(chapterIndex,0,track.chapters.length-1)
    const part=track.chapters[block]
    cue=limit(cueIndex,0,part.lines.length-1)
    elapsed=part.lines[cue].start
    $('.cn-title small').textContent=pad(block+1)+' / '+pad(track.chapters.length)
    $('.cn-title strong').textContent=part.chapter.title
    $('.cn-summary').textContent=part.chapter.caption
    $('.cn-location').textContent=labelFor(part.chapter)
    $$('.cn-scale i b').forEach((el,i)=>el.style.transform='scaleX('+(i<block?1:0)+')')
    $('.cn-source-btn').hidden=film===tutorial
    running=play
    updateButtons()
    beginLine()
    renderFrame()
    mark()
    wake()
    if(running)raf=requestAnimationFrame(tick)
  }

  function beginLine(){
    const line=track.chapters[block].lines[cue]
    elapsed=line.start
    lineEnded=false
    $('.cn-subtitle').textContent=line.text
    lastTick=spokenAt=performance.now()
    if(running)voice.speak(line.text,speed,()=>{lineEnded=true})
  }
  function renderFrame(){
    const part=track.chapters[block]
    const fraction=limit(elapsed/part.length,0,1)
    const at=part.start+elapsed
    const slider=$('.cn-seek input')
    const time=clock(at)+' / '+clock(track.total)
    if(slider!==document.activeElement||!slider.matches(':active'))slider.value=String(Math.round(at))
    if($('.cn-title time').textContent!==time){
      slider.setAttribute('aria-valuetext',time)
      $('.cn-title time').textContent=time
    }
    $('.cn-scale').children[block].firstElementChild.style.transform='scaleX('+fraction+')'
    onFrame(part.chapter,fraction)
  }
  function tick(now){
    if(mode!=='film'||!running)return
    const dt=Math.max(0,(now-lastTick)/1000)
    lastTick=now
    if(quiz){
      quiz.left-=dt
      $('.cn-count').textContent=Math.ceil(Math.max(0,quiz.left))
      if(quiz.left<=0)return advance()
    }else{
      const part=track.chapters[block]
      const line=part.lines[cue]
      if(voice.busy){
        // Estimated visual progress is bounded by the current utterance.
        // On systems without word boundary events the voice still sets the pace.
        elapsed=Math.min(line.end-.04,voice.fraction===null?elapsed+dt*speed:line.start+line.duration*voice.fraction)
        if(now-spokenAt>(line.duration*2.7/speed+4)*1000){
          voice.timeout()
          elapsed=line.start
        }
      }else if(lineEnded)elapsed=line.end
      else elapsed=Math.min(line.end,elapsed+dt*speed)
      renderFrame()
      if(elapsed>=line.end) {
        if(cue+1<part.lines.length){
          cue++
          beginLine()
        }else if(withQuiz&&part.chapter.quiz){
          return showQuiz(part.chapter.quiz)
        }else return advance()
      }
      if(now-lastSaved>=3500){mark(); lastSaved=now}
    }
    if(running)raf=requestAnimationFrame(tick)
  }
  function updateButtons(){
    const toggle=$('.cn-toggle')
    toggle.innerHTML=icon(running?Pause:Play,20)
    toggle.title=running?'Pozastavit':'Pokračovat'
    toggle.setAttribute('aria-label',toggle.title)
    const enabled=voice.enabled
    const cc=$('[data-cn=captions]')
    cc.setAttribute('aria-pressed',String(withCaptions||!enabled))
    cc.disabled=!enabled
    cc.title=enabled?'Zobrazit nebo skrýt titulky':'Bez hlasu se titulky zobrazují vždy'
    $('.cn-subtitle').hidden=enabled&&!withCaptions
    $('.cn-summary').hidden=!enabled||withCaptions
    $('.cn-speed').textContent=String(speed).replace('.',',')+'×'
    $('.cn-film').classList.toggle('cn-paused',!running)
  }
  function toggle(){
    if(running){
      stop()
      mark()
      updateButtons()
      wake()
    }else{
      running=true
      lastTick=performance.now()
      // Resume at the same sentence for a voice and at the exact text
      // timestamp for silent mode. Cancelling also works on mobile devices
      // where native SpeechSynthesis.pause() is unreliable.
      if(!quiz&&voice.enabled)beginLine()
      updateButtons()
      wake()
      raf=requestAnimationFrame(tick)
    }
  }
  function seek(t,play=running){
    const at=limit(t,0,track.total-.01)
    const i=track.chapters.findIndex(part=>part.end>at)
    const part=track.chapters[i]
    const j=part.lines.findIndex(line=>line.end>at-part.start)
    goTo(i,j,play)
    if(!voice.enabled){elapsed=at-part.start;renderFrame()}
  }
  function advance(){
    if(block+1<track.chapters.length)goTo(block+1,0,true)
    else finish()
  }
  function finish(){
    stop()
    delete saved.positions[film.id]
    saved.last=Object.keys(saved.positions).pop()||null
    persist()
    mode='finished'
    quiz=null
    $('.cn-film').hidden=true
    const queue=programme.filter(visible)
    const nextId=queue[(queue.indexOf(film)+1)%queue.length].id
    const next=byId(nextId)
    $('.cn-break section').innerHTML=`
      <small>${film===tutorial?'Průvodce dokončen':'Konec výpravy '+film.id}</small>
      <h2>${escape(film.title)}</h2>
      <button type="button" class="cn-recommend" data-cn="episode" data-id="${nextId}">
        ${icon(CirclePlay,30)}<span><small>Další výprava</small>${escape(next.title)}</span>${icon(ChevronRight)}
      </button>
      <div class="cn-actions">
        ${button('replay','Znovu',RotateCcw,'Znovu','cn-labelled')}
        ${button('library','Do kina',Clapperboard,'Do kina','cn-labelled')}
        ${button('close','Zavřít kino',X,'Zavřít','cn-labelled')}
      </div>`
    $('.cn-break').hidden=false
    $('.cn-recommend').focus({preventScroll:true})
  }

  function showQuiz(data){
    stop()
    quiz={data,left:20,answered:false}
    $('.cn-break section').innerHTML=`
      <small>Otázka na cestu</small>
      <h2>${escape(data.question)}</h2>
      <div class="cn-answers">${data.answers.map((answer,i)=>
        `<button type="button" data-cn="answer" data-answer="${i}"><i>${String.fromCharCode(i+65)}</i>${escape(answer)}</button>`).join('')}</div>
      <p class="cn-explanation" hidden></p>
      <div class="cn-actions">
        ${button('quiz-pause','Pozastavit odpočet',Pause)}
        <time>Za <span class="cn-count">20</span> s</time>
        ${button('continue','Další kapitola',ArrowRight,'Pokračovat','cn-primary')}
      </div>`
    $('.cn-break').hidden=false
    $('.cn-answers button').focus({preventScroll:true})
    lastTick=performance.now()
    running=true
    raf=requestAnimationFrame(tick)
  }
  function answer(i){
    if(quiz.answered)return
    quiz.answered=true
    const {correct,explanation}=quiz.data
    $$('.cn-answers button').forEach((el,k)=>{
      el.disabled=true
      if(k===correct)el.classList.add('cn-right')
      else if(k===i)el.classList.add('cn-wrong')
    })
    const note=$('.cn-explanation')
    note.textContent=(i===correct?'Přesně tak. ':'Zkus se na to podívat ještě jednou. ')+explanation
    note.hidden=false
    quiz.left=Math.max(10, Math.ceil(explanation.split(/\s+/).length*.53))
    $('[data-cn=continue]').focus()
  }

  function wake(){
    if(mode!=='film')return
    const filmEl=$('.cn-film')
    filmEl.classList.remove('cn-quiet')
    clearTimeout(hideTimer)
    if(running&&!panel)hideTimer=setTimeout(()=>{
      if(!filmEl.querySelector(':focus-visible'))filmEl.classList.add('cn-quiet')
    },4000)
  }

  function showPanel(key){
    if(mode==='film'&&!panel){
      returnToPlay=running
      if(running)toggle()
    }
    focusTarget=panel?focusTarget:document.activeElement
    panel=key
    $('.cn-tabs').hidden=mode!=='film'
    $('.cn-shade').hidden=false
    fillPanel()
    $('[data-cn=dismiss]').focus({preventScroll:true})
  }
  function dismiss(){
    panel=''
    $('.cn-shade').hidden=true
    if(mode==='film'&&returnToPlay&&!running)toggle()
    if(focusTarget?.isConnected)focusTarget.focus({preventScroll:true})
  }
  function fillPanel(){
    const part=track?.chapters[block]
    const outlet=$('.cn-content')
    $$('.cn-tabs button').forEach(el=>{
      el.setAttribute('aria-pressed',String(el.dataset.cn===panel))
      el.hidden=film===tutorial&&el.dataset.cn==='sources'
    })
    $('.cn-panel h2').textContent=panelTabs.find(([key])=>key===panel)[1]
    if(panel==='chapters') {
      outlet.innerHTML=`
        <button type="button" class="cn-again" data-cn="replay">${icon(RotateCcw,16)} Od začátku výpravy</button>
        ${track.chapters.map(({chapter,start},i)=>`
        <button type="button" class="cn-chapter" data-cn="chapter" data-block="${i}" aria-current="${block===i}">
          <span>${pad(i+1)}</span><strong>${escape(chapter.title)}</strong><time>${clock(start)}</time>
        </button>`).join('')}`
    }else if(panel==='transcript'){
      outlet.innerHTML=`
        <h3>${escape(part.chapter.title)}</h3>
        <p>Vyber větu, od které chceš pokračovat.</p>
        ${part.lines.map((line,i)=>`<button type="button" data-cn="line" data-cue="${i}" aria-current="${cue===i}">
          <time>${clock(line.start+part.start)}</time>${escape(line.text)}</button>`).join('')}`
    }else if(panel==='sources'){
      const refs=part.chapter.sources.map(id=>sources[id]).filter(Boolean)
      outlet.innerHTML=`
        <small>${pad(block+1)} / ${pad(track.chapters.length)}</small>
        <h3>${escape(part.chapter.title)}</h3>
        <p>${escape(part.chapter.caption)}</p>
        <h4>Podklady k této kapitole</h4>
        ${refs.map(({title,url})=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)} ${icon(ExternalLink,15)}</a>`).join('')}
        ${!refs.length?'<p>Tato pasáž je průvodním komentářem.</p>':''}
        <p>Odkazy vyžadují internet. Obraz scény je vizualizace.</p>`
    }else{
      const choices=voice.available
      outlet.innerHTML=`
        <h3>Český výklad</h3>
        <p>${voice.enabled?'Čte '+escape(voice.status)+'.':escape(voice.status)}</p>
        <label class="cn-field"><span>Vypravěč</span>
          <select class="cn-voice">
            <option value="-1" ${!voice.enabled?'selected':''}>Pouze titulky</option>
            ${choices.map(v=>`<option value="${voice.available.indexOf(v)}" ${voice.enabled&&voice.choice===v?'selected':''}>
              ${escape(v.name)}${v.localService?'':' · online'}</option>`).join('')}
          </select>
        </label>
        <p>Kasandra · syntetický hlas. Česká data poskytl Ondřej Šimek pod <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Věty jsme vytvořili lokálně pomocí <a href="https://huggingface.co/rhasspy/piper-voices/blob/614fc090ceb399b07c52e6c9e4c8cc6523a44b9f/cs/cs_CZ/kasandra/medium/MODEL_CARD" target="_blank" rel="noopener">modelu Piper</a>. Výklad funguje offline.</p>
        <label class="cn-field"><span>Rychlost</span>
          <select class="cn-rate">${rates.map(v=>`<option value="${v}" ${v===speed?'selected':''}>${String(v).replace('.',',')}×</option>`).join('')}</select>
        </label>
        <label class="cn-field"><span>Zobrazovat přepis</span><input type="checkbox" class="cn-cc" ${withCaptions||!voice.enabled?'checked':''} ${!voice.enabled?'disabled':''}></label>
        <label class="cn-field"><span>Otázky během cesty</span><input type="checkbox" class="cn-q" ${withQuiz?'checked':''}></label>
        <p>Časy jsou orientační. Délka se mění podle hlasu a tempa. Při zavření se pozice výpravy uloží v prohlížeči, pokud máš povolené místní úložiště.</p>
        <button type="button" class="cn-button cn-primary" data-cn="dismiss">${icon(Check)} Hotovo</button>`
    }
    outlet.scrollTop=0
    const here=outlet.querySelector('[aria-current=true]')
    if(here)outlet.scrollTop=here.offsetTop-outlet.clientHeight*.33
  }

  const rates=[.8,1,1.15,1.35,1.5]
  function setRate(rate){
    const wasPlaying=running
    if(wasPlaying)toggle()
    speed=rate
    updateButtons()
    if(wasPlaying)toggle()
  }
  const commands={
    library:showLibrary, resume:()=>start(saved.last),
    tutorial:()=>start('000'), episode:el=>start(el.dataset.id),
    filter:el=>{filter=+el.dataset.audience;updateLibrary()},
    reset:()=>{ $('.cn-find input').value=query='';filter=0;updateLibrary() },
    close, take:takeControl,
    toggle, prev:()=>goTo(block-1,0,running),
    next:()=>block+1===track.chapters.length?finish():goTo(block+1,0,running),
    captions:()=>{withCaptions=!withCaptions;updateButtons()},
    speed:()=>setRate(rates[(rates.indexOf(speed)+1)%rates.length]),
    dismiss, replay:()=>start(film.id,true),
    chapter:el=>{panel='';$('.cn-shade').hidden=true;goTo(+el.dataset.block,0,true)},
    line:el=>{panel='';$('.cn-shade').hidden=true;goTo(block,+el.dataset.cue,true)},
    answer:el=>answer(+el.dataset.answer),continue:advance,
    'quiz-pause':el=>{
      toggle()
      el.innerHTML=icon(running?Pause:Play)
      el.title=running?'Pozastavit odpočet':'Spustit odpočet'
      el.setAttribute('aria-label',el.title)
    },
  }
  container.addEventListener('click',event=>{
    if(event.target===$('.cn-shade'))return dismiss()
    const el=event.target.closest('button[data-cn]')
    if(!el)return
    const cmd=el.dataset.cn
    if(panelTabs.some(([key])=>key===cmd))showPanel(cmd)
    else commands[cmd]?.(el)
  })
  container.addEventListener('pointermove',wake)
  container.addEventListener('pointerdown',wake)
  container.addEventListener('focusin',wake)
  $('.cn-find input').addEventListener('input',event=>{query=event.target.value;updateLibrary()})
  const slider=$('.cn-seek input')
  let dragging=false, continueAfterSeek=false
  slider.addEventListener('input',()=>{
    if(!dragging){
      continueAfterSeek=running
      dragging=true
    }
    seek(+slider.value,false)
  })
  slider.addEventListener('change',()=>{
    if(dragging&&continueAfterSeek&&!running)toggle()
    dragging=false
  })
  $('.cn-content').addEventListener('change',event=>{
    const el=event.target
    if(el.matches('.cn-voice'))voice.choose(+el.value)
    if(el.matches('.cn-rate'))setRate(+el.value)
    if(el.matches('.cn-cc')){withCaptions=el.checked;updateButtons()}
    if(el.matches('.cn-q'))withQuiz=el.checked
  })
  function trap(event){
    const parent=panel?$('.cn-panel'):quiz||mode==='finished'?$('.cn-break'):container
    const usable=[...parent.querySelectorAll('button:not(:disabled),input:not(:disabled),a,select')].filter(el=>el.getClientRects().length)
    const first=usable[0],last=usable.at(-1), current=document.activeElement
    if(!first)return
    if(!usable.includes(current)||current===(event.shiftKey?first:last)){
      event.preventDefault()
      ;(event.shiftKey?last:first).focus()
    }
  }
  document.addEventListener('keydown',event=>{
    if(!isActive()||event.ctrlKey||event.metaKey||event.altKey)return
    event.stopPropagation()
    if(event.key==='Tab'){wake();trap(event);return}
    if(event.key==='Escape'){
      event.preventDefault()
      if(panel)dismiss()
      else close()
      return
    }
    if(panel||mode!=='film'||event.target.closest('input,select'))return
    wake()
    if(quiz){
      if(event.key===' '&&!event.target.closest('button')){
        event.preventDefault()
        commands['quiz-pause']($('[data-cn=quiz-pause]'))
      }
      return
    }
    if(event.repeat&&[' ','p','P','k','K'].includes(event.key))return
    switch(event.key.toLowerCase()){
      case ' ':
        if(event.target.closest('button:focus-visible'))return
        event.preventDefault()
        toggle()
        break
      case 'p': case 'k': toggle();break
      case 'arrowright':
      case 'arrowleft':
        event.preventDefault()
        if(event.shiftKey)commands[event.key==='ArrowRight'?'next':'prev']()
        else seek(track.chapters[block].start+elapsed+(event.key==='ArrowRight'?10:-10))
        break
      case 't': takeControl();break
      case 'c': if(voice.enabled)commands.captions();break
    }
  },true)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&running){
      if(quiz)commands['quiz-pause']($('[data-cn=quiz-pause]'))
      else toggle()
    }
  })
  window.addEventListener('pagehide',mark)

  return {
    show:showLibrary, hide, isActive,
    resume:()=>saved.last?start(saved.last):showLibrary(),
    openEpisode:id=>start(id),
  }
}
