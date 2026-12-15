# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-jogo-forca

> **Updated:** 2026-12-15 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** running — framework built (`P0-01`, 2026-12-12); scenarios run on the operator's phone over USB with the immutable `T-NNN` APKs in `docs/apk/` since `T-001` (2026-12-13). The dedicated AVD (`P0-02`) is still pending, so `P0-01` stays open by its own criterion (§8).
- **43 scenarios** (1.1 · 2.1–2.7 · 3.1 · 4.1–4.11 · 5.1–5.8 · 6.1–6.4 · 7.1–7.7 · 8.1–8.4) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none (all 43 signed off; 7.7 on 2026-12-15).
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`), installing the `T-NNN` APK from `docs/apk/` (`[R-APK]`), until the AVD (`P0-02`) exists.
- **Queues** (open or unacknowledged only; closed requests in `LOGS.md` §1): `T-NNN` received (§6): `T-013` passed 2026-12-15 (app Ack was on the partial result; final Ack pending) · `T-004` blocked (items 3–4; 1, 2, 5 passed) · `Q-NNN` sent (app §7): none open · `S-NNN` sent (db §6): `S-003` done 2026-12-15, acknowledged.
- **Last commit:** 2026-12-15, `T-014` (7.7 new; 7.6 text and validated-network wait; spaced free hints).
- **Repository:** branch `master`, first commit 2026-12-12 (framework + 9 scenarios + README); remote `origin` = github.com/Kal9941/appium-jogo-forca (public).

---

## 2. Backlog
> ID prefix = priority (`P0` stability/infra · `P1` coverage · `P2` improvements). Body in §8. A delivered item becomes ≤ 3 lines in `LOGS.md` §2.

| ID | Item | Summary | Detail |
|---|---|---|---|
| P0-01 | Framework bootstrap | Built 2026-12-12; pending the first live run on the AVD with a real APK | §8 |
| P0-02 | Dedicated AVD | Emulator with BRT timezone and DNS; port 4723 | §8 |
| P0-03 | Test data request | `S-001` usable since 2026-12-13 (QA login `T-003`, credentials in `env.local.json`); `S-002` raised anon sign-ins | §8 |
| P1-01 | R1 coverage | 11 scenarios signed off (2.7/7.2 from `T-001`); win/score/level up/accent now reachable via QA login — not written (needs a request) | §8 |
| P1-02 | R2 coverage | dev QA login, account/sign-out, Google cancel 4.1–4.9 and Settings 8.1–8.3 signed off; nickname 4.10, Google sign-in 4.11, rankings 6.1–6.3, version 8.4, word of the day 5.1–5.5 signed off; D-34 manual; account deletion | §8 |
| P1-03 | R3 coverage | No-connection screen, offline practice | §8 |
| P2-01 | Inventory generator | `npm run inventory` → `PROJECT_CONTEXT.md` §6 and README coverage | §8 |
| P2-02 | Appium showcase gaps (portfolio) | CI on an emulator, published Allure, W3C Actions, failure video + logcat, background/rotation, text input, parallel/cloud | §8 |

---

## 3. Operator decisions
- 2026-12-14 (`T-008`): the QA account always uses an obvious test nickname (`qa_teste_<6>`, `freeNickname`), never a real name — it shows in the `dev` ranking; Google link of a guest **with** points (D-34) stays manual; 4.11 may leave the app signed in to the device's Google account (the next scenario's reset clears it).
- 2026-12-13: `[R-SCOPE]` — test only what the app (`T-NNN`) or the operator requests; regression (whole suite) only with the operator's express approval.
- 2026-12-12: after `Q-001` was refused, wait for the app's R2-01 (`P-06` email test login) for the known-word scenarios (win, score, level up, accents); no workaround, no non-deterministic win scenario.
- 2026-12-12: test only what the app already delivered (R1); run on the operator's phone over USB until the AVD exists.
- 2026-12-11: stack WebdriverIO + Cucumber (JS); English docs/commits without AI attribution; `master` + push on commit; queues `T` (received), `Q` (to the app), `S` (to the db); no mocks.

---

## 4. Open findings (app/db bugs seen by the suite) `[R-FINDING]`
> Format: `- **A-NNN** · date · scenario (T-NNN) · kind · description · evidence · request (Q/S-NNN) · status`.
- (none open — closed findings: `LOGS.md` §1)

---

<!-- end-hot -->

# On-demand sections (cold) — original numbering preserved

## 6. Queue of test requests from the app (`T-NNN`) — open entry for the app's session
> **Purpose:** the only place where the `app-jogo-forca` session asks this suite for a **test** — "I changed X, validate it". The app checks only what the build proves and opens a `T-NNN` here for anything that needs live validation, with the APK in `docs/apk/` (`AGENTS.md` `[R-APK]`).
> **Who writes here:** the app's session opens the item; this session triages and writes status/result; a closed item leaves after the app's `Ack` (`AGENTS.md` `[R-QUEUE]`) and becomes 1 line in `LOGS.md` §1.
> **Format (one block per item):**
> - **ID:** `T-NNN` sequential, never reused.
> - **Date / origin:** `YYYY-MM-DD`, the `Q-NNN`/commit of the app that motivated it.
> - **What changed:** one line (screen, RPC, new/renamed tag — inventory in `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10).
> - **Validate:** expected behavior — existing scenario to run (`<group>.<index>`) or new scenario to create.
> - **Status (this session):** `open` → `in triage` → `running` → `passed on YYYY-MM-DD (scenario N.M, APK …)` | `failed: A-NNN` | `blocked: reason`.

