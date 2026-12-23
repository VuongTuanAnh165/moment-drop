<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  phaseElapsedMs?: number
}>()

const isTearing = computed(() => (props.phaseElapsedMs ?? 0) >= 350)
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-50 overflow-hidden" :class="{ 'cursor-wait': !isTearing }">
    <template v-if="isTearing">
      <!-- Horizontal RGB split slices -->
      <div
        class="md-rgb-tear absolute inset-x-0 top-[18%] h-12 border-y border-cyan-400/50 bg-cyan-500/15 mix-blend-screen"
      />
      <div
        class="md-rgb-tear absolute inset-x-0 top-[48%] h-16 border-y border-rose-500/60 bg-rose-500/20 mix-blend-screen"
        style="animation-delay: 0.12s"
      />
      <div
        class="md-rgb-tear absolute inset-x-0 top-[76%] h-10 border-y border-emerald-400/50 bg-emerald-500/15 mix-blend-screen"
        style="animation-delay: 0.24s"
      />

      <!-- CRT scanlines -->
      <div class="md-crt-scanlines absolute inset-0 opacity-75" />

      <!-- Safe <3Hz two-beat blackout pulse -->
      <div class="md-safe-blackout absolute inset-0 bg-black" />

      <!-- Center brief freeze indicator -->
      <div class="absolute inset-0 flex items-center justify-center px-6">
        <div
          class="rounded border border-rose-500/60 bg-black/85 px-4 py-2 font-mono text-xs tracking-wider text-rose-400 shadow-lg"
        >
          ERR_DISPLAY_SYNC :: BUFFER OVERFLOW (0x000F4A)
        </div>
      </div>
    </template>
  </div>
</template>
