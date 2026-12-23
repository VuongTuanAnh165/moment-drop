import assert from 'node:assert/strict'
import test from 'node:test'
import { buildPrankSeoMeta } from '../app/utils/seoMeta.ts'

test('buildPrankSeoMeta produces absolute og:image URLs for all bait themes', () => {
  const metaPhoto = buildPrankSeoMeta(
    { n: 'Lan', b: 'photo', m: 'Troll!' },
    'https://moment-drop.vercel.app/',
    '/s/abc123'
  )

  assert.equal(metaPhoto.ogImage, 'https://moment-drop.vercel.app/og/og-photo.jpg')
  assert.equal(metaPhoto.ogUrl, 'https://moment-drop.vercel.app/s/abc123')
  assert.match(metaPhoto.ogTitle, /Lan ơi/)

  const metaGift = buildPrankSeoMeta(
    { n: 'Bạn', b: 'gift', m: 'Troll!', s: 'Huy' },
    'https://moment-drop.vercel.app',
    's/xyz'
  )
  assert.equal(metaGift.ogImage, 'https://moment-drop.vercel.app/og/og-gift.jpg')
  assert.equal(metaGift.ogUrl, 'https://moment-drop.vercel.app/s/xyz')
  assert.match(metaGift.ogTitle, /Huy vừa gửi/)

  const metaSecret = buildPrankSeoMeta(
    { n: 'Bạn', b: 'secret', m: 'Troll!' },
    'https://moment-drop.vercel.app',
    '/s/sec'
  )
  assert.equal(metaSecret.ogImage, 'https://moment-drop.vercel.app/og/og-secret.jpg')
  assert.match(metaSecret.ogTitle, /cho bạn\.\.\./)
})
