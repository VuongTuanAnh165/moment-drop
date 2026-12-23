import type { BaitTheme, PrankConfig } from '../composables/usePayloadCodec'

export interface PrankSeoMeta {
  title: string
  description: string
  ogTitle: string
  ogDescription: string
  ogImage: string
  ogUrl: string
}

const OG_IMAGE_MAP: Record<BaitTheme, string> = {
  photo: '/og/og-photo.jpg',
  gift: '/og/og-gift.jpg',
  news: '/og/og-news.jpg',
  secret: '/og/og-secret.jpg'
}

export function buildPrankSeoMeta(
  config: PrankConfig,
  origin: string,
  fullPath: string
): PrankSeoMeta {
  const cleanOrigin = origin.replace(/\/+$/, '')
  const normalizedPath = fullPath.startsWith('/') ? fullPath : `/${fullPath}`
  const target = config.n && config.n !== 'Bạn' ? config.n : ''
  const sender = config.s?.trim() || ''

  let title = 'MomentDrop — Chia sẻ khoảnh khắc tức thì'
  let description = 'Mở liên kết để xem nội dung vừa được chia sẻ với bạn.'

  switch (config.b) {
    case 'photo':
      title = target
        ? `${target} ơi, có album ảnh kỷ niệm mới được chia sẻ với bạn`
        : 'Có album ảnh kỷ niệm mới được chia sẻ với bạn'
      description = 'Nhấn để xem toàn bộ ảnh gốc độ phân giải cao trên MomentDrop.'
      break
    case 'gift':
      title = sender
        ? `${sender} vừa gửi cho bạn 1 hộp quà bí mật!`
        : 'Bạn vừa nhận được 1 hộp quà bí mật!'
      description = target
        ? `Quà dành riêng cho ${target}. Chạm để mở ngay trước khi hết hạn.`
        : 'Chạm để mở hộp quà bất ngờ ngay trước khi hết hạn.'
      break
    case 'news':
      title = 'Tin nóng vừa đăng: Xem ngay kẻo bị gỡ!'
      description = 'Thông tin mới vừa được cập nhật vài phút trước — nhấn để đọc chi tiết.'
      break
    case 'secret':
      title = target
        ? `Có người vừa gửi 1 tin nhắn ẩn danh cho ${target}...`
        : 'Có người vừa gửi 1 tin nhắn ẩn danh cho bạn...'
      description = 'Nhấn để mở khóa nội dung tin nhắn riêng tư trên MomentDrop.'
      break
  }

  return {
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: `${cleanOrigin}${OG_IMAGE_MAP[config.b]}`,
    ogUrl: `${cleanOrigin}${normalizedPath}`
  }
}
