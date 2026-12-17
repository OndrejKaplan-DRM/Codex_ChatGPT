import { asset } from './assets.js'
import { clipMs } from './voiceDurations.js'
import { voiceIndex } from './voiceIndex.js'
import { cues } from './cinemaScript.js'

const kasandra={voiceURI:'orbita:kasandra',name:'Kasandra · syntetický hlas',localService:true}
// Browser versions of Intl.Segmenter can differ on abbreviations and quotes.
// Resolve a differing split against the sentences we actually recorded.
const groups=new Map()
for(const phrase of Object.keys(voiceIndex)){
  const key=phrase.split(' ')[0]
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(phrase)
}
function splitCues(text){
  const basic=cues(text)
  if(basic.every(l=>Object.hasOwn(voiceIndex,l.text)))return basic
  const clean=text.replace(/\s+/gu,' ').trim()
  const failed=new Set()
  function split(i){
    if(i>=clean.length)return []
    if(failed.has(i))return null
    for(const s of groups.get(clean.slice(i).split(' ')[0])||[]){
      if(clean.startsWith(s,i)){
        const end=i+s.length
        if(end<clean.length&&clean[end]!==' ')continue
        const rest=split(end+1)
        if(rest)return [s,...rest]
      }
    }
    failed.add(i)
    return null
  }
  return split(0)?.map(text=>({text}))||basic
}

const nativeRate=.85
export function audioCues(text){
  let start=0
  return splitCues(text).map(line=>{
    const duration=clipMs[voiceIndex[line.text]]/(1000*nativeRate)||line.duration
    const cue={text:line.text,start,end:start+duration,duration}
    start=cue.end
    return cue
  })
}

export function createVoice(onChange) {
  const synth=globalThis.speechSynthesis
  const player=new Audio()
  player.preload='auto'
  let voices=[],chosen=kasandra,active,failed=false,silent=false
  function refresh(){
    // Only device voices. Nothing is sent to a speech service.
    voices=[kasandra,...(synth&&globalThis.SpeechSynthesisUtterance
      ? synth.getVoices().filter(v=>v.localService&&/^cs(?:[-_]|$)/i.test(v.lang)) : [])]
    chosen=voices.find(v=>v.voiceURI===chosen.voiceURI)||kasandra
  }
  refresh()
  synth?.addEventListener('voiceschanged',()=>{refresh();onChange()})

  function stop(){
    if(!active)return
    const prev=active
    active=null
    if(prev.audio){
      player.onended=player.onerror=null
      player.pause()
    }else{
      prev.onend=prev.onerror=null
      synth.cancel()
    }
  }
  function speak(text,speed,onEnd){
    stop()
    if(failed||silent)return false
    const item=chosen===kasandra?{audio:true}:new SpeechSynthesisUtterance(text)
    active=item
    const end=()=>{
      if(active!==item)return
      active=null
      onEnd()
    }
    const fail=()=>{
      if(active!==item)return
      stop()
      failed=true
      onChange()
    }
    try{
      if(item.audio){
        if(!Object.hasOwn(voiceIndex,text)){fail();return false}
        player.src=asset('voice/'+voiceIndex[text])
        player.defaultPlaybackRate=player.playbackRate=nativeRate*speed
        player.onended=end
        player.onerror=fail
        player.play().catch(fail)
      }else{
        item.lang=chosen.lang
        item.voice=chosen
        item.rate=speed
        item.onend=end
        item.onerror=fail
        synth.speak(item)
      }
    }catch{fail()}
    return !!active
  }
  return {
    stop,speak,
    get available(){return voices},
    get enabled(){return !failed&&!silent},
    get busy(){return !!active},
    get fraction(){return active?.audio ? (player.duration>0 ? player.currentTime/player.duration : 0) : null},
    get choice(){return chosen},
    get status(){
      if(failed)return 'Přehrávání hlasu selhalo. Pokračuji s titulky.'
      if(silent)return 'Pouze titulky'
      return chosen.name
    },
    choose(index){
      stop()
      silent=index<0
      failed=false
      if(!silent)chosen=voices[index]||kasandra
      onChange()
    },
    timeout(){
      stop()
      failed=true
      onChange()
    }
  }
}
