export interface ReconData {
  ip: string
  city: string
  country: string
  ispNode: string
  userAgent: string
  isSimulated: boolean
}

const LOCAL_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost'])

function safeDecode(value: string | undefined): string {
  if (!value) return ''
  try {
    return decodeURIComponent(value).trim()
  } catch {
    return value.trim()
  }
}

function firstHeaderValue(raw: string | string[] | undefined): string {
  const str = Array.isArray(raw) ? raw[0] : raw
  if (!str) return ''
  return str.split(',')[0]?.trim() ?? ''
}

export function formatDisplayIp(rawIp: string): string {
  const ip = rawIp.replace(/^::ffff:/i, '').trim()
  if (!ip) return 'Unavailable'

  if (ip.includes(':')) {
    const parts = ip.split(':').filter(Boolean)
    const prefix = parts.slice(0, 3).join(':')
    return prefix ? `${prefix}::****` : '2402:800:63a4::****'
  }

  return ip
}

export function parseReconHeaders(
  headers: Record<string, string | string[] | undefined>
): ReconData {
  const rawIp =
    firstHeaderValue(headers['x-vercel-forwarded-for']) ||
    firstHeaderValue(headers['x-real-ip']) ||
    firstHeaderValue(headers['x-forwarded-for'])

  const rawCity = safeDecode(firstHeaderValue(headers['x-vercel-ip-city']))
  const rawCountry = safeDecode(firstHeaderValue(headers['x-vercel-ip-country'])).toUpperCase()
  const rawUa = firstHeaderValue(headers['user-agent']).slice(0, 240)

  const isLocalFallback =
    (!rawIp || LOCAL_IPS.has(rawIp.toLowerCase())) && !rawCity && !rawCountry

  if (isLocalFallback) {
    return {
      ip: '113.161.48.92',
      city: 'Ho Chi Minh City',
      country: 'VN',
      ispNode: 'Ho Chi Minh City, VN',
      userAgent: rawUa || 'Unknown Browser',
      isSimulated: true
    }
  }

  const city = rawCity || 'Unknown Node'
  const country = rawCountry || 'VN'

  return {
    ip: formatDisplayIp(rawIp),
    city,
    country,
    ispNode: rawCity ? `${city}, ${country}` : `Gateway (${country})`,
    userAgent: rawUa || 'Unknown Browser',
    isSimulated: false
  }
}
