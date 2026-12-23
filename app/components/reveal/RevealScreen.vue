<script setup lang="ts">
import { computed } from 'vue'
import type { PrankConfig } from '~/composables/usePayloadCodec'

const props = defineProps<{
  config: PrankConfig
  panicClicks: number
  totalSeconds: number
}>()

const boomerangQuery = computed(() => {
  const query: Record<string, string> = {}
  if (props.config.s) {
    query.target = props.config.s
  }
  if (props.config.n && props.config.n !== 'Bạn') {
    query.sender = props.config.n
  }
  return query
})
</script>

<template>
  <div class="flex min-h-[100dvh] items-center justify-center bg-gradient-to-b from-emerald-950/60 via-zinc-950 to-black p-4">
    <div class="w-full max-w-md rounded-3xl border border-emerald-500/30 bg-zinc-900/95 p-6 text-center shadow-2xl">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-3xl">
        😂
      </div>

      <span class="mt-4 inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-400">
        Bị troll rồi nhé!
      </span>

      <h1 class="mt-3 text-2xl font-bold text-white">
        Thở phào đi {{ config.n }} ơi!
      </h1>

      <div class="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-left">
        <p class="text-xs font-medium text-zinc-400">
          {{ config.s ? `Lời nhắn từ ${config.s}:` : 'Lời nhắn dành cho bạn:' }}
        </p>
        <p class="mt-1.5 text-base font-medium leading-relaxed text-white">
          “{{ config.m }}”
        </p>
      </div>

      <div class="mt-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
        <template v-if="panicClicks > 0">
          Thống kê hoảng loạn: Bạn đã bấm loạn xạ
          <span class="font-bold text-amber-300">{{ panicClicks }} lần</span>
          trong {{ totalSeconds }} giây!
        </template>
        <template v-else>
          Thần kinh thép! Bạn giữ bình tĩnh không bấm nhầm phát nào trong {{ totalSeconds }} giây.
        </template>
      </div>

      <div class="mt-6 flex flex-col gap-2.5">
        <NuxtLink
          :to="{ path: '/', query: boomerangQuery }"
          class="flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-5 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
        >
          {{ config.s ? `Troll lại ${config.s} ngay 😈` : 'Tạo link troll trả đũa ngay 😈' }}
        </NuxtLink>

        <NuxtLink
          to="/"
          class="flex w-full items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-800/70 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
        >
          Tạo link mới từ đầu
        </NuxtLink>
      </div>

      <p class="mt-4 text-[11px] text-zinc-500">
        MomentDrop chỉ tạo hiệu ứng giải trí trên trình duyệt — không có ảnh hay dữ liệu nào bị gửi đi.
      </p>
    </div>
  </div>
</template>
