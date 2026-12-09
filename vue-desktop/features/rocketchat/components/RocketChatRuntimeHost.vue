<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

import { useRocketChatRuntime } from '../composables/useRocketChatRuntime'

const runtime = useRocketChatRuntime()

onMounted(() => {
  runtime?.startRuntime()
})

onUnmounted(() => {
  runtime?.stopRuntime()
})
</script>

<template />
