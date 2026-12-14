// Result screen (route `ResultRoute`). Tags: app-jogo-forca/.agents/PROJECT_CONTEXT.md §10.6.
import { BasePage } from './BasePage.js'

export const RESULT = {
  title: 'result_text_title',
  wordLabel: 'result_text_word_label',
  word: 'result_text_word',
  pointsCard: 'result_card_points',
  base: 'result_text_base',
  bonus: 'result_text_bonus',
  hints: 'result_text_hints',
  total: 'result_text_total',
  totalLabel: 'result_text_total_label',
  level: 'result_text_level',
  nextLevel: 'result_text_next_level',
  category: 'result_text_category',
  loseNote: 'result_text_lose_note',
  next: 'result_button_next',
  home: 'result_button_home',
  // Daily Result (R2 plan 3, `T-009`, app §10.6).
  dailyBadge: 'result_text_daily_badge',
  dailyMultiplier: 'result_text_daily_multiplier',
  dailyPosition: 'result_text_daily_position',
  dailyRank: 'result_text_daily_rank',
  ranking: 'result_button_ranking',
}

export class ResultPage extends BasePage {
  async waitUntilLoaded() {
    await this.waitForVisible(RESULT.title, 15000)
  }

  async tapHome() { await this.tap(RESULT.home) }
}
