// Pictures are swapped in by emoji (js/pics.js), so two picture words that share an emoji both show the first one's
// picture. Run by tools/make-pics.py: prints each clash, nothing if there are none.
global.window = {};
require(process.argv[2]); // data/lists.js
require(process.argv[3]); // data/pics.js
const has = new Set(window.PIC_WORDS), own = new Map(), out = [];
for (const l of window.WORD_LISTS) for (const it of l.items) {
  const ps = [...(it.pics || [])];
  if (it.emoji) ps.push({ word: it.word || it.text, emoji: it.emoji });
  for (const p of ps) {
    if (!p.emoji) continue;
    const e = p.emoji.replace(/\uFE0F/g, ""), w = p.word.toLowerCase();
    if (!has.has(w)) continue;
    if (own.has(e) && own.get(e) !== w) out.push(`${w} shows ${own.get(e)}'s picture (both ${e})`);
    else own.set(e, w);
  }
}
console.log(out.join("\n"));
