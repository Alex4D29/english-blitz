// RHYMES: what the rhyming games share (Rhyme Rap, Roll Over!, Silly Soup, Rhyme Bubbles, Splash Slides).
// Two words rhyme when they're the same from the first vowel on (c-at, h-at; m-oon, sp-oon). That's true for every CVC
// and SOUNDS word with a picture; NOT for VOCAB or sight words (donkey / monkey, to / go), so rhyming games don't take those.
(function () {
  const TEXT = { rhyme: "THEY RHYME!", rhymeSay: "They rhyme!" };
  const CSS = `
  .rhy-eg { position:absolute; inset:0; z-index:20; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4%; border:5px solid #111; border-radius:16px; background:radial-gradient(circle at 50% 45%, #7a4fe0, #3b1a6e 75%); transition:opacity .25s; }
  .rhy-eg .pair { display:flex; gap:5%; justify-content:center; width:100%; }
  .rhy-eg .pair div { width:min(40%, 230px); box-sizing:border-box; padding:10px 6px 12px; text-align:center; background:#fff; color:#111; border:6px solid #111; border-radius:22px; box-shadow:0 7px 0 #111; font-size:clamp(2rem, 9vw, 3.6rem); line-height:1.1; visibility:hidden; }
  .rhy-eg .pair div.on { visibility:visible; animation:rhy-pop .3s cubic-bezier(.2,1.8,.4,1) both; }
  .rhy-eg .pair i { display:block; font-style:normal; font-size:1.9em; line-height:1.15; }
  .rhy-eg b { font-weight:inherit; }
  .rhy-eg.yes b { color:#e8173c; display:inline-block; animation:rhy-thump .4s ease-in-out infinite alternate; }
  .rhy-eg p { margin:0; font-size:clamp(1.8rem, 7vw, 3rem); line-height:1.2; color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; visibility:hidden; }
  .rhy-eg.yes p { visibility:visible; animation:rhy-pop .3s cubic-bezier(.2,1.8,.4,1) both; }
  @media (max-height:480px) { .rhy-eg .pair div { font-size:1.7rem; padding:4px; width:min(30%, 150px); } .rhy-eg p { font-size:1.6rem; } }
  @keyframes rhy-thump { to { transform:scale(1.18); } }
  @keyframes rhy-pop { from { transform:scale(0); } }
  `;
  function injectCss() {
    if (document.getElementById("rhy-css")) return;
    const s = document.createElement("style"); s.id = "rhy-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const cut = (w) => Math.max(0, w.search(/[aeiou]/)); // where the rhyme starts: c|at, sp|oon
  const tail = (w) => w.slice(cut(w));
  const words = (items) => items.filter((it) => it.emoji && /^[a-z]+$/.test(it.text) && it.text !== "jog"); // (jog's picture looks just like run's)
  const sayOf = (it) => it.say || it.text;
  // "cat" with its rhyming part marked: c<b>at</b>, into el
  function mark(el, text) {
    const b = document.createElement("b"); b.textContent = tail(text);
    el.append(text.slice(0, cut(text)), b);
  }
  // The steps: a word, one that rhymes with it, and some that don't (one starts with the same letter when
  // there is one: for "cat", "cap" sounds close but doesn't rhyme).
  function steps(ctx, need, N) {
    const words = window.Rhymes.words(ctx.items);
    const S = [], usedTails = new Set();
    for (const it of words) {
      if (S.length >= need) break;
      const t = tail(it.text), pals = words.filter((o) => o !== it && tail(o.text) === t && o.emoji !== it.emoji);
      if (!pals.length || usedTails.has(t)) continue;
      usedTails.add(t);
      const right = ctx.pick(pals), no = ctx.shuffle(words.filter((o) => tail(o.text) !== t && o.emoji !== right.emoji && o.emoji !== it.emoji));
      const near = no.find((o) => o.text[0] === it.text[0]);
      const wrong = [...new Set([near, ...no].filter(Boolean))].slice(0, N - 1);
      S.push({ it, right, row: ctx.shuffle([right, ...wrong]) });
    }
    return { S, usedTails };
  }
  // Every game opens with an example: two words that rhyme, one after the other, then the part that's the same turns
  // red. `usedTails`: the game's own rhymes, never given away. Returns its length in ms (0: nothing to show).
  function example(ctx, wrap, items, usedTails) {
    injectCss();
    const { tone } = ctx.sfx;
    const all = ctx.shuffle(words(items).filter((o) => !usedTails.has(tail(o.text))));
    const a = all.find((o) => all.some((x) => x.text !== o.text && x.emoji !== o.emoji && tail(x.text) === tail(o.text)));
    if (!a) return 0;
    const b = all.find((x) => x.text !== a.text && x.emoji !== a.emoji && tail(x.text) === tail(a.text));
    const eg = document.createElement("div");
    eg.className = "rhy-eg";
    eg.innerHTML = '<div class="pair"></div><p></p>';
    eg.querySelector("p").textContent = TEXT.rhyme;
    const boxes = [a, b].map((o) => {
      const d = document.createElement("div"), i = document.createElement("i"), t = document.createElement("b");
      i.textContent = o.emoji; t.textContent = tail(o.text);
      d.append(i, o.text.slice(0, cut(o.text)), t); eg.firstChild.appendChild(d);
      return d;
    });
    wrap.appendChild(eg);
    [a, b].forEach((o, i) => ctx.later(() => { boxes[i].classList.add("on"); tone(520 + i * 130, 0.1, "triangle", 0.08); ctx.say(sayOf(o)); }, 150 + i * 950));
    ctx.later(() => { eg.classList.add("yes"); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.08, i * 0.08)); ctx.say(TEXT.rhymeSay); }, 2100);
    ctx.later(() => { eg.style.opacity = "0"; }, 3750);
    ctx.later(() => eg.remove(), 4000);
    return 4000;
  }
  window.Rhymes = { cut, tail, words, sayOf, mark, steps, example };
})();
