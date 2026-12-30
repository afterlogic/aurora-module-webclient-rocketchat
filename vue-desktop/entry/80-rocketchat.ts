import type { DesktopModule } from '@/commons/desktopModules'
import { registerRocketChatSettingsTabs } from '@/features/rocketchat/registerSettingsTabs'
import { createChatRoutes } from '@/features/rocketchat/router'
import { registerRocketChatModule } from '@/features/rocketchat/registerRocketChat'

import RocketChatAppHost from '@/features/rocketchat/components/RocketChatAppHost.vue'

export default {
  settingsTabs: { order: 130, register: registerRocketChatSettingsTabs },
  routes: createChatRoutes,
  registerMain: registerRocketChatModule,
  appComponent: RocketChatAppHost,
} satisfies DesktopModule
