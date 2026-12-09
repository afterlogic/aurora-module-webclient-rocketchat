import { getBoolSetting, getRawSetting } from '@/commons/utils/settings'

import type { RocketChatModuleSettings } from '../types/rocketChatSettings'

function readSection(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>
  }

  return {}
}

function readString(value: unknown, defaultValue = ''): string {
  return typeof value === 'string' ? value : defaultValue
}

export function parseRocketChatSettingsFromBootstrap(): RocketChatModuleSettings {
  const section = readSection(getRawSetting('RocketChatWebclient'))

  return {
    chatUrl: readString(section.ChatUrl),
    appName: readString(section.AppName),
    allowAddMeetingLinkToEvent: getBoolSetting('RocketChatWebclient.AllowAddMeetingLinkToEvent', false),
    meetingLinkUrl: readString(section.MeetingLinkUrl),
  }
}

export const ROCKETCHAT_DOWNLOAD_LINK = 'https://www.rocket.chat/download-apps'
