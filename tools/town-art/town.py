# Draws ABC Town's backgrounds (all but the park, which is park.py) in the game's own style -> img/bg/abc-*.svg
#   python tools/town-art/town.py
# 1200x900, stretched to fit (preserveAspectRatio="none"). Road y 567-648, plaza at 600,747; houses: SLOTS in js/explore.js.
import math,os
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(D,'..','..')
src=open(D+'/park.py',encoding='utf-8').read()
o=[];a=o.append;INK="#2f5d2a"
exec(src[src.index('def tree'):src.index("a('<svg")])
def begin(sky="#7fd6ff",ray="#9be1ff"):
    o.clear(); a('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900" preserveAspectRatio="none">'); a(f'<rect width="1200" height="900" fill="{sky}"/>')
    for i in range(0,24,2):
        t=[math.pi+math.pi*(i+j)/24 for j in(0,1)]
        a(f'<path d="M600 290L{600+1000*math.cos(t[0]):.0f} {290+1000*math.sin(t[0]):.0f}L{600+1000*math.cos(t[1]):.0f} {290+1000*math.sin(t[1]):.0f}Z" fill="{ray}"/>')
def end(n): a('</svg>'); open(f'{R}/img/bg/abc-{n}.svg','w',encoding='utf-8',newline='\n').write('\n'.join(o))
def ground(base,light,ink,y=285):
    H=f"M-10 {y}Q300 {y-14} 620 {y-4}T1210 {y}V910H-10Z"; a(f'<path d="{H}" fill="{base}"/>')
    a(f'<g fill="{light}"><path d="M-10 350Q260 315 600 342T1210 334V392Q900 420 600 396T-10 414Z"/><path d="M-10 478Q300 440 620 470T1210 462V522Q900 545 600 524T-10 540Z"/><path d="M-10 690Q300 665 620 690T1210 684V742Q900 765 600 746T-10 756Z"/></g>')
    a(f'<path d="{H}" fill="none" stroke="{ink}" stroke-width="5"/>')
def paths(tops,bots,fill,edge,road=None,redge=None,up=False,deco=lambda:None):
    P='<rect x="-20" y="855" width="1240" height="70"/><ellipse cx="600" cy="747" rx="134" ry="82"/><rect x="552" y="640" width="96" height="230"/>'
    if up: P+='<path d="M566 284H634L648 580H552Z"/>'
    P+=''.join(f'<rect x="{x-32}" y="432" width="64" height="150" rx="12"/>' for x in tops)+''.join(f'<rect x="{x-32}" y="808" width="64" height="62" rx="10"/>' for x in bots)
    Q='<rect x="-20" y="567" width="1240" height="81"/>'
    a(f'<g fill="{edge}" stroke="{edge}" stroke-width="12" stroke-linejoin="round" transform="translate(0 5)">{P}</g><g fill="{fill}">{P}</g>'); deco()
    a(f'<g fill="{redge or edge}" stroke="{redge or edge}" stroke-width="12" transform="translate(0 5)">{Q}</g><g fill="{road or fill}">{Q}</g>')
def ring(c,w=9): a(f'<ellipse cx="600" cy="747" rx="104" ry="60" fill="none" stroke="{c}" stroke-width="{w}"/>')
def star(x,y,r,c): a(f'<path d="M'+'L'.join(f'{x+(r if i%2==0 else r*.48)*math.sin(i*math.pi/5):.1f} {y-(r if i%2==0 else r*.48)*.62*math.cos(i*math.pi/5):.1f}' for i in range(10))+f'Z" fill="{c}" stroke="{c}" stroke-width="8" stroke-linejoin="round"/>')
COL=["#ff3b4e","#ffd21f","#1f8fff","#2fc65b","#ff8a1f","#a04cf0"]
def bunting(y,ink,sag=46,bulbs=False):
    for s in range(3):
        x0=s*400; a(f'<path d="M{x0} {y}Q{x0+200} {y+sag*2} {x0+400} {y}" fill="none" stroke="{ink}" stroke-width="4"/>')
        for k in range(7):
            u=(k+.5)/7; x=x0+400*u; yy=y+sag*4*u*(1-u); c=COL[(k+s)%6]
            a(f'<ellipse cx="{x:.0f}" cy="{yy+11:.0f}" rx="10" ry="13" fill="{c}" stroke="{ink}" stroke-width="3.5"/>' if bulbs else f'<path d="M{x-17:.0f} {yy-1:.0f}H{x+17:.0f}L{x:.0f} {yy+34:.0f}Z" fill="{c}" stroke="{ink}" stroke-width="3.5" stroke-linejoin="round"/>')
