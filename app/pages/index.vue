<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  DEFAULT_REVEAL_MESSAGE,
  encodePrankPayload,
  type BaitTheme,
  type IntensityLevel,
  type PrankConfig
} from '~/composables/usePayloadCodec'
import { buildPrankSeoMeta } from '~/utils/seoMeta'

const route = useRoute()
const requestUrl = useRequestURL()

useSeoMeta({
  title: 'MomentDrop — Tạo liên kết chia sẻ & troll bạn bè',
  description:
    'Tạo link chia sẻ bất ngờ chỉ trong 15 giây. 100% chạy trên trình duyệt, không thu thập dữ liệu.',
  robots: 'index, follow'
})

const BAIT_OPTIONS: Array<{
  id: BaitTheme
  label: string
  emoji: string
  hint: string
}> = [
  { id: 'photo', label: 'Album ảnh kỷ niệm', emoji: '🖼️', hint: '18 ảnh gốc bị làm mờ' },
  { id: 'gift', label: 'Hộp quà bí mật', emoji: '🎁', hint: 'Mở quà bất ngờ' },
  { id: 'news', label: 'Tin nóng vừa đăng', emoji: '📰', hint: 'Bài viết gây tò mò' },
  { id: 'secret', label: 'Tin nhắn ẩn danh', emoji: '💬', hint: 'Thư riêng 1 lần xem' }
]

const INTENSITY_OPTIONS: Array<{
  level: IntensityLevel
  label: string
  desc: string
}> = [
  { level: 0, label: 'Nhẹ (10s)', desc: 'Lật kèo nhanh' },
  { level: 1, label: 'Chuẩn (15s)', desc: 'Cân bằng nhất' },
  { level: 2, label: 'Căng (22s)', desc: 'Kịch tính tối đa' }
]

const MESSAGE_PRESETS = [
  'Hết hồn chưa? Ra trà sữa tạ lỗi nha 🧋',
  'Bị lừa rồi nhé! 😂',
  'Đùa tí thôi, chúc mừng sinh nhật! 🎂',
  'Tưởng mất máy rồi hả? Quay lại làm việc đi 😆'
]

function firstQueryValue(v: unknown): string {
  if (typeof v === 'string') return v.slice(0, 40)
  if (Array.isArray(v) && typeof v[0] === 'string') return v[0].slice(0, 40)
  return ''
}

const targetName = ref(firstQueryValue(route.query.target))
const senderName = ref(firstQueryValue(route.query.sender))
const baitTheme = ref<BaitTheme>('photo')
const intensity = ref<IntensityLevel>(1)
const revealMessage = ref(DEFAULT_REVEAL_MESSAGE)

const copied = ref(false)
const canNativeShare = ref(false)

onMounted(() => {
  canNativeShare.value = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
})

const draftConfig = computed<PrankConfig>(() => ({
  n: targetName.value.trim() || 'Bạn',
  b: baitTheme.value,
  m: revealMessage.value.trim() || DEFAULT_REVEAL_MESSAGE,
  s: senderName.value.trim() || undefined,
  l: intensity.value
}))

const encodedCode = computed(() => encodePrankPayload(draftConfig.value))
const sharePath = computed(() => `/s/${encodedCode.value}`)
const previewPath = computed(() => `${sharePath.value}?preview=1`)
const shareUrl = computed(() => `${requestUrl.origin.replace(/\/+$/, '')}${sharePath.value}`)

const ogPreview = computed(() =>
  buildPrankSeoMeta(draftConfig.value, requestUrl.origin, sharePath.value)
)

const ogPreviewPath = computed(() => {
  switch (baitTheme.value) {
    case 'gift':
      return '/og/og-gift.jpg'
    case 'news':
      return '/og/og-news.jpg'
    case 'secret':
      return '/og/og-secret.jpg'
    default:
      return '/og/og-photo.jpg'
  }
})

async function copyShareLink() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2200)
  } catch {
    copied.value = false
  }
}

async function nativeShareLink() {
  if (!import.meta.client || typeof navigator.share !== 'function') {
    await copyShareLink()
    return
  }
  try {
    await navigator.share({
      title: ogPreview.value.ogTitle,
      text: ogPreview.value.ogDescription,
      url: shareUrl.value
    })
  } catch {
    // User cancelled share sheet
  }
}
</script>

