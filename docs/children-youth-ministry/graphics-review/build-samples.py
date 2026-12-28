"""Original, editable vector samples. No raster tracing or runtime dependencies."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[3]
ART = ROOT / 'ministry/art'
INK = '#382F29'

def svg(body, box='0 0 960 600'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" fill="none"><g stroke="{INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>\n'

def path(d, fill='none', extra=''):
    return f'<path d="{d}" fill="{fill}" {extra}/>'

def ellipse(cx,cy,rx,ry,fill,extra=''):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" {extra}/>'

def person(skin, mantle, hair, beard=True):
    # Identity and pose master, 280 × 540; six-and-a-half heads tall.
    b=ellipse(141,516,101,12,'#DAC8AA','stroke="none"')
    b+=path('M100 468 L98 501 Q81 504 78 516 L124 516 L127 469',skin)
    b+=path('M162 469 L164 502 Q184 500 197 514 L151 516 L148 469',skin)
    b+=path('M80 511 L125 510 M153 509 L191 509 M99 499 L121 504 M164 500 L153 506','#79563E')
    b+=path('M94 147 Q73 149 63 171 L47 267 L79 279 L91 238 L78 478 Q138 494 195 477 L181 236 L195 260 L225 242 L190 165 Q182 151 165 147 Z','#F4E3C2')
    b+=path('M87 177 L75 247 M101 280 L94 457 M153 289 L166 467 M174 254 L181 447 M78 478 Q135 461 195 477',extra='stroke="#B99D78"')
    b+=path('M153 145 Q178 142 186 165 L176 289 Q143 324 83 377 L87 324 Q145 253 153 145 Z',mantle)
    b+=path('M169 164 Q166 249 98 325 M178 209 Q166 275 125 305',extra='stroke="#493F2C" stroke-width="3"')
    b+=path('M54 269 L78 277 L89 324 Q89 335 80 338 Q70 335 67 321 Z',skin)
    b+=path('M199 252 L220 243 L232 218 L252 208 Q258 208 255 215 L247 224 L265 220 Q273 222 268 228 L247 240 L227 271 Q216 282 207 272 Z',skin)
    b+=path('M121 118 L120 151 Q138 169 156 148 L153 117',skin)
    b+=path('M114 137 Q131 149 155 134 L153 120 L121 118 Z','#000','opacity=".10" stroke="none"')
    b+=ellipse(135,91,38,49,skin)
    b+=ellipse(98,96,7,11,skin)
    b+=path('M102 91 Q89 66 104 48 Q115 32 134 38 Q160 28 173 50 L176 76 Q159 68 156 57 Q137 74 110 69 L106 91 Z',hair)
    if beard:
        b+=path('M105 107 Q114 116 120 113 Q131 107 145 113 Q159 117 169 103 L166 125 Q154 148 135 145 Q114 138 108 126 Z',hair)
        b+=path('M125 122 Q138 128 150 120',extra='stroke="#E0B58D" stroke-width="2.5"')
    else:
        b+=path('M124 123 Q138 131 150 120',extra='stroke-width="3"')
    b+=path('M112 85 Q121 80 128 85 M146 84 Q154 80 162 84',extra=f'stroke="{hair}" stroke-width="4"')
    b+=ellipse(121,93,2.3,3.3,INK,'stroke="none"')+ellipse(154,92,2.3,3.3,INK,'stroke="none"')
    b+=path('M139 93 L136 107 L142 108',extra='stroke-width="2.5"')
    return b

jesus=person('#BA8258','#687449','#332A23')
philip=person('#BE8B64','#B66C4B','#493326')
philip=philip.replace('M102 91 Q89 66 104 48 Q115 32 134 38 Q160 28 173 50 L176 76 Q159 68 156 57 Q137 74 110 69 L106 91 Z', 'M102 91 L98 65 Q106 42 123 48 L135 54 Q154 42 170 61 L173 78 Q151 72 143 65 L109 75 L106 91 Z')
philip=philip.replace('M105 107 Q114 116 120 113 Q131 107 145 113 Q159 117 169 103 L166 125 Q154 148 135 145 Q114 138 108 126 Z','M105 107 L118 118 Q135 108 150 118 L169 103 L166 129 L139 154 L112 134 Z')
officer=person('#805333','#6597A5','#2D2926',False)
for x,y in [(105,59),(116,49),(129,45),(143,44),(156,49),(166,58)]:
    officer+=ellipse(x,y,8,7,'#2D2926','stroke="none"')

water = '<path d="M0 0H960V600H0Z" fill="#FFF8E9" stroke="none"/>'
water+=path('M0 264 L165 146 L318 249 L516 132 L751 239 L960 171 V600 H0Z','#DCC4A0','stroke="none"')
water+=path('M0 320 Q243 249 447 301 Q671 229 960 287 V600H0Z','#EBD8B6','stroke="none"')
water+=path('M960 314 Q640 283 589 352 Q538 405 731 443 Q909 475 928 600 H156 Q180 479 405 428 Q633 378 502 354 Q331 329 0 401 V351 Q333 280 529 323 Q698 267 960 288Z','#6597A5','stroke="none"')
water+=path('M561 355 Q682 326 840 340 M425 422 Q536 403 603 412 M385 489 Q574 449 718 486 M308 552 Q552 506 814 554',extra='stroke="#E5F1EE" stroke-width="5"')
water+=path('M0 510 Q73 462 175 485 L245 600 H0 M737 597 Q862 521 960 537 V600Z','#D4A356','stroke="none"')
water+=path('M766 322 Q757 280 746 266 M768 322 L782 267 M770 313 L798 286 M149 463 L137 402 M149 462 L165 412',extra='stroke="#687449" stroke-width="7"')
water+=path('M112 485 Q111 449 147 454 Q175 456 185 484Z','#C2AB8A')
water+=path('M809 402 Q817 375 847 379 Q877 380 890 405Z','#C2AB8A')

courtyard='<path d="M0 0H960V600H0Z" fill="#FFF8E9" stroke="none"/>'
courtyard+=path('M0 297 Q260 193 480 270 Q755 182 960 263 V600H0Z','#DCC4A0','stroke="none"')
courtyard+=path('M0 458 L960 406 V600H0Z','#EBD8B6','stroke="none"')
courtyard+=path('M342 181 L755 181 L802 211 V467 L342 482Z','#DCC4A0')
courtyard+=path('M324 181 L765 181 L805 199 L805 217 L324 205Z','#B99D78')
courtyard+=path('M406 473 V300 Q453 259 501 300 V468Z','#574534')
courtyard+=path('M627 284 H715 V360 H627Z','#574534')
courtyard+=path('M367 251 H765 M529 313 H607 M530 384 H765 M356 421 H395 M522 443 H765 M577 251 V311 M739 253 V282 M580 385 V443 M731 385 V440',extra='stroke="#B99D78" stroke-width="3"')
courtyard+=path('M151 487 Q166 393 135 285 Q119 238 153 179 L176 183 Q154 267 184 316 Q200 403 183 489Z','#8B694A')
courtyard+=path('M165 326 L233 247 M156 263 L97 209',extra='stroke="#8B694A" stroke-width="16"')
for x,y,rx,ry in [(100,183,68,47),(176,161,73,57),(243,209,74,51),(182,232,62,46),(52,227,38,36)]:
    courtyard+=ellipse(x,y,rx,ry,'#687449','stroke="none"')
courtyard+=path('M252 448 Q224 414 246 381 L249 364 H286 L289 381 Q312 419 287 448Z','#B66C4B')
courtyard+=path('M249 368 H286 M246 426 Q267 437 293 424',extra='stroke="#714F39"')
courtyard+=path('M69 537 L266 512 M345 548 L488 524 M590 508 L778 502 M729 565 L915 536',extra='stroke="#B99D78" stroke-width="3"')

book=path('M140 180 Q290 126 461 191 Q644 130 806 179 L838 435 Q651 391 474 451 Q309 395 118 432Z','#79563E')
book+=path('M149 163 Q302 122 466 181 Q641 120 799 162 L815 410 Q638 370 473 431 Q296 374 137 408Z','#F4E3C2')
book+=path('M466 181 L473 431 M165 188 Q309 151 446 199 M491 198 Q645 148 780 185 M158 387 Q314 362 452 408 M493 409 Q652 363 795 387',extra='stroke="#B99D78" stroke-width="3"')
book+=path('M473 432 L490 489 L516 469 L535 477 L511 418','#687449')

scroll=path('M251 158 Q253 126 286 130 L716 130 Q686 156 708 188 L697 433 H259 Q278 406 250 380Z','#F4E3C2')
scroll+=path('M284 130 Q315 154 287 187 H251 Q229 156 251 136 Q265 123 284 130Z','#D4A356')
scroll+=path('M259 380 Q284 401 259 433 H690 Q719 427 713 403 Q711 383 693 380Z','#EBD8B6')
scroll+=path('M270 146 Q285 154 271 170 M689 398 Q705 407 693 418 M306 191 L309 350',extra='stroke="#B99D78"')

gift=path('M300 271 L482 213 L656 271 L651 434 L476 497 L300 427Z','#D4A356')
gift+=path('M300 271 L476 332 L656 271 M476 332 V497',extra='stroke="#79563E"')
gift+=path('M387 243 L566 301 L566 466 L532 477 L532 312 L353 254Z','#687449')
gift+=path('M397 306 L579 245 L612 256 L430 317 V473 L397 461Z','#687449')
gift+=path('M478 239 Q370 227 402 179 Q436 149 478 239 Q520 146 552 178 Q589 225 478 239Z','#687449')
gift+=path('M474 230 Q432 180 422 197 Q417 211 474 230 M490 230 Q545 210 533 195 Q520 187 490 230',extra='stroke="#DCC4A0"')
gift+=ellipse(478,240,14,12,'#687449')
hands=path('M0 358 L163 316 Q186 315 216 340 L290 383 L359 386 Q387 397 367 414 L301 411 L383 435 Q409 451 390 466 Q350 477 290 456 L196 428 L125 417 L0 483Z','#BE8B64')
hands+=path('M960 358 L797 316 Q774 315 744 340 L670 383 L601 386 Q573 397 593 414 L659 411 L577 435 Q551 451 570 466 Q610 477 670 456 L764 428 L835 417 L960 483Z','#BE8B64')
hands+=path('M294 432 L365 450 M666 432 L595 450',extra='stroke-width="3"')

bank=path('M0 440 Q440 398 760 600 H0Z','#EBD8B6','stroke="none"')
scene=water+bank+f'<g transform="translate(180 106) scale(.77)">{philip}</g><g transform="translate(640 106) scale(-.77 .77)">{officer}</g>'

items=[
 ('CHR-JESUS','characters',jesus,'0 0 280 540','Jesus in a plain tunic and olive mantle, with short hair and a short beard.','Si Jesus na may maikling buhok at balbas, suot ang payak na tunika at balabal na kulay olibo.','Si Jesus nga mubo og buhok ug bungot, nagsul-ob og yano nga tunika ug balabal nga olibo ang kolor.'),
 ('CHR-PHILIP','characters',philip,'0 0 280 540','Philip in a plain tunic and clay-colored mantle.','Si Felipe na nakasuot ng payak na tunika at balabal na kulay luwad.','Si Felipe nga nagsul-ob og yano nga tunika ug balabal nga kolor yutang kulonon.'),
 ('CHR-ETHIOPIAN','characters',officer,'0 0 280 540','The Ethiopian officer in a plain tunic and blue mantle.','Ang pinunong taga-Etiopia na nakasuot ng payak na tunika at asul na balabal.','Ang opisyal nga taga-Etiopia nga nagsul-ob og yano nga tunika ug asul nga balabal.'),
 ('BG-DESERT-WATER','backgrounds',water,'0 0 960 600','A desert road beside water, reeds and low hills.','Isang daan sa ilang sa tabi ng tubig, mga tambo at mabababang burol.','Usa ka dalan sa kamingawan daplin sa tubig, mga tangbo ug ubos nga mga bungtod.'),
 ('BG-VILLAGE-COURTYARD','backgrounds',courtyard,'0 0 960 600','A stone house, shaded courtyard, olive tree and clay jar.','Isang bahay na bato, malilim na bakuran, punong olibo at bangang luwad.','Usa ka balay nga bato, landong nga nataran, kahoyng olibo ug banga nga kulonon.'),
 ('bible-open','shared',book,'0 0 960 600','An open Bible with blank pages and a ribbon bookmark.','Isang bukas na Biblia na walang nakasulat sa mga pahina at may panandang laso.','Usa ka bukas nga Biblia nga walay sulat ang mga panid ug adunay lasong timaan.'),
 ('scroll-open','shared',scroll,'0 0 960 600','An unrolled scroll with no writing.','Isang nakabukang balumbon na walang nakasulat.','Usa ka gibuklad nga linukot nga walay sulat.'),
 ('gift-box','shared',gift,'0 0 960 600','A wrapped gift box with an olive ribbon.','Isang nakabalot na regalo na may lasong kulay olibo.','Usa ka giputos nga regalo nga adunay lasong olibo ang kolor.'),
 ('SCN-F08-LE-01','scenes',gift+hands,'0 0 960 600','Two human hands offering a small wrapped gift.','Dalawang kamay ng tao na nag-aabot ng maliit na nakabalot na regalo.','Duha ka kamot sa tawo nga nagtanyag og gamay nga giputos nga regalo.'),
 ('SCN-F10-RT-01','scenes',scene,'0 0 960 600','Philip and the Ethiopian officer beside water on a desert road, before baptism.','Si Felipe at ang pinunong taga-Etiopia sa tabi ng tubig sa daan sa ilang, bago ang bautismo.','Si Felipe ug ang opisyal nga taga-Etiopia daplin sa tubig sa dalan sa kamingawan, sa wala pa ang bautismo.'),
]
catalog=[]
for id,folder,body,box,en,tl,ceb in items:
    rel=f'{folder}/{id}.svg'
    (ART/rel).write_text(svg(body,box))
    catalog.append(dict(id=id,path=rel,bytes=(ART/rel).stat().st_size,status='proposed-sample',alt={'en':en,'tl':tl,'ceb':ceb}))
(Path(__file__).parent/'sample-catalog.json').write_text(json.dumps({'status':'owner-style-review; not runtime art.json','translationStatus':'tl and ceb drafts; native review required','newIds':'BG names and shared slugs proposed here; existing character and scene IDs retained','assets':catalog},ensure_ascii=False,indent=2)+'\n')
