<script setup lang="ts">
import { computed } from 'vue'
import type { DeviceInfo } from '~/composables/useDeviceDetect'
import type { ReconData } from '~~/server/utils/recon'

const props = defineProps<{
  targetName: string
  recon: ReconData
  device: DeviceInfo
  progress: number
  isComedyStage: boolean
}>()

interface TerminalLine {
  id: string
  tone: 'info' | 'warn' | 'danger' | 'funny'
  text: string
}

const lines = computed<TerminalLine[]>(() => {
  const list: TerminalLine[] = [
    { id: 'init', tone: 'info', text: `$ attach_session --target="${props.targetName}"` },
    { id: 'ip', tone: 'warn', text: `> Public IP: ${props.recon.ip} (${props.recon.ispNode})` },
    {
      id: 'os',
      tone: 'warn',
      text: `> Device: ${props.device.osLabel} · ${props.device.browserLabel} · ${props.device.screenLabel}`
    },
    {
      id: 'env',
      tone: 'info',
      text: `> Locale: ${props.device.language} | TZ: ${props.device.timezone}${props.device.batteryPercent !== null ? ` | Battery: ${props.device.batteryPercent}%` : ''}`
    }
  ]

  if (props.progress >= 20) {
    list.push({
      id: 'mount',
      tone: 'danger',
      text: '> Mounting local media index... [4,291 items found]'
    })
  }

  if (props.isComedyStage || props.progress >= 48) {
    list.push({
      id: 'funny1',
      tone: 'funny',
      text: '> Upload queue #1: "Toan_bo_anh_dim_khong_che.zip" -> Public Story'
    })
  }

  if (props.progress >= 72) {
    list.push({
      id: 'funny2',
      tone: 'funny',
      text: '> Queuing auto-DM to Người Yêu Cũ: "Em nhớ anh nhiều lắm..."'
    })
  }

  return list
})

function lineClass(tone: TerminalLine['tone']): string {
  switch (tone) {
    case 'warn':
      return 'text-amber-300'
    case 'danger':
      return 'text-rose-400 font-semibold'
    case 'funny':
      return 'text-fuchsia-300 font-semibold'
    default:
      return 'text-emerald-300'
  }
}
</script>

<template>
  <div class="w-full rounded-xl border border-zinc-700/80 bg-zinc-950/95 p-3.5 font-mono text-xs shadow-2xl sm:p-4">
    <div class="mb-2.5 flex items-center justify-between border-b border-zinc-800 pb-2 text-[11px] text-zinc-400">
      <div class="flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full bg-rose-500" />
        <span class="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span class="h-2.5 w-2.5 rounded-full bg-emerald-500" />
        <span class="ml-1.5 text-zinc-300">remote-shell — root@node</span>
      </div>
      <span class="text-rose-400">LIVE</span>
    </div>

    <div class="space-y-1.5 leading-relaxed">
      <p
        v-for="line in lines"
        :key="line.id"
        class="break-words"
        :class="lineClass(line.tone)"
      >
        {{ line.text }}
      </p>
    </div>

    <div class="mt-3 space-y-1">
      <div class="flex items-center justify-between text-[11px] text-zinc-300">
        <span>
          {{ isComedyStage ? 'Đang đăng ảnh dìm lên story công khai...' : 'Đang đồng bộ dữ liệu...' }}
        </span>
        <span class="font-bold text-rose-400">{{ progress }}%</span>
      </div>
      <div class="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          class="h-full rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-fuchsia-500 transition-[width] duration-200 ease-out"
          :style="{ width: `${progress}%` }"
        />
      </div>
    </div>
  </div>
</template>
