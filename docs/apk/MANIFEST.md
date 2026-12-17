# Test APK manifest

> Written by app-jogo-forca scripts/publish-apk.sh; one block per APK, newest last.

## T-001_20261213-1922.apk
- Commit: cfe7925 · Built: 2026-12-13 19:22 · Flavor: devDebug · versionName 0.1.0
- Requests: T-001
- Changes since previous APK:
  - first APK
- SHA-256: 29c422067de761d65e17e0ba10092c8ef53e6cfe9a4edfdf1e57fa7e82b475a4

## T-003_20261213-2048.apk
- Commit: cea9eea · Built: 2026-12-13 20:48 · Flavor: devDebug · versionName 0.1.0
- Requests: T-003
- Changes since previous APK:
  - cea9eea feat(auth): add dev QA login and Google account session rules
  - 6c94945 docs(spec): approve R2 accounts and rankings design
  - 5c7ad67 docs(roadmap): move Play publication to R5, the last release
  - c869030 docs(agents): close R1 with T-001 passed and add the APK-per-update rule
- SHA-256: aba016f119323693023e074813483206bbedc776a6bd5d916a9258d054ae2031

## T-004_20261213-2108.apk
- Commit: 24fa810 · Built: 2026-12-13 21:08 · Flavor: devDebug · versionName 0.1.0
- Requests: T-004
- Changes since previous APK:
  - 24fa810 feat(auth): add Google sign-in, account switch and sign-out UI
  - f1371d8 docs(roadmap): record T-003 QA login request and its APK
- SHA-256: 9ca35c200bfb3ca0bbac649371afd5a9c5c1cb1d69b7db942a8815af9496e3ce

## T-005_20261214-0020.apk
- Commit: 1b48c60 · Built: 2026-12-14 00:20 · Flavor: devDebug · versionName 0.1.0
- Requests: T-005
- Changes since previous APK:
  - 1b48c60 feat(settings): add settings screen with dark mode, Google account and sign-out
  - 001d73e docs(roadmap): record T-004 Google UI request and its APK
- SHA-256: b562d4f5f734ed6e2c37861410ba1817d3cd1d4c2a3a54b3a36feb390bb7856a

## T-006_20261214-0023.apk
- Commit: 89a636a · Built: 2026-12-14 00:23 · Flavor: devDebug · versionName 0.1.0
- Requests: T-006
- Changes since previous APK:
  - 89a636a feat(auth): log why the Google sheet closed without a credential
  - c03d3e1 docs(roadmap): record T-005 settings request and its APK
- SHA-256: 3b79894abb94f987ab28ac5f567c8e6c762194d1c0d23ca792e48b64149d61c9

## T-007_20261214-0143.apk
- Commit: 7944ded · Built: 2026-12-14 01:43 · Flavor: devDebug · versionName 0.1.0
- Requests: T-007
- Changes since previous APK:
  - 7944ded fix(ranking): drop stale tab loads and keep Home on quiet refresh; close R2 nickname and rankings
  - 2b69ac3 feat(ranking): add ranking screen with daily and overall tabs and login dialog
  - 91d46d5 feat(nickname): add nickname dialog in Settings and Home footer
  - e3cec5d feat(ranking): add get_ranking repository, display mapping and loader
  - a65f8d0 feat(nickname): add nickname rules, editor and set_nickname call
  - 55f6e68 docs(plan): add R2 plan 2 nickname and rankings; close R2-01
  - 4eccf8a feat(ui): show notices at the top of the screen
  - 94ca67b fix(auth): pick the Google account once when it already has a user
  - 5de678f feat(diagnostics): add Firebase Crashlytics
  - 0793c29 feat(diagnostics): log app events, keep a dev history file and record crashes
  - 4c1ebde docs(roadmap): record T-006 credential log request and its APK
- SHA-256: 94f9e9d69461a8351ce78a8cda16086db0cb2f72516e29b6ba8b2044af0c4cd9

## T-008_20261214-0210.apk
- Commit: 7f0d9a4 · Built: 2026-12-14 02:11 · Flavor: devDebug · versionName 0.2.0.1 · versionCode 2
- Requests: T-008
- Changes since previous APK:
  - 7f0d9a4 feat(version): add 4-part version numbering and fix plan 2 review minors
  - 6653e38 docs(agents): require commit approval and suite check before changes
- SHA-256: 3a563fd47a9b16190a195ea384adc39144c283c246997ed5a1093222d399fbc0

