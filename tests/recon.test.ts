import assert from 'node:assert/strict'
import test from 'node:test'
import { formatDisplayIp, parseReconHeaders } from '../server/utils/recon.ts'

test('parseReconHeaders uses localhost fallback when running locally without Vercel headers', () => {
  const res = parseReconHeaders({
    'x-forwarded-for': '::1',
    'user-agent': 'Mozilla/5.0'
  })

  assert.equal(res.isSimulated, true)
  assert.equal(res.ip, '113.161.48.92')
  assert.equal(res.ispNode, 'Ho Chi Minh City, VN')
  assert.equal(res.userAgent, 'Mozilla/5.0')
})

test('parseReconHeaders prioritizes x-vercel-forwarded-for and decodes city safely', () => {
  const res = parseReconHeaders({
    'x-vercel-forwarded-for': '171.252.10.5, 10.0.0.1',
    'x-forwarded-for': '1.1.1.1',
    'x-vercel-ip-city': 'Ho%20Chi%20Minh%20City',
    'x-vercel-ip-country': 'vn',
    'user-agent': 'Zalo/24.1'
  })

  assert.equal(res.isSimulated, false)
  assert.equal(res.ip, '171.252.10.5')
  assert.equal(res.city, 'Ho Chi Minh City')
  assert.equal(res.country, 'VN')
  assert.equal(res.ispNode, 'Ho Chi Minh City, VN')
})

test('parseReconHeaders handles malformed URI city and shortens IPv6', () => {
  const res = parseReconHeaders({
    'x-real-ip': '2402:800:63a4:1234:5678:9abc:def0:1111',
    'x-vercel-ip-city': '%E0%A4%A',
    'x-vercel-ip-country': 'VN'
  })

  assert.equal(res.isSimulated, false)
  assert.equal(res.ip, '2402:800:63a4::****')
  assert.equal(res.city, '%E0%A4%A')
  assert.equal(res.ispNode, '%E0%A4%A, VN')
})

test('formatDisplayIp strips ipv4-mapped ipv6 prefix', () => {
  assert.equal(formatDisplayIp('::ffff:14.161.22.9'), '14.161.22.9')
})
