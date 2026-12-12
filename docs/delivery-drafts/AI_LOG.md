# AI usage — working draft | 12 December 2026

Pre-challenge sandbox interactions only, reconstructed from conversation. Candidate should verify wording and add exact challenge interactions as they occur. Do not present these as work done inside the timebox.

| Asked / context | Disposition | Why |
|---|---|---|
| State transitions and lifecycle | Changed | AI suggested additional async transition coordination; candidate preferred synchronous transitions and state-owned async loading, avoiding unnecessary flags/queues. |
| Responsive layout architecture | Kept with changes | Candidate favored declarative game/layouts files and addElement(element, layer, layout); requested clearer conditionals and uniform scale handling. Original mode preserves initial scale. |
| Audio library | Changed | Initial Howler recommendation replaced after candidate asked about Pixi native asset loading; @pixi/sound integrates with existing bundles and avoids duplicate loading. |
| Audio identifiers | Changed | Candidate rejected combining sound and image IDs in a single enum; separate ImageId/AudioId with shared asset cache and prefixes. |
| Framework reuse/history | Revised | Initial subtree idea replaced by proposed explicit import and separate source history for a self-contained challenge; permission still pending. |
| Networking | Proposed only | Candidate suggested J2DM_Multiplayer-style proxy, interface and callbacks keyed by message ID. Initial proposal only; superseded by the challenge decisions below. |


## Challenge work — 11 December
Reconstructed from the actual conversation. Candidate should confirm commit SHAs and wording; these are not fabricated verbatim prompts or test outputs.

| Task / candidate request | AI proposal and disposition | Reason / verification |
|---|---|---|
| Set up fork and server | Kept fork, upstream, GitHub CLI; corrected startup command | `pnpm start -- --faults off` failed with unknown argument; corrected to `PORT=8081 pnpm start --faults off`. Candidate confirmed server and diagnostic client. |
| Sequence integration | Changed | Candidate requested minimal server connection/log test before networking abstractions; diagnostic client tested hello, balance, ping and quote, then framework import and raw WebSocket test in MainMenu. |
| Repository layout | Kept | `game-client/` separate package inside fork; original diagnostic client preserved. Candidate reported client works. |
| Networking architecture | Rejected and replaced | AI proposed INetworkTransport, WebSocketTransport, NetworkProxy and CoinFlipProxy. Candidate wanted one singleton facade delegating to a server-specific interface and typed class subscriptions, modeled on Unity module. Implemented NetworkManager/INetworkConnection/DrafteaConnection. Candidate confirmed connection. |
| Event system | Changed | Candidate supplied Unity J2DM_EventBus classes and requested separate internal events vs network messages. AI first proposed Record payload; candidate preferred Map for GenericEvent. EventBus test logged new balance. |
| TypeScript constructor syntax | Corrected | Parameter properties triggered erasableSyntaxOnly; switched to explicit fields/assignments. Later enums also failed typecheck; candidate changed client-only tsconfig to false and reported pnpm build success. |
| Engine access | Kept candidate proposal | Singleton GameEngine with getter in AbstractState rather than passing engine references; simplified constructors. |
| State flow | Changed | Candidate removed experimental MainMenu/lobby, requested Loading → Connection → Gameplay. Recovery should be overlay, not destroy Gameplay. |
| Connection presentation | Rejected/changed | AI proposed a second Loader. Candidate preferred animated Connecting text with error status and per-class debug flags, avoiding fake progress. |
| Protocol and PlayerData | Kept | Typed Hello/Welcome, adapter JSON and reqId, PlayerData with BalanceChangedEvent. Candidate verified handshake and entry into gameplay. Session persistence not complete at this stage; correlation implemented later. |
| Gameplay presentation | Kept provisionally | BalanceView, two-face Graphics CoinView, side/bet selectors with callbacks, layouts; candidate verified functioning and raised visual consistency and unaffordable preset issue. |
| UI duplication | Changed, subsequently implemented per conversation | Candidate requested centralized texts, questioned repeated Graphics button boilerplate. AI proposed GameTexts and minimal Button/DrafteaButton reuse, with disabled unavailable bets. |

## Finalization checklist
Add future decisions, actual tests and commits as they happen. Record AI mistakes and candidate corrections explicitly; do not claim that generated code was independently inspected or that a proposed feature shipped. Keep sandbox work separate from challenge work and disclose time accounting.

## Later checkpoint — 11–12 December
| Task | Disposition | Reason / evidence |
|---|---|---|
| Centralized texts and button reuse | Kept with changes | User identified duplication; constant GameTexts rather than localization/Map, DrafteaButton over generic Button; user continued after refactor. |
| Bet availability | Corrected | User spotted unaffordable preset buttons remaining active; disable per amount and +/- bounds; source and low-balance tests still need verification. |
| Quote correlation | Kept | Match latest request ID and bet, not amount alone; UUIDs across reload; user reported working. |
| Protocol names | Corrected by candidate | AI initially proposed OutgoingHello/IncomingWelcome and OutgoingGetQuote/IncomingQuote; user insisted matching logical operation names and separate folders. Adopted without wire changes. |
| First round | Kept | User reported real loss displayed, balance unchanged because ack pending; refresh reset visible balance; inspect server rather than assume reason. |
| Controller split | Changed | User rejected simply transferring all GameplayState complexity to CoinFlipController; plan narrow responsibilities before editing. |
| Layout | Changed | Candidate questioned magic dimensions and independent scaling; grouped area parent scaling accepted, no full Unity RectTransform clone. |
| Visual direction | Changed | Gemini generated three options; candidate requested less ornament; ChatGPT generated cleaner navy/gold reference. Asset extraction separately started, implementation pending. |
| Coding workflow | Planned | Move implementation to Codex with repo-local instructions; inspect real code before edits; log actual subsequent interactions. |
