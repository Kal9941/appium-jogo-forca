Feature: Home
  Guest home screen: title, progress card built from the player's profile and the level table, and the
  entry points to the game and to the points screen.

  # @wip: new scenario awaiting the operator's sign-off (agent, 2026-12-12, [R-ONLY]). Remove on the operator's OK.
  @wip
  Scenario: 1.1 A new guest sees the home screen at the first level with no points
    Given the app is open on the home screen
    Then the home screen shows the game title and subtitle
    And the home screen says the player is a guest
    And the progress card shows the first level with 0 points and the points missing for the next level
    And the play and points buttons are enabled
