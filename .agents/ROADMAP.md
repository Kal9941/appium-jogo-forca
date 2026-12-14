# ROADMAP.md — Status, Backlog, Findings and the T Queue · appium-jogo-forca

> **Updated:** 2026-12-14 · **How to read:** hot up to `<!-- end-hot -->` — §1 status, §2 backlog table, §3 operator decisions, §4 open findings. Cold: §6 `T-NNN` queue (from the app), §8 item bodies. History: `LOGS.md`.

## 1. Status
- **Phase:** running — framework built (`P0-01`, 2026-12-12); scenarios run on the operator's phone over USB with the immutable `T-NNN` APKs in `docs/apk/` since `T-001` (2026-12-13). The dedicated AVD (`P0-02`) is still pending, so `P0-01` stays open by its own criterion (§8).
- **34 scenarios** (1.1 · 2.1–2.7 · 3.1 · 4.1–4.11 · 5.1–5.5 · 6.1–6.3 · 7.1–7.2 · 8.1–8.4) — same source as `PROJECT_CONTEXT.md` §1. Active `@wip`/`@skip`: none (all 34 signed off; 4.10, 4.11, 5.1–5.5, 6.1–6.3, 8.4 on 2026-12-14).
- **Device for now (operator, 2026-12-12):** the operator's phone over **USB** (`DEVICE_UDID=<usb-serial>`), installing the `T-NNN` APK from `docs/apk/` (`[R-APK]`), until the AVD (`P0-02`) exists.
- **Queues** (open or unacknowledged only; closed requests in `LOGS.md` §1): `T-NNN` received (§6): `T-007`, `T-008`, `T-009` passed 2026-12-14 (scenarios signed off) · `T-004` blocked (items 3–4; 1, 2, 5 passed) · `Q-NNN` sent (app §7): none open · `S-NNN` sent (db §6): none open.
- **Last commit:** 2026-12-14, `T-007`..`T-009` (4.10, 4.11, 5.1–5.5, 6.1–6.3, 8.4 signed off; scroll helpers for the scrolling Home).
- **Uncommitted docs (ACF 2.2.0 mirror, 2026-12-14):** `.agents/AGENTS.md` (§0.2 QA block, `[R-QUEUE]`, §6.2/§6.3 cold), `ROADMAP.md`/`LOGS.md` (closed T-001..T-003, T-005, T-006 and A-001/A-002 archived). State: ready to commit with the session's work above; suggested commit: `docs(agents): adopt ACF 2.2.0 (QA profile, request queue archive)`.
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
- **ID:** `T-007`
- **Date / origin:** 2026-12-14 · operator request (APK of the current version; R2 plan 2 nickname + rankings, `[R-APKUPDATE]`), app commit `7944ded`; APK in `docs/apk/MANIFEST.md`
- **What changed:** new nickname dialog (`nickname_` tags, inventory §10.10), Ranking screen (`ranking_`, §10.11) and guest Login dialog (`login_`, §10.12); Home: `home_button_ranking` "Ver ranking" beside `home_button_points` (label now **"Ver pontos"**, was "Ver pontos e níveis"), signed-in footer `home_text_nickname` "Jogando como <apelido>" or `home_button_nickname` "Escolha seu apelido"; Settings: row `settings_button_nickname` / `settings_text_nickname` between the account and "Sair da conta". Home also refreshes quietly when shown again. `@Test` 169.
- **Validate:** (1) QA login (`T-003` extras) → Settings `settings_button_nickname` → `nickname_dialog`: type `ab` → Salvar → `nickname_text_error` "Use 3 a 16 caracteres: letras, números, ponto ou _."; type `kal_9` (taken by another dev account) → `nickname_text_error` "Esse apelido já está em uso."; type a free name (e.g. `qa_suite`) → notice "Apelido salvo.", `settings_text_nickname` shows it; back → Home `home_text_nickname` "Jogando como <name>".
  - (2) Home `home_button_ranking` → `ranking_text_title` "Ranking", `ranking_tab_daily` selected, `ranking_text_caption`, either `ranking_text_empty` or rows `ranking_row_N`, and `ranking_row_me` always visible (`ranking_text_me_detail` "Você ainda não pontuou hoje" when the QA account has no daily win); `ranking_tab_overall` → own row with `ranking_text_me_position`, `ranking_text_me_name` "<name> (você)", `ranking_text_me_detail` "N pts"; switch tabs quickly several times → ends on the last tab tapped with its content (no endless `ranking_loading`).
  - (3) Guest (`qa_guest=true`) → `home_button_ranking` → `login_dialog` ("Entre para jogar a palavra do dia"), `login_button_cancel` closes it. (4) Update any scenario that reads the old "Ver pontos e níveis" text (tag `home_button_points` unchanged). (5) Regression: `T-005` items 1–4 (Settings) and the R1 guest flows if the operator approves.
