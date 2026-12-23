export const BAIT_THEMES = ['photo', 'gift', 'news', 'secret'] as const
export type BaitTheme = (typeof BAIT_THEMES)[number]

export const INTENSITY_LEVELS = [0, 1, 2] as const
export type IntensityLevel = (typeof INTENSITY_LEVELS)[number]

export interface PrankConfig {
  n: string
  b: BaitTheme
  m: string
  s?: string
  l?: IntensityLevel
}

export const DEFAULT_REVEAL_MESSAGE = 'Hết hồn chưa? Bị troll rồi nhé! 😂'

export const DEFAULT_PRANK_CONFIG: PrankConfig = {
  n: 'Bạn',
  b: 'photo',
  m: DEFAULT_REVEAL_MESSAGE,
  s: '',
  l: 1
}

const MAX_CODE_LENGTH = 1024
const MAX_NAME_LENGTH = 40
const MAX_MESSAGE_LENGTH = 180
const PAYLOAD_VERSION = 1
const XOR_KEY = new TextEncoder().encode('MomentDrop#2026!')

function xorBytes(input: Uint8Array): Uint8Array {
  const output = new Uint8Array(input.length)
  for (let i = 0; i < input.length; i++) {
    output[i] = (input[i] ?? 0) ^ (XOR_KEY[i % XOR_KEY.length] ?? 0)
  }
  return output
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i] ?? 0)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(code: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(code)) return null
  const padded = code.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (code.length % 4)) % 4)
  try {
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return bytes
  } catch {
    return null
  }
}

function clampText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLen)
}

function normalizeIntensity(value: unknown): IntensityLevel {
  return value === 0 || value === 1 || value === 2 ? value : 1
}

export function sanitizePrankConfig(input: Partial<PrankConfig>): PrankConfig {
  const bait: BaitTheme = BAIT_THEMES.includes(input.b as BaitTheme)
    ? (input.b as BaitTheme)
    : DEFAULT_PRANK_CONFIG.b

  const targetName = clampText(input.n, MAX_NAME_LENGTH) || DEFAULT_PRANK_CONFIG.n
  const message = clampText(input.m, MAX_MESSAGE_LENGTH) || DEFAULT_REVEAL_MESSAGE
  const senderName = clampText(input.s, MAX_NAME_LENGTH)
  const level = normalizeIntensity(input.l)

  return {
    n: targetName,
    b: bait,
    m: message,
    s: senderName || undefined,
    l: level
  }
}

export function encodePrankPayload(input: Partial<PrankConfig>): string {
  const clean = sanitizePrankConfig(input)
  const baitIndex = BAIT_THEMES.indexOf(clean.b)
  const tuple = [
    PAYLOAD_VERSION,
    baitIndex,
    clean.l ?? 1,
    clean.n,
    clean.m,
    clean.s ?? ''
  ]

  const utf8 = new TextEncoder().encode(JSON.stringify(tuple))
  const obfuscated = xorBytes(utf8)
  return bytesToBase64Url(obfuscated)
}

export function decodePrankPayload(code: string | undefined | null): PrankConfig {
  if (!code || typeof code !== 'string' || code.length > MAX_CODE_LENGTH) {
    return { ...DEFAULT_PRANK_CONFIG }
  }

  const rawBytes = base64UrlToBytes(code.trim())
  if (!rawBytes || rawBytes.length === 0) {
    return { ...DEFAULT_PRANK_CONFIG }
  }

  try {
    const plainBytes = xorBytes(rawBytes)
    const json = new TextDecoder('utf-8', { fatal: true }).decode(plainBytes)
    const parsed: unknown = JSON.parse(json)

    if (!Array.isArray(parsed) || parsed[0] !== PAYLOAD_VERSION || parsed.length < 5) {
      return { ...DEFAULT_PRANK_CONFIG }
    }

    const baitIndex = typeof parsed[1] === 'number' ? parsed[1] : -1
    const bait = BAIT_THEMES[baitIndex]
    if (!bait) {
      return { ...DEFAULT_PRANK_CONFIG }
    }

    return sanitizePrankConfig({
      b: bait,
      l: normalizeIntensity(parsed[2]),
      n: typeof parsed[3] === 'string' ? parsed[3] : '',
      m: typeof parsed[4] === 'string' ? parsed[4] : '',
      s: typeof parsed[5] === 'string' ? parsed[5] : ''
    })
  } catch {
    return { ...DEFAULT_PRANK_CONFIG }
  }
}

export function usePayloadCodec() {
  return {
    encode: encodePrankPayload,
    decode: decodePrankPayload,
    sanitize: sanitizePrankConfig,
    defaultConfig: DEFAULT_PRANK_CONFIG
  }
}
