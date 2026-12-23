import type { IntensityLevel } from '../composables/usePayloadCodec'

export type PrankStage = 'BAIT' | 'GLITCH' | 'HIJACK' | 'REVEAL'

export interface TimelineSpec {
  glitchEndMs: number
  comedyStartMs: number
  stall99Ms: number
  revealMs: number
}

const TIMELINES: Record<IntensityLevel, TimelineSpec> = {
  0: { glitchEndMs: 1600, comedyStartMs: 6200, stall99Ms: 8800, revealMs: 10000 },
  1: { glitchEndMs: 2200, comedyStartMs: 9500, stall99Ms: 13200, revealMs: 15000 },
  2: { glitchEndMs: 3000, comedyStartMs: 14000, stall99Ms: 19500, revealMs: 22000 }
}

export function getTimelineConfig(level: IntensityLevel = 1): TimelineSpec {
  return TIMELINES[level] ?? TIMELINES[1]
}

export function computeHijackProgress(elapsedMs: number, timeline: TimelineSpec): number {
  if (elapsedMs <= timeline.glitchEndMs) return 0
  if (elapsedMs >= timeline.stall99Ms) return 99

  const span = timeline.stall99Ms - timeline.glitchEndMs
  if (span <= 0) return 99
  const ratio = (elapsedMs - timeline.glitchEndMs) / span
  return Math.min(99, Math.max(1, Math.round(ratio * 99)))
}
