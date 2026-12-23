<script setup lang="ts">
import { computed, ref } from 'vue'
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

const isShaking = ref(false)
const isMac = computed(() => props.device.os === 'macos')

function handleTap() {
  emit('panicTap')
  isShaking.value = true
  setTimeout(() => {
    isShaking.value = false
  }, 300)
}
</script>

<template>
  <div
    class="relative h-[100dvh] w-full cursor-none select-none overflow-hidden"
    :class="{ 'md-shake': isShaking }"
    @click="handleTap"
  >
    <EffectsRogueCursor />

    <!-- Stage 3B: Comedy OS Panic Screen (Windows BSOD or macOS Kernel Panic) -->
    <div
      v-if="isComedyStage && isMac"
      class="flex h-full w-full flex-col items-center justify-center bg-zinc-950 px-6 text-center text-zinc-100"
    >
      <div class="max-w-lg space-y-5">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-2xl">
          ⚠️
        </div>
        <div class="space-y-2 text-sm leading-relaxed text-zinc-300">
          <p class="text-base font-semibold text-white">
            Máy Mac của {{ targetName }} đang chạy tác vụ đồng bộ khẩn cấp.
          </p>
          <p>
            Đang tải lên 4.291 ảnh dìm từ Photos Library lên Public Cloud Story...
          </p>
          <p class="text-xs text-zinc-500">
            IP: {{ recon.ip }} ({{ recon.ispNode }}) · {{ device.screenLabel }}
          </p>
        </div>

        <div class="mx-auto max-w-sm space-y-1.5">
          <div class="flex justify-between font-mono text-xs text-rose-400">
            <span>Public Upload Progress</span>
            <span>{{ progress }}%</span>
          </div>
          <div class="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              class="h-full bg-rose-500 transition-[width] duration-200"
              :style="{ width: `${progress}%` }"
            />
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="isComedyStage"
      class="flex h-full w-full flex-col justify-center bg-[#0078d7] px-8 py-12 text-white sm:px-20"
    >
      <div class="max-w-2xl space-y-6">
        <p class="text-7xl font-light leading-none">:(</p>
        <p class="text-xl leading-relaxed sm:text-2xl">
          Thiết bị của {{ targetName }} gặp sự cố vì quá nhiều ảnh dìm chưa công khai.
          Đang tự động đăng lên story bạn bè trước khi khởi động lại.
        </p>
        <p class="text-2xl font-semibold">{{ progress }}% complete</p>

        <div class="flex items-center gap-4 pt-2">
          <!-- Decorative non-scannable pixel block -->
          <div class="grid h-20 w-20 grid-cols-5 gap-1 bg-white p-2">
            <span class="bg-[#0078d7]" /><span class="bg-white" /><span class="bg-[#0078d7]" /><span class="bg-[#0078d7]" /><span class="bg-white" />
            <span class="bg-white" /><span class="bg-[#0078d7]" /><span class="bg-white" /><span class="bg-[#0078d7]" /><span class="bg-[#0078d7]" />
            <span class="bg-[#0078d7]" /><span class="bg-[#0078d7]" /><span class="bg-white" /><span class="bg-white" /><span class="bg-[#0078d7]" />
            <span class="bg-white" /><span class="bg-[#0078d7]" /><span class="bg-[#0078d7]" /><span class="bg-white" /><span class="bg-white" />
            <span class="bg-[#0078d7]" /><span class="bg-white" /><span class="bg-[#0078d7]" /><span class="bg-[#0078d7]" /><span class="bg-[#0078d7]" />
          </div>
          <div class="space-y-1 text-xs text-blue-100 sm:text-sm">
            <p>Stop code: ERR_TOO_MUCH_ANH_DIM</p>
            <p>Node: {{ recon.ip }} ({{ recon.ispNode }})</p>
            <p>OS: {{ device.osLabel }} · {{ device.browserLabel }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Stage 3A: Dual-panel Terminal & Telemetry Workspace -->
    <div
      v-else
      class="flex h-full w-full items-center justify-center bg-zinc-950 p-6"
    >
      <div class="grid w-full max-w-4xl gap-4 md:grid-cols-3">
        <div class="md:col-span-2">
          <EffectsFakeTerminal
            :target-name="targetName"
            :recon="recon"
            :device="device"
            :progress="progress"
            :is-comedy-stage="isComedyStage"
          />
        </div>

        <div class="flex flex-col justify-between rounded-xl border border-rose-500/40 bg-zinc-900/90 p-4 font-mono text-xs">
          <div class="space-y-2">
            <p class="font-bold uppercase tracking-wider text-rose-400">
              Telemetry Snapshot
            </p>
            <div class="space-y-1.5 text-zinc-300">
              <p><span class="text-zinc-500">Target:</span> {{ targetName }}</p>
              <p><span class="text-zinc-500">IP:</span> {{ recon.ip }}</p>
              <p><span class="text-zinc-500">Node:</span> {{ recon.ispNode }}</p>
              <p><span class="text-zinc-500">OS:</span> {{ device.osLabel }}</p>
              <p><span class="text-zinc-500">Browser:</span> {{ device.browserLabel }}</p>
              <p><span class="text-zinc-500">Screen:</span> {{ device.screenLabel }}</p>
              <p v-if="device.cpuCores"><span class="text-zinc-500">CPU:</span> {{ device.cpuCores }} cores</p>
              <p v-if="device.batteryPercent !== null">
                <span class="text-zinc-500">Battery:</span> {{ device.batteryPercent }}%
              </p>
            </div>
          </div>

          <div class="mt-4 rounded border border-amber-500/40 bg-amber-500/10 p-2.5 text-[11px] text-amber-300">
            Input override active — mouse axis inverted.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
