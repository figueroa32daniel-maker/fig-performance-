# /vibration-therapy-placentia

Overrides MASTER.md for this one page. On Dec 21, 2026 Dan turned down the first version (lime and blue) and asked for: cinematic, dark, engaging, more visuals and motion graphics, a dark and a light mode, credible YouTube videos next to the studies, and a photo gallery. It must not look like the red light page (glowing red) or the InBody page (aqua body scan).

- **Color:** the homepage's dark palette, near-black `#0b0e14` with one gold `#ffa62b`. Red-orange only for "too much shaking" and "no" answers. Light mode is cream and navy. Dark is this page's default; a visitor's saved choice wins.
- **Type:** Archivo and Inter, as on the homepage.
- **Idea:** sand on a shaking steel plate (Chladni patterns). The camera follows the scroll. Then the point figure, the 7,000-minute grains, the live wave over the settings sliders, and real studio footage.
- **Motion:** "Pause motion" in the page bar stops all of it. Reduced motion shows still frames.
- **Files:** `_build/vibration_body.html` (text), `_build/build_vibration.py` (FAQ, head, schema), `assets/vibration.css`, `assets/vibration-plate.js`, `assets/vibration-scene.js`, `assets/vibration.js`. All styles sit under `#main` with `vt-` class names. The site CSP blocks inline styles, inline scripts and embedded players, so videos are links to YouTube.
- **Videos:** only sources that do not sell machines. No product or affiliate links (Dan).
- **Left empty on purpose:** the machine's brand, model and settings.
- **Photos:** real ones only. There is no real photo of the platform yet.
