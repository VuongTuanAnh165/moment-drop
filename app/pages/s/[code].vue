<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { decodePrankPayload } from '~/composables/usePayloadCodec'
import { usePrankEngine } from '~/composables/usePrankEngine'
import { buildPrankSeoMeta } from '~/utils/seoMeta'

const route = useRoute()
const requestUrl = useRequestURL()

const rawCode = computed(() => {
  const param = route.params.code
  return Array.isArray(param) ? param[0] : param
})

const config = computed(() => decodePrankPayload(rawCode.value))
const intensityLevel = computed(() => config.value.l ?? 1)
const isPreview = computed(() => route.query.preview === '1')

const seo = computed(() =>
  buildPrankSeoMeta(
    config.value,
    requestUrl.origin,
    `/s/${encodeURIComponent(rawCode.value || 'default')}`
  )
)

useSeoMeta({
  title: () => seo.value.title,
  description: () => seo.value.description,
  ogTitle: () => seo.value.ogTitle,
  ogDescription: () => seo.value.ogDescription,
  ogImage: () => seo.value.ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogType: 'website',
  ogUrl: () => seo.value.ogUrl,
  twitterCard: 'summary_large_image',
  twitterTitle: () => seo.value.ogTitle,
  twitterDescription: () => seo.value.ogDescription,
  twitterImage: () => seo.value.ogImage,
  robots: 'noindex, nofollow'
})

const engine = usePrankEngine(intensityLevel)

onMounted(() => {
  void engine.prepare()
})
</script>

<template>
  <main class="relative min-h-[100dvh] w-full overflow-hidden">
    <!-- Stage 1: Bait -->
    <template v-if="engine.stage.value === 'BAIT' || engine.stage.value === 'GLITCH'">
      <BaitLuckyGift
        v-if="config.b === 'gift'"
        :target-name="config.n"
        :sender-name="config.s"
        :frozen="engine.isButtonFrozen.value"
        @trigger="engine.startPrank()"
      />
      <BaitBreakingNews
        v-else-if="config.b === 'news'"
        :target-name="config.n"
        :sender-name="config.s"
        :frozen="engine.isButtonFrozen.value"
        @trigger="engine.startPrank()"
      />
      <BaitSecretMsg
        v-else-if="config.b === 'secret'"
        :target-name="config.n"
        :sender-name="config.s"
        :frozen="engine.isButtonFrozen.value"
        @trigger="engine.startPrank()"
      />
      <BaitPhotoAlbum
        v-else
        :target-name="config.n"
        :sender-name="config.s"
        :frozen="engine.isButtonFrozen.value"
        @trigger="engine.startPrank()"
      />
    </template>

    <!-- Stage 2: Glitch Overlay -->
    <EffectsGlitchOverlay
      v-if="engine.stage.value === 'GLITCH'"
      :phase-elapsed-ms="engine.elapsedMs.value"
    />

    <!-- Stage 3: OS-Aware Hijack -->
    <template v-else-if="engine.stage.value === 'HIJACK'">
      <EffectsGhostTouches v-if="engine.device.value.isMobile" />

      <HijackIOS
        v-if="engine.device.value.os === 'ios'"
        :target-name="config.n"
        :recon="engine.recon.value"
        :device="engine.device.value"
        :progress="engine.progress.value"
        :is-comedy-stage="engine.isComedyStage.value"
        @panic-tap="engine.registerPanicTap()"
      />
      <HijackAndroid
        v-else-if="engine.device.value.os === 'android'"
        :target-name="config.n"
        :recon="engine.recon.value"
        :device="engine.device.value"
        :progress="engine.progress.value"
        :is-comedy-stage="engine.isComedyStage.value"
        @panic-tap="engine.registerPanicTap()"
      />
      <HijackDesktop
        v-else
        :target-name="config.n"
        :recon="engine.recon.value"
        :device="engine.device.value"
        :progress="engine.progress.value"
        :is-comedy-stage="engine.isComedyStage.value"
        @panic-tap="engine.registerPanicTap()"
      />
    </template>

    <!-- Stage 4: Reveal -->
    <RevealScreen
      v-else-if="engine.stage.value === 'REVEAL'"
      :config="config"
      :panic-clicks="engine.panicClicks.value"
      :total-seconds="engine.totalSeconds.value"
    />

    <!-- Safe creator preview exit button -->
    <NuxtLink
      v-if="isPreview && engine.stage.value !== 'REVEAL'"
      to="/"
      class="fixed right-3 bottom-3 z-[80] rounded-full border border-white/20 bg-black/80 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur hover:bg-zinc-900"
      @click="engine.reset()"
    >
      Đang xem thử • Thoát
    </NuxtLink>
  </main>
</template>
