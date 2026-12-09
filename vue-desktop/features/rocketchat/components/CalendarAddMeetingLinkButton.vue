<script setup lang="ts">
import { computed, inject } from 'vue'

import { t } from '@/commons/i18n/i18n'
import { calendarEditEventInsertKey } from '@/features/calendar/utils/calendarEditEventInsert'

import { getRandomHash } from '../utils/getRandomHash'
import { parseRocketChatSettingsFromBootstrap } from '../utils/parseRocketChatSettings'

const settings = parseRocketChatSettingsFromBootstrap()
const insertApi = inject(calendarEditEventInsertKey, null)

const meetingLinkUrl = computed(() => {
  const baseUrl = settings.meetingLinkUrl

  if (baseUrl === '') {
    return ''
  }

  return baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
})

const isVisible = computed(
  () =>
    settings.allowAddMeetingLinkToEvent &&
    meetingLinkUrl.value !== '' &&
    insertApi?.isEditable.value === true,
)

function addMeetingLink(): void {
  if (!insertApi || meetingLinkUrl.value === '') {
    return
  }

  const meetingId = getRandomHash(32)
  const url = `${meetingLinkUrl.value}${meetingId}`
  const html = `<a href="${url}">${url}</a>`

  insertApi.insertHtml(html)
}
</script>

<template>
  <span
    v-if="isVisible"
    class="item meeting"
    :title="t('ROCKETCHATWEBCLIENT/LABEL_ADD_MEETING_LINK')"
    @click="addMeetingLink"
  >
    <span class="icon" />
    <span class="text">{{ t('ROCKETCHATWEBCLIENT/LABEL_ADD_MEETING_LINK') }}</span>
  </span>
</template>
