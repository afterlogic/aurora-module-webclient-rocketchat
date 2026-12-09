import { isClientModuleAvailable } from '@/commons/utils/settings'

import { parseRocketChatSettingsFromBootstrap } from './parseRocketChatSettings'

export function isRocketChatFeatureAvailable(): boolean {
  if (!isClientModuleAvailable('RocketChatWebclient')) {
    return false
  }

  return parseRocketChatSettingsFromBootstrap().chatUrl !== ''
}
