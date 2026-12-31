# Draws ABC Town's park -> img/bg/abc-park.svg (town.py borrows its trees, flowers and clouds)
#   python tools/town-art/park.py
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); o=[]; a=o.append
INK="#2f5d2a"
def tree(x,y,k,c="#3fae4a",d="#2f8f3c",l="#6fd066"):
    a(f'''<g transform="translate({x} {y}) scale({k})"><ellipse cx="0" cy="2" rx="62" ry="12" fill="#5fb548"/>
<path d="M-15 0L-10 -80H10L15 0Q0 7 -15 0Z" fill="#a9683a" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M-62 -78A42 42 0 0 1 -58 -148A60 56 0 0 1 56 -150A42 42 0 0 1 62 -78Q32 -58 0 -72Q-32 -58 -62 -78Z" fill="{c}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>
<path d="M-62 -82Q-32 -62 0 -76Q32 -62 62 -82Q84 -98 78 -122Q60 -92 0 -98Q-60 -92 -84 -112Q-80 -92 -62 -82Z" fill="{d}"/>
<path d="M-46 -146Q-30 -178 2 -180" fill="none" stroke="{l}" stroke-width="13" stroke-linecap="round"/></g>''')
def tuft(x,y,c="#58ab42"): a(f'<path d="M{x-13} {y}Q{x-13} {y-12} {x-18} {y-17}Q{x-6} {y-13} {x-4} {y-5}Q{x-3} {y-18} {x+2} {y-24}Q{x+7} {y-14} {x+5} {y-5}Q{x+9} {y-14} {x+19} {y-16}Q{x+13} {y-8} {x+13} {y}Z" fill="{c}"/>')
def flower(x,y,c,k=1):
    a(f'<g transform="translate({x} {y}) scale({k})"><path d="M0 0V-26" stroke="{INK}" stroke-width="5"/><path d="M0 -6Q14 -20 18 -8Q10 0 0 -4Z" fill="#3fae4a"/>'+''.join(f'<circle cx="{dx}" cy="{-34+dy}" r="8.5" fill="{c}" stroke="{INK}" stroke-width="3"/>' for dx,dy in((0,-10),(10,-2),(6,9),(-6,9),(-10,-2)))+'<circle cx="0" cy="-34" r="7" fill="#ffd21f"/></g>')
def cloud(x,y,k): a(f'<g transform="translate({x} {y}) scale({k})"><path d="M-70 20A26 26 0 0 1 -58 -28A38 38 0 0 1 12 -42A32 32 0 0 1 60 -22A23 23 0 0 1 66 20Z" fill="#fff"/><path d="M-70 20A26 26 0 0 1 -84 4Q0 14 84 2A23 23 0 0 1 66 20Z" fill="#cfeeff"/></g>')
a('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900" preserveAspectRatio="none">')
a('<rect width="1200" height="900" fill="#7fd6ff"/>')
import math
for i in range(0,24,2):   # the title screen's sunburst, in sky colours
    t=[math.pi+math.pi*(i+j)/24 for j in(0,1)]
    a(f'<path d="M600 240L{600+1000*math.cos(t[0]):.0f} {240+1000*math.sin(t[0]):.0f}L{600+1000*math.cos(t[1]):.0f} {240+1000*math.sin(t[1]):.0f}Z" fill="#9be1ff"/>')
