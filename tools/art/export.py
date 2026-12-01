# Writes the generated SVG art into src/art/. pets.py and scenes.py are copied from the approved
# mockups in xom-research/tv-launcher/mockups; edit them here and rerun: python3 tools/art/export.py
from pathlib import Path

from fx import FX
from pets import PETS, defs
from scenes import SCENES

OUT = Path(__file__).resolve().parents[2] / "src" / "art"
(OUT / "scenes").mkdir(parents=True, exist_ok=True)
(OUT / "fx").mkdir(parents=True, exist_ok=True)
(OUT / "pets.svg").write_text(defs(sorted(PETS)) + "\n")
for slug, scene in SCENES.items():
    (OUT / "scenes" / f"{slug}.svg").write_text(scene() + "\n")
for slug, fx in FX.items():
    (OUT / "fx" / f"{slug}.html").write_text(fx() + "\n")
