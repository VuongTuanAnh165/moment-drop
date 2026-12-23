<script setup lang="ts">
defineProps<{
  targetName: string
  senderName?: string
  frozen?: boolean
}>()

defineEmits<{
  trigger: []
}>()
</script>

<template>
  <div class="flex min-h-[100dvh] items-center justify-center bg-gradient-to-b from-zinc-900 via-zinc-950 to-black p-4">
    <div class="w-full max-w-md overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/90 shadow-2xl">
      <div class="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
        <div class="flex items-center gap-2">
          <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </span>
          <span class="text-sm font-semibold tracking-tight text-white">MomentDrop</span>
        </div>
        <span class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
          18 ảnh gốc · 48.2 MB
        </span>
      </div>

      <div class="p-5">
        <p class="text-xs font-medium uppercase tracking-wider text-indigo-400">
          Album kỷ niệm riêng tư
        </p>
        <h1 class="mt-1 text-xl font-bold text-white">
          {{ targetName }} ơi, {{ senderName ? `${senderName} vừa chia sẻ` : 'có người vừa gửi' }} 18 ảnh mới
        </h1>
        <p class="mt-1.5 text-sm text-zinc-400">
          Ảnh được bảo vệ tạm thời. Nhấn vào bên dưới để giải nén và xem toàn bộ ở chất lượng gốc.
        </p>

        <!-- Blurred teaser photo mosaic -->
        <div class="relative mt-4 grid grid-cols-3 gap-2 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-2">
          <div class="h-24 rounded-xl bg-gradient-to-br from-rose-400/50 via-amber-300/40 to-orange-500/50 blur-[6px]" />
          <div class="h-24 rounded-xl bg-gradient-to-br from-sky-400/50 via-indigo-400/40 to-purple-500/50 blur-[6px]" />
          <div class="h-24 rounded-xl bg-gradient-to-br from-emerald-400/50 via-teal-400/40 to-cyan-500/50 blur-[6px]" />
          <div class="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[2px]">
            <span class="rounded-full border border-white/20 bg-black/60 px-3.5 py-1 text-xs font-medium text-white">
              +15 ảnh đang chờ mở khóa
            </span>
          </div>
        </div>

        <button
          type="button"
          class="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-5 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400 active:scale-[0.99]"
          :class="{ 'pointer-events-none opacity-80': frozen }"
          @click="$emit('trigger')"
        >
          <span>Mở xem album gốc</span>
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </button>

        <p class="mt-3 text-center text-[11px] text-zinc-500">
          Liên kết tự động hết hạn sau 24 giờ · MomentDrop Cloud
        </p>
      </div>
    </div>
  </div>
</template>
