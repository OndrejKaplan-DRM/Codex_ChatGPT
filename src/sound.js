// MIDI pitches. Common tones carry over as each chord dissolves into the next.
const chords = [
  [38, 45, 54, 61, 64], [42, 49, 57, 61, 64],
  [35, 42, 54, 61, 62], [43, 50, 54, 59, 69],
  [42, 50, 57, 62, 64], [45, 52, 59, 62, 66],
  [40, 47, 55, 62, 66], [43, 50, 57, 62, 66],
]
const chimes = {
  sun: 50, mercury: 54, venus: 57, earth: 59, mars: 62,
  jupiter: 64, saturn: 66, uranus: 69, neptune: 71,
}

function createScore(ctx) {
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const bells = ctx.createGain()
  bells.connect(master)
  for (const [seconds, level, pan] of [[0.59, 0.28, -0.7], [1.32, 0.16, 0.7]]) {
    const echo = ctx.createDelay(2)
    echo.delayTime.value = seconds
    const gain = ctx.createGain()
    gain.gain.value = level
    const side = ctx.createStereoPanner()
    side.pan.value = pan
    bells.connect(echo).connect(gain).connect(side).connect(master)
  }

  const warm = ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.17, 0.06, 0.02]))
  const air = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = air.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  function voice(source, bus, at, pan) {
    const envelope = ctx.createGain()
    const side = ctx.createStereoPanner()
    side.pan.value = pan
    source.connect(envelope).connect(side).connect(bus)
    envelope.gain.setValueAtTime(0, at)
    return envelope.gain
  }

  function tone(pitch, at, level, pan, attack = 0) {
    const osc = ctx.createOscillator()
    osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
    const g = voice(osc, attack ? master : bells, at, pan)
    if (attack) {
      osc.setPeriodicWave(warm)
      osc.detune.value = pan * 5
      g.linearRampToValueAtTime(level, at + attack)
      g.linearRampToValueAtTime(level * 0.92, at + 8)
      g.linearRampToValueAtTime(0, at + 12)
    } else {
      g.linearRampToValueAtTime(level, at + 0.065)
      g.exponentialRampToValueAtTime(0.0001, at + 4)
      g.linearRampToValueAtTime(0, at + 4.1)
    }
    osc.start(at)
    osc.stop(at + (attack ? 12 : 4.1))
  }

  let next = 0, bar = 0, timer, suspendTimer, lastFlight = -1
  function schedule() {
    const now = ctx.currentTime
    if (next > now + 2) return
    const at = Math.max(now + 0.04, next)
    const pitches = chords[bar % chords.length]
    pitches.forEach((note, i) => {
      const spread = 0.22 + i * 0.14
      const volume = 0.047 - i * 0.006
      for (const side of [-1, 1]) {
        tone(note, at + i * 0.1, volume, side * spread, bar ? 4 : 1.8)
      }
    })
    const melody = bar % 2 ? [3, 2] : [2, 4, 3]
    melody.forEach((index, i) => {
      tone(pitches[index] + 12, at + 1.1 + i * 2.64, 0.034 - i * 0.005, Math.sin(bar + i) * 0.6)
    })
    next = at + 8
    bar++
  }

  function play(active) {
    clearTimeout(suspendTimer)
    clearInterval(timer)
    const fade = master.gain
    fade.setTargetAtTime(active ? 0.58 : 0, ctx.currentTime, active ? 0.12 : 0.03)
    if (active) {
      schedule()
      timer = setInterval(schedule, 1000)
    } else {
      suspendTimer = setTimeout(() => ctx.suspend().catch(() => {}), 300)
    }
  }

  function flight(id) {
    const at = ctx.currentTime + 0.01
    if (at - lastFlight < 0.23) return
    lastFlight = at
    const noise = ctx.createBufferSource()
    noise.buffer = air
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 0.85
    filter.frequency.setValueAtTime(180, at)
    filter.frequency.exponentialRampToValueAtTime(1100, at + 0.37)
    filter.frequency.exponentialRampToValueAtTime(240, at + 0.98)
    noise.connect(filter)
    const g = voice(filter, master, at, 0)
    g.linearRampToValueAtTime(0.15, at + 0.32)
    g.linearRampToValueAtTime(0, at + 0.96)
    noise.start(at)
    const pitch = chimes[id] ?? chimes.earth
    tone(pitch, at + 0.25, 0.064, -0.2)
    tone(pitch + 12, at + 0.42, 0.035, 0.32)
  }
  return { play, flight }
}

let context, score, enabled = false

async function syncPlayback() {
  if (enabled && !document.hidden) await context.resume()
  score.play(enabled && !document.hidden)
  return enabled
}

export async function setSound(on) {
  if (!context) {
    if (!on) return false
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) throw new Error('Tento prohlížeč nepodporuje Web Audio.')
    context = new Audio()
    score = createScore(context)
    document.addEventListener('visibilitychange', () => syncPlayback().catch(() => {}))
  }
  enabled = Boolean(on)
  return syncPlayback()
}

export function travel(id) {
  if (enabled && !document.hidden && context.state === 'running') score.flight(id)
}
