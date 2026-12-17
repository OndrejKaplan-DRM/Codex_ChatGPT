// Web Speech exposes no gender property. Rank known Czech voices, then let
// the viewer choose. Never enqueue speech for an online service by default.
const preference = name => /zuzana|vlasta|eliška|eliska|female|žensk/i.test(name) ? 2 :
  /jakub|antonín|antonin|jirka|male|mužsk/i.test(name) ? 0 : 1

export function createVoice(onChange) {
  const synth = globalThis.speechSynthesis
  let voices=[], chosen, active, failed=false, silent=false, allowRemote=false
  function refresh() {
    voices = synth && globalThis.SpeechSynthesisUtterance
      ? synth.getVoices().filter(v=>/^cs(?:[-_]|$)/i.test(v.lang))
          .sort((a,b)=>Number(b.localService)-Number(a.localService) || preference(b.name)-preference(a.name))
      : []
    chosen=voices.find(v=>v.voiceURI===chosen?.voiceURI && (v.localService || allowRemote))
       || voices.find(v=>v.localService)
  }
  refresh()
  synth?.addEventListener('voiceschanged',()=>{
    const old=chosen
    refresh()
    if(chosen?.voiceURI!==old?.voiceURI)failed=false
    onChange()
  })

  function stop(){
    if(!active)return
    active.onend=active.onerror=active.onstart=null
    active=null
    synth.cancel()
  }
  function speak(text,speed,onEnd){
    stop()
    if(!chosen || failed || silent)return false
    const utterance = new SpeechSynthesisUtterance(text)
    active=utterance
    utterance.lang=chosen.lang
    utterance.voice=chosen
    utterance.rate=speed
    utterance.onend=()=>{
      if(active!==utterance)return
      active=null
      onEnd()
    }
    const fail=()=>{
      if(active!==utterance)return
      active=null
      failed=true
      onChange()
    }
    utterance.onerror=fail
    try { synth.speak(utterance) } catch { fail() }
    return !!active
  }
  return {
    stop, speak,
    get available(){return voices},
    get enabled(){return !!chosen && !failed && !silent},
    get busy(){return !!active},
    get choice(){return chosen},
    get status(){
      if(failed)return 'Přehrávání hlasu selhalo. Pokračuji s titulky.'
      if(silent)return 'Pouze titulky'
      if(!chosen)return voices.length?'V zařízení chybí místní český hlas.':'Český hlas není v tomto prohlížeči dostupný.'
      return chosen.name
    },
    choose(index) {
      stop()
      silent=index<0
      failed=false
      if(!silent){
        chosen=voices[index]
        allowRemote=!!chosen&&!chosen.localService
      }
      onChange()
    },
    timeout(){
      stop()
      failed=true
      onChange()
    },
  }
}
