import { computed, onScopeDispose, ref, type Ref } from 'vue'
import type { IntensityLevel } from './usePayloadCodec'
import { useDeviceDetect } from './useDeviceDetect'
import { useSoftLock } from './useSoftLock'
import { useSoundEngine } from './useSoundEngine'
import {
  computeHijackProgress,
  getTimelineConfig,
  type PrankStage
} from '../utils/prankTimeline'
import type { ReconData } from '~~/server/utils/recon'

const DEFAULT_RECON: ReconData = {
  ip: '113.161.48.92',
  city: 'Ho Chi Minh City',
  country: 'VN',
  ispNode: 'Ho Chi Minh City, VN',
  userAgent: 'Web Browser',
  isSimulated: true
}

export function usePrankEngine(level: Ref<IntensityLevel>) {
  const stage = ref<PrankStage>('BAIT')
  const isButtonFrozen = ref(false)
  const elapsedMs = ref(0)
  const panicClicks = ref(0)
  const recon = ref<ReconData>({ ...DEFAULT_RECON })

  const sound = useSoundEngine()
  const softLock = useSoftLock()
  const { device, detect } = useDeviceDetect()

  const timeline = computed(() => getTimelineConfig(level.value))
  const progress = computed(() => computeHijackProgress(elapsedMs.value, timeline.value))
  const isComedyStage = computed(() => elapsedMs.value >= timeline.value.comedyStartMs)
  const totalSeconds = computed(() => Math.round(timeline.value.revealMs / 1000))

  const timers: Array<ReturnType<typeof setTimeout>> = []
  let ticker: ReturnType<typeof setInterval> | null = null
  let vibrateLoop: ReturnType<typeof setInterval> | null = null
  let startedAt = 0

  function clearAllTimers(): void {
    while (timers.length > 0) {
      const id = timers.pop()
      if (id) clearTimeout(id)
    }
    if (ticker) {
      clearInterval(ticker)
      ticker = null
    }
    if (vibrateLoop) {
      clearInterval(vibrateLoop)
      vibrateLoop = null
    }
    if (import.meta.client && 'vibrate' in navigator) {
      try {
        navigator.vibrate(0)
      } catch {
        // Ignore vibrate cancellation errors
      }
    }
  }

  function tryVibrate(pattern: number | number[]): void {
    if (!import.meta.client || device.value.os !== 'android') return
    if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern)
      } catch {
        // Ignore WebView restrictions
      }
    }
  }

  async function prepare(): Promise<void> {
    if (!import.meta.client) return
    const [detected, fetchedRecon] = await Promise.all([
      detect(),
      $fetch<ReconData>('/api/recon').catch(() => null)
    ])
    if (fetchedRecon) {
      recon.value = fetchedRecon
    } else if (detected.os) {
      recon.value = { ...DEFAULT_RECON }
    }
  }

  function completeReveal(playSound = true): void {
    if (stage.value === 'REVEAL') return
    clearAllTimers()
    isButtonFrozen.value = false
    stage.value = 'REVEAL'
    softLock.release()
    if (playSound) {
      sound.playRevealChime()
    } else {
      sound.stopAll()
    }
  }

  function startPrank(): void {
    if (!import.meta.client) return
    if (stage.value !== 'BAIT') return

    const spec = timeline.value

    // Synchronous unlock inside user click gesture
    sound.unlock()
    softLock.engage(() => completeReveal(true))

    panicClicks.value = 0
    elapsedMs.value = 0
    isButtonFrozen.value = true
    startedAt = Date.now()
    stage.value = 'GLITCH'

    sound.playStaticBurst(0.45)
    sound.playThump()
    tryVibrate([120, 60, 120])

    timers.push(
      setTimeout(() => {
        isButtonFrozen.value = false
        sound.playBeep(920, 0.08)
      }, 350)
    )

    timers.push(
      setTimeout(() => {
        if (stage.value !== 'GLITCH') return
        stage.value = 'HIJACK'
        sound.startAlarmLoop()
        tryVibrate([180, 90, 180, 90, 350])

        vibrateLoop = setInterval(() => {
          tryVibrate([180, 90, 180, 90, 350])
        }, 3000)
      }, spec.glitchEndMs)
    )

    ticker = setInterval(() => {
      elapsedMs.value = Date.now() - startedAt
    }, 100)

    timers.push(
      setTimeout(() => {
        completeReveal(true)
      }, spec.revealMs)
    )
  }

  function registerPanicTap(): void {
    if (stage.value !== 'HIJACK') return
    panicClicks.value += 1
    sound.playBeep(720 + (panicClicks.value % 4) * 90, 0.08)
    sound.playThump()
    tryVibrate(60)
  }

  function reset(): void {
    clearAllTimers()
    sound.stopAll()
    softLock.release()
    stage.value = 'BAIT'
    isButtonFrozen.value = false
    elapsedMs.value = 0
    panicClicks.value = 0
  }

  onScopeDispose(() => {
    clearAllTimers()
    sound.stopAll()
    softLock.release()
  })

  return {
    stage,
    isButtonFrozen,
    elapsedMs,
    progress,
    isComedyStage,
    totalSeconds,
    panicClicks,
    recon,
    device,
    sound,
    prepare,
    startPrank,
    registerPanicTap,
    forceReveal: () => completeReveal(true),
    reset
  }
}
