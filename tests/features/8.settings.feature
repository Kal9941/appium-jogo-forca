Feature: Settings
  The settings screen behind the gear on Home (app R2, `T-005`): dark mode saved on the device and the
  account section (guest → Google sign-in; signed in → account and sign-out, covered in `4.account.feature`).

  Scenario: 8.1 A guest sees the settings screen with dark mode off and the Google sign-in
    Given the app is open on the home screen
    When the player opens the settings screen
    Then the settings screen shows dark mode off and the guest account section
    When the player goes back from the settings screen
    Then the home screen is shown again

  Scenario: 8.2 Turning dark mode on applies at once and survives an app restart
    Given the app is open on the home screen
    And the player opens the settings screen
    When the player toggles dark mode
    Then dark mode is on
    When the app is killed and reopened and the player opens the settings screen
    Then dark mode is on
    When the player toggles dark mode
    Then dark mode is off

  Scenario: 8.3 Dismissing the Google sheet from the settings screen keeps the guest and logs the cancel
    Given the app is open on the home screen
    And the player opens the settings screen
    When the player opens the Google sign-in from the settings screen and dismisses it
    Then the settings screen still shows the guest account section with no notice
    And the app logged the Google sheet cancel

  Scenario: 8.4 The settings screen shows the installed app version in four parts
    Given the app is open on the home screen
    And the player opens the settings screen
    Then the settings screen shows the installed app version in four parts

  # T-016: daily-word reminder setting (signed-in accounts only).
  Scenario: 8.5 A signed-in player turns the word of the day reminder off and on and the choice survives a restart
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the settings screen
    Then the settings screen shows the reminder section with the reminder on
    When the player toggles the word of the day reminder
    Then the reminder is off
    When the app is killed and reopened and the player opens the settings screen
    Then the reminder is off
    When the player toggles the word of the day reminder
    Then the settings screen shows the reminder section with the reminder on

  Scenario: 8.6 A guest sees no reminder section on the settings screen
    Given the app is open on the home screen
    When the player opens the settings screen
    Then the settings screen has no reminder section
