# AI usage

I used ChatGPT to discuss design choices, Codex to implement and review code, and Gemini and ChatGPT to explore visual ideas.

## Before the challenge

**Game states.** I asked ChatGPT to help design a reusable PixiJS framework. I dropped the proposed queue for state transitions because each state could handle its own asynchronous loading.

**Responsive layout.** I kept the idea of configuring layouts per element. I asked for separate layout files so I could adjust portrait and landscape settings without editing gameplay logic.

## During the challenge

**Networking.** I asked how to isolate the WebSocket implementation. I rejected the proposed transport and proxy layers because a single adapter was enough. I based the simpler design on a networking module I had used in Unity.

**Internal events.** I shared my Unity event system and asked ChatGPT to adapt it to TypeScript. I kept two separate subscription systems so the UI could react to balance changes without knowing which server message triggered them.

**Gameplay controllers.** I asked how to simplify `GameplayState`. Moving everything into one controller would have moved the complexity with it. I chose separate controllers for quotes and rounds.

**Quote failures.** I rejected the suggestion to show a retry button after the first failure. Players see a bet change and have no reason to know it triggers a quote request. I asked Codex to retry automatically a few times before asking them to intervene.

**Visual design.** I asked Gemini for three concepts. I found them too ornate, so I asked ChatGPT for a simpler navy and gold design and used it as the reference for the game assets.

**Coin animation.** I asked for a coin flip using GSAP. I kept the combination of rotation and scaling because it gave the flat artwork a convincing sense of depth.

**Loading time.** I asked Codex to measure when the player could first place a bet. I kept the startup markers because they let me check how much my switch from PNG-8 to WebP improved the full startup time.

