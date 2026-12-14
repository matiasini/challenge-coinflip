# Draftea Coin Flip

A browser game built with TypeScript, PixiJS and GSAP. Pick a side, choose a bet and press Flip. The server determines the outcome and balance.

[Watch gameplay recorded on an iPhone (MP4, 4.9 MiB)](docs/demo/flip-coin.gameplay.MP4)

## Run locally

Use Node.js 24–26 and pnpm. Open two terminals at the repository root.

**Terminal 1 — Mock server (macOS or Linux)**

```sh
pnpm install
PORT=8081 pnpm start --faults off
```

**Terminal 2 — Game client**

```sh
pnpm --dir game-client install
pnpm --dir game-client dev
```

Open [the game](http://localhost:5173/) or use the address printed by Vite. To test simulated failures, restart the server without `--faults off`.

## Project structure

- `game-client/src/framework/` contains the reusable PixiJS framework.
- `game-client/src/game/` contains the Coin Flip states, controllers, views and network adapter.
- `src/` and `client/` contain the supplied mock server and diagnostic client.

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [Decisions](docs/DECISIONS.md) · [AI usage](docs/AI_LOG.md) · [Performance](docs/PERFORMANCE.md) · [Known gaps](docs/KNOWN_GAPS.md)

[Original mock server documentation](SERVER.md)
