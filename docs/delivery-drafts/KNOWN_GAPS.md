# Known gaps — working draft | 12 December 2026
First server-authoritative round placement reported working, but lifecycle remains incomplete. These are active gaps, not final exclusions.
- AckRound/acked, balance application and consecutive rounds; quote invalidation/renewal. Balance pushes and applied multiplier notification.
- Session persistence/reconnect, welcome.openRound, reply replay/dedup, heartbeat, timeouts, errors, session_replaced; no blind retry of uncertain place_round. Refresh currently may show starting balance; inspect actual server semantics.
- Runtime validation and quote_changed/expiry semantics; initial and subsequent session readiness; zero-balance and low-balance edge tests. Correlation uses reqIds for quote/place; verify code.
- GameplayState growing; narrow responsibility split planned, not one new God Class. Grouped layout and texture states planned; dynamic bounds, safe area, touch and resize unverified.
- Deterministic animated coin, official payout count-up, Turbo/skip, mobile audio unlock and actual sounds. Premium asset implementation not confirmed.
- Faults-on tests, real phone, first interactive under specified throttle, first-load bytes, device performance, video or URL pending. Verify time accounting, framework reuse authorization, licenses, commits, fresh clone commands. No fabricated metrics. At cutoff choose and justify remaining exclusions.
