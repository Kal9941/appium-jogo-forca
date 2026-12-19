import { When, Then } from '@wdio/cucumber-framework'
import { expect, driver } from '@wdio/globals'
import { PointsPage, POINTS } from '../pages/PointsPage.js'
import { HomePage, HOME } from '../pages/HomePage.js'
import { SupabaseService } from '../services/SupabaseService.js'
import { ScoringHelpPage, HELP, HELP_SECTIONS, helpCard, helpTitle, helpBody } from '../pages/ScoringHelpPage.js'

const points = () => new PointsPage(driver)

// Word mix as the app writes it: non-zero shares only, and "dicas mais vagas" on levels that withhold a hint
// (`max_hints` below the first level's, db §6 D-15/D-17).
function expectedMix(level, firstLevel) {
  const parts = [['Fáceis', level.easy_pct], ['Médias', level.medium_pct], ['Difíceis', level.hard_pct]]
    .filter(([, pct]) => pct > 0)
    .map(([name, pct]) => `${name} ${pct}%`)
  if (level.max_hints < firstLevel.max_hints) parts.push('dicas mais vagas')
  return parts.join(' · ')
}

// ---- 3.1 A new guest sees every level with the first one current and how to earn points

When('the player opens the points and levels screen', async () => {
  await new HomePage(driver).tapPoints()
  await points().waitUntilLoaded()
})

Then('the points screen shows the first level with 0 points, the points missing and 0 words solved', async () => {
  const [first, second] = await SupabaseService.levelConfig()
  expect(await points().textOf(POINTS.title)).toBe('Pontos e níveis')
  expect(await points().textOf(POINTS.level)).toBe(`Nível ${first.level}`)
  expect(await points().textOf(POINTS.points)).toBe('0 pts')
  expect(await points().textOf(POINTS.missing)).toBe(`Faltam ${second.min_points} pts para o nível ${second.level} · 0 palavras acertadas`)
  expect(await points().count(POINTS.retry)).toBe(0)
})

Then('the points screen lists every level with its threshold, word mix and state', async () => {
  const levels = await SupabaseService.levelConfig()
  expect(levels.length).toBeGreaterThan(1)
  for (const level of levels) {
    const n = level.level
    expect(await points().textBelowFold(POINTS.badge(n))).toBe(String(n))
    expect(await points().textBelowFold(POINTS.rowTitle(n))).toBe(`Nível ${n} · ${level.min_points} pts`)
    expect(await points().textBelowFold(POINTS.mix(n))).toBe(expectedMix(level, levels[0]))
    // A new guest (0 points) is on the first level; every other level is still locked.
    expect(await points().textBelowFold(POINTS.state(n))).toBe(n === levels[0].level ? 'Atual' : 'Bloqueado')
  }
})

Then('the points screen explains how points are earned from the game rules', async () => {
  const rules = await SupabaseService.gameRules()
  const base = await SupabaseService.difficultyPoints()
  expect(await points().textBelowFold(POINTS.howTitle)).toBe('Como ganhar pontos')
  expect(await points().textBelowFold(POINTS.how)).toBe(
    `Fácil ${base.easy} · Média ${base.medium} · Difícil ${base.hard}, mais ${rules.error_bonus} por erro que sobrar. `
    + `Cada dica custa ${rules.hint_cost}. Errar a palavra vale 0, você nunca perde pontos.`,
  )
})

When('the player goes back from the points screen', async () => {
  await points().tapBack()
})

Then('the home screen is shown again', async () => {
  const home = new HomePage(driver)
  await home.waitUntilLoaded()
  expect(await home.textOf(HOME.title)).toBe('Salve o Boneco')
  expect(await home.count(POINTS.title)).toBe(0)
})

// ---- 3.2 Scoring help (T-019, app R5-04)

const help = () => new ScoringHelpPage(driver)
const MINUS = '\u2212' // the app writes costs with the minus sign, not a hyphen
const HELP_TITLES = {
  word: 'Pontos por palavra', chances: 'Chances que sobraram', hints: 'Dicas', daily: 'Palavra do dia',
  streak: 'Sequência', lost: 'Errou a palavra', levels: 'Níveis', rankings: 'Rankings', practice: 'Treino',
}

