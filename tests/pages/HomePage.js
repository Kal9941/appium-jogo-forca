// Home screen (route `HomeRoute`, start destination). Tags: app-jogo-forca/.agents/PROJECT_CONTEXT.md §10.1.
import { BasePage } from './BasePage.js'

export const HOME = {
  title: 'home_text_title',
  subtitle: 'home_text_subtitle',
  hangman: 'home_image_hangman',
  progressCard: 'home_card_progress',
  level: 'home_text_level',
  points: 'home_text_points',
  progressBar: 'home_progress_level',
  missing: 'home_text_missing',
  retry: 'home_button_retry',
  play: 'home_button_play',
  pointsButton: 'home_button_points',
  guest: 'home_text_guest',
}

export class HomePage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(HOME.progressCard, 20000)
  }

  async tapPlay() { await this.tap(HOME.play) }

  async tapPoints() { await this.tap(HOME.pointsButton) }
}
