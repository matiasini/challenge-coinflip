# Draftea Coin Flip

Working draft — 12 December 2026. The client currently connects, completes the session handshake and displays the balance, coin and interactive selectors. Live quotes and first round placement are candidate-reported working; acknowledgement and recovery remain pending. This is not the final submission.

## Run locally
Requires Node 24+ (below 27 for the supplied server, according to its README) and pnpm. From the repository root, use two terminals:

```sh
pnpm install
PORT=8081 pnpm start --faults off
```

```sh
pnpm --dir game-client install
pnpm --dir game-client dev
```

Open http://localhost:5173 (or the address Vite prints). The mock server listens on port 8081. Its original diagnostic client is at http://localhost:8081. The alternate port avoids a local SmartFoxServer conflict. Faults are disabled only for happy-path development; omit `--faults off` to exercise failure fixtures. The equivalent tested frontend commands were `cd game-client`, `pnpm install`, `pnpm dev`; verify the consolidated commands on a fresh clone before delivery.

Client production build/typecheck: `pnpm --dir game-client build`. Server tests: `pnpm test` (not yet reported as run).

## Repository structure
- `src/`, `client/`, `test/`, `fixtures/`, `scripts/`: supplied mock backend and diagnostic client.
- `game-client/`: standalone Vite/TypeScript package; its own dependencies, lockfile and TypeScript configuration, within the same Git repository.
- `game-client/src/framework/`: reusable engine, lifecycle, layout, UI, audio, events and networking.
- `game-client/src/game/`: Draftea protocol adapter, states, player model, layouts and views.

## Current controls and demonstration
Heads/Tails and integer bet selectors (+/− and 10/50/100/500 presets) work locally. Balance is received from the mock server. Flip sends a real round request and shows the returned face immediately; controls remain locked until acknowledgement is implemented. Live quote works. Animation, Turbo and recovery remain pending. Real-phone recording or public URL: pending.

## Dependencies and provenance
PixiJS 8 (rendering/assets), @pixi/sound (audio/bundles), GSAP (tweens), Vite (development/build), TypeScript (typed client). Official references: https://pixijs.com/ ; https://github.com/pixijs/sound ; https://gsap.com/ ; https://vite.dev/ ; https://www.typescriptlang.org/ . Confirm exact versions/licenses from lockfiles and package metadata before submission. Identify provenance/licensing of placeholder hero and click audio; remove unused assets.

A reusable framework was developed in a separate sandbox on 10 December, before the fork on 11 December, then imported explicitly. Its original history is retained separately. Record sandbox repository/commit, authorization and actual time accounting before submission; no permission or exclusion from the 12-hour limit is assumed. Fork: https://github.com/matiasini/challenge-coinflip . Original: https://github.com/Drafteame/challenge-coinflip .

See DECISIONS.md, ARCHITECTURE.md, AI_LOG.md, PERFORMANCE.md and KNOWN_GAPS.md. Update all to reflect the final implementation.