def awning(x,y,w,h,c,ink,n=5):
    d=w/n; a(f'<g stroke="{ink}" stroke-width="4" stroke-linejoin="round">'+''.join(f'<path d="M{x+w*.08+k*d*.84:.1f} {y}H{x+w*.08+(k+1)*d*.84:.1f}L{x+(k+1)*d:.1f} {y+h}A{d/2:.1f} {d*.42:.1f} 0 0 1 {x+k*d:.1f} {y+h}Z" fill="{c if k%2==0 else "#fff"}"/>' for k in range(n))+'</g>')
def pot(x,y,c):
    flower(x-13,y-30,c,.8); flower(x+14,y-32,"#fff",.75)
    a(f'<path d="M{x-28} {y-36}H{x+28}L{x+20} {y}H{x-20}Z" fill="#e8622c" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><rect x="{x-32}" y="{y-42}" width="64" height="13" rx="5" fill="#ff8347" stroke="{INK}" stroke-width="4"/>')
# ---------- MARKET
begin(); K="#5a3a22"; cloud(420,90,.55); cloud(820,84,.5)
a(f'<path d="M-10 215Q150 150 330 205T690 195T1210 200V400H-10Z" fill="#4fc27a" stroke="{INK}" stroke-width="5"/>')
bunting(66,K)
ground("#86dc55","#8fe15e",INK,296)
a(f'<rect x="-10" y="284" width="1220" height="30" fill="#e9d6b4" stroke="{K}" stroke-width="5"/>')
FR=["#ff3b4e","#ff8a1f","#ffd21f","#5fcf3a","#a04cf0","#ff5fa2"]
for i in range(7):
    x=24+192*i; f=FR[i%6]; g=FR[(i+2)%6]
    a(f'<g stroke="{K}" stroke-width="5" stroke-linejoin="round"><rect x="{x-70}" y="190" width="140" height="62" fill="#8a5630"/><path d="M{x-76} 180V292M{x+76} 180V292" stroke-width="9"/></g>')
    a(f'<g stroke="{K}" stroke-width="3.5">'+''.join(f'<circle cx="{x-54+k*18}" cy="{246-(k%2)*9}" r="11" fill="{f if k<3 else g}"/>' for k in range(7))+'</g>')
    a(f'<g stroke="{K}" stroke-width="5" stroke-linejoin="round"><rect x="{x-82}" y="250" width="164" height="46" rx="4" fill="#d98a45"/><path d="M{x-82} 273H{x+82}" stroke-width="3.5"/></g>')
    awning(x-92,138,184,48,["#ff3b4e","#1f8fff","#ff8a1f","#2fc65b"][i%4],K)
def md():
    a('<g fill="none" stroke="#d3bd95" stroke-width="7"><ellipse cx="600" cy="747" rx="104" ry="62"/><ellipse cx="600" cy="747" rx="58" ry="34"/>'+''.join(f'<path d="M{600+58*math.cos(t):.0f} {747+34*math.sin(t):.0f}L{600+104*math.cos(t):.0f} {747+62*math.sin(t):.0f}"/>' for t in[k*math.pi/5 for k in range(10)])+'</g>')
