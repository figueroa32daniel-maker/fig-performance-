# InBody scan page (/inbody-scan-placentia) and its five guides

Overrides MASTER.md for these pages only. Dan, Dec 21, 2026: the InBody, red light and vibration pages must look high tech, cinematic and different from each other.

- **Look:** an analyzer at night. Near-black, glass panels, hairlines. Aqua always means lean tissue, amber means fat, blue means water. No site gold inside `#main`; the shared header and footer keep the site look.
- **Bodies:** a man and a woman, drawn from about 100,000 points each side by side (`assets/inbody-scan.js`, picture data in `assets/inbody-figures.js`). Dan asked for both. The woman wears a sports top and shorts.
- **Type:** Geist, with Geist Mono for readings. Both self-hosted.
- **Scrolling comes first.** Animations cannot be tapped or dragged and never hold the page. The full-screen scan moves on as the reader scrolls.
- **Modes:** dark by default, with a light mode button in the bar under the header. The shared theme button is hidden here.
- **Facts:** the scanner is an InBody (Dan, Dec 21, 2026). Its model is not known, so never name one as ours. Sample numbers stay labelled as samples. AI pictures stay labelled "Illustration".
- **Videos** are links to YouTube, never from sellers.
- Edit `_build/inbody/`, then run `python3 build_inbody.py` in `_build` (needs Node). Bump `V` when an asset changes.
