import { markRaw } from 'vue'

import { isClientModuleAvailable } from '@/commons/utils/settings'

import { registerSettingsTab } from '@/features/settings/utils/settingsTabsRegistry'

import RocketChatSettingsPane from './components/RocketChatSettingsPane.vue'
import { parseRocketChatSettingsFromBootstrap } from './utils/parseRocketChatSettings'

export function registerRocketChatSettingsTabs(): void {
  if (!isClientModuleAvailable('RocketChatWebclient')) {
    return
  }

  const settings = parseRocketChatSettingsFromBootstrap()

  if (settings.chatUrl === '') {
    return
  }

  registerSettingsTab({
    name: 'chat',
    titleKey: 'ROCKETCHATWEBCLIENT/LABEL_SETTINGS_TAB',
    component: markRaw(RocketChatSettingsPane),
  })
}
