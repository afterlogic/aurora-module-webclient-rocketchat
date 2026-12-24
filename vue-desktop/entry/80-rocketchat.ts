import type { DesktopModule } from '@/commons/desktopModules'
import { createChatRoutes } from '@/features/rocketchat/router'
import { registerRocketChatModule } from '@/features/rocketchat/registerRocketChat'

import RocketChatAppHost from '@/features/rocketchat/components/RocketChatAppHost.vue'

export default {
  routes: createChatRoutes,
  registerMain: registerRocketChatModule,
  appComponent: RocketChatAppHost,
} satisfies DesktopModule
