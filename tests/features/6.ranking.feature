Feature: Ranking
  The ranking screen from Home (app R2, `T-007`): daily and overall tabs, the player's own pinned row, and
  the login dialog a guest gets instead. Positions come from the real `get_ranking` of the QA account.

  Scenario: 6.1 A signed-in account sees the daily and the overall ranking with its own row
    Given the QA account has 99 points and a nickname
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the daily ranking shows its caption, its list or empty text and the own row without a daily win
    When the player switches to the overall ranking
    Then the overall ranking shows the own row with its position, nickname and 99 points

  Scenario: 6.2 Switching the ranking tabs quickly ends on the last tab tapped with its content
    Given the QA account has 99 points and a nickname
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player opens the ranking
    When the player switches the ranking tabs quickly several times ending on the overall tab
    Then the overall ranking shows the own row with its position, nickname and 99 points

  Scenario: 6.3 A guest opening the ranking gets the login dialog and can dismiss it
    Given the app is open on the home screen
    When the guest taps the ranking button
    Then the login dialog invites the guest to sign in for the word of the day
    When the guest dismisses the login dialog
    Then the login dialog is closed and the guest stays on the home screen

  Scenario: 6.4 The weekly ranking sits between the daily and the overall tabs and survives a rotation
    Given the QA account has 99 points and a nickname
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the ranking
    Then the ranking tabs are daily, weekly and overall in this order
    When the player switches to the weekly ranking
    Then the weekly ranking shows its caption, its list or empty text and the own row without points this week
    When the device is rotated to landscape and back
    Then the weekly ranking is still the selected tab
