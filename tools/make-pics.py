"""Turn the raw word pictures into small game images.

Usage (from the repo root):
    python tools/make-pics.py ["C:/Users/user/Pictures/English Dash pictures"]

Each source file is named after its word (apple.png, yo-yo.webp, ...); any image
format works whatever its extension says. For each one this:
  - clears a white background if it has none (Gemini sometimes gives white),
  - drops faint stray pixels and crops to the picture with a little margin,
  - centres it on a square and shrinks it to SIZE px,
  - saves img/pics/<word>.webp,
and then writes data/pics.js, the list the game reads (js/pics.js).
Words that aren't in data/lists.js are reported and skipped.
Needs Pillow (python -m pip install pillow) and node.
"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image

SIZE = 256        # final square size in px (shown at up to ~140 px, so sharp on a retina iPad)
PAD = 0.04        # margin around the picture, as a fraction of the square
FAINT = 24        # alpha at or below this counts as background

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "Pictures" / "English Dash pictures"
OUT = ROOT / "img" / "pics"


def list_words():
    js = "global.window={};require(process.argv[1]);const s=new Set();" \
         "for(const l of window.WORD_LISTS)for(const it of l.items){" \
         "(it.pics||[]).forEach(p=>p.word&&s.add(p.word.toLowerCase()));" \
         "if(it.emoji&&(it.word||it.text))s.add((it.word||it.text).toLowerCase());}" \
         "console.log(JSON.stringify([...s]))"
    out = subprocess.run(["node", "-e", js, str(ROOT / "data" / "lists.js")], capture_output=True, text=True, check=True)
    return set(json.loads(out.stdout))


def clear_white(im):
    """If the picture has no transparency, flood the white background away from the corners."""
    if im.getchannel("A").getextrema()[0] < 250:
        return im
    rgb = im.convert("RGB")
    w, h = im.size
    for corner in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if min(rgb.getpixel(corner)) > 235:
            from PIL import ImageDraw
            ImageDraw.floodfill(rgb, corner, (255, 0, 255), thresh=40)
    px = rgb.load()
    alpha = im.getchannel("A")   # a copy: it has to be put back at the end
    a = alpha.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == (255, 0, 255):
                a[x, y] = 0
    im.putalpha(alpha)
    return im


def process(path):
    im = Image.open(path).convert("RGBA")
    im = clear_white(im)
    alpha = im.getchannel("A").point(lambda v: 0 if v <= FAINT else v)
    im.putalpha(alpha)
    box = alpha.getbbox()
    if not box:
        return None
    im = im.crop(box)
    side = round(max(im.size) / (1 - 2 * PAD))
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    return sq.resize((SIZE, SIZE), Image.LANCZOS)


def main():
    words = list_words()
    OUT.mkdir(parents=True, exist_ok=True)
    done, skipped = [], []
    # match names loosely (yoyo.webp is yo-yo), and if one word has two files, the newest wins
    key = lambda w: "".join(c for c in w.lower() if c.isalnum())
    by_key = {key(w): w for w in words}
    files = sorted((f for f in SRC.rglob("*") if f.is_file() and "maps" not in f.relative_to(SRC).parts),
                   key=lambda f: f.stat().st_mtime)   # subfolders too (cvc/ ...), but not the island maps
    for f in files:
        word = by_key.get(key(f.stem))
        if word is None:
            skipped.append(f.name)
            continue
        try:
            img = process(f)
        except Exception as e:  # not an image
            skipped.append(f"{f.name} ({e.__class__.__name__})")
            continue
        if img is None:
            skipped.append(f"{f.name} (empty)")
            continue
        img.save(OUT / f"{word}.webp", "WEBP", quality=88, method=6)
        done.append(word)
    # keep pictures made earlier whose source isn't in this folder any more
    have = sorted(p.stem for p in OUT.glob("*.webp") if p.stem in words)
    (ROOT / "data" / "pics.js").write_text(
        "// Words that have a picture in img/pics/<word>.webp. Made by tools/make-pics.py: don't edit.\n"
        f"window.PIC_WORDS = {json.dumps(have)};\n", encoding="utf-8")
    done = sorted(set(done))
    print(f"made {len(done)}: {', '.join(done)}")
    print(f"{len(have)} pictures in the game")
    if skipped:
        print("skipped (not a word in the lists, or not an image):", ", ".join(skipped))
    # pictures are swapped in by emoji (js/pics.js): two picture words sharing an emoji show the same picture
    clash = subprocess.run(["node", str(ROOT / "tools" / "pic-clashes.js"), str(ROOT / "data" / "lists.js"), str(ROOT / "data" / "pics.js")],
                           capture_output=True, text=True, check=True).stdout.strip()
    if clash:
        print("SAME EMOJI! Give one of each pair its own emoji in data/lists.js:")
        print(clash)

if __name__ == "__main__":
    main()
