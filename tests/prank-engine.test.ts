import assert from 'node:assert/strict'
import test from 'node:test'
import { computeHijackProgress, getTimelineConfig } from '../app/utils/prankTimeline.ts'

test('getTimelineConfig returns expected milestones for all 3 intensity levels', () => {
  assert.equal(getTimelineConfig(0).revealMs, 10000)
  assert.equal(getTimelineConfig(1).revealMs, 15000)
  assert.equal(getTimelineConfig(2).revealMs, 22000)
})

test('computeHijackProgress stays 0 during glitch, climbs smoothly, and stalls at 99%', () => {
  const timeline = getTimelineConfig(1) // glitchEnd: 2200, stall99: 13200, reveal: 15000

  assert.equal(computeHijackProgress(0, timeline), 0)
  assert.equal(computeHijackProgress(2200, timeline), 0)

  const mid = computeHijackProgress(7700, timeline)
  assert.equal(mid, 50)

  assert.equal(computeHijackProgress(13200, timeline), 99)
  assert.equal(computeHijackProgress(14800, timeline), 99)
})
