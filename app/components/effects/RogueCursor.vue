<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const x = ref(240)
const y = ref(180)
const visible = ref(false)
let jitterTimer: ReturnType<typeof setInterval> | null = null

function handleMouseMove(e: MouseEvent) {
  visible.value = true
  const vw = window.innerWidth || 1280
  const vh = window.innerHeight || 720
  // Invert around viewport center so cursor fights the user's hand
  x.value = Math.max(8, Math.min(vw - 24, vw - e.clientX))
  y.value = Math.max(8, Math.min(vh - 24, vh - e.clientY))
}

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove, { passive: true })
  jitterTimer = setInterval(() => {
    if (!visible.value) return
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 720
    x.value = Math.max(8, Math.min(vw - 24, x.value + (Math.random() * 28 - 14)))
    y.value = Math.max(8, Math.min(vh - 24, y.value + (Math.random() * 28 - 14)))
  }, 180)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  if (jitterTimer) clearInterval(jitterTimer)
})
</script>

<template>
  <div
    v-show="visible"
    class="pointer-events-none fixed left-0 top-0 z-[70]"
    :style="{ transform: `translate3d(${x}px, ${y}px, 0)` }"
  >
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" class="drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
      <path
        d="M4 2L19 13.2L11.8 14.3L15.1 21L12.6 22.1L9.4 15.3L4 19.4V2Z"
        fill="#FFFFFF"
        stroke="#09090B"
        stroke-width="1.5"
        stroke-linejoin="round"
      />
    </svg>
  </div>
</template>
