import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { subscribeLogout } from '@/commons/composables/useLogout'
import { t } from '@/commons/i18n/i18n'
import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { getValidatedTheme } from '@/commons/utils/theme'
import { desktopNotify } from '@/features/auto-refresh/utils/desktopNotify'

import { useInitChatQuery } from '../queries/initChat.query'
import { parseRocketChatSettingsFromBootstrap } from '../utils/parseRocketChatSettings'
import { isRocketChatFeatureAvailable } from '../utils/isRocketChatFeatureAvailable'

interface RocketChatNotificationPayload {
  type?: string
  name?: string
  rid?: string
  sender?: {
    username?: string
  }
}

interface RocketChatNotificationData {
  title?: string
  text?: string
  payload?: RocketChatNotificationPayload
}

interface RocketChatPostMessageData {
  eventName?: string
  data?: unknown
}

function getRocketChatSettings() {
  return parseRocketChatSettingsFromBootstrap()
}

let iframeElement: HTMLIFrameElement | null = null
let messageListenerAttached = false
let loginApplied = false
let runtimeStarted = false

const screenVisible = ref(false)
const iframeLoaded = ref(false)
const initialized = ref(false)
const infoMessage = ref('')

const runtimeEnabled = computed(() => isRocketChatFeatureAvailable())

function getHiddenContainer(): HTMLElement | null {
  return document.getElementById('pSevenHidden')
}

function attachIframeTo(target: HTMLElement | null): void {
  if (!iframeElement) {
    return
  }

  const container = target ?? getHiddenContainer()

  if (!container) {
    return
  }

  if (!container.contains(iframeElement)) {
    container.appendChild(iframeElement)
  }
}

function ensureIframeElement(): HTMLIFrameElement {
  if (iframeElement) {
    return iframeElement
  }

  const iframe = document.createElement('iframe')
  iframe.id = 'rocketchat_iframe'
  iframe.src = getRocketChatSettings().chatUrl
  iframe.setAttribute('frameborder', '0')
  iframe.height = '100%'
  iframe.width = '100%'
  iframe.style.overflow = 'hidden'
  iframe.style.height = '100%'
  iframe.style.width = '100%'
  iframe.style.display = 'block'
  iframe.style.visibility = 'hidden'

  iframeElement = iframe
  getHiddenContainer()?.appendChild(iframe)

  return iframe
}

function parseNotificationData(raw: unknown): RocketChatNotificationData | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const notification = (raw as { notification?: unknown }).notification

  if (!notification || typeof notification !== 'object') {
    return null
  }

  return notification as RocketChatNotificationData
}

function buildNotificationPath(notification: RocketChatNotificationData): string {
  const payload = notification.payload

  if (!payload) {
    return ''
  }

  switch (payload.type) {
    case 'c':
      return payload.name ? `/channel/${payload.name}` : ''
    case 'd':
      return payload.rid ? `/direct/${payload.rid}` : ''
    case 'p':
      return payload.name ? `/group/${payload.name}` : ''
    default:
      return ''
  }
}

