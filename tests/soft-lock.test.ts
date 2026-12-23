import assert from 'node:assert/strict'
import test from 'node:test'
import { isBlockedShortcut, TopLeftTapTracker } from '../app/composables/useSoftLock.ts'

test('isBlockedShortcut blocks F5, F12, Ctrl/Cmd+R, Ctrl/Cmd+U, Alt+ArrowLeft', () => {
  assert.equal(isBlockedShortcut({ key: 'F12', ctrlKey: false, metaKey: false, altKey: false }), true)
  assert.equal(isBlockedShortcut({ key: 'F5', ctrlKey: false, metaKey: false, altKey: false }), true)
  assert.equal(isBlockedShortcut({ key: 'r', ctrlKey: true, metaKey: false, altKey: false }), true)
  assert.equal(isBlockedShortcut({ key: 'R', ctrlKey: false, metaKey: true, altKey: false }), true)
  assert.equal(isBlockedShortcut({ key: 'u', ctrlKey: true, metaKey: false, altKey: false }), true)
  assert.equal(isBlockedShortcut({ key: 'ArrowLeft', ctrlKey: false, metaKey: false, altKey: true }), true)

  // Should NOT block normal typing or Space/Escape kill-switch keys
  assert.equal(isBlockedShortcut({ key: ' ', ctrlKey: false, metaKey: false, altKey: false }), false)
  assert.equal(isBlockedShortcut({ key: 'Escape', ctrlKey: false, metaKey: false, altKey: false }), false)
  assert.equal(isBlockedShortcut({ key: 'a', ctrlKey: false, metaKey: false, altKey: false }), false)
})

test('TopLeftTapTracker triggers only on 5 taps within 2000ms inside top-left 80x80 zone', () => {
  const tracker = new TopLeftTapTracker(80, 2000, 5)

  // Taps outside zone are ignored
  assert.equal(tracker.registerTap(120, 40, 100), false)
  assert.equal(tracker.registerTap(40, 90, 200), false)

  // 4 taps inside zone -> not yet triggered
  assert.equal(tracker.registerTap(20, 20, 1000), false)
  assert.equal(tracker.registerTap(30, 25, 1300), false)
  assert.equal(tracker.registerTap(40, 30, 1600), false)
  assert.equal(tracker.registerTap(50, 35, 1900), false)

  // 5th tap within 2000ms -> triggered and resets
  assert.equal(tracker.registerTap(60, 40, 2200), true)

  // Window expiry check
  assert.equal(tracker.registerTap(10, 10, 5000), false)
  assert.equal(tracker.registerTap(10, 10, 7500), false) // first tap expired (> 2000ms)
})
