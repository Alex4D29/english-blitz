// Your own word pictures in place of emoji (img/pics/<word>.webp, listed in data/pics.js
// by tools/make-pics.py).
//
// Games keep working with emoji: they set textContent to "🍎" as always. This watches the
// page, and wherever a word list's emoji appears as text and that word has a picture, it
// wraps the emoji: <span class="pic-img"><span class="pic-glyph">🍎</span></span>. The
// outer span shows the picture as its background, and the emoji inside is invisible but
// still there, so the size, the layout and textContent (games compare it) don't change.
// A word without a picture just stays an emoji, so pictures can arrive a few at a time.
//
// The swap goes by emoji, everywhere on the page: an emoji used for a word should mean
// that word wherever it appears (arrow uses 🏹, not ➡️, which is also a UI arrow).
(function () {
  const words = new Set((window.PIC_WORDS || []).map((w) => w.toLowerCase()));
  if (!words.size || !window.WORD_LISTS) return;

  const VS16 = /️/g;
  const urlFor = new Map(); // emoji (without U+FE0F) → image url
  const add = (word, emoji) => {
    if (!word || !emoji) return;
    const w = word.toLowerCase(), e = emoji.replace(VS16, "");
    if (words.has(w) && !urlFor.has(e)) urlFor.set(e, `img/pics/${encodeURIComponent(w)}.webp`);
  };
  for (const list of window.WORD_LISTS) {
    for (const it of list.items) {
      (it.pics || []).forEach((p) => add(p.word, p.emoji));
      if (it.emoji) add(it.word || it.text, it.emoji);
    }
  }
  if (!urlFor.size) return;

  // Longest first, so a two-part emoji isn't matched by its first half; U+FE0F optional.
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const keys = [...urlFor.keys()].sort((a, b) => b.length - a.length);
  // (?!…): an emoji followed by U+2060 (an invisible "word joiner") stays an emoji, for props that aren't the word:
  // Penalty Kick's football is "⚽\u2060", so it isn't swapped for the "ball" picture.
  const any = keys.map((k) => [...k].map(esc).join("\uFE0F?") + "\uFE0F?").join("|");
  const re = new RegExp(`(?:${any})(?!\uFE0F?\u2060)`, "gu");

  const css = document.createElement("style");
  css.textContent = `
    .pic-img { display:inline-block; position:relative; background:var(--pic) center / contain no-repeat !important;
      padding:0 !important; border:0 !important; border-radius:0 !important; box-shadow:none !important;
      text-shadow:none !important; -webkit-text-stroke:0 !important; }
    .pic-img > .pic-glyph { opacity:0; }
    /* In the games, pictures are drawn 30% bigger than the emoji they replace (2026-12-21, you asked: big pictures are
       easier to see). The emoji was sized like a letter, but a picture needs more room to read at a glance. Signs and
       buttons that fit round their picture grow with it. A game can set its own size: .xx .pic-img { width:…; height:… }. */
    :where(#game, #versus) .pic-img { width:1.3em; height:1.3em; vertical-align:middle; } /* (:where keeps it weak, so a game's own size wins) */`;
  document.head.appendChild(css);
  // Load them all up front, so a picture never pops in after the emoji.
  urlFor.forEach((u) => { new Image().src = u; });

  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "OPTION", "TITLE", "NOSCRIPT"]);
  function wrapText(node) {
    const parent = node.parentNode;
    if (!parent || parent.nodeType !== 1 || SKIP.has(parent.nodeName)) return;
    if (parent.namespaceURI !== "http://www.w3.org/1999/xhtml") return; // SVG <text> can't hold spans
    if (parent.classList.contains("pic-glyph")) return;
    const text = node.nodeValue;
    re.lastIndex = 0;
    if (!re.test(text)) return;
    re.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const outer = document.createElement("span");
      outer.className = "pic-img";
      outer.style.setProperty("--pic", `url("${urlFor.get(m[0].replace(VS16, ""))}")`);
      const glyph = document.createElement("span");
      glyph.className = "pic-glyph";
      glyph.textContent = m[0];
      outer.appendChild(glyph);
      frag.appendChild(outer);
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    parent.replaceChild(frag, node);
  }
  function scan(root) {
    if (root.nodeType === 3) return wrapText(root);
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) found.push(walker.currentNode);
    found.forEach(wrapText);
  }
  // The picture's emoji changed in place (glyph.textContent = …): unwrap and look again.
  function recheckGlyph(node) {
    const glyph = node.parentNode;
    const outer = glyph && glyph.parentNode;
    if (!outer || !outer.classList || !outer.classList.contains("pic-img") || !outer.parentNode) return;
    const t = document.createTextNode(glyph.textContent);
    outer.parentNode.replaceChild(t, outer);
    wrapText(t);
  }

  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "characterData") {
        if (m.target.parentNode && m.target.parentNode.classList && m.target.parentNode.classList.contains("pic-glyph")) recheckGlyph(m.target);
        else wrapText(m.target);
      } else {
        m.addedNodes.forEach(scan);
      }
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  scan(document.body);

  window.Pics = { has: (emoji) => urlFor.has(String(emoji).replace(VS16, "")), url: (emoji) => urlFor.get(String(emoji).replace(VS16, "")) };
})();
