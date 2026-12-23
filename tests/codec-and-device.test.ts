import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_PRANK_CONFIG,
  decodePrankPayload,
  encodePrankPayload
} from '../app/composables/usePayloadCodec.ts'
import { detectDeviceFromSignals } from '../app/composables/useDeviceDetect.ts'

test('payload codec round-trips Vietnamese UTF-8 text without eyJ JSON prefix', () => {
  const code = encodePrankPayload({
    n: 'Minh Thư',
    b: 'secret',
    m: 'Hết hồn chưa? Ra trà sữa tạ lỗi nha 🧋',
    s: 'Tuấn Anh',
    l: 2
  })

  assert.equal(code.startsWith('eyJ'), false)
  assert.match(code, /^[A-Za-z0-9_-]+$/)

  const decoded = decodePrankPayload(code)
  assert.deepEqual(decoded, {
    n: 'Minh Thư',
    b: 'secret',
    m: 'Hết hồn chưa? Ra trà sữa tạ lỗi nha 🧋',
    s: 'Tuấn Anh',
    l: 2
  })
})

test('payload codec falls back safely on malformed, oversized, or wrong-version codes', () => {
  assert.deepEqual(decodePrankPayload(''), DEFAULT_PRANK_CONFIG)
  assert.deepEqual(decodePrankPayload('invalid!@#$'), DEFAULT_PRANK_CONFIG)
  assert.deepEqual(decodePrankPayload('a'.repeat(1025)), DEFAULT_PRANK_CONFIG)
  assert.deepEqual(decodePrankPayload('AAAA'), DEFAULT_PRANK_CONFIG)
})

test('payload codec trims and clamps oversized input fields', () => {
  const code = encodePrankPayload({
    n: `  ${'A'.repeat(60)}  `,
    b: 'gift',
    m: 'B'.repeat(250),
    s: 'C'.repeat(60),
    l: 0
  })
  const decoded = decodePrankPayload(code)

  assert.equal(decoded.n.length, 40)
  assert.equal(decoded.m.length, 180)
  assert.equal(decoded.s?.length, 40)
  assert.equal(decoded.b, 'gift')
  assert.equal(decoded.l, 0)
})

test('device detect identifies iPadOS despite Macintosh UA', () => {
  const info = detectDeviceFromSignals({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
    maxTouchPoints: 5,
    screenWidth: 820,
    screenHeight: 1180,
    timezone: 'Asia/Ho_Chi_Minh',
    language: 'vi-VN',
    cpuCores: 8,
    networkType: '4g'
  })

  assert.equal(info.os, 'ios')
  assert.equal(info.osLabel, 'iPadOS')
  assert.equal(info.isMobile, true)
  assert.equal(info.isTablet, true)
  assert.equal(info.browserLabel, 'Safari')
})

test('device detect identifies Zalo WebView on Android and macOS Desktop', () => {
  const zaloAndroid = detectDeviceFromSignals({
    userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 Zalo/24.1',
    platformHint: 'Android',
    maxTouchPoints: 5,
    screenWidth: 412,
    screenHeight: 915,
    timezone: 'Asia/Ho_Chi_Minh',
    language: 'vi-VN',
    cpuCores: 8,
    networkType: '4g'
  })

  assert.equal(zaloAndroid.os, 'android')
  assert.equal(zaloAndroid.isMobile, true)
  assert.equal(zaloAndroid.isInAppBrowser, true)
  assert.equal(zaloAndroid.browserLabel, 'Zalo WebView')

  const macDesktop = detectDeviceFromSignals({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
    platformHint: 'macOS',
    maxTouchPoints: 0,
    screenWidth: 1512,
    screenHeight: 982,
    timezone: 'Asia/Ho_Chi_Minh',
    language: 'en-US',
    cpuCores: 10,
    networkType: null
  })

  assert.equal(macDesktop.os, 'macos')
  assert.equal(macDesktop.isMobile, false)
  assert.equal(macDesktop.browserLabel, 'Chrome')
})
