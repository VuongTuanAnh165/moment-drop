import { ref } from 'vue'

export type DetectedOS = 'ios' | 'android' | 'windows' | 'macos' | 'other'

export interface RawDeviceSignals {
  userAgent: string
  platformHint?: string
  maxTouchPoints: number
  screenWidth: number
  screenHeight: number
  timezone: string
  language: string
  cpuCores: number | null
  networkType: string | null
}

export interface DeviceInfo {
  os: DetectedOS
  osLabel: string
  browserLabel: string
  isMobile: boolean
  isTablet: boolean
  isInAppBrowser: boolean
  screenLabel: string
  timezone: string
  language: string
  cpuCores: number | null
  networkType: string | null
  batteryPercent: number | null
}

function detectOS(ua: string, platformHint: string, maxTouchPoints: number): DetectedOS {
  const hint = platformHint.toLowerCase()

  if (hint === 'ios' || hint === 'iphone' || hint === 'ipad') return 'ios'
  if (hint === 'android') return 'android'
  if (hint === 'windows') return 'windows'
  if (hint === 'macos' && maxTouchPoints <= 1) return 'macos'

  if (/iphone|ipad|ipod/i.test(ua)) return 'ios'
  if (/macintosh|mac os x/i.test(ua) && maxTouchPoints > 1) return 'ios'
  if (/android/i.test(ua)) return 'android'
  if (/windows/i.test(ua)) return 'windows'
  if (/macintosh|mac os x/i.test(ua)) return 'macos'

  return 'other'
}

function detectBrowserLabel(ua: string): string {
  if (/zalo/i.test(ua)) return 'Zalo WebView'
  if (/fban|fbav|fb_iab/i.test(ua)) return 'Messenger / FB WebView'
  if (/instagram/i.test(ua)) return 'Instagram WebView'
  if (/musical_ly|tiktok|bytedancewebview/i.test(ua)) return 'TikTok WebView'
  if (/\bedg/i.test(ua)) return 'Microsoft Edge'
  if (/crios/i.test(ua)) return 'Chrome iOS'
  if (/fxios|firefox/i.test(ua)) return 'Firefox'
  if (/chrome|chromium/i.test(ua) && !/\bedg/i.test(ua)) return 'Chrome'
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Safari'
  return 'Web Browser'
}

function osDisplayName(os: DetectedOS, ua: string, maxTouchPoints: number): string {
  switch (os) {
    case 'ios':
      return /ipad/i.test(ua) || (/macintosh/i.test(ua) && maxTouchPoints > 1) ? 'iPadOS' : 'iOS'
    case 'android':
      return 'Android'
    case 'windows':
      return 'Windows'
    case 'macos':
      return 'macOS'
    default:
      return 'Desktop / Linux'
  }
}

export function detectDeviceFromSignals(signals: RawDeviceSignals): DeviceInfo {
  const ua = signals.userAgent || ''
  const platformHint = signals.platformHint || ''
  const os = detectOS(ua, platformHint, signals.maxTouchPoints)
  const isIpad = os === 'ios' && (/ipad/i.test(ua) || (/macintosh/i.test(ua) && signals.maxTouchPoints > 1))
  const isAndroidTablet = os === 'android' && !/mobile/i.test(ua)
  const isTablet = isIpad || isAndroidTablet
  const isMobile = os === 'ios' || os === 'android'
  const isInAppBrowser = /zalo|fban|fbav|fb_iab|instagram|musical_ly|tiktok|bytedancewebview|line\//i.test(ua)

  return {
    os,
    osLabel: osDisplayName(os, ua, signals.maxTouchPoints),
    browserLabel: detectBrowserLabel(ua),
    isMobile,
    isTablet,
    isInAppBrowser,
    screenLabel: `${signals.screenWidth}x${signals.screenHeight}`,
    timezone: signals.timezone || 'Asia/Ho_Chi_Minh',
    language: signals.language || 'vi-VN',
    cpuCores: signals.cpuCores,
    networkType: signals.networkType,
    batteryPercent: null
  }
}

interface NavigatorWithHints extends Navigator {
  userAgentData?: {
    platform?: string
  }
  connection?: {
    effectiveType?: string
  }
  getBattery?: () => Promise<{ level: number }>
}

export function useDeviceDetect() {
  const device = ref<DeviceInfo>({
    os: 'other',
    osLabel: 'Unknown OS',
    browserLabel: 'Web Browser',
    isMobile: false,
    isTablet: false,
    isInAppBrowser: false,
    screenLabel: '0x0',
    timezone: 'Asia/Ho_Chi_Minh',
    language: 'vi-VN',
    cpuCores: null,
    networkType: null,
    batteryPercent: null
  })

  async function detect(): Promise<DeviceInfo> {
    if (!import.meta.client) return device.value

    const nav = navigator as NavigatorWithHints
    const info = detectDeviceFromSignals({
      userAgent: nav.userAgent || '',
      platformHint: nav.userAgentData?.platform || '',
      maxTouchPoints: nav.maxTouchPoints || 0,
      screenWidth: window.screen?.width || window.innerWidth,
      screenHeight: window.screen?.height || window.innerHeight,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Ho_Chi_Minh',
      language: nav.language || 'vi-VN',
      cpuCores: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
      networkType: nav.connection?.effectiveType ? nav.connection.effectiveType.toUpperCase() : null
    })

    if (typeof nav.getBattery === 'function') {
      try {
        const battery = await nav.getBattery()
        if (typeof battery?.level === 'number' && !Number.isNaN(battery.level)) {
          info.batteryPercent = Math.round(battery.level * 100)
        }
      } catch {
        // Battery API blocked or unsupported; keep null fallback
      }
    }

    device.value = info
    return info
  }

  return {
    device,
    detect
  }
}
