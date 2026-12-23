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
  <div class="flex min-h-[100dvh] items-center justify-center bg-zinc-950 p-4">
    <article class="w-full max-w-md overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-2xl">
      <div class="flex items-center justify-between bg-rose-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white">
        <span class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-white" />
          Tin nóng vừa cập nhật
        </span>
        <span>2 phút trước</span>
      </div>

      <div class="p-5">
        <h1 class="text-xl font-bold leading-snug text-white">
          Sự thật bất ngờ liên quan đến {{ targetName }} đang được chia sẻ rầm rộ tối nay
        </h1>
        <p class="mt-2 text-sm text-zinc-400">
          {{ senderName ? `${senderName} vừa gắn thẻ bạn trong bài viết này.` : 'Nội dung đang nhận được nhiều lượt chú ý.' }}
          Nhấn để xem toàn văn trước khi bị ẩn.
        </p>

        <div class="mt-4 space-y-2 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
          <div class="h-3 w-5/6 rounded bg-zinc-800" />
          <div class="h-3 w-full rounded bg-zinc-800" />
          <div class="h-3 w-2/3 rounded bg-zinc-800" />
        </div>

        <button
          type="button"
          class="mt-5 w-full cursor-pointer rounded-2xl bg-rose-600 px-5 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500 active:scale-[0.99]"
          :class="{ 'pointer-events-none opacity-80': frozen }"
          @click="$emit('trigger')"
        >
          Đọc chi tiết ngay
        </button>
      </div>
    </article>
  </div>
</template>
