"""Re-apply the Nov 28 2026 research blocks (PubMed paragraphs, answer paragraphs, Updated dates)
to the 8 pages after any builder that regenerates them is re-run. Safe to run twice.
Run from _build:  python3 apply_research_patch.py
Pages: glp-1-muscle-loss, how-much-protein-after-40, strength-training-for-women-over-50,
what-is-private-personal-training, personal-trainer-fullerton / anaheim-hills / brea / yorba-linda."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
patch = json.loads((Path(__file__).parent / "nov28_research_patch.json").read_text())
for slug, hunks in patch.items():
    path = ROOT / f"{slug}.html"
    lines = path.read_text().split("\n")
    done = 0
    for h in hunks:
        old, new, before = h["old"], h["new"], h["before"]
        n = len(new)
        if n and any(lines[i:i + n] == new for i in range(len(lines) - n + 1)):
            done += 1
            continue  # already applied
        if old:
            k = len(old)
            idx = next((i for i in range(len(lines) - k + 1) if lines[i:i + k] == old), None)
            if idx is None:
                print("WARN no match", slug, old[0][:70]); continue
            lines[idx:idx + k] = new
        else:
            idx = next((i for i, l in enumerate(lines) if l == before), None)
            if idx is None:
                print("WARN no anchor", slug, before[:70]); continue
            lines[idx + 1:idx + 1] = new
        done += 1
    path.write_text("\n".join(lines))
    print(slug, f"{done}/{len(hunks)} hunks")
