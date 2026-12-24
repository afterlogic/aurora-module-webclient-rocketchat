<script setup lang="ts">
import { isRocketChatFeatureAvailable } from '../utils/isRocketChatFeatureAvailable'

import RocketChatRuntimeHost from './RocketChatRuntimeHost.vue'
</script>

<template>
  <RocketChatRuntimeHost v-if="isRocketChatFeatureAvailable()" />
</template>
