// Nickname dialog (from Settings, the Home footer or Ranking). Tags:
// app-jogo-forca/.agents/PROJECT_CONTEXT.md §10.10 (T-007).
import { BasePage } from './BasePage.js'

export const NICKNAME = {
  dialog: 'nickname_dialog',
  title: 'nickname_text_title',
  body: 'nickname_text_body',
  field: 'nickname_field_name',
  support: 'nickname_text_support',
  error: 'nickname_text_error',
  confirm: 'nickname_button_confirm',
  confirmLoading: 'nickname_button_confirm_loading',
  cancel: 'nickname_button_cancel',
}

export class NicknameDialog extends BasePage {
  async waitUntilOpen() {
    await this.waitForVisible(NICKNAME.field, 15000)
  }

  // Types the name and taps "Salvar"; waits until the save call ends (loading gone). Never hides the
  // keyboard first: UiAutomator2 `hideKeyboard` sends BACK, which closes the dialog too (2026-12-14).
  async submit(name) {
    await this.type(NICKNAME.field, name)
    await this.tap(NICKNAME.confirm)
    await this.waitForGone(NICKNAME.confirmLoading, 15000)
  }
}
