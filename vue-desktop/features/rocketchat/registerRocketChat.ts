import { markRaw } from 'vue'

import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { registerCalendarEditEventAdditionalButton } from '@/features/calendar/utils/calendarEditEventPlugins'

import CalendarAddMeetingLinkButton from './components/CalendarAddMeetingLinkButton.vue'
import { registerRocketChatContactsChatCommand } from './registerContactsChatCommand'
import { registerRocketChatHeaderItem } from './registerHeader'
import { isRocketChatFeatureAvailable } from './utils/isRocketChatFeatureAvailable'
import { parseRocketChatSettingsFromBootstrap } from './utils/parseRocketChatSettings'

let rocketChatCalendarPluginRegistered = false

function registerRocketChatCalendarPlugin(): void {
  if (rocketChatCalendarPluginRegistered || !isAppModuleConfigured('calendar')) {
    return
  }

  const settings = parseRocketChatSettingsFromBootstrap()

  if (!settings.allowAddMeetingLinkToEvent || settings.meetingLinkUrl === '') {
    return
  }

  registerCalendarEditEventAdditionalButton({
    id: 'rocketchat-meeting-link',
    component: markRaw(CalendarAddMeetingLinkButton),
  })

  rocketChatCalendarPluginRegistered = true
}

export function registerRocketChatModule(): void {
  if (!isRocketChatFeatureAvailable()) {
    return
  }

  registerRocketChatHeaderItem()
  registerRocketChatContactsChatCommand()
  registerRocketChatCalendarPlugin()
}
