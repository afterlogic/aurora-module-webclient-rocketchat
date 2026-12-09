<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'
import { getMobileCredentialsHintText, isDemoUser } from '@/commons/utils/mobileCredentials'

import {
  parseRocketChatSettingsFromBootstrap,
  ROCKETCHAT_DOWNLOAD_LINK,
} from '../utils/parseRocketChatSettings'

const settings = parseRocketChatSettingsFromBootstrap()
const credentialsHintText = getMobileCredentialsHintText()
const isDemo = isDemoUser()
</script>

<template>
  <div class="panel_top">
    <h2 class="settings_heading">
      {{ t('ROCKETCHATWEBCLIENT/HEADING_SETTINGS_TAB') }}
    </h2>
  </div>

  <div class="panel_center">
    <div class="fields">
      <div class="fieldset">
        <div class="row">
          <div class="value">{{ t('ROCKETCHATWEBCLIENT/INFO_CHAT') }}</div>
        </div>
        <div class="row">
          <span class="label">{{ t('ROCKETCHATWEBCLIENT/LABEL_CHAT_URL') }}</span>
          <span class="value">{{ settings.chatUrl }}</span>
        </div>
        <div class="hint" v-html="credentialsHintText"></div>
        <div
          v-if="isDemo"
          class="hint"
          v-html="t('COREWEBCLIENT/INFO_DEMO_MOBILE_CREDENTIALS_HTML')"
        ></div>

        <br />
        <br />
        <div class="hint" v-html="t('ROCKETCHATWEBCLIENT/INFO_DOWNLOAD')"></div>
        <div class="hint">
          <a
            class="link"
            :href="ROCKETCHAT_DOWNLOAD_LINK"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t('ROCKETCHATWEBCLIENT/ACTION_DOWNLOAD') }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
