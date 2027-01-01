import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import {execSync} from "node:child_process";
const require = createRequire("C:/Users/user/warioware-tools/package.json"); const { chromium } = require("playwright");
const R="C:/Users/user/warioware-english";
const T={".html":"text/html",".js":"text/javascript",".css":"text/css",".webp":"image/webp"};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]);fs.readFile(path.join(R,u),(e,d)=>{if(e){r.writeHead(404);return r.end()}
 if(u.endsWith("js/frame.js")) d=d.toString().replace("  // Time used so far in the round","  window.__st = state;\n  // Time used so far in the round");
 r.writeHead(200,{"content-type":T[path.extname(u)]||"application/octet-stream"});r.end(d)})}).listen(0);
await new Promise(r=>srv.on("listening",r)); const base=`http://localhost:${srv.address().port}/index.html`;
let games=process.argv.slice(2);
if(!games.length){games=execSync("git diff --name-only",{cwd:R}).toString().split("\n").filter(f=>f.startsWith("games/")).map(f=>f.slice(6,-3));
 for(const f of fs.readdirSync(R+"/games")) if(/window\.(Carve|Flip)|CarveGame|FlipCards|FlipGame/.test(fs.readFileSync(`${R}/games/${f}`,"utf8"))) games.push(f.slice(0,-3)); games=[...new Set(games)];}
const b=await chromium.launch({channel:"msedge",args:["--edge-skip-compat-layer-relaunch","--mute-audio"]});
async function one(g){const c=await b.newContext({viewport:{width:1024,height:700}});const p=await c.newPage();const errs=[];
 p.on("pageerror",e=>errs.push(e.message.slice(0,120)));p.on("console",m=>{if(m.type()=="error"&&!/Failed to load|speech/.test(m.text()))errs.push(m.text().slice(0,120))});
 try{await p.goto(base);await p.evaluate(()=>{localStorage.clear();localStorage.setItem("wwe.char",JSON.stringify("blitz"));localStorage.setItem("wwe.tutorial","false")});
 await p.goto(`${base}?game=${g}&list=cvc`);
 await p.evaluate(()=>{window.__m={max:0,span:0,pauses:0,starts:0};let last=null,from=0,cur=null;setInterval(()=>{const bs=[...document.querySelectorAll("button")].filter(b=>b.offsetParent&&!b.disabled);if(!(document.querySelector("#quitBtn")||{}).offsetParent)for(const t of [b=>b.id==="watchNo",b=>/JUST PLAY/.test(b.textContent),b=>b.classList.contains("ms-go")||/LET'S GO/.test(b.textContent),b=>b.id==="funBtn"]){const x=bs.find(t);if(x){x.click();break}}},200);
  setInterval(()=>{const s=window.__st,c=s&&s.current;if(!c||s.reported||c.frozenAt){from=0;return}if(c!==cur){cur=c;__m.starts++}const n=performance.now();if(c.pauseTo&&n<c.pauseTo){if(!from){from=n;__m.pauses++}__m.max=Math.max(__m.max,n-from)}else from=0;__m.el=(n-c.t0)|0},30)});
 await p.waitForFunction(()=>window.__st&&__st.current,null,{timeout:12000});const t0=Date.now();let k=0;
 while(Date.now()-t0<8000){const pt=await p.evaluate(()=>{const g=document.querySelector("#game");if(!g)return null;const v=[...g.querySelectorAll("button,[class*=opt],[class*=sign],[class*=card]")].filter(e=>e.offsetParent&&!e.disabled);if(!v.length||Math.random()<.2){const r=g.getBoundingClientRect();return[r.left+r.width*Math.random(),r.top+r.height*Math.random()]}const r=v[Math.floor(Math.random()*v.length)].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
  if(pt){await p.mouse.move(pt[0],pt[1]);await p.mouse.down();if(k++%3==0)await p.mouse.move(200+Math.random()*600,150+Math.random()*350,{steps:3});await p.mouse.up()}await p.waitForTimeout(160)}
 const m=await p.evaluate(()=>__m);console.log(`${m.max>5000||errs.length?"!!":"ok"} ${g} longest=${m.max|0} pauses=${m.pauses} rounds=${m.starts} ${[...new Set(errs)].join(" | ")}`)}catch(e){console.log("!! "+g+" "+e.message.split("\n")[0]+" "+errs.join("|"))}
 await c.close()}
const q=[...games];await Promise.all([...Array(8)].map(async()=>{while(q.length)await one(q.shift())}));await b.close();srv.close();
