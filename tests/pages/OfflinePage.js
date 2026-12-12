// Offline screen (route `OfflineRoute`). Tags: app-jogo-forca/.agents/PROJECT_CONTEXT.md §10.3.
import { BasePage } from './BasePage.js'

export const OFFLINE = {
  icon: 'offline_image_icon',
  title: 'offline_text_title',
  retry: 'offline_button_retry',
  footer: 'offline_text_footer',
}

export class OfflinePage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(OFFLINE.title, 20000)
  }
}
