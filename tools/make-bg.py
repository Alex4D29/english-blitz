"""Turn painted Explore backgrounds into game files.

  python tools/make-bg.py abc-town abc          (every painting in backgrounds/abc-town)
  python tools/make-bg.py abc-town abc park     (just the park)

Reads  C:/Users/user/Pictures/English Dash pictures/backgrounds/<folder>/<name>.(png|jpg|webp)
Writes img/bg/<prefix>-<name>.webp, at most 1600 px wide. Then put that path in the place's ART list (js/explore.js).
The road should fill 63-72% of the way down the picture, like the layout pictures.
"""
import sys
from pathlib import Path
from PIL import Image

SRC = Path("C:/Users/user/Pictures/English Dash pictures/backgrounds")
OUT = Path(__file__).resolve().parent.parent / "img" / "bg"

if len(sys.argv) < 3:
    sys.exit(__doc__)
folder, prefix, only = SRC / sys.argv[1], sys.argv[2], sys.argv[3:]
OUT.mkdir(parents=True, exist_ok=True)
for f in sorted(folder.iterdir()):
    if f.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp") or (only and f.stem not in only):
        continue
    im = Image.open(f).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    out = OUT / f"{prefix}-{f.stem.lower().replace(' ', '-')}.webp"
    im.save(out, quality=82, method=6)
    print(f"{f.name} -> {out.name}  {im.width}x{im.height}  {out.stat().st_size // 1024} KB")