### Requests
- **ID:** `T-004`
- **Date / origin:** 2026-12-13 · app R2 plan 1 Task 3 (D-05/D-19/D-34, `[R-APKUPDATE]`), commit `24fa810`
- **What changed:** Google sign-in and account UI.
  - Guest Home: `home_button_google` "Entrar com Google" (after the first load; `home_button_google_loading` while busy) → Credential Manager "Sign in with Google" sheet (system UI, `com.google.android.gms`).
  - Signed-in Home: `home_text_account` "Jogando com sua conta Google" replaces `home_text_guest`, no Google button.
  - D-34 dialog `account_dialog` (`account_text_title`, `account_text_body` "…descarta o progresso deste convidado (N pts)…", `account_button_confirm` "Entrar e descartar", `account_button_cancel` "Cancelar", stacked).
  - Points when signed in (QA or Google): `points_card_account`, `points_image_account`, `points_text_account_name` "Sua conta", `points_text_account_state` "Conta Google conectada", `points_button_logout` "Sair da conta" → `logout_dialog` (`logout_button_confirm` "Sair", `logout_button_cancel` "Ficar").
  - Tags in `app-jogo-forca/.agents/PROJECT_CONTEXT.md` §10.1, §10.2, §10.8.
  - No tag renamed.
  - APK: `docs/apk/` (see `MANIFEST.md`).
- **Validate:** (1) QA login (`T-003` extras) → Home `home_text_account`, no `home_button_google`; Points shows the account card and `points_button_logout`.
  - (2) `points_button_logout` → `logout_dialog`; "Ficar" keeps the account; "Sair" → Home as a fresh guest (`home_text_guest`, `home_button_google`, 0 pts) + notice "Você saiu da conta.".
  - (3) Google link: guest with points (play one word) → `home_button_google` → pick the device's Google account in the system sheet (the account must be a test user of the app's OAuth consent screen) → notice "Conta conectada.", same points, `home_text_account`.
  - (4) D-34: sign out → as the new guest play one word → `home_button_google` with the same Google account → `account_dialog` with the guest's points in the body; `account_button_cancel` keeps the guest; repeat → `account_button_confirm` → the Google account's points return.
  - (5) If allowed by the device: no network → "Sair" → offline notice, still signed in. If the sheet does not open or errors, report the Logcat line `Forca: google credential -> <Exception> (<type>)` (Android OAuth client/SHA-1 or test-user setup).
- **Status:** blocked: items 3–4 (Google link, D-34) — need a Google test user on the device and a deterministic way to give a guest points (a guest earns points only by winning a random word; operator decision 2026-12-12: no non-deterministic win); operator chose to keep them manual for now; 2026-12-14: the operator will align the Google login setup with the app and then request the test. Items 1, 2, 5 passed on 2026-12-13 (APK `T-004_20261213-2108.apk`, SHA-256 checked; 4.5–4.8 new, `@wip`, green 2x isolated).
  - 2026-12-14: item 3 for a guest with 0 pts is covered by 4.11 (`T-008` item 4); items 3–4 with guest points (D-34) stay manual (operator, §3).
- **ID:** `T-013`
- **Date / origin:** 2026-12-14 · app `R4-01` engagement (operator), version **0.5.0.1** (versionCode 7), commit `5c27609`; db `F-009` on `dev`; APK `docs/apk/T-013_20261214-2309.apk`.
- **What changed:**
  - Home word-of-the-day card: `home_text_daily_streak` "Sequência de N dias" (available, in progress, won-done; only when the streak > 0) and, on the available card, `home_text_daily_streak_next` "Acerte hoje e ganhe +B no Mº dia.".
  - Daily Result (win): at a milestone (3, 7, 15, 30, then every 30) the row `result_text_streak` (+ `_label`) "Sequência de N dias" · "+B", outside the ×2 and **inside** `result_text_total`; `result_text_streak_next` "Próximo bônus aos M dias: +B. Errar ou pular um dia zera a sequência.".
  - Ranking: tab `ranking_tab_weekly` "Semanal" between Diário and Geral (points since Monday 00:00 BRT); own row without a game this week: "Você ainda não pontuou nesta semana.".
- **Impact on existing scenarios (grep of features/steps):**
  - 6.x tabs (`6.ranking.steps.js:42–89`) and 5.x (`5.daily.steps.js:119–120`) select tabs by tag: unchanged expected; the tab row now has 3 tabs.
  - Daily win totals: a QA account whose won-daily streak reaches 3 gets +10 in `result_text_total`; any step asserting an exact daily win total must account for `result_text_streak`.
