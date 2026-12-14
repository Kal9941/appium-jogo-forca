// Settings screen (route `SettingsRoute`, from `home_button_settings`). Tags:
// app-jogo-forca/.agents/PROJECT_CONTEXT.md §10.9 (T-005).
import { BasePage } from './BasePage.js'

export const SETTINGS = {
  open: 'home_button_settings',
  back: 'settings_button_back',
  title: 'settings_text_title',
  sectionLook: 'settings_text_section_look',
  sectionAccount: 'settings_text_section_account',
  darkRow: 'settings_row_dark',
  darkSwitch: 'settings_switch_dark',
  loadingAccount: 'settings_loading_account',
  guest: 'settings_text_guest',
  google: 'settings_button_google',
  account: 'settings_button_account',
  accountImage: 'settings_image_account',
  accountName: 'settings_text_account_name',
  accountState: 'settings_text_account_state',
  logout: 'settings_button_logout',
  version: 'settings_text_version',
}

export class SettingsPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(SETTINGS.title, 20000)
    await this.waitForGone(SETTINGS.loadingAccount)
  }

  // The checked state is exposed on the toggleable row, not on the switch node (dump 2026-12-14: the row is
  // `checkable`/`checked`, the switch always `checked="false"`); app inventory §10.9 confirms it (`Q-002`).
  async darkChecked() {
    return (await this.attribute(SETTINGS.darkRow, 'checked')) === 'true'
  }
}
