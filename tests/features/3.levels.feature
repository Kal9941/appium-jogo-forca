Feature: Points and levels
  The points screen: the player's progress card, every level of the level table with its threshold, word mix
  and state, and how points are earned — all built from the real config tables.

  # @wip: new scenario awaiting the operator's sign-off (agent, 2026-12-12, [R-ONLY]). Remove on the operator's OK.
  @wip
  Scenario: 3.1 A new guest sees every level with the first one current and how to earn points
    Given the app is open on the home screen
    When the player opens the points and levels screen
    Then the points screen shows the first level with 0 points, the points missing and 0 words solved
    And the points screen lists every level with its threshold, word mix and state
    And the points screen explains how points are earned from the game rules
    When the player goes back from the points screen
    Then the home screen is shown again
