# Roadmap — prioritized remaining work
Status: first real round received; not yet closed. All below pending unless source audit shows otherwise. Timebox 12 hours across weekend/3 days; actual elapsed time unknown. Reassess budget before each milestone; do not sacrifice required behavior for visual extras.

| Phase | Scope | Acceptance |
|---|---|---|
| 0 | Read-only repo audit | Report git status, actual files, discrepancies, server session/ledger and ack semantics; no edits |
| 1 P0 | AckRound | Outgoing/IncomingAckRoundMessage; match reqId/roundId; authoritative balance; repeat win/loss rounds; no double submission, no stale quote reuse |
| 2 P0 | Gameplay responsibility split | Plan QuoteController + narrow round lifecycle owner; state composes views; no God Class migration; behavior regression tests |
| 3 P0 | Session recovery | Persist sessionId scoped by game/user, storage failure graceful; hello on reconnect; welcome.openRound + balance reconcile; dedup replay; socket generation guards; reload/drop at request/playback/ack boundaries; no blind place retry |
| 4 P0 | Errors and live quotes | Heartbeat ping/pong, bounded timeout/backoff, recovery overlay/retry; handle session_replaced without reconnect war; INVALID_BET, QUOTE_EXPIRED, ROUND_OPEN, INTERNAL; quote_changed, expiry refresh, stale responses, applied multiplier notice; no invented result |
| 5 P0 | Presentation | GSAP deterministic coin flip from H/T to H/T; server payout count-up, win/loss, Turbo/skip, exactly-once presentation completion/ack logic, audio flip/land/win after gesture; resize and recovery safe |
| 6 P1 | Premium UI | Existing extracted assets first; texture states, 9-slice, three grouped areas + independent top logo; portrait/landscape desktop; no generic RectTransform rewrite |
| 7 P0 | QA/performance | Faults enabled; low balances, rapid bet changes, double taps, quote expiry/push, reload/drop, second tab, both outcomes and turbo; 390×844, landscape, real phone; cold throttle 1.6 Mbps/750 kbps/150ms, target <3s first interaction; transferred bytes, FPS/device, actual measurements |
| 8 P0 | Submission | README <5 commands; real phone recording or public URL; DECISIONS 8–15 guided entries, ARCHITECTURE 1 page+diagram, AI_LOG real corrections, PERFORMANCE evidence, KNOWN_GAPS explicit tradeoffs; verify licenses, time, SHA; no internal notes accidentally published |

## Test gates
- Build and targeted regression after each approved phase. Manual test instructions and actual observed results; distinguish user-tested vs agent-tested.
- With faults off, verify several consecutive rounds, balance from ack/welcome/push only. Zero balance cannot request invalid bet. User intent locked while uncertain. No optimistic ledger.
- With faults on or controlled network interruption, test reload before result, during playback, before/after ack response, replayed replies, session replacement, expired quote, delayed/error response. Recovery must resolve server state rather than replay new bet. Inspect fixtures and use existing harness; don't edit backend to pass.
- Verify all four start/end face combinations and skip during animation; resize/orientation during animation; no duplicate completion callback; verify first-tap audio on real phone.
- Record actual timing and build hash; if target missed document why and measured mitigation. Defer ornamental VFX, menu/lobby, extra features before mandatory reliability.