- **Status:** passed on 2026-12-14: 4.10 green 2x isolated on APK `T-008_20261214-0210.apk` (the `T-007` APK had no "Salvar" button, fixed by `T-008` (a)); 6.1–6.3 green on `T-007` and again under `T-008` item 5; item 4 no change; item 5 regression not run (no approval). History: in triage (APK `T-007_20261214-0143.apk`, SHA-256 checked). Written `@wip`: 4.10 (nickname, item 1), new `6.ranking.feature` 6.1–6.3 (items 2–3); item 4 needs no change (no step reads "Ver pontos e níveis"). Run 1: 6.1, 6.2, 6.3 green;
  - 4.10 red — `NicknameDialog.submit` calls `hideKeyboardIfShown`, whose BACK closes the dialog (dump: back on Settings). **Next:** remove that call (tap "Salvar" with the keyboard open), re-run 4.10 2x and 6.1–6.3 once more, then `[R-SYNC]` (count 23 → 27, inventory 6.x/4.10, routing §14 `6.ranking.feature` exists) and ask the operator about item 5 regression.
- **Ack:** 2026-12-14 (app)
- **ID:** `T-008`
- **Date / origin:** 2026-12-14 · operator request (version numbering `[R-VERSION]`, plan 2 review fixes, nickname "Salvar" fix, Google login retest; `[R-SUITECHECK]`), app commit `7f0d9a4`, version **0.2.0.1** (versionCode 2); APK in `docs/apk/MANIFEST.md` (the block now carries versionName and versionCode)
- **What changed:** (a) **bug fixed: the nickname dialog had no "Salvar" button** in the `T-007` APK (the field was drawn in its place) — very likely the real cause of 4.10 failing, not the keyboard BACK; `nickname_button_confirm` is back beside `nickname_button_cancel`. (b) Settings `settings_text_version` now reads "Salve o Boneco · versão 0.2.0.1" (4 parts; the `app start` log line has `0.2.0.1 (2)`). (c) Ranking: overall own row with a nickname but no position reads "Você ainda não aparece no ranking: tente de novo em instantes"; the daily own row always shows its finish time;
  - the tab survives process death; a guest `JF015` pops only the Ranking. (d) "Apelido salvo." shows right after saving. (e) Home no longer reloads on rotation. No tag added or removed.
- **Validate:** (1) re-run 4.10 on this APK (Salvar present; keyboard handling as you prefer) and close `T-007` with its result. (2) Settings → `settings_text_version` = "Salve o Boneco · versão 0.2.0.1". (3) **QA account nickname:** operator decision 2026-12-14 — the QA account must always use an obvious test nickname (e.g. `qa_teste`), never a real name: it shows in the `dev` ranking next to real players (it is "Klismam" today); set it in 4.10/its setup.
  - (4) **Google login (T-004 items 3–4, without D-34):** guest with 0 pts (`qa_guest=true`) → `home_button_google` → pick the device's Google account → Home without `home_button_google`, notice "Conta conectada.", Settings shows `settings_button_account`; D-34 (guest with points) stays manual, operator decision. Note: this leaves the app signed in to the operator's Google account — fine; do not sign it out at the end. (5) Regression: 6.1–6.3 once.
- **Status:** passed on 2026-12-14: (1) 4.10 green 2x isolated on `T-008_20261214-0210.apk` (`hideKeyboard` already gone from `NicknameDialog.submit`) → `T-007` closed; (2) **8.4 new** green 2x on `T-008` ("Salve o Boneco · versão 0.2.0.1", compared with the installed `versionName`, 4 parts); (3) nickname now `qa_teste_<6 chars>` in 4.10 and the 6.x setup; (4) **4.11 new** (guest 0 pts → device Google account → "Conta conectada.", no Google button after scrolling to the end, Settings account) green 2x on `T-009_20261214-1436.apk` (cumulative); (5) 6.1, 6.2 green 1x;
  - 6.3 failed once on `T-009` (Home scrolls: guest footer below the fold), step scrolls now, green 2x on `T-009`. The `T-009` APK landed mid-run (14:36) and `APK=T-008` picks the newest build covering it, so 6.2/6.3/4.11 ran on 0.3.0.1. The app stays signed in to the device's Google account only until the next scenario's
