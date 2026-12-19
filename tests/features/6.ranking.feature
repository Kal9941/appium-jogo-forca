Feature: Ranking
  The ranking screen from Home (app R2 `T-007`, R5-06 `T-021`): daily, weekly and monthly points tabs, the
  player's own pinned row, its history sheet, and the login dialog a guest gets instead. Positions and points
  come from the real `get_ranking` / `ranking_history` of the QA account.

  Scenario: 6.1 A signed-in account sees the daily and the monthly ranking with its own row
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the daily ranking shows its caption, its points rows or empty text and the own row not scored today
    When the player switches to the monthly ranking
    Then the monthly ranking shows its caption and the own row with its position, nickname and points

  Scenario: 6.2 Switching the ranking tabs quickly ends on the last tab tapped with its content
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player switches the ranking tabs quickly several times ending on the monthly tab
    Then the monthly ranking shows its caption and the own row with its position, nickname and points

  Scenario: 6.3 A guest opening the ranking gets the login dialog and can dismiss it
    Given the app is open on the home screen
    When the guest taps the ranking button
    Then the login dialog invites the guest to sign in for the word of the day
    When the guest dismisses the login dialog
    Then the login dialog is closed and the guest stays on the home screen

  Scenario: 6.4 The weekly ranking sits between the daily and the monthly tabs and stays put when the phone is turned
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the ranking tabs are daily, weekly and monthly in this order
    When the player switches to the weekly ranking
    Then the weekly ranking shows its caption and the own row with its position, nickname and points
    When the device is turned to landscape and back
    Then the app stayed in portrait with the weekly ranking still selected

  # T-021 item 2: own history sheet per tab, compared with the db's `ranking_history`.
  Scenario: 6.5 The own history sheet of each tab matches the closed periods of the account
    Given the QA account has 99 points, a nickname and won the word of the day on the last 2 days
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player opens the own history
    Then the history sheet of the daily tab matches the account's closed periods
    When the player closes the history sheet
    And the player switches to the monthly ranking
    And the player opens the own history
    Then the history sheet of the monthly tab matches the account's closed periods
