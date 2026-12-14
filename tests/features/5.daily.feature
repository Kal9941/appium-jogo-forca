Feature: Word of the day
  The word-of-the-day card on Home and the daily game (app R2 plan 3, `T-009`): one attempt per BRT day, ×2
  points, its own Result with the position line. The daily word is random (db D-20), so the suite finishes it
  by losing (rare letters first), never by a non-deterministic win. `qa_reset_player` also resets the QA
  account's daily attempt.

  Scenario: 5.1 A signed-in account sees the word of the day available on the home screen
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    Then the word of the day card is available

  Scenario: 5.2 Leaving the word of the day after a miss shows it in progress on the home screen
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the word of the day
    Then the game shows the word of the day badge
    When the player guesses letters until one misses
    And the player leaves the word of the day
    Then the word of the day card shows it in progress with the errors left

  Scenario: 5.3 Losing the word of the day shows its result, the daily ranking and the card done
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    When the player opens the word of the day
    And the player keeps guessing letters until the game is over
    Then the daily result says the word of the day was lost with 0 points
    When the player opens the ranking from the daily result
    Then the ranking opens on the daily tab
    When the player goes back from the ranking
    Then the word of the day card says it is done without points

  Scenario: 5.4 Tapping the finished word of the day opens its result directly
    Given the QA account has 99 points
    And the app is launched with the QA login
    And the home screen shows the QA account's level and 99 points
    And the player has lost the word of the day and gone back home
    When the player opens the word of the day
    Then the daily result of the lost word of the day is shown with no keyboard

  Scenario: 5.5 A guest tapping the word of the day gets the login dialog and can dismiss it
    Given the app is open on the home screen
    Then the word of the day card is locked for the guest
    When the guest taps the word of the day card
    Then the login dialog invites the guest to sign in for the word of the day
    When the guest dismisses the login dialog
    Then the login dialog is closed and the guest stays on the home screen
