# Performance — working draft | 12 December 2026

Brief target: first interactive within 3 seconds on 1.6 Mbps down / 750 kbps up / 150 ms latency. No measured performance results yet. A successful desktop run is not evidence of meeting the target.

## Current manual verification (candidate-reported)
| Check | Result / environment |
|---|---|
| Sandbox navigation, responsive/fixed and audio | Functional on development setup; no recorded timings |
| Integrated client, raw WebSocket, adapter, handshake | Functional on local Mac/Chrome with server faults off |
| TypeScript + Vite build | Reported passing after client tsconfig change; output sizes not provided |
| Balance/coin and bet/side selectors | Reported working; layout polish pending; availability refactor reported, edge-case tests pending |

## Measurements to perform on production build
| Metric | Method | Result | Action/retest |
|---|---|---|---|
| First interactive | Cold cache, specified throttle; navigation to enabled Flip with valid quote | TBD | TBD |
| First-load size | Network transferred bytes, JS/assets breakdown; distinguish raw/gzip | TBD | TBD |
| Frame time/FPS during flip | Real phone or named emulation, profiler | TBD | TBD |
| Layout/touch | 390×844, landscape, desktop, low-end Android if available | TBD | TBD |
| Audio unlock | Real mobile browser, first tap and flip/land/win | TBD | TBD |
| Recovery | Faults on, disconnect/reload mid-round; verify correct replay and no duplicate round | TBD | TBD |

Record device/browser, build SHA, throttle, cache conditions and server latency. Repeat runs and report variation. Capture profiler/network screenshots. Consider unused asset removal, critical bundle size, DPR and text/render costs only after measurements. No artificial delays in production. Do not claim optimizations without before/after evidence.

Later candidate-reported: server quote and first place_round worked on development setup; no measured timings, build sizes, current build SHA or device results. Ack and repeated-round tests pending. Premium mockup is not evidence of runtime performance.
