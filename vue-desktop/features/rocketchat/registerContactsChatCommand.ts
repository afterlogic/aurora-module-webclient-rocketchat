import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { registerContactsViewerCustomCommand } from '@/features/contacts/utils/contactsViewerCustomCommands'

import { openRocketChatDirectPopup } from './utils/openRocketChatPopup'

let contactsChatCommandRegistered = false

export function registerRocketChatContactsChatCommand(): void {
  if (contactsChatCommandRegistered || !isAppModuleConfigured('contacts')) {
    return
  }

  registerContactsViewerCustomCommand({
    id: 'rocketchat-chat-with-contact',
    textKey: 'ROCKETCHATWEBCLIENT/ACTION_CHAT_WITH_CONTACT',
    cssClass: 'chat',
    isVisible: (contact) => contact.IsTeam && !contact.ItsMe,
    onClick: (contact) => {
      openRocketChatDirectPopup(contact.UUID)
    },
  })

  contactsChatCommandRegistered = true
}
