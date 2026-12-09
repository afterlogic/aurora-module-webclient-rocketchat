<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

import AppLayout from '@/commons/components/AppLayout.vue'

import { useRocketChatRuntime } from '../composables/useRocketChatRuntime'

const runtime = useRocketChatRuntime()
const iframeContainerRef = ref<HTMLElement | null>(null)

const screenClass = computed(() => ['RocketChat'])
const isReady = computed(() => runtime?.isReady.value ?? false)
const infoMessage = computed(() => runtime?.infoMessage.value ?? '')

// Legacy RocketChat MainView inherits empty CAbstractScreenView.browserTitle.
document.title = ''

onMounted(async () => {
  document.title = ''
  runtime?.setScreenVisible(true)
  await nextTick()
  runtime?.mountIframe(iframeContainerRef.value)
})

onUnmounted(() => {
  runtime?.setScreenVisible(false)
  runtime?.unmountIframe()
})
</script>

<template>
  <AppLayout v-if="runtime" :screen-class="screenClass">
    <div ref="iframeContainerRef" class="rocketchat-screen">
      <span
        v-show="!isReady"
        class="list_notification"
        style="overflow: hidden; height: 100%; width: 100%; display: block; background-color: white"
      >
        <span class="description">{{ infoMessage }}</span>
      </span>
    </div>
  </AppLayout>
</template>

<style scoped>
.rocketchat-screen {
  height: 100%;
  width: 100%;
}
</style>
