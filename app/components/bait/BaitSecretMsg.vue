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
  <div class="flex min-h-[100dvh] items-center justify-center bg-gradient-to-b from-slate-900 via-zinc-950 to-black p-4">
    <div class="w-full max-w-md rounded-3xl border border-slate-700/60 bg-zinc-900/95 p-6 shadow-2xl">
      <div class="flex items-center gap-3">
        <div class="flex h-11 w-11 items-center justify-center rounded-full bg-violet-500/20 text-xl text-violet-300">
          💬
        </div>
        <div>
          <p class="text-xs font-medium text-violet-400">MomentDrop Whisper</p>
          <p class="text-sm font-semibold text-white">Tin nhắn ẩn danh mới</p>
        </div>
      </div>

      <div class="mt-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
        <p class="text-xs text-zinc-500">Gửi tới: {{ targetName }}</p>
        <p class="mt-2 select-none text-base font-medium text-zinc-300 blur-[4px]">
          "Thật ra mình muốn nói điều này với bạn từ lâu rồi..."
        </p>
      </div>

      <p class="mt-3 text-xs text-zinc-400">
        {{ senderName ? `Gợi ý từ người chia sẻ (${senderName}): mở khóa để đọc toàn bộ.` : 'Nội dung được mã hóa 1 lần xem. Nhấn bên dưới để mở khóa.' }}
      </p>

      <button
        type="button"
        class="mt-5 w-full cursor-pointer rounded-2xl bg-violet-600 px-5 py-3.5 text-base font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500 active:scale-[0.99]"
        :class="{ 'pointer-events-none opacity-80': frozen }"
        @click="$emit('trigger')"
      >
        Mở khóa tin nhắn
      </button>
    </div>
  </div>
</template>
