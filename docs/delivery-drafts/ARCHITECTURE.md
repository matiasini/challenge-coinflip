# Architecture — working draft | 12 December 2026

## Layers and server boundary
The client runs in a browser using PixiJS, TypeScript, Vite and GSAP. The original mock server and diagnostic client are preserved. The reusable framework is independent of Draftea's JSON protocol. Game code supplies the adapter, typed protocol messages, domain data, views and layouts.

```mermaid
flowchart TD
  S[Draftea authoritative server] <-->|WebSocket JSON| D[DrafteaConnection]
  D <-->|INetworkConnection / typed messages| N[NetworkManager singleton]
  N -->|Typed subscriptions| C[ConnectionState / Gameplay coordination]
  C -->|Send typed requests| N
  C -->|Confirmed server balance| P[PlayerData]
  P -->|BalanceChangedEvent| E[EventBus]
  E --> B[BalanceView and bet limit]
  V[BetSelectorView / SideSelectorView] -->|User intent| C
  C -->|Official round result| A[CoinView]
  F[GameEngine / states / layout / assets / audio] --> C
```

NetworkManager is a singleton facade with `initialize`, `connect`, `disconnect`, `isConnected`, `send`, `subscribe` and `unsubscribe`. The adapter supplies received messages via its initialization callback; the manager's publish method is private. Subscriptions are keyed by message class constructor, independent of the internal EventBus. DrafteaConnection owns the socket, JSON encoding/decoding and generated request IDs. NetworkMessage has no Draftea fields; DrafteaMessage introduces the protocol type. Transport-open and session-ready are distinct. Current handshake is initiated by ConnectionState; move or share it with persistent recovery logic when reconnection is implemented.

GameEngine singleton owns Pixi application, state manager, layers, viewport and audio. AbstractState owns layer containers and per-state LayoutManager, destroys children and clears layouts. Views can subscribe to EventBus independently and unsubscribe in destroy. State-level subscriptions are currently manual. Normalized portrait/landscape configs are outside state logic.

Flow: LoadingState → ConnectionState → GameplayState. No lobby is required. GameplayState remains active during future reconnect/reconciliation. PlayerData reads initial balance from welcome and emits BalanceChangedEvent; views do not access sockets. Bet and side selectors emit user intent, not outcomes. CoinView draws two placeholder faces and displays the server result immediately; animation and acknowledgement are pending. The server alone determines round result, multiplier, payout and balance; client may preview potential payout from a server quote but never invent a result or mutate balance optimistically.

## Reuse and remaining work
A second game can reuse framework modules and provide its own INetworkConnection, message classes, assets, domain model, layout and views. No extra transport/proxy layers are needed at this stage. Request correlation for quotes and placement uses returned reqIds; first round data is stored in GameplayState. Full validation, acknowledgement, durable recovery and duplicate handling remain pending. A single owner for round state and recovery is planned, not a confirmed class. Candidate-reported architecture; verify source before submission. Confirm against actual source before submission.

Planned split: quote lifecycle and round lifecycle ownership, with GameplayState retaining composition. Explicit matching Incoming/Outgoing pairs map to unchanged wire types. Grouped responsive areas and texture-based UI are planned, not shipped.
