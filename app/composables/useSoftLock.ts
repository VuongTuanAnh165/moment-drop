import { onScopeDispose, ref } from 'vue'

export interface KeyEventLike {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
}

const BLOCKED_FUNCTION_KEYS = new Set(['F5', 'F12'])
const BLOCKED_CTRL_KEYS = new Set(['r', 'u'])

export function isBlockedShortcut(event: KeyEventLike): boolean {
  if (BLOCKED_FUNCTION_KEYS.has(event.key)) return true
  if ((event.ctrlKey || event.metaKey) && BLOCKED_CTRL_KEYS.has(event.key.toLowerCase())) {
    return true
  }
  if (event.altKey && event.key === 'ArrowLeft') return true
  return false
}

export class TopLeftTapTracker {
  private timestamps: number[] = []
  private readonly maxZonePx: number
  private readonly windowMs: number
  private readonly threshold: number

  constructor(maxZonePx = 80, windowMs = 2000, threshold = 5) {
    this.maxZonePx = maxZonePx
    this.windowMs = windowMs
    this.threshold = threshold
  }

  registerTap(x: number, y: number, nowMs = Date.now()): boolean {
    if (x < 0 || y < 0 || x >= this.maxZonePx || y >= this.maxZonePx) {
      return false
    }

    this.timestamps = this.timestamps.filter((ts) => nowMs - ts <= this.windowMs)
    this.timestamps.push(nowMs)

    if (this.timestamps.length >= this.threshold) {
      this.timestamps = []
      return true
    }

    return false
  }

  reset(): void {
    this.timestamps = []
  }
}

const BODY_LOCK_CLASSES = ['overflow-hidden', 'select-none', 'touch-none']
const KILL_HOLD_MS = 2500

export function useSoftLock() {
  const isLocked = ref(false)
  let killCallback: (() => void) | null = null
  let holdTimer: ReturnType<typeof setTimeout> | null = null
  let holdKey: string | null = null
  let historyTrapped = false
  const tapTracker = new TopLeftTapTracker(80, 2000, 5)

  function clearHoldTimer(): void {
    if (holdTimer) {
      clearTimeout(holdTimer)
      holdTimer = null
    }
    holdKey = null
  }

  function triggerKillSwitch(): void {
    const cb = killCallback
    release()
    cb?.()
  }

  function onContextMenu(e: Event): void {
    if (isLocked.value) e.preventDefault()
  }

  function onKeyDown(e: KeyboardEvent): void {
    if (!isLocked.value) return

    if (isBlockedShortcut(e)) {
      e.preventDefault()
    }

    if ((e.key === ' ' || e.key === 'Escape') && !e.repeat && !holdTimer) {
      holdKey = e.key
      holdTimer = setTimeout(() => {
        triggerKillSwitch()
      }, KILL_HOLD_MS)
    }
  }

  function onKeyUp(e: KeyboardEvent): void {
    if (holdKey && e.key === holdKey) {
      clearHoldTimer()
    }
  }

  function onWindowBlur(): void {
    clearHoldTimer()
  }

  function onBeforeUnload(e: BeforeUnloadEvent): void {
    if (!isLocked.value) return
    e.preventDefault()
    e.returnValue = ''
  }

  function onPopState(): void {
    if (!isLocked.value) return
    try {
      window.history.pushState({ momentDropLock: true }, '')
    } catch {
      // Ignore if browser blocks history manipulation
    }
  }

  function onTouchStart(e: TouchEvent): void {
    if (!isLocked.value) return
    const touch = e.touches[0]
    if (!touch) return
    if (tapTracker.registerTap(touch.clientX, touch.clientY)) {
      triggerKillSwitch()
    }
  }

  function engage(onKillSwitch: () => void): void {
    if (!import.meta.client) return
    if (isLocked.value) return

    isLocked.value = true
    killCallback = onKillSwitch
    tapTracker.reset()

    document.body.classList.add(...BODY_LOCK_CLASSES)

    // Best-effort fullscreen (must run synchronously inside click gesture; ignored on iOS Safari)
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {})
    }

    // 1-step history trap
    try {
      window.history.pushState({ momentDropLock: true }, '')
      historyTrapped = true
    } catch {
      historyTrapped = false
    }

    window.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onWindowBlur)
    window.addEventListener('beforeunload', onBeforeUnload)
    window.addEventListener('popstate', onPopState)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
  }

  function release(): void {
    if (!import.meta.client) return
    if (!isLocked.value) return

    isLocked.value = false
    killCallback = null
    clearHoldTimer()
    tapTracker.reset()

    document.body.classList.remove(...BODY_LOCK_CLASSES)

    window.removeEventListener('contextmenu', onContextMenu)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onWindowBlur)
    window.removeEventListener('beforeunload', onBeforeUnload)
    window.removeEventListener('popstate', onPopState)
    window.removeEventListener('touchstart', onTouchStart)

    if (document.fullscreenElement && document.exitFullscreen) {
      void document.exitFullscreen().catch(() => {})
    }

    if (historyTrapped) {
      historyTrapped = false
      const state = window.history.state as { momentDropLock?: boolean } | null
      if (state?.momentDropLock) {
        try {
          window.history.replaceState(null, '')
        } catch {
          // Ignore if browser restricts replaceState
        }
      }
    }
  }

  onScopeDispose(() => {
    release()
  })

  return {
    isLocked,
    engage,
    release
  }
}
