# Vibration therapy page (/vibration-therapy-placentia)

Overrides MASTER.md for this page only. Dan, Dec 21, 2026: this page does not have to match the website; it has its own cinematic look.

- **Scrolling comes first.** Moving pictures are for watching. No taps, drags, mouse effects, pinned sections or scroll-driven scenes. Every canvas has `pointer-events: none`. Dan found the interactive version confusing on his phone.
- **Look:** black, silver and liquid metal. Oil-slick color appears only where something shakes. Red-orange means too much, or no. Green means promising. No site gold inside `#main`. The shared header and footer keep the site look.
- **Type:** Unbounded (light, wide) for headings and numbers, Hanken Grotesk for text. Both self-hosted.
- **Modes:** dark by default, light mode is a white studio. Both must work.
- **Motion, all self-playing:** liquid metal drop (`vibration-film.js`), figure switching between bent and locked knees (`vibration-scene.js`), sand plate (`vibration-plate.js`), three speed waves (`vibration.js`). One pause button stops them all; reduced motion shows stills.
- Must stay different from the red light page (glowing red panel) and the InBody page (aqua and amber body of points).
- Machine brand, model and settings stay empty until Dan gives them. Videos are links, never from sellers.
- Edit `_build/vibration_body.html` and `_build/build_vibration.py`, then run the script. Bump `V` when an asset changes.