// Same worked example as the app (`scoringExample`: medium word, 2 errors, 1 hint), from the real config.
async function expectedExample() {
  const rules = await SupabaseService.gameRules()
  const base = (await SupabaseService.difficultyPoints()).medium
  const left = Math.max(0, rules.max_errors - 2)
  const bonus = Math.min(left * rules.error_bonus, rules.max_error_bonus)
  const total = Math.max(rules.min_solved_points, base + bonus - rules.hint_cost)
  return { rules, base, left, bonus, total }
}

Then('the points screen offers the scoring help', async () => {
  expect(await points().descriptionOf(POINTS.help)).toBe('Como funciona a pontuação')
})

When('the player opens the scoring help', async () => {
  await points().tap(POINTS.help)
  await help().waitUntilLoaded()
})

Then('the scoring help shows the worked example computed from the game rules', async () => {
  const { rules, base, left, bonus, total } = await expectedExample()
  expect(await help().textOf(HELP.title)).toBe('Como funciona a pontuação')
  expect(await help().descriptionOf(HELP.back)).toBe('Voltar para pontos')
  expect(await help().textOf(HELP.exampleTitle)).toBe('Palavra média · erros: 2 · dicas: 1')
  expect(await help().mergedLine(HELP.exampleBase)).toBe(`Palavra média: +${base}`)
  expect(await help().mergedLine(HELP.exampleChances)).toBe(`Chances que sobraram (${left}) × ${rules.error_bonus}: +${bonus}`)
  expect(await help().mergedLine(HELP.exampleHint)).toBe(`Dicas usadas (1): ${MINUS}${rules.hint_cost}`)
  expect(await help().mergedLine(HELP.exampleTotal)).toBe(`Total de pontos: ${total}`)
})

Then('the scoring help lists its nine sections in order with the numbers from the config', async () => {
  const rules = await SupabaseService.gameRules()
  const base = await SupabaseService.difficultyPoints()
  const milestones = await SupabaseService.select('streak_milestones', 'select=days,bonus&order=days')
  // Bodies whose wording does not depend on the level table (hints/levels: title only).
  const bodies = {
    word: `Cada palavra acertada vale pela dificuldade: fácil ${base.easy}, média ${base.medium}, difícil ${base.hard}.`,
    chances: `Erros permitidos por palavra: ${rules.max_errors}. Cada chance que sobrou vale +${rules.error_bonus}, até +${rules.max_error_bonus}.`,
    daily: `A mesma palavra para todo mundo, uma tentativa por dia. Os pontos dela valem ×${rules.daily_multiplier}.`,
    streak: `Acerte a palavra do dia em dias seguidos e ganhe bônus nos marcos: ${milestones.map((m) => `${m.days} dias +${m.bonus}`).join(' · ')}.`,
    lost: 'Vale 0 pontos. Você nunca perde pontos.',
    practice: 'Sem internet você pode treinar, mas o treino não vale pontos nem conta no ranking.',
    // R5-06 (`T-021` item 5): daily / weekly / monthly periods, all reset at 00:00 Brasília time.
    rankings: 'Diário: pontos de todas as palavras de hoje. Semanal: de segunda a domingo. Mensal: do dia 1º ao fim do mês. Cada um zera às 00:00, horário de Brasília (UTC−3), e mostra onde você ficou.',
  }
  let previous = null
  for (const id of HELP_SECTIONS) {
    await help().scrollUntilVisible(helpTitle(id))
    expect(await help().textOf(helpTitle(id))).toBe(HELP_TITLES[id])
    if (bodies[id]) {
      await help().scrollUntilVisible(helpBody(id))
      expect(await help().textOf(helpBody(id))).toBe(bodies[id])
    }
    // Order: the previous card, when still on screen, sits above this one (we only scroll down).
    if (previous && (await help().count(helpCard(previous))) > 0) {
      expect(await help().top(helpCard(previous))).toBeLessThan(await help().top(helpCard(id)))
    }
    previous = id
  }
})

When('the player goes back from the scoring help', async () => {
  await help().tap(HELP.back)
})

When('the player presses the system back button', async () => {
  await driver.back()
})

Then('the points screen is shown again', async () => {
  await points().waitForVisible(POINTS.title, 10000)
  expect(await points().textOf(POINTS.title)).toBe('Pontos e níveis')
  expect(await points().count(HELP.title)).toBe(0)
})
