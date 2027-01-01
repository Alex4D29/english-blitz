// 🧸 Explore toys that change to show their word (you loved the 🎈 big/small balloon and the 🐱📦 cat-and-box).
// Each returns critter fields for js/explore.js: { art, words, tap, still }, so a place just spreads it in:
//   { s: 0, x: 50, y: 97, k: 1.2, ...Toys.swap([["sunny", "☀️"], ["rainy", "🌧️"]]) }
//  - swap(items): one picture that pops into the next one (and says its word)
//  - hat(items):  a magic hat 🎩 that pops out a different thing each tap
//  - pose(html, words): your own art; a tap sets data-p="<word>" on its .tg-pose, and CSS moves things to match
// (built-in poses below: Toys.light() 🚦 stop / go, Toys.jack() 🤡 up / down)
(function () {
  "use strict";
  const U = "calc(min(8.5vw,12vh) * var(--fk,1))";
  const css = document.createElement("style");
  css.textContent = `
#explore .tg-swap,#explore .tg-hat,#explore .tg-pose{position:relative;display:block;width:calc(${U} * 1.1);height:calc(${U} * 1.15)}
#explore .tg-swap i,#explore .tg-hat i{position:absolute;left:50%;bottom:0;font-style:normal;line-height:1;font-size:calc(${U} * .95);transform:translateX(-50%) scale(0);transition:transform .3s cubic-bezier(.3,1.6,.5,1)}
#explore .tg-swap i.on{transform:translateX(-50%) scale(1)}
#explore .tg-hat .hb{position:absolute;left:50%;bottom:0;line-height:1;font-size:calc(${U} * .95);transform:translateX(-50%);z-index:2;width:1em}
#explore .tg-hat i{font-size:calc(${U} * .7);bottom:30%;z-index:1;transition:transform .35s cubic-bezier(.3,1.6,.5,1),bottom .35s cubic-bezier(.3,1.6,.5,1)}
#explore .tg-hat i.on{bottom:95%;transform:translateX(-50%) scale(1)}
/* 🚦 stop / go */
#explore .tg-light .box{position:absolute;left:28%;width:44%;top:0;height:78%;background:#37474f;border:3px solid #222;border-radius:10px}
#explore .tg-light .pole{position:absolute;left:46%;width:8%;top:76%;bottom:0;background:#607d8b}
#explore .tg-light b{position:absolute;left:18%;width:64%;aspect-ratio:1;border-radius:50%;background:#555;transition:background .2s,box-shadow .2s}
#explore .tg-light .r{top:8%}#explore .tg-light .y{top:38%}#explore .tg-light .g{top:68%}
#explore .tg-light[data-p="stop"] .r{background:#ff1744;box-shadow:0 0 14px #ff1744}
#explore .tg-light[data-p="go"] .g{background:#00e676;box-shadow:0 0 14px #00e676}
/* 🤡 jack-in-the-box: up / down */
#explore .tg-jack .bx{position:absolute;left:10%;width:80%;bottom:0;height:45%;background:#e53935;border:3px solid #222;border-radius:6px;z-index:2}
#explore .tg-jack .bx::after{content:"";position:absolute;left:-8%;right:-8%;top:-14%;height:22%;background:#fdd835;border:3px solid #222;border-radius:4px;transition:transform .3s;transform-origin:0 100%}
#explore .tg-jack[data-p="up"] .bx::after{transform:rotate(-70deg)}
#explore .tg-jack .jk{position:absolute;left:50%;bottom:10%;line-height:1;font-size:calc(${U} * .6);transform:translateX(-50%);transition:bottom .35s cubic-bezier(.3,1.7,.5,1);z-index:1}
#explore .tg-jack .jk::before{content:"";position:absolute;left:42%;width:16%;top:90%;height:0;background:repeating-linear-gradient(#bbb 0 4px,#555 4px 6px);transition:height .35s cubic-bezier(.3,1.7,.5,1)}
#explore .tg-jack[data-p="up"] .jk{bottom:110%}
#explore .tg-jack[data-p="up"] .jk::before{height:150%}
`;
  document.head.appendChild(css);

  function pop(el, list, k) { list.forEach((x, i) => x.classList.toggle("on", i === k)); }
  const Toys = {
    swap(items) {
      return {
        still: true, words: items,
        art: `<span class="tg-swap">${items.map((w, i) => `<i class="${i ? "" : "on"}">${w[1]}</i>`).join("")}</span>`,
        tap(el, n) {
          const its = [...el.querySelectorAll(".tg-swap i")], k = n % its.length;
          its.forEach((x) => x.classList.remove("on"));
          setTimeout(() => its[k].classList.add("on"), 60);
        },
      };
    },
    hat(items) {
      let t = 0;
      return {
        still: true, words: items,
        art: `<span class="tg-hat"><span class="hb"><svg viewBox="0 0 100 86" aria-hidden="true"><g stroke="#222" stroke-width="3.5" stroke-linejoin="round"><path d="M22 66L16 12Q50 2 84 12L78 66Z" fill="#5e35b1"/><path d="M21 50L23 66H77L79 50Q50 58 21 50Z" fill="#fdd835"/><ellipse cx="50" cy="70" rx="46" ry="12" fill="#5e35b1"/><circle cx="38" cy="30" r="9" fill="#fff"/><circle cx="62" cy="29" r="10.5" fill="#fff"/></g><circle cx="39" cy="31" r="4" fill="#222"/><circle cx="63" cy="31" r="5" fill="#222"/></svg></span>${items.map((w) => `<i>${w[1]}</i>`).join("")}</span>`,
        tap(el, n) {
          const its = [...el.querySelectorAll(".tg-hat i")];
          pop(el, its, n % its.length);
          clearTimeout(t); t = setTimeout(() => its.forEach((x) => x.classList.remove("on")), 1800);
        },
      };
    },
    pose(html, words) {
      return {
        still: true, words, art: html,
        tap(el, n) { el.querySelector(".tg-pose").dataset.p = words[n % words.length][0]; },
      };
    },
    light() { return Toys.pose(`<span class="tg-pose tg-light"><span class="pole"></span><span class="box"><b class="r"></b><b class="y"></b><b class="g"></b></span></span>`, [["stop", "✋"], ["go", "🚗"]]); },
    jack() { return Toys.pose(`<span class="tg-pose tg-jack"><span class="jk">🤡</span><span class="bx"></span></span>`, [["up", "⬆️"], ["down", "⬇️"]]); },
  };
  window.Toys = Toys;
})();