- **Ack:** 2026-12-14 (app)

- **ID:** `T-009`
- **Date / origin:** 2026-12-14 · app R2 plan 3 word of the day (`[R-SUITECHECK]`, operator asked to send it with an impact analysis), app commits `509a5fd` + `4cb99bc`, version **0.3.0.1** (versionCode 3); APK in `docs/apk/MANIFEST.md`
- **What changed:**
  - (a) **Home word-of-the-day card** `home_card_daily` between the progress card and "Jogar" (one clickable node; children `home_text_daily_title`, `home_text_daily_state`, `home_text_daily_position`, `home_button_daily`, `home_button_daily_retry`): guest = locked "Palavra do dia · pontos em dobro" → `login_dialog`; signed = "Jogar agora" / "Continuar" (N erros restantes) / done "Palavra do dia feita" + "Nº" + "<PALAVRA> · +N pts" / unavailable / retry.
  - (b) **Home now scrolls** (vertical scroll; on a tall screen the buttons still sit at the bottom). (c) Daily game = same Game screen + `game_text_daily_badge` "Palavra do dia · ×2".
  - (d) **Daily Result**: `result_text_daily_badge`, row `result_text_daily_multiplier` "×2" (+ `_label` "Palavra do dia"), `result_text_daily_rank` "Nº" + `result_text_daily_position` "no ranking de hoje…" (lost: "Você não pontuou hoje…"; won without nickname: prompt + `result_button_nickname`, dialog opens once on arrival), `result_button_ranking` "Ver ranking" replaces `result_button_next` (back from Ranking → Home).
  - (e) Card tapped when done → `start_daily` returns the finished game → straight to the daily Result. (f) Settings "versão 0.3.0.1". Tags in app `PROJECT_CONTEXT.md` §10.1, §10.5, §10.6.
- **Impact on existing scenarios (app-side analysis):** **likely** — 1.x, 4.x guest steps and 6.3 read `home_text_guest` / tap `home_button_google` on the guest Home, which is now taller (the card adds ~90 dp): on a short screen or large font they can be below the fold; if a step fails with "not displayed", use `scrollUntilVisible` for those tags. **No change expected** — 6.1 (daily list XOR empty already handled; `dev` has a daily row today: kal_9), 8.x version (reads the installed versionName), Game/Result normal flow (`result_button_next` unchanged for normal games).
  - Please re-run all current scenarios once and report what moved.
- **Validate (new):** with the QA login (after `qa_reset_player`, which also resets the QA daily attempt): (1) Home card `available` — title, state "Uma tentativa. Troca à meia-noite.", `home_button_daily` "Jogar agora". (2) Tap → Game with `game_text_daily_badge`; one wrong letter → back → card "Continuar" + "4 erros restantes" (or N). (3) Finish the daily (win if the suite can, else lose) → daily Result: badge, `result_text_daily_multiplier` "×2" on a win, total = server `breakdown.total`; position line per outcome;
  - `result_button_ranking` → Ranking Diário (QA row when won with nickname `qa_teste`); back → Home card "Palavra do dia feita". (4) Card tapped again → daily Result directly (no keyboard). (5) Guest (`qa_guest=true`): card locked → tap → `login_dialog`; dismiss. (6) Not automatable: day turn at 00:00 BRT (`JF011`).
- **Status:** passed on 2026-12-14 (APK `T-009_20261214-1436.apk`, 0.3.0.1): new `5.daily.feature` 5.1–5.5 (items 1–5), `@wip`, green 2x isolated; item 6 not automatable.
  - The daily is finished by **losing** (random word, db D-20): lost Result badge, "0", "Você não pontuou hoje…", "Ver ranking" → Diário → back → card "Palavra do dia feita"; server state checked with `daily_status`.
  - Regression (operator: only the impacted ones, not all 29): 1.1, 4.3, 4.4, 4.7, 4.9, 6.3 failed on `home_text_guest` below the fold → `HomePage.guestText()` scrolls to it; 4.5's "no guest footer" now scrolls to the end first (was vacuous); all 7 (+4.11) green 1x.
- **Ack:** 2026-12-14 (app)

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