function createRocketChatRuntime() {
  const router = useRouter()
  const headerStore = useAppHeaderStore()
  const initChatQuery = useInitChatQuery(runtimeEnabled)

  if (infoMessage.value === '') {
    infoMessage.value = t('COREWEBCLIENT/INFO_LOADING')
  }

  const chatToken = computed(() => initChatQuery.data.value?.authToken ?? '')
  const isReady = computed(() => initialized.value && iframeLoaded.value && chatToken.value !== '')

  function updateIframeVisibility(): void {
    if (!iframeElement) {
      return
    }

    iframeElement.style.visibility =
      screenVisible.value && initialized.value ? 'visible' : 'hidden'
  }

  function applyLogin(): void {
    if (!iframeElement || chatToken.value === '' || loginApplied) {
      return
    }

    iframeElement.contentWindow?.postMessage(
      {
        externalCommand: 'login-with-token',
        token: chatToken.value,
      },
      '*',
    )

    window.setTimeout(() => {
      iframeElement?.contentWindow?.postMessage(
        {
          externalCommand: 'set-aurora-theme',
          theme: getValidatedTheme(),
        },
        '*',
      )
      initialized.value = true
      loginApplied = true
      updateIframeVisibility()
    }, 2000)
  }

  function showNotification(notification: RocketChatNotificationData): void {
    const username = notification.payload?.sender?.username ?? ''
    const icon =
      username !== ''
        ? `${getRocketChatSettings().chatUrl.replace(/\/$/, '')}/avatar/${username}?size=50&format=png`
        : undefined

    desktopNotify({
      action: 'show',
      icon,
      title: notification.title ?? '',
      body: notification.text ?? '',
      callback: () => {
        window.focus()

        if (!screenVisible.value) {
          void router.push({ path: '/chat' })
        }

        const path = buildNotificationPath(notification)

        if (path !== '' && iframeElement?.contentWindow) {
          iframeElement.contentWindow.postMessage(
            {
              externalCommand: 'go',
              path,
            },
            '*',
          )
        }
      },
    })
  }

  function handlePostMessage(event: MessageEvent<RocketChatPostMessageData>): void {
    if (!iframeElement || event.source !== iframeElement.contentWindow) {
      return
    }

    const eventName = event.data?.eventName

    if (eventName != null) {
      iframeLoaded.value = true
    }

    if (eventName === 'notification') {
      const notification = parseNotificationData(event.data?.data)

      if (notification) {
        showNotification(notification)
      }
    }

    if (eventName === 'unread-changed') {
      const unreadCount = Number(event.data?.data ?? 0)
      headerStore.updateItem('chat', {
        unseenCount: Number.isFinite(unreadCount) ? unreadCount : 0,
      })
    }
  }

  function attachMessageListener(): void {
    if (messageListenerAttached) {
      return
    }

    window.addEventListener('message', handlePostMessage)
    messageListenerAttached = true
  }

  function detachMessageListener(): void {
    if (!messageListenerAttached) {
      return
    }

    window.removeEventListener('message', handlePostMessage)
    messageListenerAttached = false
  }

  function onIframeLoad(): void {
    attachMessageListener()
  }

  function startRuntime(): void {
    if (!runtimeEnabled.value || runtimeStarted) {
      return
    }

    runtimeStarted = true
    const iframe = ensureIframeElement()
    iframe.addEventListener('load', onIframeLoad)
    attachMessageListener()
  }

  function stopRuntime(): void {
    detachMessageListener()

    if (iframeElement) {
      iframeElement.removeEventListener('load', onIframeLoad)
      iframeElement.remove()
      iframeElement = null
    }

    loginApplied = false
    runtimeStarted = false
    initialized.value = false
    iframeLoaded.value = false
    infoMessage.value = t('COREWEBCLIENT/INFO_LOADING')
  }

  function setScreenVisible(value: boolean): void {
    screenVisible.value = value
    updateIframeVisibility()
  }

  function mountIframe(target: HTMLElement | null): void {
    ensureIframeElement()
    attachIframeTo(target)
    updateIframeVisibility()
  }

  function unmountIframe(): void {
    attachIframeTo(null)
    updateIframeVisibility()
  }

  watch(
    () => initChatQuery.data.value,
    (result) => {
      if (!result) {
        if (initChatQuery.isError.value) {
          infoMessage.value = t('ROCKETCHATWEBCLIENT/ERROR_INIT_CHAT')
        }

        return
      }

      headerStore.updateItem('chat', {
        unseenCount: result.unreadCounter,
      })
    },
    { immediate: true },
  )

  watch(
    [chatToken, iframeLoaded],
    () => {
      if (chatToken.value !== '' && iframeLoaded.value) {
        applyLogin()
      }
    },
    { immediate: true },
  )

  const unsubscribeLogout = subscribeLogout(() => {
    iframeElement?.contentWindow?.postMessage(
      {
        externalCommand: 'logout',
      },
      '*',
    )
  })

  onScopeDispose(() => {
    unsubscribeLogout()
    detachMessageListener()
  })

  return {
    screenVisible,
    initialized,
    iframeLoaded,
    isReady,
    infoMessage,
    startRuntime,
    stopRuntime,
    setScreenVisible,
    mountIframe,
    unmountIframe,
  }
}

let runtimeInstance: ReturnType<typeof createRocketChatRuntime> | null = null

export function useRocketChatRuntime() {
  if (!runtimeEnabled.value) {
    return null
  }

  if (!runtimeInstance) {
    runtimeInstance = createRocketChatRuntime()
  }

  return runtimeInstance
}
