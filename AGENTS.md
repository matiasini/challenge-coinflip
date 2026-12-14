# Draftea Coin Flip — agent instructions

If available locally, read `.local/coinflip-notes/work/HANDOFF.md`, `ROADMAP.md`, `VISUAL\_SPEC.md` and `references/BRIEF.md` within `.local/coinflip-notes/work/` before major work. Actual source and original brief take precedence over reconstructed notes. Do not silently treat proposed work as shipped.

## Workflow

- Speak Spanish with Matías; code, identifiers, comments, commit suggestions and submission docs in English.

- Work incrementally. For major architecture or visual changes, inspect first, propose options with tradeoffs and wait for approval. When an implementation is explicitly authorized, edit only the agreed scope. No speculative framework rewrite.

- Inspect git status and actual source before editing. Preserve existing changes. No commit, push, reset, destructive command or server modification without explicit approval. Suggest English commit message after each verified milestone.

- Run client `pnpm build` and targeted tests after changes; report actual commands/results, changed files, remaining risks, and manual tests. Never invent a test, timing, commit or device result.

- Keep HANDOFF and ROADMAP current; append actual significant AI requests, accepted/changed/rejected output and reasons to AI\_LOG draft. Record actual time against 12-hour/3-day limit, including unresolved sandbox provenance/time accounting. Do not manufacture history.

## Code conventions

- TypeScript, PixiJS 8, GSAP, @pixi/sound, Vite; preserve existing dependency versions unless justified.

- Allman braces on separate lines; single-line method signatures; explicit fields and constructor assignments (no parameter properties). Explicit .ts imports consistent with current code; use import type only for type-only uses. Prefer simple readable code, private members and arrow callbacks for stable listener identity.

- Reuse existing GameEngine, AbstractState, LayoutManager, Button, EventBus, NetworkManager. Avoid new managers or base classes without concrete benefit. Split responsibilities rather than move a God Class. No unnecessary localization or RectTransform clone.

- NetworkManager routes typed server messages; EventBus routes internal game events. Keep independent. Protocol pairs use OutgoingXMessage/IncomingXMessage with matching X for one operation, in messages/outgoing and messages/incoming. Wire MessageId values unchanged. Push messages IncomingXMessage only.

- PlayerData balance exclusively from server; never generate outcomes, applied multipliers, real payouts or balances locally. Preview payout = bet × server quote only. Do not hardcode tiers. Never blindly retry an uncertain place\_round. Reconcile authoritative session/round state first.

- Views own presentation and interaction, not sockets or authoritative outcome rules. Clean up listeners, timers and tweens. Preserve stable layout bounds and hit areas; animate inner containers rather than responsive root.

- Use the supplied server untouched. No fake success states or fake performance numbers. Keep one socket per game/player; hello first; session-ready != socket-open.

## Documentation maintenance

After each completed development milestone:

- Update .local/coinflip-notes/work/HANDOFF.md.

- Update .local/coinflip-notes/work/ROADMAP.md.

- Update relevant documents in docs/.

- Record significant architectural decisions in DECISIONS.md.

- Record relevant AI interactions in AI\_LOG.md, including proposals rejected or corrected by the user.

- Record actual test results and performance measurements.

- Never mark unverified functionality as completed.