<template>
  <main class="min-h-[100dvh] bg-gradient-to-b from-zinc-900 via-zinc-950 to-black px-4 py-8 text-zinc-100">
    <div class="mx-auto max-w-4xl">
      <header class="mb-8 text-center">
        <span class="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
          ⚡ MomentDrop Creator
        </span>
        <h1 class="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Tạo link troll bạn bè siêu chân thực
        </h1>
        <p class="mt-2 text-sm text-zinc-400">
          Tự nhận diện iOS / Android / Windows / macOS • Chạy 100% trên trình duyệt • Tự lật kèo an toàn
        </p>
      </header>

      <div class="grid gap-6 lg:grid-cols-5">
        <!-- Left: Configuration Form -->
        <section class="space-y-5 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-xl lg:col-span-3 sm:p-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="block space-y-1.5">
              <span class="text-xs font-medium text-zinc-300">Tên người nhận (tùy chọn)</span>
              <input
                v-model="targetName"
                type="text"
                maxlength="40"
                placeholder="VD: Minh Thư"
                class="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              >
            </label>

            <label class="block space-y-1.5">
              <span class="text-xs font-medium text-zinc-300">Tên của bạn (tùy chọn)</span>
              <input
                v-model="senderName"
                type="text"
                maxlength="40"
                placeholder="VD: Tuấn Anh"
                class="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              >
            </label>
          </div>

          <!-- Bait Theme Picker -->
          <div class="space-y-2">
            <span class="block text-xs font-medium text-zinc-300">1. Chọn vỏ bọc mồi nhử</span>
            <div class="grid grid-cols-2 gap-2.5">
              <button
                v-for="opt in BAIT_OPTIONS"
                :key="opt.id"
                type="button"
                class="flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 text-left transition"
                :class="
                  baitTheme === opt.id
                    ? 'border-indigo-500 bg-indigo-500/15 text-white'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-300 hover:border-zinc-700'
                "
                @click="baitTheme = opt.id"
              >
                <span class="text-xl leading-none">{{ opt.emoji }}</span>
                <span>
                  <span class="block text-xs font-semibold">{{ opt.label }}</span>
                  <span class="block text-[11px] text-zinc-400">{{ opt.hint }}</span>
                </span>
              </button>
            </div>
          </div>

          <!-- Intensity Picker -->
          <div class="space-y-2">
            <span class="block text-xs font-medium text-zinc-300">2. Chọn độ căng (thời lượng trước khi lật kèo)</span>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="item in INTENSITY_OPTIONS"
                :key="item.level"
                type="button"
                class="cursor-pointer rounded-xl border px-3 py-2 text-center transition"
                :class="
                  intensity === item.level
                    ? 'border-rose-500 bg-rose-500/15 text-white'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700'
                "
                @click="intensity = item.level"
              >
                <span class="block text-xs font-semibold">{{ item.label }}</span>
                <span class="block text-[10px] opacity-80">{{ item.desc }}</span>
              </button>
            </div>
          </div>

          <!-- Reveal Message + Presets -->
          <div class="space-y-2">
            <label class="block space-y-1.5">
              <span class="text-xs font-medium text-zinc-300">3. Lời nhắn khi lật kèo</span>
              <textarea
                v-model="revealMessage"
                rows="2"
                maxlength="180"
                placeholder="Nhập lời nhắn hiển thị sau khi hết hù..."
                class="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              />
            </label>

            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="preset in MESSAGE_PRESETS"
                :key="preset"
                type="button"
                class="cursor-pointer rounded-full border border-zinc-700/80 bg-zinc-950 px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-indigo-500/60 hover:text-white"
                @click="revealMessage = preset"
              >
                {{ preset }}
              </button>
            </div>
          </div>
        </section>

        <!-- Right: Live OG Preview & Share Actions -->
        <aside class="flex flex-col justify-between gap-5 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-xl lg:col-span-2 sm:p-6">
          <div class="space-y-3">
            <p class="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Xem trước thẻ link Zalo / Messenger
            </p>

            <div class="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
              <img
                :src="ogPreviewPath"
                :alt="ogPreview.ogTitle"
                class="aspect-[1200/630] w-full object-cover"
              >
              <div class="space-y-1 p-3.5">
                <p class="text-[11px] uppercase tracking-wider text-zinc-500">moment-drop</p>
                <p class="line-clamp-2 text-sm font-semibold text-white">
                  {{ ogPreview.ogTitle }}
                </p>
                <p class="line-clamp-2 text-xs text-zinc-400">
                  {{ ogPreview.ogDescription }}
                </p>
              </div>
            </div>

            <div class="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-[11px] text-zinc-400 break-all">
              {{ shareUrl }}
            </div>
          </div>

          <div class="space-y-2.5">
            <button
              type="button"
              class="w-full cursor-pointer rounded-2xl bg-indigo-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
              @click="copyShareLink"
            >
              {{ copied ? 'Đã sao chép link! ✓' : 'Sao chép link để gửi' }}
            </button>

            <button
              v-if="canNativeShare"
              type="button"
              class="w-full cursor-pointer rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
              @click="nativeShareLink"
            >
              Chia sẻ nhanh sang Zalo / Messenger
            </button>

            <NuxtLink
              :to="previewPath"
              class="flex w-full items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-800/70 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              Xem thử an toàn trên máy này
            </NuxtLink>
          </div>
        </aside>
      </div>

      <footer class="mt-8 text-center text-xs leading-relaxed text-zinc-500">
        Ứng dụng giải trí client-side — không thu thập hay lưu trữ dữ liệu cá nhân.
        Hỗ trợ thoát khẩn cấp bất kỳ lúc nào bằng giữ phím <code class="text-zinc-400">Space</code> (PC)
        hoặc chạm 5 lần góc trên-trái (Mobile).
      </footer>
    </div>
  </main>
</template>
