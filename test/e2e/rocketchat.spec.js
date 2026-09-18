const path = require('path')
const { sharedHelper } = require(path.join(
  process.env.AURORA_E2E_ROOT,
  'helpers/paths'
))
const { test, expect } = require('@playwright/test')
const { T } = sharedHelper('timeouts')
const { gotoLoggedIn, step, attachScreenshot, hasCredentials } = sharedHelper('login')
const { clickReady } = sharedHelper('ready')
const { openSettings, openSettingsTab } = require('../../../SettingsWebclient/test/e2e/helpers/settings')

function chatNav(page) {
  return page
    .getByTestId('nav-chat')
    .or(page.locator('.item.chat .link').first())
    .first()
}

function chatScreen(page) {
  return page
    .getByTestId('chat-screen')
    .or(page.locator('.screen.RocketChat').first())
    .first()
}

function chatSettingsTab(page) {
  const byName = page.locator(
    '[data-test-id="settings-tab"][data-settings-name="chat"], [data-test-id="settings-tab"][data-settings-path="chat"]'
  )
  const byText = page.getByTestId('settings-tab').filter({
    hasText: /rocket\.?chat|chat/i,
  })
  return byName.or(byText).first()
}

function chatSettingsPane(page) {
  return page
    .getByTestId('settings-chat-pane')
    .or(page.locator('.middle_bar.chat .panel_center').first())
    .first()
}

test.describe('Desktop Rocket.Chat', () => {
  test.skip(!hasCredentials(), 'Set E2E_LOGIN_PRIMARY in .env.e2e')

  test('shows Chat entrypoints and opens settings/screen', async ({
    page,
  }) => {
    test.setTimeout(T(120000))

    await gotoLoggedIn(page)
    await openSettings(page)

    const hasChatSettings = await chatSettingsTab(page).isVisible().catch(() => false)
    const hasChatNav = await page
      .getByTestId('nav-chat')
      .or(page.locator('.item.chat .link').first())
      .first()
      .isVisible()
      .catch(() => false)

    test.skip(
      !hasChatSettings && !hasChatNav,
      'Rocket.Chat is not available on this stand'
    )

    if (hasChatSettings) {
      await step('Open Rocket.Chat settings tab', async () => {
        await openSettingsTab(page, 'chat')
        const pane = chatSettingsPane(page)
        await expect(pane).toBeVisible({ timeout: T(30000) })
        const url = pane.getByTestId('settings-chat-url').or(
          pane.locator('.row .value').filter({ hasText: /https?:\/\//i }).first()
        )
        await expect(url.first()).toBeVisible({ timeout: T(15000) })
        await expect
          .poll(async () => (await url.first().innerText().catch(() => '')).trim().length, {
            timeout: T(15000),
            intervals: [200, 400, 800],
          })
          .toBeGreaterThan(0)
        await expect(
          pane
            .getByTestId('settings-chat-download')
            .or(pane.locator('a.link[target="_blank"]').first())
            .first()
        ).toBeVisible({ timeout: T(15000) })
        await attachScreenshot(page, 'rocketchat-01-settings')
      })
    }

    if (hasChatNav) {
      await step('Open Chat screen from header', async () => {
        await clickReady(chatNav(page))
        await page.waitForURL(/#chat/i, { timeout: T(30000) })
        const screen = chatScreen(page)
        await expect(screen).toBeVisible({ timeout: T(30000) })

        const iframe = screen.getByTestId('chat-iframe').or(screen.locator('#rocketchat_iframe'))
        const status = screen.getByTestId('chat-status').or(screen.locator('.list_notification'))
        const hasVisibleContent =
          (await iframe.first().isVisible().catch(() => false)) ||
          (await status.first().isVisible().catch(() => false))

        expect(hasVisibleContent).toBe(true)
        await attachScreenshot(page, 'rocketchat-02-screen')
      })
    }
  })
})
