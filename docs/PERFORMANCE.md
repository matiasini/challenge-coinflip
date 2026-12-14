# Performance

I tested the game in Chrome on a Mac using the challenge’s network profile of 1.6 Mbps download, 750 kbps upload and 150 ms latency. I measured from the start of navigation until the Flip button was enabled with a valid quote. The first run took 14.00 seconds.

I reduced oversized textures and tried PNG-8 compression. The two coin faces were still slow to load, so I switched the game graphics to WebP and kept the background as a JPEG. This brought the time to the first playable bet down to about 4 seconds, roughly one second above the target.

I estimate a cold WebGL load at 574 kB. I downloaded the production files individually from Vite preview with gzip enabled and added up the response bodies. Images and audio accounted for 368 kB, and JavaScript, HTML and the favicon for another 206 kB. This estimate excludes HTTP headers and WebSocket traffic.

I kept the coin textures at 512×512 to preserve detail. My next experiment would be to compare them with 256×256 versions on a phone and measure how much time that saves.