## T-009_20261214-1436.apk
- Commit: 4cb99bc · Built: 2026-12-14 14:36 · Flavor: devDebug · versionName 0.3.0.1 · versionCode 3
- Requests: T-009
- Changes since previous APK:
  - 4cb99bc docs(roadmap): point R2 plan 3 records at 509a5fd and add word-of-the-day polish backlog
  - 509a5fd feat(daily): add word of the day card, daily game and daily result
- SHA-256: 9c61296198b5fb00605c0ab23e0c3d3e7c96834116f634d1589d5c9cf5094767

## T-010_20261214-1917.apk
- Commit: 0fc89c6+dirty · Built: 2026-12-14 19:17 · Flavor: devDebug · versionName 0.3.1.1 · versionCode 4
- Requests: T-010
- Changes since previous APK:
  - 0fc89c6 chore(skills): request-monitor reads pt-BR queues (ACF 2.3.1)
  - 8daf2f7 docs(agents): adopt ACF 2.3.0 rules and the request-monitor skill
  - 1ea2ce8 docs(agents): add Git Bash adb path and single-pop navigation lessons
  - 50e8169 docs(agents): adopt ACF 2.2.0 (profile rules, request queue archive, LOGS lint)
- SHA-256: 4451a739ce734861090a966d4f19a35daaa3a40846ac15a0a1d6125f99ce4dad

## T-011_20261214-2030.apk
- Commit: 2bc30fe+dirty · Built: 2026-12-14 20:30 · Flavor: devDebug · versionName 0.4.0.1 · versionCode 5
- Requests: T-011
- Changes since previous APK:
  - 2bc30fe docs(roadmap): point R2-05 records at 92151d8
  - 92151d8 fix(daily): polish the word of the day (R2-05)
- SHA-256: ed158cfb6e701b049fd0c2266d81c88e8ecf15e59d7bcbf932074a18a85a0299

## T-012_20261214-2133.apk
- Commit: 944b6fd+dirty · Built: 2026-12-14 21:33 · Flavor: devDebug · versionName 0.4.0.2 · versionCode 6
- Requests: T-012
- Changes since previous APK:
  - 944b6fd feat(practice): offline practice from the no-connection screen (R3-01)
- SHA-256: 777142617bbf08816b7017ad1a5c5b01d7cd4da4f5317f31c7b83a35f350cdaa

## T-013_20261214-2309.apk
- Commit: 5c27609+dirty · Built: 2026-12-14 23:09 · Flavor: devDebug · versionName 0.5.0.1 · versionCode 7
- Requests: T-013
- Changes since previous APK:
  - 5c27609 feat(engagement): streak and weekly ranking, app side (R4-01)
  - af82a9f feat(practice): adopt the db's 150-word practice pack (B-007)
- SHA-256: d4f323bc95a3e07061eaae6319359ede78770f43cf3e479877ff0b9edb951d52

## T-014_20261215-0130.apk
- Commit: 2a0d131+dirty · Built: 2026-12-15 01:30 · Flavor: devDebug · versionName 0.5.1.1 · versionCode 8
- Requests: T-014
- Changes since previous APK:
  - 2a0d131 docs(roadmap): R4-01 committed 5c27609, B-008 done, T-013 open
- SHA-256: eebc00868ae227de02d63c42d7643a24a0884888deb67c8a465b352c7da98a66

## T-016_20261217-2017.apk
- Commit: a0cc129+dirty · Built: 2026-12-17 20:17 · Flavor: devDebug · versionName 0.6.0.1 · versionCode 9
- Requests: T-016
- Changes since previous APK:
  - a0cc129 docs(roadmap): F-010 adopted, T-015 opened, R5-02 mockups approved
  - 7d5905e docs(roadmap): open R5 improvements, move the Play launch to R6
  - 8f621a6 docs(spec): R5 improvements design (nickname filter, daily reminder, email login)
  - 0b42081 docs(roadmap): record D-37 minimum app version and D-38 backward-compatible prod contract
  - d86553d docs: record T-013 and T-014 suite passes; refresh status counts
  - 9c2d6e7 fix(practice,ranking): deferred review minors; close R3 and R4
- SHA-256: 0b3e2ce08b5af702c62157329a80b3cb91d9d19e60941dbe74d513b50bc10ccc

## T-016_20261217-2036.apk
- Commit: a0cc129+dirty · Built: 2026-12-17 20:36 · Flavor: devDebug · versionName 0.6.0.1 · versionCode 9
- Requests: T-016
- Changes since previous APK:
  - (no new commits)
- SHA-256: 94da288a70837175c3b2f25e8025be9ceed99ff1397e80c04707c209870d8366
