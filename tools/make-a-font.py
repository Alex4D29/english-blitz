"""Make fonts/dash-a-*.woff2: tiny fonts holding ONE glyph, a single-storey lowercase "a" (the round
"a" kids learn to write), drawn to sit beside the game's chunky fonts (Arial Black on PCs, Arial Rounded
MT Bold on the iPad). css/frame.css loads them as "Dash A" with unicode-range U+0061 and puts that
family first in every font stack, so every other letter still comes from the normal font.

Our own drawing (a ring plus a round-ended stem), not copied from any font.
Run: python tools/make-a-font.py   (needs: pip install fonttools skia-pathops brotli)
"""
import math, os
import pathops
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen

UPM = 2048
K = 0.5523  # cubic bezier circle constant


def ellipse(p, x0, y0, x1, y1):
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    p.moveTo(cx + rx, cy)
    p.cubicTo(cx + rx, cy + ry * K, cx + rx * K, cy + ry, cx, cy + ry)
    p.cubicTo(cx - rx * K, cy + ry, cx - rx, cy + ry * K, cx - rx, cy)
    p.cubicTo(cx - rx, cy - ry * K, cx - rx * K, cy - ry, cx, cy - ry)
    p.cubicTo(cx + rx * K, cy - ry, cx + rx, cy - ry * K, cx + rx, cy)
    p.close()


def pill(p, x0, y0, x1, y1):
    """A vertical bar with round ends (a stadium)."""
    r = (x1 - x0) / 2
    cx = x0 + r
    p.moveTo(x1, y1 - r)
    p.cubicTo(x1, y1 - r + r * K, cx + r * K, y1, cx, y1)
    p.cubicTo(cx - r * K, y1, x0, y1 - r + r * K, x0, y1 - r)
    p.lineTo(x0, y0 + r)
    p.cubicTo(x0, y0 + r - r * K, cx - r * K, y0, cx, y0)
    p.cubicTo(cx + r * K, y0, x1, y0 + r - r * K, x1, y0 + r)
    p.close()


def glyph_a(stem, side, cap, adv, lsb=70, xh=1062, over=24):
    """stem: stem width; side: the bowl's left stroke; cap: its top/bottom strokes."""
    right = adv - lsb
    sx0 = right - stem
    outer, inner, bar = pathops.Path(), pathops.Path(), pathops.Path()
    ellipse(outer, lsb, -over, sx0 + stem * 0.62, xh + over)
    ellipse(inner, lsb + side, -over + cap, sx0 + 4, xh + over - cap)
    pill(bar, sx0, -over * 0.5, right, xh + over * 0.5)
    shape = pathops.op(outer, bar, pathops.PathOp.UNION)
    shape = pathops.op(shape, inner, pathops.PathOp.DIFFERENCE)
    return shape


def build(weight, stem, side, cap, adv, out):
    shape = glyph_a(stem, side, cap, adv)
    pen = T2CharStringPen(adv, None)
    shape.draw(pen)
    a_cs = pen.getCharString()
    npen = T2CharStringPen(adv // 2, None)
    notdef = npen.getCharString()

    fb = FontBuilder(UPM, isTTF=False)
    fb.setupGlyphOrder([".notdef", "a"])
    fb.setupCharacterMap({0x61: "a"})
    name = "Dash A"
    style = "Black" if weight >= 900 else "Bold"
    fb.setupCFF(f"DashA-{style}", {"FullName": f"{name} {style}"}, {".notdef": notdef, "a": a_cs}, {})
    fb.setupHorizontalMetrics({".notdef": (adv // 2, 0), "a": (adv, 70)})
    fb.setupHorizontalHeader(ascent=1854, descent=-434)
    fb.setupNameTable({"familyName": name, "styleName": style})
    fb.setupOS2(sTypoAscender=1854, sTypoDescender=-434, usWinAscent=1854, usWinDescent=434,
                usWeightClass=weight, sxHeight=1062, sCapHeight=1466)
    fb.setupPost()
    fb.font.flavor = "woff2"
    fb.save(out)
    print(out, os.path.getsize(out), "bytes")


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    outdir = os.path.join(here, "..", "fonts")
    os.makedirs(outdir, exist_ok=True)
    # Heavy: beside Arial Black / Arial Rounded MT Bold (the game's main font, weight 900)
    build(900, stem=330, side=300, cap=230, adv=1300, out=os.path.join(outdir, "dash-a-900.woff2"))
    # Bold: beside system-ui at 700-800 (notes and hints)
    build(700, stem=250, side=230, cap=180, adv=1170, out=os.path.join(outdir, "dash-a-700.woff2"))