cloud(170,150,.75); cloud(890,140,.6)
a(f'<g stroke="{INK}" stroke-width="5"><path d="M-10 230Q120 110 290 200T620 185T930 190T1210 150V400H-10Z" fill="#4fc27a"/>')
a('<path d="M-10 260Q170 175 400 235T800 225T1210 235V500H-10Z" fill="#5fcf5a"/></g>')
for x,y,k in((335,226,.38),(385,234,.5),(745,226,.5),(800,232,.36)): tree(x,y,k)
HILL="M-10 285Q300 235 620 272T1210 268V910H-10Z"
a(f'<path d="{HILL}" fill="#86dc55"/>')
# soft rolling bands of lighter grass, well below the hill's edge
a('<g fill="#8fe15e"><path d="M-10 350Q260 295 600 338T1210 330V392Q900 420 600 396T-10 418Z"/><path d="M-10 478Q300 440 620 470T1210 462V522Q900 545 600 524T-10 540Z"/><path d="M-10 690Q300 665 620 690T1210 684V742Q900 765 600 746T-10 756Z"/></g>')
a(f'<path d="{HILL}" fill="none" stroke="{INK}" stroke-width="5"/>') # the outline last, so nothing covers it
# paths: ink underneath, fill on top, so every join is clean
P='<rect x="-20" y="567" width="1240" height="81"/><rect x="-20" y="855" width="1240" height="70"/><ellipse cx="600" cy="747" rx="134" ry="82"/><rect x="552" y="640" width="96" height="230"/>'
P+=''.join(f'<rect x="{x-32}" y="432" width="64" height="150" rx="12"/>' for x in(216,600,984))+''.join(f'<rect x="{x-32}" y="808" width="64" height="62" rx="10"/>' for x in(372,828))
a(f'<g fill="#a8703c" stroke="#a8703c" stroke-width="12" stroke-linejoin="round" transform="translate(0 5)">{P}</g><g fill="#ffd995">{P}</g>')
a('<ellipse cx="600" cy="747" rx="104" ry="60" fill="none" stroke="#f3bd6b" stroke-width="9"/>')
a('<g fill="#f3bd6b">'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.55:.1f}"/>' for x,y,r in((70,590,11),(150,626,15),(330,594,13),(455,628,10),(520,592,8),(700,626,14),(790,592,10),(905,624,12),(1075,598,15),(1150,630,9),(230,520,8),(590,500,9),(995,530,8),(90,880,12),(290,884,9),(480,878,13),(720,882,10),(960,878,13),(1120,884,9)))+'</g>')
a(f'''<path d="M-10 712Q60 690 120 712Q170 700 212 742Q250 790 200 822Q120 856 -10 836Z" fill="#a8703c" stroke="{INK}" stroke-width="5"/>
<path d="M-10 728Q60 706 118 728Q168 718 200 754Q226 790 188 808Q110 836 -10 818Z" fill="#35b6ff"/><path d="M-10 728Q60 706 118 728Q168 718 200 754Q206 764 206 772Q170 736 118 746Q60 726 -10 746Z" fill="#1c8fe0"/>
<g stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M30 770H74M128 766H150M96 806H130"/></g>
<g fill="#3fae4a" stroke="{INK}" stroke-width="4" stroke-linejoin="round"><path d="M160 788L188 776A28 13 0 1 0 186 798Z"/><path d="M52 796L74 786A24 11 0 1 0 73 805Z"/></g>
<g stroke="{INK}" stroke-width="5" stroke-linecap="round"><path d="M18 722V650M42 718V668M2 724V672"/></g><g fill="#a8602c" stroke="{INK}" stroke-width="4"><rect x="10" y="632" width="16" height="38" rx="8" transform="translate(0 22)"/><rect x="34" y="672" width="16" height="32" rx="8"/><rect x="-6" y="672" width="16" height="32" rx="8"/></g>''')
tree(62,552,1.12)
for x,y in((330,330),(500,400),(720,340),(860,450),(1120,360),(410,500),(1090,520),(300,700),(930,700),(1060,810),(450,830),(760,835),(150,390)): tuft(x,y)
for x,y,c,k in((1140,545,"#ff5fa2",1),(1172,556,"#fff",.8),(1130,700,"#ff7a2f",.9),(1165,712,"#fff",.75),(150,550,"#fff",.75),(300,850,"#ff5fa2",.7),(700,455,"#fff",.6)): flower(x,y,c,k)
a('</svg>'); open(R+'/img/bg/abc-park.svg','w',encoding='utf-8',newline='\n').write('\n'.join(o))
