Feature: Points and levels
  The points screen: the player's progress card, every level of the level table with its threshold, word mix
  and state, and how points are earned — all built from the real config tables.

  Scenario: 3.1 A new guest sees every level with the first one current and how to earn points
    Given the app is open on the home screen
    When the player opens the points and levels screen
    Then the points screen shows the first level with 0 points, the points missing and 0 words solved
    And the points screen lists every level with its threshold, word mix and state
    And the points screen explains how points are earned from the game rules
    When the player goes back from the points screen
    Then the home screen is shown again

  # T-019: scoring help (app R5-04), every number read from the live config.
  Scenario: 3.2 The points screen opens the scoring help with a worked example from the game rules
    Given the app is open on the home screen
    When the player opens the points and levels screen
    Then the points screen offers the scoring help
    When the player opens the scoring help
    Then the scoring help shows the worked example computed from the game rules
    And the scoring help lists its nine sections in order with the numbers from the config
    When the player goes back from the scoring help
    Then the points screen is shown again
    When the player opens the scoring help
    And the player presses the system back button
    Then the points screen is shown again
