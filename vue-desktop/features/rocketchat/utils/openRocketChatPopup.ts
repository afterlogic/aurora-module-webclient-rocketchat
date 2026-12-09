import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'
import { openWebclientPopupWindow } from '@/commons/utils/windowOpener'

const CHAT_DIRECT_POPUP_WIDTH = 360
const CHAT_DIRECT_POPUP_HEIGHT = 600

const openedChatDirectWindows = new Map<string, Window>()

export function openRocketChatPopup(): void {
  openWebclientPopupWindow(resolveWebclientActionUrl('?chat'), 'Chat')
}

export function openRocketChatDirectPopup(contactUuid: string): void {
  if (contactUuid === '') {
    return
  }

  const existingWindow = openedChatDirectWindows.get(contactUuid)

  if (existingWindow && !existingWindow.closed) {
    existingWindow.focus()
    return
  }

  const url = resolveWebclientActionUrl(`?chat-direct=${contactUuid}&${Date.now()}`)
  const openedWindow = openWebclientPopupWindow(url, 'Chat', {
    width: CHAT_DIRECT_POPUP_WIDTH,
    height: CHAT_DIRECT_POPUP_HEIGHT,
  })

  if (openedWindow) {
    openedChatDirectWindows.set(contactUuid, openedWindow)
  }
}
