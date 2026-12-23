<script setup lang="ts">
import { ref } from 'vue'
import type { DeviceInfo } from '~/composables/useDeviceDetect'
import type { ReconData } from '~~/server/utils/recon'

defineProps<{
  targetName: string
  recon: ReconData
  device: DeviceInfo
  progress: number
  isComedyStage: boolean
}>()

const emit = defineEmits<{
  panicTap: []
}>()

const isShaking = ref(false)
const warningToast = ref<string | null>(null)

function handleTap() {
  emit('panicTap')
  isShaking.value = true
  warningToast.value = 'Thao tác bị chặn: Tiến trình đồng bộ đang chạy!'
  setTimeout(() => {
    isShaking.value = false
  }, 360)
}
</script>

<template>
  <div
    class="relative flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-black text-zinc-100"
    :class="{ 'md-shake': isShaking }"
    @click="handleTap"
  >
    <!-- Simulated Android warning status bar -->
    <div
      class="flex items-center justify-between border-b border-rose-500/40 bg-rose-950/80 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-[11px] font-medium text-rose-200"
    >
      <span class="flex items-center gap-1.5">
        <span class="text-amber-400">▲</span>
        REMOTE DEBUG ACTIVE
      </span>
      <span class="flex items-center gap-2 font-mono">
        <span>{{ device.networkType || 'LTE' }}</span>
        <span class="rounded border border-rose-400 px-1 text-[10px] font-bold text-rose-300">
          1%
        </span>
      </span>
    </div>

    <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-4 py-4">
      <div class="rounded-2xl border border-rose-500/60 bg-rose-950/40 p-4 text-center shadow-lg shadow-rose-950/40">
        <p class="text-xs font-bold uppercase tracking-widest text-rose-400">
          Cảnh báo hệ thống Android
        </p>
        <h1 class="mt-1 text-lg font-bold text-white">
          {{
            isComedyStage
              ? `Đang xuất bản ảnh dìm của ${targetName}...`
              : `Thiết bị của ${targetName} đang bị truy cập từ xa`
          }}
        </h1>
        <p class="mt-1 text-xs text-rose-200/80">
          IP {{ recon.ip }} • {{ recon.ispNode }} • {{ device.screenLabel }}
        </p>
      </div>

      <EffectsFakeTerminal
        :target-name="targetName"
        :recon="recon"
        :device="device"
        :progress="progress"
        :is-comedy-stage="isComedyStage"
      />

      <p
        v-if="warningToast"
        class="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-center text-xs font-medium text-amber-300"
      >
        {{ warningToast }}
      </p>
    </div>

    <div class="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-center">
      <button
        type="button"
        class="w-full max-w-md rounded-xl border border-rose-500/50 bg-rose-600/20 py-3 text-sm font-semibold text-rose-300"
        @click.stop="handleTap"
      >
        Ngắt kết nối khẩn cấp (Đang khóa)
      </button>
    </div>
  </div>
</template>
