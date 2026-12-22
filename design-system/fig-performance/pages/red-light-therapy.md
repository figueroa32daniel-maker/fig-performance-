# Red light therapy page (/red-light-therapy-placentia)

Overrides MASTER.md for this page only. Dan, Dec 21, 2026: the three therapy pages should look different from each other, be cinematic and dark, with a dark and a light mode.

- **Scrolling comes first.** Moving pictures are for watching. No taps, drags, mouse effects, pinned sections or scroll-driven scenes. Canvases have `pointer-events: none`.
- **Look:** a dark room lit by the studio's own panel (`assets/redlight/panel.jpg`, a real photo). Light mode is the same room with the lights on. Red, near-black, pale pink. The shared header and footer keep the site look.
- **Type:** Big Shoulders for headings and numbers, Hanken Grotesk for text. Both self-hosted.
- **Modes:** dark by default; a saved site theme wins.
- **Motion, all self-playing** (`assets/redlight.js`): panel lighting up, lights that spell 8, eight waves, light falling through skin, video running times in lights, soreness chart. One pause button; reduced motion shows stills.
- Dan gave the number of wavelengths (8), not which ones. Never list them. Brand and session length stay out until he gives them.
- Videos are YouTube links, never from sellers. Photos are real; client photos need written OK.
- Edit `_build/redlight_body.html` and `_build/build_redlight.py`, then run the script. Bump `V` when the CSS or JS changes.
