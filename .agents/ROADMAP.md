# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-jogo-forca

> **Updated:** 2026-12-15 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** running — framework built (`P0-01`, 2026-12-12); scenarios run on the operator's phone over USB with the immutable `T-NNN` APKs in `docs/apk/` since `T-001` (2026-12-13). The dedicated AVD (`P0-02`) is still pending, so `P0-01` stays open by its own criterion (§8).
- **44 scenarios** (1.1 · 2.1–2.7 · 3.1 · 4.1–4.12 · 5.1–5.8 · 6.1–6.4 · 7.1–7.7 · 8.1–8.4) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none (all 44 signed off; 4.12 on 2026-12-17). 7.3 red on purpose on the Samsung A25 (`A-003`).
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`), installing the `T-NNN` APK from `docs/apk/` (`[R-APK]`), until the AVD (`P0-02`) exists.
- **Queues** (open or unacknowledged only; closed requests in `LOGS.md` §1): `T-NNN` received (§6): `T-013` passed, final Ack 2026-12-17 (to archive) · `T-015` passed 2026-12-17 (Ack pending) · `T-016` in triage · `T-004` blocked (items 3–4; 1, 2, 5 passed) · `Q-NNN` sent (app §7): `Q-003` open (`A-003`, hint card cut on short screens) · `S-NNN` sent (db §6): `S-003` done 2026-12-15, acknowledged.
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
| P2-02 | Appium showcase gaps (portfolio) | CI on an emulator, W3C Actions, background, parallel/cloud (failure video + logcat and the published Allure report done 2026-12-17; rotation and text input already in 6.x/4.10) | §8 |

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
- **A-003** · 2026-12-17 · `7.offline.feature › 7.3` (regression on the new Samsung A25, 1080×2340) · app layout · on the practice game the content area ends right above the keyboard (`ScrollView` bounds `[45,390][1035,1533]`): with 3 free hints the 3rd hint is cut in half and "Sem mais dicas" (`game_text_hint_none`) is outside the tree; two scroll gestures inside the area (bounded by `game_text_category` → `game_card_hint`) did not move the content
  - evidence `tests/reports/fix-73-run2/` (page-source, screenshot, video), APK `T-014_20261215-0130.apk` · `Q-003` · open — 7.3 red on purpose (operator, 2026-12-17: report it as an app bug, no manual check)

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
- **Ack:** 2026-12-17 (app: final pass accepted, milestone row covered by `S-003`); earlier 2026-12-15 (app: partial accepted; (1)–(2) wait for `S-003`; the operator's phone showed "Sequência de 1 dia" on the done card and the Semanal tab, 2026-12-14)

- **ID:** `T-015`
- **Date / origin:** 2026-12-17 · app `R5-01` nickname filter (operator decision D-40); db `F-010` on `dev` (`20261217225319_f010_nickname_filter.sql`). **No new APK:** the app did not change — keep `T-014_20261215-0130.apk` (0.5.1.1).
- **What changed:** only the db filter behind `set_nickname`. Same error `JF014` → same dialog error "Esse apelido não é permitido. Escolha outro." (`nickname_text_error`, dialog stays open). New: digit spellings (`0→o 1→i 3→e 4→a 5→s 7→t`), repeated letters (`porrrra`), English terms, slurs; short terms only as the whole nickname.
- **Impact on existing scenarios (grep of features/steps):**
  - 4.10 (`4.account.feature:81`, `4.account.steps.js:275–297`): "ab" (format), taken and free names unchanged. `freeNickname()` = `qa_teste_` + 6 base36 chars: after the digit map a random suffix could, rarely, form a blocked term → a refused "free" name would fail 4.10. If it ever happens, retry with a new suffix in the step (suggestion) and report the name.
  - No other scenario submits a nickname; ranking rows (6.x) unchanged.
- **Validate:**
  - (1) New scenario (QA login, Settings → `settings_button_nickname`): submit `p0rr4`, then `porrrra`, then `p.o.r.r.a` → each time the not-allowed error and the dialog stays open; then a free name saves (notice).
  - (2) A false-hit guard: an ordinary nickname such as `Marcos_qa` or `ana.paula` saves when free (the db's pgTAP covers the full list).
  - (3) Regression: 4.10.
  - Known false hit kept by the db on purpose: `aviador` (contains `viado`); do not use it as a free name.
- **Status:** passed on 2026-12-17 (APK `T-014_20261215-0130.apk`, 0.5.1.1, SHA-256 checked, pinned with the new `APK=<file name>`; Samsung A25 over USB):
  - (1)–(2) new 4.12 `@wip` green 2x isolated — `p0rr4`, `porrrra`, `p.o.r.r.a` refused (`rpc set_nickname -> contract JF014`), dialog open; `qa.ana.paula.<3>` saved (no false hit); also green 2x on `T-016_20261217-2017.apk`.
  - (3) 4.10 green 1x isolated (it failed in the 2026-12-17 regression on a phone network timeout, `rpc set_nickname -> offline (10049 ms)`; the db answers `set_nickname` in 190–830 ms).
  - Not validated by the suite: the full blocked list (db pgTAP). Suite fix: the saved-nickname read in Settings now polls one value (stale element on 0.5.1.1).
- **Ack:** 2026-12-17 (app: R5-01 closed; `LOGS.md` §2)

- **ID:** `T-016`
- **Date / origin:** 2026-12-17 · app `R5-02` daily-word reminder (operator decision D-41; mockups 32–34, canvas page "R5 · melhorias"), version **0.6.0.1** (versionCode 9); APK `docs/apk/T-016_*.apk` (see `MANIFEST.md`). **Heads-up:** the app session installed 0.6.0.1 on the Samsung A25 at 20:15 (no suite process was running); reinstall `T-014_20261215-0130.apk` before any `T-015` run, as `apk.js` does.
- **What changed:**
  - Settings, **logged-in accounts only**: new section `settings_text_section_notify` "NOTIFICAÇÕES" between Aparência and Conta, row `settings_row_notify` (carries `checked`, like `settings_row_dark`) + `settings_text_notify` "Avisar da palavra do dia", hint "Todo dia às 9h, se você ainda não jogou" (on) / "Desligado" (off), `settings_switch_notify` visual only. Guests: no section (checked on the phone: guest dump has no `settings_*notify*`). The dark row keeps its tags.
  - Row checked = setting on (default) **and** Android allows notifications. Turning it on without permission → Android 13+ system prompt; after a permanent denial → the app's notification settings screen.
  - 9:00 notification (WorkManager): title "Palavra do dia", text "A palavra do dia já está esperando por você."; only for a logged-in account whose daily is not done (`in_progress` still reminds; offline still reminds); tap opens Home.
  - Android 13+: the permission prompt appears **once**, back on Home after the first finished word of the day (also once per install if asked from Settings first).
  - Dev launch extra **`qa_notify=true`** (`am start … --es qa_notify true`, no task restart) runs the 9:00 check at once; Logcat `Forca`: `reminder shown daily` or `reminder skipped <disabled|no_permission|guest|played>`.
- **Impact on existing scenarios (grep of features/steps/pages):**
  - 4.5–4.8, 4.10, 4.12 (`SettingsPage.js`, `4.account.steps.js:273–327`): for a logged-in account Settings is ~100 dp taller (new section above Conta); `settings_button_logout`, `settings_button_nickname` and `settings_text_version` may now be below the fold on a shorter screen → `scrollUntilVisible` before tapping/reading if they fail to appear. On the A25 (2340 px tall) they likely stay visible.
  - 5.x daily scenarios: after the **first** finished daily on a fresh install (Android 13+), returning to Home opens the system permission dialog once → a step that expects Home right after the daily Result may be blocked by it; grant it with `pm grant com.kal9941.forca.dev android.permission.POST_NOTIFICATIONS` in a Before hook, or tap "Permitir"/"Não permitir" once.
  - 8.1–8.4 (guest Settings): unchanged expected (no section for guests).
- **Validate:**
  - (1) QA login → Settings: section and row visible, row `checked` after granting the permission; toggle off → hint "Desligado", relaunch keeps it off; toggle on again.
  - (2) Guest → Settings: no `settings_*notify*` tags.
  - (3) QA account with today's daily not played, permission granted: `am start … --es qa_notify true` → notification "Palavra do dia" in the shade (`dumpsys notification` or the shade dump) and log `reminder shown daily`; tap opens Home.
  - (4) After the QA account finishes today's daily: `qa_notify=true` → no notification, log `reminder skipped played`.
  - (5) Fresh install (Android 13+), first daily finished → back on Home the system prompt appears once; a second daily day does not show it again.
  - (6) Regression: 4.x, 5.x, 8.x.
  - Checked by the app session on the A25: install, guest Settings without the section, `qa_notify` → `skipped no_permission`, then (permission granted by `pm grant`) `skipped guest`; permission revoked again afterwards. The logged-in path is covered by unit tests only (281 green).
- **Update (app, 2026-12-17 20:36) — use `T-016_20261217-2036.apk`** (same 0.6.0.1 / code 9; `T-016_20261217-2017.apk` is superseded). Fixes from the app's final review, 294 unit tests green:
  - Offline at 9:00 with an expired token, the account is no longer taken for a guest (the saved session decides), so the reminder still shows and is not cancelled; an unknown session leaves the schedule alone.
  - Each run is aimed at 9:00 again (one-time work that schedules the next one), so delays no longer pile up; Logcat adds `reminder scheduled next <min> min` after each 9:00 run (not after a `qa_notify` run).
  - The after-daily permission prompt is shown only to a **logged-in account** with the reminder on; a guest finishing the daily gets no prompt (it waits for a login). Item (5) therefore needs the QA account, not a guest.
  - Send `qa_notify=true` in its **own** launch, after the QA login launch has settled: in the same launch the check may read the session before the QA login applies.
  - Known, by design: dismissing the Android prompt without answering counts as asked, so the next tap on the row opens the app's notification settings; turning off the "Palavra do dia" channel in system settings is not reflected in the row.
- **Status:** in triage (2026-12-17) — APK `T-016_20261217-2017.apk` present; route: Settings section (1)–(2) → `8.settings.feature`/`4.account.feature`, reminder `qa_notify` (3)–(4) → `5.daily.feature`, permission prompt (5) → `5.daily.feature`; new scenarios `@wip` after the T-015 runs; (6) regression 4.x/5.x/8.x on this APK.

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
2. ~~Allure report published~~ — done 2026-12-17: `npm run report:publish` (`scripts/publish-report.mjs`) → branch `gh-pages` → https://kal9941.github.io/appium-jogo-forca/ (badge + link in the README); text only (operator: no screenshots/videos in public), privacy gate (e-mail, JWT, `env.local.json` values), trends carried over; first publication = the 2026-12-17 regression on `T-014` (36 passed, 7 failed, as run).
3. W3C Actions (`performActions`): long press, drag, multi-touch where the app has them.
4. ~~Failure evidence~~ — done 2026-12-17 (`tests/support/evidence.js`): every scenario recorded, video + `logcat -s Forca` since the scenario start kept and attached to Allure on failure; validated on the Samsung A25 (1.1 green, a throwaway failing scenario left `.mp4`, `.logcat.txt` and both Allure attachments).
5. `mobile: backgroundApp` (game resumes); orientation change already covered by 6.x (`setOrientation`).
6. ~~Text input~~ — already covered by the nickname 4.10 (`BasePage.type` → `setValue`).
7. Parallel / cloud devices (BrowserStack or Sauce Labs) — differentiator, has cost.
- Out on purpose: iOS (Android-only app), WebView/hybrid contexts (the app has none).
