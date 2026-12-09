import type { RouteRecordRaw } from 'vue-router'

import { isRocketChatFeatureAvailable } from '../utils/isRocketChatFeatureAvailable'

export const CHAT_ROUTE_NAME = 'chat'

export function getChatPath(): string {
  return '/chat'
}

export function createChatRoutes(): RouteRecordRaw[] {
  if (!isRocketChatFeatureAvailable()) {
    return []
  }

  return [
    {
      path: getChatPath(),
      name: CHAT_ROUTE_NAME,
      component: () => import('../views/ChatView.vue'),
    },
  ]
}
