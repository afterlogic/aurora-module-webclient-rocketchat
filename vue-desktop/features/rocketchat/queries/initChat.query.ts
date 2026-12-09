import { useQuery } from '@tanstack/vue-query'
import type { Ref } from 'vue'

export interface RocketChatInitChatResult {
  authToken: string
  userId: string
  unreadCounter: number
}

export const ROCKETCHAT_INIT_CHAT_QUERY_KEY = ['RocketChatWebclient', 'InitChat', {}] as const

function parseInitChatResult(raw: unknown): RocketChatInitChatResult | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const result = raw as Record<string, unknown>
  const authToken = typeof result.authToken === 'string' ? result.authToken : ''
  const userId = typeof result.userId === 'string' ? result.userId : ''
  const unreadCounter =
    typeof result.unreadCounter === 'number' ? result.unreadCounter : Number(result.unreadCounter ?? 0)

  if (authToken === '' || userId === '') {
    return null
  }

  return {
    authToken,
    userId,
    unreadCounter: Number.isFinite(unreadCounter) ? unreadCounter : 0,
  }
}

export function useInitChatQuery(enabled: Ref<boolean>) {
  return useQuery({
    queryKey: ROCKETCHAT_INIT_CHAT_QUERY_KEY,
    enabled,
    select: parseInitChatResult,
    retry: 1,
  })
}
