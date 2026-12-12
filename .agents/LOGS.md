# LOGS.md — Validation and Delivery Changelog · appium-jogo-forca

> **Write-only:** never read at session start; look up by `Grep` of date, `T`/`A`/`Q`/`S`-NNN or scenario `N.M`. Writing rules in `AGENTS.md` §0.1 `[R-DOC]` and §6.2.

## 1. Validations and increments
> One line per event, most recent first: `- <YYYY-MM-DD> (<session>) · <scenario/identifiers> · request · result`.
- 2026-12-12 (bootstrap) · 1.1, 2.1–2.6, 3.1, 7.1 · operator "ok" · signed off; `@wip` removed from all 9.
- 2026-12-12 (bootstrap) · `Q-001` · app · refused: email test login is `P-06`, planned with R2-01; known-word scenarios wait for it or an operator decision.
- 2026-12-12 (bootstrap) · `S-001` done → `Q-001` · monitor · db delivered QA account + fixed words + `qa_reset_player`; unusable via the app (guest-only R1, no credentials in `env.local.json`) → `Q-001` (dev-only email sign-in hook) opened to the app.
- 2026-12-12 (bootstrap) · 1.1, 2.1–2.6, 3.1, 7.1 · operator ("test what was delivered") · 9 scenarios written `@wip`, each green 2x isolated on the operator's phone (USB, installed dev app, no traceable APK); `S-001` opened to the db.
- 2026-12-12 (bootstrap) · `P0-01` · operator · framework built from `appium-prime-visita-3` (wdio configs, support, `BasePage`, `SupabaseService`, `db:check`); db check green; no device run yet (no AVD, no APK).
- 2026-12-11 (setup) · `.agents/`, `.claude/skills/monitor-pedidos` · — · ACF 2.1.0 installed (QA profile) with the rules of `appium-prime-visita-3` adapted; queues `T-NNN` (received, §6), `Q-NNN` (to the app), `S-NNN` (to the db); stack WDIO + Cucumber.

## 2. Executive Delivery Log (most recent first)
> A delivered item becomes ≤ 3 lines here (date, commit, result, scenarios).

## 3. Historical notes
