<script setup lang="ts">
import { ref } from 'vue'
import type { DeviceInfo } from '~/composables/useDeviceDetect'
import type { ReconData } from '~~/server/utils/recon'

const props = defineProps<{
  targetName: string
  recon: ReconData
  device: DeviceInfo
  progress: number
  isComedyStage: boolean
}>()

const emit = defineEmits<{
  panicTap: []
}>()

interface AlertPopup {
  id: number
  offsetX: number
  offsetY: number
  title: string
  body: string
}

const popups = ref<AlertPopup[]>([
  {
    id: 1,
    offsetX: 0,
    offsetY: 0,
    title: 'Cảnh báo phiên kết nối',
    body: `Phát hiện phiên điều khiển từ xa trên ${props.device.osLabel} của ${props.targetName} (IP: ${props.recon.ip}). Đang đồng bộ thư viện ảnh...`
  }
])

const isShaking = ref(false)
let nextId = 2

const EXTRA_MESSAGES = [
  {
    title: 'Không thể hủy tiến trình',
    body: 'Phiên đồng bộ đã khóa tạm thời nút Đóng. Vui lòng giữ nguyên màn hình...'
  },
  {
    title: 'Đang nén ảnh dìm',
    body: 'Đã tìm thấy 4.291 ảnh trong Camera Roll. Đang chuẩn bị đăng story công khai...'
  },
  {
    title: 'Cảnh báo tin nhắn tự động',
    body: 'Đang soạn tin nhắn "Em nhớ anh nhiều lắm" gửi tới danh sách Người Yêu Cũ...'
  },
  {
    title: 'Đồng bộ sắp hoàn tất (99%)',
    body: 'Đang chờ xác nhận từ máy chủ từ xa. Đừng tắt màn hình!'
  }
]

function handleTap() {
  emit('panicTap')
  isShaking.value = true
  setTimeout(() => {
    isShaking.value = false
  }, 360)

  if (popups.value.length < 7) {
    const template = EXTRA_MESSAGES[(nextId - 2) % EXTRA_MESSAGES.length]!
    popups.value = [
      ...popups.value,
      {
        id: nextId++,
        offsetX: Math.round((Math.random() - 0.5) * 34),
        offsetY: Math.round((Math.random() - 0.5) * 44),
        title: props.isComedyStage ? template.title : 'Không thể đóng hộp thoại',
        body: props.isComedyStage
          ? template.body
          : `Kết nối từ ${props.recon.ispNode} đang duy trì quyền truy cập (${props.progress}%).`
      }
    ]
  }
}
</script>

<template>
  <div
    class="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-zinc-950/95 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] text-white"
    :class="{ 'md-shake': isShaking }"
    @click="handleTap"
  >
    <!-- Subtle telemetry terminal in background -->
    <div class="mx-auto mt-2 w-full max-w-md opacity-90">
      <EffectsFakeTerminal
        :target-name="targetName"
        :recon="recon"
        :device="device"
        :progress="progress"
        :is-comedy-stage="isComedyStage"
      />
    </div>

    <!-- Overlapping iOS-style frosted glass alerts -->
    <div class="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 px-6">
      <div
        v-for="(popup, idx) in popups"
        :key="popup.id"
        class="pointer-events-auto absolute w-[285px] overflow-hidden rounded-[14px] border border-white/15 bg-zinc-800/85 text-center shadow-2xl backdrop-blur-xl"
        :style="{
          transform: `translate3d(${popup.offsetX}px, ${popup.offsetY}px, 0)`,
          zIndex: 20 + idx
        }"
        @click.stop="handleTap"
      >
        <div class="px-4 pt-4 pb-3.5">
          <h2 class="text-[16px] font-semibold leading-tight text-white">
            {{ popup.title }}
          </h2>
          <p class="mt-1.5 text-[13px] leading-snug text-zinc-200">
            {{ popup.body }}
          </p>
        </div>
        <div class="grid grid-cols-2 border-t border-white/15 text-[16px]">
          <button
            type="button"
            class="border-r border-white/15 py-2.5 font-normal text-sky-400 active:bg-white/10"
            @click.stop="handleTap"
          >
            Hủy
          </button>
          <button
            type="button"
            class="py-2.5 font-semibold text-rose-400 active:bg-white/10"
            @click.stop="handleTap"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>

    <p class="relative z-10 text-center text-[11px] text-zinc-500">
      Session ID: MD-{{ recon.country }}-{{ device.screenLabel }}
    </p>
  </div>
</template>
