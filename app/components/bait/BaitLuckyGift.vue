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
  <div class="flex min-h-[100dvh] items-center justify-center bg-gradient-to-b from-rose-950 via-zinc-950 to-black p-4">
    <div class="w-full max-w-md overflow-hidden rounded-3xl border border-rose-500/30 bg-zinc-900/95 p-6 text-center shadow-2xl">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-3xl shadow-lg shadow-rose-500/30">
        🎁
      </div>

      <p class="mt-4 text-xs font-semibold uppercase tracking-widest text-amber-400">
        MomentDrop Gift Box
      </p>
      <h1 class="mt-1.5 text-2xl font-bold text-white">
        {{ senderName ? `${senderName} gửi tặng ${targetName}` : `${targetName} nhận được 1 hộp quà` }}
      </h1>
      <p class="mt-2 text-sm text-zinc-400">
        Có 1 món quà bất ngờ đang chờ bạn mở. Chạm vào nút bên dưới trước khi bộ đếm kết thúc!
      </p>

      <div class="mt-5 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3">
        <p class="text-xs text-amber-300">Trạng thái: Đang niêm phong • Sẵn sàng mở</p>
      </div>

      <button
        type="button"
        class="mt-5 w-full cursor-pointer rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 active:scale-[0.99]"
        :class="{ 'pointer-events-none opacity-80': frozen }"
        @click="$emit('trigger')"
      >
        Mở hộp quà ngay ✨
      </button>
    </div>
  </div>
</template>
