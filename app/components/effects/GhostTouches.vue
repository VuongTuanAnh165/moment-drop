<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

interface GhostTap {
  id: number
  x: number
  y: number
}

const taps = ref<GhostTap[]>([])
let nextId = 1
let spawnTimer: ReturnType<typeof setInterval> | null = null

function spawnTap() {
  const tap: GhostTap = {
    id: nextId++,
    x: 12 + Math.random() * 76,
    y: 16 + Math.random() * 68
  }
  taps.value = [...taps.value.slice(-5), tap]
}

onMounted(() => {
  spawnTap()
  spawnTimer = setInterval(spawnTap, 650)
})

onUnmounted(() => {
  if (spawnTimer) clearInterval(spawnTimer)
})
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-[65] overflow-hidden">
    <!-- Subtle corner hairline screen crack SVG -->
    <svg
      class="absolute right-0 top-0 h-52 w-52 opacity-40"
      viewBox="0 0 200 200"
      fill="none"
    >
      <path
        d="M200 0L158 46L172 68L130 96L142 122L96 154M158 46L122 36L98 62M130 96L102 88"
        stroke="rgba(255,255,255,0.65)"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </svg>

    <!-- Phantom touch ripples -->
    <div
      v-for="tap in taps"
      :key="tap.id"
      class="md-ghost-ripple absolute h-12 w-12 rounded-full border-2 border-rose-400/80 bg-rose-500/20"
      :style="{ left: `${tap.x}%`, top: `${tap.y}%` }"
    />
  </div>
</template>