- **Validate:**
  - (1) Logged-in QA account with a won daily yesterday: card shows `home_text_daily_streak` with the count and `home_text_daily_streak_next`. Guest: neither.
  - (2) Win today's daily: Result shows `result_text_streak_next`; `result_text_streak` only at a milestone (if not reachable in the suite, say so).
  - (3) Lose a daily: no streak row, no next line; next day the card has no streak.
  - (4) Ranking → Semanal: caption, rows with points, own row; an account with no game this week sees "Você ainda não pontuou nesta semana.". Rotation keeps the tab.
  - (5) Regression: 5.x, 6.x.
  - Not checked on the operator's phone (device disconnected); unit tests 252 green.
- **Status:** passed on 2026-12-15 (APK `T-013_20261214-2309.apk`, 0.5.0.1): new 5.7, 5.8, 6.4 and streak checks in 5.1/5.3/5.5, `@wip`, green 2x isolated; regression 6.1–6.3, 5.2 green 1x (5.4, 5.6 green 2x for `T-010` on this APK).
  - (4) 6.4: tabs Diário < Semanal < Geral by position, weekly caption, rows XOR "Ninguém pontuou nesta semana ainda." from `get_ranking('weekly')`, own row "Você ainda não pontuou nesta semana." (QA games reset); landscape and back keeps Semanal.
  - (3) partly: lost daily → no `result_text_streak`/`_next` (5.3), done card without streak (5.3), `daily_status.streak` 0; "next day no streak" needs the day turn (not automatable). Guest card: neither line (5.5); QA with streak 0: neither line (5.1).
  - (1) and (2) after db `S-003` (`qa_seed_streak`, QA daily word PORTA-RETRATO): 5.7 streak 2 → card "Sequência de 2 dias" + "Acerte hoje e ganhe +10 no 3º dia."; 5.8 win → ×2, "Sequência de 3 dias" · "+10" inside the total (= `daily_status.points` = (base + bonus) × 2 + 10), next line "aos 7 dias", done card streak 3 without the next line, position "Nº".
  - Milestones 7/15/30/60 checked by the db's pgTAP only.
- **Ack:** 2026-12-15 (app: partial accepted; (1)–(2) wait for `S-003`; the operator's phone showed "Sequência de 1 dia" on the done card and the Semanal tab, 2026-12-14)

## 8. Backlog item details

#### P0-01 Framework bootstrap
- WebdriverIO + `@wdio/cucumber-framework`, Appium 2 + UiAutomator2; `BasePage.byTag`; `errorHandler` with categories (`PROJECT_CONTEXT.md` §7); app reset per scenario; reports per `SESSION_LABEL`; `env.json` + `env.local.json`; docs lint script.
- 2026-12-12: built (WDIO 10, Appium 3.9 + UiAutomator2 8.7, ported from `appium-prime-visita-3`); `npm run db:check` green; 9 scenarios green 2x on the operator's phone (USB, installed app). **Done when:** a scenario runs green 2x on the AVD with a `docs/apk/` APK (then → `LOGS.md` §2). Not yet: HTML report and `npm run inventory` (`P2-01`). 2026-12-13/14: APK contract exercised on the phone (`T-001`…`T-006` APKs, SHA-256 checked, install in `onPrepare`); still pending on the AVD.

#### P0-02 Dedicated AVD
- `-timezone America/Sao_Paulo -dns-server 8.8.8.8,1.1.1.1`; the app's session never installs here.

#### P0-03 Test data request
- Open `S-NNN` in `bd-jogo-forca/.agents/ROADMAP.md` §6 once the db has the `words` table: fixed words per difficulty/category (with accents, hyphen, space), test accounts (guest and Google-linked strategy, app `P-06`).

#### P1-01 R1 coverage
- Game: correct/wrong letter, accented reveal (C → Ç), 5 errors → loss, hints cost, category visible, resume after app kill; points and level thresholds.

#### P1-02 R2 coverage
- Login and guest linking, nickname rules, daily word once per day and turn at 00:00 BRT (`@clock`), daily/overall ranking, account deletion.

#### P1-03 R3 coverage
- No-connection screen with retry; offline practice without score.

#### P2-01 Inventory generator
- Generates §6 and README coverage from the `.feature` files.

#### P2-02 Appium showcase gaps (portfolio)
- Operator, 2026-12-14: the suite also shows recruiters Appium skills; resume later, in this order. Infra first (no new scenario), then real app behavior only (`[R-SCOPE]`: each scenario still needs an operator or `T-NNN` request).
1. CI: GitHub Actions job on an Android emulator (depends on `P0-02`), badge in the README.
2. Allure report published (GitHub Pages), linked in the README.
3. W3C Actions (`performActions`): long press, drag, multi-touch where the app has them.
4. Failure evidence: `startRecordingScreen` video + `logcat -s Forca` attached to the report.
5. `mobile: backgroundApp` (game resumes) and orientation change (state kept).
6. Text input in a Compose field (`setValue`), arriving with the R2 nickname.
7. Parallel / cloud devices (BrowserStack or Sauce Labs) — differentiator, has cost.
- Out on purpose: iOS (Android-only app), WebView/hybrid contexts (the app has none).
