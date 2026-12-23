import { onScopeDispose, ref } from 'vue'

const MAX_MASTER_GAIN = 0.32
const RAMP_SEC = 0.05

interface AudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext
}

interface AudioNavigator extends Navigator {
  audioSession?: {
    type?: string
  }
}

export function useSoundEngine() {
  const isMuted = ref(false)
  let ctx: AudioContext | null = null
  let masterGain: GainNode | null = null
  let alarmTimer: ReturnType<typeof setInterval> | null = null
  let activeNodes: Set<AudioScheduledSourceNode> = new Set()

  function ensureContext(): AudioContext | null {
    if (!import.meta.client) return null
    if (ctx) return ctx

    const win = window as AudioWindow
    const AudioCtx = window.AudioContext || win.webkitAudioContext
    if (!AudioCtx) return null

    try {
      const nav = navigator as AudioNavigator
      if (nav.audioSession) {
        nav.audioSession.type = 'playback'
      }
      ctx = new AudioCtx()
      masterGain = ctx.createGain()
      masterGain.gain.setValueAtTime(isMuted.value ? 0 : MAX_MASTER_GAIN, ctx.currentTime)
      masterGain.connect(ctx.destination)
      return ctx
    } catch {
      return null
    }
  }

  /**
   * Must be called synchronously inside a user pointer/click handler
   * so iOS Safari and mobile WebViews unlock Web Audio immediately.
   */
  function unlock(): void {
    const audio = ensureContext()
    if (!audio) return
    if (audio.state === 'suspended') {
      void audio.resume().catch(() => {})
    }
  }

  function trackSource(node: AudioScheduledSourceNode): void {
    activeNodes.add(node)
    node.onended = () => {
      activeNodes.delete(node)
    }
  }

  function playStaticBurst(durationSec = 0.4): void {
    if (isMuted.value) return
    const audio = ensureContext()
    if (!audio || !masterGain) return

    const sampleCount = Math.max(1, Math.floor(audio.sampleRate * durationSec))
    const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate)
    const channel = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i++) {
      channel[i] = (Math.random() * 2 - 1) * 0.65
    }

    const source = audio.createBufferSource()
    source.buffer = buffer

    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1150, audio.currentTime)
    filter.Q.setValueAtTime(1.2, audio.currentTime)

    const gain = audio.createGain()
    const now = audio.currentTime
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.55, now + RAMP_SEC)
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(masterGain)

    trackSource(source)
    source.start(now)
    source.stop(now + durationSec + 0.02)
  }

  function playBeep(freq = 860, durationSec = 0.09, type: OscillatorType = 'triangle'): void {
    if (isMuted.value) return
    const audio = ensureContext()
    if (!audio || !masterGain) return

    const now = audio.currentTime
    const osc = audio.createOscillator()
    const gain = audio.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.45, now + Math.min(RAMP_SEC, durationSec * 0.35))
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec)

    osc.connect(gain)
    gain.connect(masterGain)

    trackSource(osc)
    osc.start(now)
    osc.stop(now + durationSec + 0.02)
  }

  function playThump(): void {
    if (isMuted.value) return
    const audio = ensureContext()
    if (!audio || !masterGain) return

    const now = audio.currentTime
    const osc = audio.createOscillator()
    const gain = audio.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(110, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.7, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)

    osc.connect(gain)
    gain.connect(masterGain)

    trackSource(osc)
    osc.start(now)
    osc.stop(now + 0.2)
  }

  function startAlarmLoop(): void {
    stopAlarmLoop()
    if (isMuted.value) return

    let step = 0
    const pulse = () => {
      if (isMuted.value) return
      const freq = step % 2 === 0 ? 640 : 480
      playBeep(freq, 0.12, 'sine')
      step++
    }

    pulse()
    alarmTimer = setInterval(pulse, 950)
  }

  function stopAlarmLoop(): void {
    if (alarmTimer) {
      clearInterval(alarmTimer)
      alarmTimer = null
    }
  }

  function playRevealChime(): void {
    stopAlarmLoop()
    if (isMuted.value) return
    const audio = ensureContext()
    if (!audio || !masterGain) return

    const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
    const startBase = audio.currentTime

    notes.forEach((freq, idx) => {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      const t = startBase + idx * 0.09

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, t)

      gain.gain.setValueAtTime(0.001, t)
      gain.gain.linearRampToValueAtTime(0.45, t + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28)

      osc.connect(gain)
      gain.connect(masterGain!)

      trackSource(osc)
      osc.start(t)
      osc.stop(t + 0.3)
    })
  }

  function setMuted(muted: boolean): void {
    isMuted.value = muted
    if (muted) stopAlarmLoop()
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0 : MAX_MASTER_GAIN, ctx.currentTime, 0.02)
    }
  }

  function stopAll(): void {
    stopAlarmLoop()
    for (const node of activeNodes) {
      try {
        node.stop()
      } catch {
        // Already stopped
      }
    }
    activeNodes.clear()
  }

  onScopeDispose(() => {
    stopAll()
    if (ctx && ctx.state !== 'closed') {
      void ctx.close().catch(() => {})
    }
    ctx = null
    masterGain = null
  })

  return {
    isMuted,
    unlock,
    playStaticBurst,
    playBeep,
    playThump,
    startAlarmLoop,
    stopAlarmLoop,
    playRevealChime,
    setMuted,
    stopAll
  }
}
