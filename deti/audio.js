// Reactive Web Audio effects, following the original Orbita sound workflow.
// No audio or speech request leaves the game. Use only a local Czech voice.
const Sound = (() => {
  let ctx, bus, noise, voice, talking, lastTap = 0
  let enabled = false, narrate = true
  const synth = window.speechSynthesis
  function voices() {
    try {
      voice = synth?.getVoices().find(v => v.localService && /^cs([-_]|$)/i.test(v.lang))
    } catch { voice = undefined }
  }
  voices()
  synth?.addEventListener?.('voiceschanged', voices)
  function stopSpeech() {
    if (talking) { synth?.cancel(); talking = null }
  }
  function say(words) {
    stopSpeech()
    if (!enabled || !narrate || !words || !voice || !window.SpeechSynthesisUtterance) return
    const utterance = new SpeechSynthesisUtterance(words)
    utterance.lang = 'cs-CZ'
    utterance.voice = voice
    utterance.rate = .88
    utterance.pitch = 1.06
    utterance.volume = .92
    utterance.onend = utterance.onerror = () => { if (talking === utterance) talking=null }
    talking = utterance
    try { synth.speak(utterance) } catch { talking=null }
  }
  function config(on, read) {
    enabled = on
    narrate = read
    if (!on || !read) stopSpeech()
    if (bus) {
      bus.gain.cancelScheduledValues(ctx.currentTime)
      bus.gain.setTargetAtTime(on ? .55 : 0, ctx.currentTime, .012)
    }
  }
  function unlock() {
    if (!enabled) return
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext
        if (!Audio) return
        ctx = new Audio()
        bus = ctx.createGain()
        bus.gain.value = .55
        const limiter = ctx.createDynamicsCompressor()
        limiter.threshold.value = -16
        limiter.ratio.value = 6
        bus.connect(limiter).connect(ctx.destination)
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const samples = noise.getChannelData(0)
        for(let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1
      }
      if (ctx.state!=='running') ctx.resume().catch(()=>{})
    } catch { ctx=null }
  }
  function envelope(t, length, level, attack) {
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+attack)
    amp.gain.exponentialRampToValueAtTime(.0001,t+length)
    amp.gain.linearRampToValueAtTime(0,t+length+.01)
    amp.connect(bus)
    return amp
  }
  function ping(f, to=f, delay=0, len=.3, volume=.21, type='sine') {
    const tone = ctx.createOscillator()
    const t = ctx.currentTime + delay
    tone.type = type
    tone.frequency.setValueAtTime(f,t)
    tone.frequency.exponentialRampToValueAtTime(to,t+len*.6)
    tone.connect(envelope(t,len,volume,.013))
    tone.start(t)
    tone.stop(t+len+.02)
  }
  function wind(from,to,duration,volume=.25) {
    const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), t=ctx.currentTime
    source.buffer=noise
    source.loop=true
    filter.type='bandpass'
    filter.Q.value=1.35
    filter.frequency.setValueAtTime(from,t)
    filter.frequency.exponentialRampToValueAtTime(to,t+duration*.78)
    source.connect(filter).connect(envelope(t,duration,volume,duration*.3))
    source.start(t)
    source.stop(t+duration+.01)
  }
  function fx(event, planet=0) {
    if (!enabled || !ctx || !bus || document.hidden) return
    if (performance.now()-lastTap < 45 && event==='tap') return
    lastTap=performance.now()
    switch (event) {
      case 'tap': ping(465,835,0,.14,.18); break
      case 'page': wind(3000,350,.27); ping(680,500,0,.2,.11); break
      case 'turn': ping(320,540,0,.12,.17,'triangle'); wind(510,1700,.21); break
      case 'miss': ping(350,289,0,.24,.14); ping(260,315,.12,.21,.13); break
      case 'zoom': wind(160,2800,.95,.45); ping(190,860,0,.68,.13); break
      case 'star': case 'win':
        ;(event==='win'?[520,779,1040,1310,1560]:[659,989,1318]).forEach((f,i)=>{
          ping(f,f,i*.105,.49,.15)
          ping(f*2.005,f*2,i*.105,.23,.033)
        })
        break
      case 'world': {
        const f=[392,880,698,523,587,262,440,659,330][planet]
        ping(f*.78,f,0,.28,.16,'triangle')
        ping(f*1.5,f*1.51,.1,.38,.085)
        if(planet===0) wind(980,320,.82,.22)
        if(planet===1 || planet===4) ping(f*2,160,.17,.12,.18)
        if(planet===2 || planet===5) wind(550,1540,.62,.22)
        if(planet===3) {ping(470,1160,.2,.19,.12);ping(610,1580,.29,.16,.09)}
        if(planet===6 || planet===7) [2,3,4].forEach((m,j)=>ping(f*m,f*m,.11*j,.59,.049))
        if(planet===8) wind(1950,290,1.05,.34)
        break
      }
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      stopSpeech()
      ctx?.suspend().catch(()=>{})
    } else if (enabled && ctx) ctx.resume().catch(()=>{})
  })
  return {config, unlock, fx, say, stopSpeech, hasVoice:()=>!!voice}
})()