paths((216,600,984),(372,828),"#f3e2c2","#a08058","#c9bfb2","#8a7d6d",deco=md)
a('<g fill="#dbd3c8">'+''.join(f'<rect x="{-20+k*62+(r%2)*31}" y="{573+r*24}" width="54" height="18" rx="9"/>' for r in range(3) for k in range(21))+'</g>')
for x,y,c in((44,540,"#ff5fa2"),(1160,540,"#ffd21f"),(40,836,"#ff8a1f")): pot(x,y,c)
for x,y in((340,360),(480,420),(730,380),(860,470),(1120,400),(90,410),(200,720),(960,700),(480,830),(1040,800),(720,520)): tuft(x,y)
end("market")
# ---------- PLAYGROUND
begin(); K="#2b3a55"; cloud(140,140,.6); cloud(700,100,.6)
a(f'<path d="M-10 230'+''.join(f'A42 40 0 0 1 {-10+(k+1)*82} {230-(k%2)*8}' for k in range(15))+f'V400H-10Z" fill="#45b85c" stroke="{INK}" stroke-width="5"/>')
ground("#8be05a","#95e664",INK,290)
a(f'<path d="M-10 276Q300 262 620 270T1210 274V322Q900 336 600 326T-10 328Z" fill="#ffdc7d" stroke="#b98436" stroke-width="5"/>')
def bar(d,c,w=11): a(f'<path d="{d}" fill="none" stroke="{K}" stroke-width="{w+8}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
bar("M644 308V214Q716 84 788 214V308M716 150V308M644 256H788M648 206H784","#a04cf0",9)
bar("M452 306V150M506 306V150M452 190H506M452 230H506M452 270H506","#1f8fff",9)
a(f'<path d="M438 152L479 104L520 152Z" fill="#ffd21f" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>')
bar("M512 176Q550 180 562 230T622 298","#ff3b4e",22); a('<path d="M520 172Q556 178 569 226T622 289" fill="none" stroke="#ff8b94" stroke-width="6" stroke-linecap="round"/>')
bar("M6 308L34 140L62 308M126 308L154 140L182 308M34 140H154","#ff8a1f",10)
for x in(70,120): a(f'<path d="M{x-13} 146V246M{x+13} 146V246" stroke="{K}" stroke-width="4"/><rect x="{x-20}" y="243" width="40" height="13" rx="6" fill="#ff3b4e" stroke="{K}" stroke-width="4"/>')
a(f'<path d="M1080 308L1106 252L1132 308Z" fill="#1f8fff" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>'); bar("M1034 282L1178 222","#ffd21f",13); bar("M1052 272V246M1160 226V200","#ff3b4e",6)
paths((300,900),(360,840),"#ffe08a","#c08a35","#ff9468","#c25a35",deco=lambda:ring("#f5c65c"))
a('<g fill="#ffb494"><rect x="-10" y="590" width="1220" height="8"/><rect x="-10" y="617" width="1220" height="8"/></g>')
tree(1140,552,1.05)
for x,y,c,k in((40,548,"#ff3b4e",1),(76,556,"#ffd21f",.9),(110,546,"#ff3b4e",.8),(1010,552,"#fff",.75),(1160,828,"#ff5fa2",.9),(60,722,"#fff",.75),(470,520,"#fff",.65)): flower(x,y,c,k)
for x,y in((120,400),(480,410),(700,440),(620,520),(1040,400),(200,700),(990,720),(1100,800),(480,835),(180,500),(780,530)): tuft(x,y,"#5cb347")
end("playground")
# ---------- FUNFAIR
begin("#c3b1ff","#d2c4ff"); K="#4b2f73"; G="#2f6b57"
a(f'<path d="M-10 236Q160 190 340 232T700 226T1210 222V400H-10Z" fill="#7fd6b0" stroke="{G}" stroke-width="5"/>')
def tent(x,w,h,c,base=296):
    n=6; t=base-h; e=base-h*.5; d=w/n
    a(f'<g stroke="{K}" stroke-width="4.5" stroke-linejoin="round">'+''.join(f'<path d="M{x-w*.43+k*w*.86/n:.1f} {e}H{x-w*.43+(k+1)*w*.86/n:.1f}V{base}H{x-w*.43+k*w*.86/n:.1f}Z" fill="{c if k%2 else "#fff"}"/>' for k in range(n))+f'<path d="M{x-15} {base}V{base-34}A15 18 0 0 1 {x+15} {base-34}V{base}Z" fill="{K}"/>'
      +''.join(f'<path d="M{x} {t}L{x-w/2+k*d:.1f} {e}A{d/2:.1f} {d*.4:.1f} 0 0 0 {x-w/2+(k+1)*d:.1f} {e}Z" fill="{c if k%2==0 else "#fff"}"/>' for k in range(n))+f'<path d="M{x} {t}V{t-30}L{x+26} {t-21}L{x} {t-12}" fill="#ffd21f"/></g>')
tent(300,190,150,"#1f8fff"); tent(900,190,150,"#ff8a1f")
cx,cy,r=92,196,84
a(f'<path d="M{cx} {cy}L{cx-48} 300M{cx} {cy}L{cx+48} 300" stroke="{K}" stroke-width="19" stroke-linecap="round"/><path d="M{cx} {cy}L{cx-48} 300M{cx} {cy}L{cx+48} 300" stroke="#ff5fa2" stroke-width="10" stroke-linecap="round"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{K}" stroke-width="19"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#ff5fa2" stroke-width="10"/>')
for k in range(8):
    x,y=cx+r*math.cos(k*math.pi/4+.39),cy+r*math.sin(k*math.pi/4+.39); a(f'<path d="M{cx} {cy}L{x:.0f} {y:.0f}" stroke="{K}" stroke-width="5"/><path d="M{x-17:.0f} {y:.0f}H{x+17:.0f}V{y+8:.0f}A17 15 0 0 1 {x-17:.0f} {y+8:.0f}Z" fill="{COL[k%6]}" stroke="{K}" stroke-width="4.5" stroke-linejoin="round"/>')
a(f'<circle cx="{cx}" cy="{cy}" r="15" fill="#ffd21f" stroke="{K}" stroke-width="5"/>')
tent(482,128,150,"#ff3b4e"); tent(718,128,150,"#2fc65b")
a(f'<path d="M1066 298L1084 160H1136L1154 298Z" fill="#ffd21f" stroke="{K}" stroke-width="5" stroke-linejoin="round"/><path d="M1076 162L1110 108L1144 162Z" fill="#ff3b4e" stroke="{K}" stroke-width="5" stroke-linejoin="round"/>')
hs="M1080 184Q1140 188 1146 206M1074 214Q1144 218 1152 238M1070 246Q1140 250 1160 268Q1172 292 1190 296"; a(f'<path d="{hs}" fill="none" stroke="{K}" stroke-width="22" stroke-linecap="round"/><path d="{hs}" fill="none" stroke="#1f8fff" stroke-width="13" stroke-linecap="round"/>')
bunting(66,K,34,True)
ground("#8fe3a4","#9beab0",G,296)
paths((300,900),(360,840),"#ffd9ea","#c26a9a","#b58cf0","#7a4fc0",up=True,deco=lambda:(ring("#ffb3d3"),star(600,747,46,"#ffb3d3")))
a('<g fill="#c8a8f7">'+''.join(f'<path d="M{k*60} 607l15 -13l15 13l-15 13Z"/>' for k in range(-1,21))+'</g>')
def flagpost(x,y,d):
    a(f'<path d="M{x} {y}V{y-84}" stroke="{K}" stroke-width="13" stroke-linecap="round"/><path d="M{x} {y}V{y-84}" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M{x} {y-84}L{x+d*54} {y-66}L{x} {y-46}Z" fill="#ff5fa2" stroke="{K}" stroke-width="4.5" stroke-linejoin="round"/>')
flagpost(40,548,1); flagpost(1160,548,-1)
INK=G
for x,y,c,k in((100,552,"#ffd21f",.85),(1096,552,"#fff",.85),(60,740,"#ff5fa2",.9),(96,750,"#fff",.75),(470,836,"#ffd21f",.65),(990,740,"#fff",.7)): flower(x,y,c,k)
for x,y in((120,400),(480,400),(720,420),(1050,410),(200,700),(980,810),(480,530),(740,530),(740,835)): tuft(x,y,"#5cc07c")
end("funfair"); INK="#2f5d2a"
# ---------- TOWN SQUARE
begin(); K="#4a2f2a"; cloud(600,150,.7)
def shop(x,w,h,c,roof,aw,flat=False,base=300):
    t=base-h; a(f'<g stroke="{K}" stroke-width="5" stroke-linejoin="round"><rect x="{x}" y="{t}" width="{w}" height="{h}" fill="{c}"/>'+(f'<rect x="{x-6}" y="{t-14}" width="{w+12}" height="20" rx="5" fill="{roof}"/>' if flat else f'<path d="M{x-10} {t+4}L{x+w/2} {t-46}L{x+w+10} {t+4}Z" fill="{roof}"/>'))
    for q in(.27,.73): a(f'<rect x="{x+w*q-15:.0f}" y="{t+18}" width="30" height="34" rx="4" fill="#bfeaff"/><path d="M{x+w*q:.0f} {t+18}V{t+52}" stroke-width="3.5"/>')
    a(f'<rect x="{x+12}" y="{base-54}" width="{w*.45:.0f}" height="38" rx="4" fill="#bfeaff"/><path d="M{x+w*.66:.0f} {base}V{base-52}H{x+w*.66+30:.0f}V{base}Z" fill="#8a4b2f"/></g>'); awning(x+3,base-80,w-6,20,aw,K,7)
shop(-20,150,150,"#ff9ec4","#c4473a","#ff3b4e"); shop(130,140,176,"#ffc65c","#8a5a3c","#1f8fff",True); shop(270,142,140,"#8ecbff","#3f6fd1","#ff8a1f")
shop(648+6,128,140,"#c79bff","#7b46c9","#ff5fa2"); shop(782,140,176,"#fff0a8","#c4473a","#2fc65b",True); shop(922,130,140,"#9be08a","#3f9a5a","#ff3b4e"); shop(1052,160,158,"#ffab7d","#3f6fd1","#1f8fff")
a(f'<g stroke="{K}" stroke-width="5" stroke-linejoin="round"><rect x="430" y="140" width="104" height="160" fill="#f0a35e"/><path d="M418 144L482 74L546 144Z" fill="#3f6fd1"/><path d="M464 300V262A18 20 0 0 1 500 262V300Z" fill="#8a4b2f"/><circle cx="482" cy="190" r="36" fill="#fff"/><path d="M482 190V166M482 190L498 198" stroke-width="7" stroke-linecap="round"/></g>')
a(f'<path d="M-10 300H1210V910H-10Z" fill="#f7e6c6" stroke="{K}" stroke-width="5"/>')
a('<g fill="#fbeed4">'+''.join(f'<rect x="{-20+k*120+(r%2)*60}" y="{308+r*62}" width="108" height="50" rx="10"/>' for r in range(9) for k in range(11))+'</g>')
def bed(x,y,w,h,cs):
    a(f'<rect x="{x-7}" y="{y-7}" width="{w+14}" height="{h+18}" rx="26" fill="#c99a6b" stroke="{K}" stroke-width="5"/><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="20" fill="#7fd650" stroke="{INK}" stroke-width="4"/>')
    for i,c in enumerate(cs): flower(x+w*(i+.5)/len(cs),y+h-12-(i%2)*26,c,.95)
bed(18,430,140,96,["#ff3b4e","#ffd21f","#ff5fa2"]); bed(1042,430,140,96,["#ff5fa2","#ffd21f","#ff3b4e"]); bed(16,696,120,84,["#ffd21f","#ff3b4e"]); bed(1064,696,120,84,["#ff3b4e","#ffd21f"])
paths((300,900),(360,840),"#fffaf0","#c9a27a","#e0785a","#8f3f2c",up=True,deco=lambda:(ring("#ffc65c",12),star(600,747,50,"#ffc65c")))
a('<g fill="#ea8c70">'+''.join(f'<rect x="{-20+k*52+(r%2)*26}" y="{572+r*25}" width="44" height="19" rx="4"/>' for r in range(3) for k in range(25))+'</g>')
end("townsquare")
# ---------- WOODS
begin("#8fe0f0","#a8eaf5"); INK="#1f4a33"
def pine(x,y,k,c="#2fa05a",d="#23854a",l="#5cc97a",sh="#4fa540"):
    a(f'<g transform="translate({x} {y}) scale({k})"><ellipse cx="0" cy="2" rx="64" ry="12" fill="{sh}"/><rect x="-13" y="-44" width="26" height="46" rx="5" fill="#a05c32" stroke="{INK}" stroke-width="5"/>')
    for w,b,t in((74,-32,-128),(58,-92,-178),(42,-146,-226)): a(f'<path d="M0 {t}Q{w*.45} {(b+t)/2-4} {w} {b-6}Q{w*.95} {b+8} {w*.7} {b+4}Q0 {b+14} {-w*.7} {b+4}Q{-w*.95} {b+8} {-w} {b-6}Q{-w*.45} {(b+t)/2-4} 0 {t}Z" fill="{c}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/><path d="M{w*.1} {b+4}Q{w*.6} {b-4} {w*.45} {b-26}Q{w*.95} {b-6} {w*.7} {b}Q{w*.4} {b+5} {w*.1} {b+4}Z" fill="{d}"/>')
    a(f'<path d="M-7 -196Q-13 -182 -22 -170M-14 -128Q-22 -114 -32 -106" fill="none" stroke="{l}" stroke-width="8" stroke-linecap="round"/></g>')
a(f'<path d="M-10 190Q200 120 420 180T820 170T1210 180V400H-10Z" fill="#5cc9a0" stroke="{INK}" stroke-width="5"/>')
for i in range(15):
    if i!=7: pine(20+i*83,268-(i%2)*8,.62,"#3db584","#2f9c70","#74d9ab","#4fb58a")
ground("#6fcb4c","#79d356",INK,280)
for x,y,k in((180,322,.78),(420,318,.85),(500,352,.8),(700,352,.8),(782,318,.85),(1020,322,.78)): pine(x,y,k)
paths((300,900),(360,840),"#e0ac6c","#7d4c26","#c98a4c","#6b3f1e",up=True,deco=lambda:ring("#cf9553"))
a('<g fill="#b87a3e">'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.55:.1f}"/>' for x,y,r in((70,590,11),(150,626,15),(330,594,13),(455,628,10),(700,626,14),(790,592,10),(905,624,12),(1075,598,15)))+'</g>')
pine(66,552,1.02); pine(1142,552,1.02); 
def shroom(x,y,k,c="#ff3b4e"): a(f'<g transform="translate({x} {y}) scale({k})" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"><path d="M-11 -24L-14 0Q0 6 14 0L11 -24Z" fill="#fff3dc"/><path d="M-34 -22Q-32 -60 0 -62Q32 -60 34 -22Q0 -12 -34 -22Z" fill="{c}"/><g fill="#fff" stroke="none"><circle cx="-13" cy="-38" r="6"/><circle cx="7" cy="-48" r="6.5"/><circle cx="19" cy="-31" r="5"/></g></g>')
shroom(168,548,.8); shroom(198,554,.55,"#ff8a1f"); shroom(56,740,.9,"#ff8a1f"); shroom(94,748,.6); shroom(1150,712,.85)
def leaf(x,y,rot,c): a(f'<path transform="translate({x} {y}) rotate({rot})" d="M-13 0Q0 -13 13 0Q0 13 -13 0Z" fill="{c}" stroke="#8a4a1c" stroke-width="2.5"/>')
for i,(x,y) in enumerate(((130,400),(230,510),(400,430),(470,500),(700,440),(760,520),(1010,430),(1090,390),(210,690),(180,810),(470,690),(740,830),(960,690),(1050,790),(420,880),(980,878))): leaf(x,y,i*47,["#ff8a1f","#ffc21f","#f0592a"][i%3])
for x,y in((440,400),(740,400),(1040,470),(150,470),(230,770),(980,760),(480,835)): tuft(x,y,"#46a044")
end("woods")
