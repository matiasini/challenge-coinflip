# Decision log

## 1. Technology stack

I chose PixiJS because it is a mature rendering library for HTML5 games that gives me the freedom to build my own game architecture.

Phaser was a strong alternative and would have simplified development by providing built-in features such as scene management and input handling. However, I preferred having control over the framework, its architecture and how it evolves over time.

The trade-off was spending additional development time implementing reusable systems that Phaser already provides.

The game uses a lightweight 2D scene with a limited number of sprites and optimized WebP assets. I would expect it to perform well on low-end Android devices, although this has not been verified on physical low-end hardware.

## 2. Reusing the framework across games

I designed the framework so a second game could reuse states, layers, responsive layouts, audio, networking and UI components while defining its own gameplay and visuals.

For five developers building twenty games over two years, I would keep PixiJS and publish the framework as a versioned package with documentation, automated tests and a starter project. Copying the code into each game would be simpler at first, but every shared fix would then have to be applied separately. With a package, each game could adopt updates on its own schedule.

I would let the framework grow as new games introduce shared needs. Following the networking example, I would put analytics, in-app purchases, advertising and other third-party SDKs behind interfaces so games could switch providers without rewriting gameplay code. I would also add a shared localization system as games expand into new languages.

## 3. Networking abstraction

I considered using multiple abstraction layers for networking, but decided to keep the implementation simple with a single NetworkManager and a server-specific connection interface.

I also chose to separate network messages from internal events, keeping server communication independent from local game notifications.

With more time, I would add automated tests using a mock connection to simulate different server responses and connection failures.

## 4. Server authority

I decided to keep all game outcomes and balance calculations on the server. The client is responsible for player input and visual presentation.

RoundController receives the official round result and GameplayState coordinates its presentation. The coin animation always follows the server result, regardless of playback speed or whether the player skips it.

I also avoided optimistic balance updates, preferring to wait for server confirmation to prevent inconsistencies.

## 5. Error handling and disconnections

I implemented automatic retries for quote requests, with a limited number of attempts to avoid infinite loops. Failed initial connections offer a manual retry.

Round requests are never automatically retried to avoid placing duplicate bets.

A heartbeat mechanism detects connection loss and prompts the player to reload the game.

With more time, I would implement automatic reconnection, session recovery and reconciliation of unfinished rounds using the server state.

## 6. Security and real money

I assume the client can always be manipulated. Since the server validates bets, determines outcomes and maintains the official balance, modifying the client should have no impact on real-money transactions.

For production, I would also require authenticated sessions.

## 7. Animation and game feel

One of the first things I usually add to a game project is a tweening library, such as DOTween in Unity. For this project, I chose GSAP.

Tweening is a simple and effective way to improve game feel, from subtle button animations to more complex sequences.

For the coin flip, I combined scaling, rotation and easing to simulate a 3D effect using 2D graphics. I am particularly happy with the result.

## 8. Turbo and Skip

Turbo reduces the number of coin rotations and shortens the flight duration while preserving the result and celebration animations.

Skip moves the animation timeline directly to its end, ensuring that all necessary callbacks are executed.

Both features affect presentation only. The server result and round acknowledgement remain unchanged.

## 9. Asset loading and optimization

Given the small size of the game, I decided to preload all assets before gameplay to avoid interruptions during the first round.

I reduced oversized textures and initially exported the graphics as PNG-8. That didn't reduce the initial download enough, so I switched to WebP.

I could further reduce the coin textures from 512×512 to 256×256, but I chose to preserve their visual quality.

## 10. AI-assisted development

The AI initially proposed a networking architecture with multiple abstraction layers and proxies. I considered it unnecessarily complex and preferred a simpler approach based on my previous experience developing reusable frameworks in Unity.

The AI initially proposed displaying a retry button when a quote request failed. I rejected this approach because requesting a quote is an internal operation that the player is unaware of. I preferred automatic retries with a limited number of attempts before requiring user intervention.

## 11. Testing and limitations

I manually tested the gameplay flow, responsive layouts, animations, audio, connection failures and startup performance under simulated network conditions.

Given the time constraints, I prioritized manual testing and delivering a playable experience. Automated testing and physical low-end Android device testing remain pending.

My biggest concern is connection recovery during an active round. I would address this by implementing session recovery and testing interruptions at every stage of the round lifecycle.
