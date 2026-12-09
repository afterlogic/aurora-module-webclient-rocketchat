import { useAppHeaderStore } from '@/commons/store/appHeader.store'
import { buildModuleHash } from '@/commons/utils/appModules'

import { isRocketChatFeatureAvailable } from './utils/isRocketChatFeatureAvailable'
import { openRocketChatPopup } from './utils/openRocketChatPopup'
import { parseRocketChatSettingsFromBootstrap } from './utils/parseRocketChatSettings'

export function registerRocketChatHeaderItem(): void {
  if (!isRocketChatFeatureAvailable()) {
    return
  }

  const settings = parseRocketChatSettingsFromBootstrap()
  const headerStore = useAppHeaderStore()
  const hasCustomAppName = settings.appName !== ''

  headerStore.registerItem({
    moduleId: 'chat',
    type: 'link',
    linkTextKey: hasCustomAppName ? '' : 'ROCKETCHATWEBCLIENT/ACTION_SHOW_CHAT',
    linkText: hasCustomAppName ? settings.appName : '',
    hash: buildModuleHash('chat'),
    className: 'chat',
    // Legacy RocketChatWebclient HeaderItemView.allowChangeTitle(true) — favicon + inactive title.
    allowChangeTitle: true,
    onContextMenu: () => {
      openRocketChatPopup()
    },
  })
}
