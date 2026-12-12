Feature: Offline
  Without a connection the app shows the no-connection screen instead of a broken one, and "Tentar de novo"
  brings the player back once the connection returns. `@offline`: afterScenario always restores the network.

  # @wip: new scenario awaiting the operator's sign-off (agent, 2026-12-12, [R-ONLY]). Remove on the operator's OK.
  @wip @offline
  Scenario: 7.1 Opening the app without a connection shows the offline screen and retry recovers it
    Given the app is open on the home screen
    When the device loses its connection and the app is reopened
    Then the offline screen is shown with its title, retry button and footer
    When the connection returns and the player taps retry
    Then the home screen is shown again
