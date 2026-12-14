# Architecture

## Reusable game framework

I started by building a small TypeScript framework on top of PixiJS. The goal was to solve common game development problems once, so a second game could reuse the same foundation and supply its own states, visuals and rules.

- **States — `StateManager`** manages transitions between game states. Each state defines how it starts, updates and cleans up when the game leaves it.

- **Layers — `GameLayers`** controls sprite depth through five ordered layers. A popup always appears above the UI, regardless of which sprite was added last.

- **Responsive layout — `LayoutManager`** automatically repositions and scales elements when the screen resizes or rotates. Each element can opt in independently and define separate portrait and landscape layouts. For example, `Fit` keeps a sprite inside its assigned area, while `Width` and `Height` scale it proportionally to the corresponding screen dimension.

- **Audio — `AudioManager`** handles sound effects, looping music, separate volume controls and global mute.

- **UI components** include a reusable `Button` with optional tap audio and a `Spinner` for pending actions.

- **Internal events — `EventBus`** lets components communicate without referencing each other. For example, `PlayerData` publishes a balance change and the balance display updates.

- **Networking — `NetworkManager`** lets game code send typed messages and subscribe to incoming messages by class. It delegates the connection to a single class implementing `INetworkConnection`. To switch to SmartFox, replace `DrafteaConnection` at startup with a SmartFox adapter that preserves the same message contract.

![Coin Flip, the reusable framework and the server boundary](architecture.svg)

## Coin Flip

`LoadingState` loads assets. `ConnectionState` establishes the session and reads the initial balance. `GameplayState` then coordinates three visual areas and two controllers.

| Visual area | Responsibility |
| - | - |
| `BalanceArea` | Displays the player's balance. |
| `CoinArea` | Handles side selection and animates the result. |
| `ControlsArea` | Displays betting options and reports player input. |


`GameplayState` routes input to the controllers and updates the views. `QuoteController` requests a fresh quote when the bet changes. `RoundController` submits the bet and acknowledges the round once playback ends or the player skips it.

The server determines the multiplier, outcome, payout and balance.

