"""Original lightweight scene compositions using the approved identity geometry.

No tracing of raster illustrations. Reuse identity groups, change action/setting
for the actual lesson moment. No runtime import, script or external SVG use.
"""
from pathlib import Path
import runpy

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
m=runpy.run_path(str(HERE.parent/'character_masters.py'))
p,e=m['p'],m['e']
J,F,O=(m['CHARACTERS'][k] for k in ['CHR-JESUS','CHR-PHILIP','CHR-ETHIOPIAN'])
def group(body,x,y,s=1,flip=False):
    return f'<g transform="translate({x} {y}) scale({-s if flip else s} {s})">{body}</g>'
def inside(file):
    text=file.read_text();return text.split('>',1)[1].rsplit('</svg>',1)[0]

# F10: one shared open scroll. Philip's tucked portrait scroll is removed and
# the supporting arm changes to a relaxed hand; the explaining hand is raised.
F=F.replace(p('M76 207 L98 202 L124 306 L102 312Z','#EBD8B6'),'')
F=F.replace(e(87,204,12,6,'#D4A356'),'')
F=F.replace(p('M74 258 L91 265 L112 289 L125 294 Q135 303 126 310 L112 307 L91 296 L78 283Z','#BE8B64'),p('M70 260 L87 269 L94 320 L102 337 Q105 345 99 349 Q90 351 87 341 L78 322Z','#BE8B64'))
F=F.replace(p('M187 260 L201 251 L223 269 L240 268 Q249 269 248 276 L234 279 L251 283 Q258 287 252 292 L233 291 L214 283 L198 279Z','#BE8B64'),p('M187 260 L201 251 L223 246 L249 235 Q258 235 256 241 L241 249 L260 247 Q269 251 262 256 L235 261 L208 277Z','#BE8B64'))
F=F.replace(p('M228 281 L242 285',other='stroke-width="2"'),'')
water=inside(ROOT/'ministry/art/backgrounds/BG-DESERT-WATER.svg')
water+=p('M0 350 Q220 290 383 380 Q558 457 960 548 V600H0Z','#EBD8B6','stroke="none"')
water+=p('M0 365 Q178 321 278 382 M0 393 Q160 343 263 399',other='stroke="#C2AB8A" stroke-width="7"')
water+=p('M743 467 L736 421 M746 468 L765 430 M755 463 L784 443',other='stroke="#687449" stroke-width="6"')
F10=water+group(F,156,23,1.02)+group(O,490,23,1.02)

# F12: Jesus seated teaching, as Matthew 5:1 sets the Sermon on the Mount context.
# Unnamed listeners are contextual figures, not newly assigned character IDs.
bg='<path d="M0 0H960V600H0Z" fill="#FFF8E9" stroke="none"/>'
bg+=p('M0 277 Q142 213 287 270 Q422 201 607 264 Q790 183 960 233 V600H0Z','#DCC4A0','stroke="none"')
bg+=p('M0 330 Q270 249 456 348 Q674 264 960 321 V600H0Z','#B5B58A','stroke="none"')
bg+=p('M0 418 Q218 334 470 427 Q684 370 960 438 V600H0Z','#EBD8B6','stroke="none"')
bg+=p('M48 350 Q65 283 44 234 L59 193 L71 197 Q56 243 78 284 L72 347Z','#79563E')
for x,y,rx,ry in [(52,184,44,27),(94,203,42,26),(29,221,30,24)]:bg+=e(x,y,rx,ry,'#687449','stroke="none"')

def listener(chest=False):
    # Two different contextual adult faces and listening gestures.
    skin='#B68156' if not chest else '#C29369'
    b=p('M102 220 Q173 207 189 251 L177 321 L14 325 Q-15 284 17 251Z','#C2AB8A')
    b+=p('M37 294 L31 337 L9 348 Q1 359 19 360 L65 347 L70 299Z',skin)
    b+=p('M107 297 L113 339 L142 348 Q155 359 140 363 L95 350 L81 302Z',skin)
    b+=p('M9 352 L60 341 M102 346 L140 356',other='stroke="#79563E" stroke-width="5"')
    b+=p('M46 128 Q16 146 18 194 L30 215 Q-1 214 -8 249 L-12 301 Q18 317 57 304 L79 309 Q116 325 145 304 L134 242 L130 189 Q128 151 110 140Z','#DCC4A0')
    b+=p('M106 137 Q127 143 133 161 L123 229 L146 276 L118 297 L83 246 Q101 204 106 137Z','#D4A356' if chest else '#79563E')
    b+=p('M45 156 Q30 197 50 219 L79 231 L93 218 L63 199 L66 176Z',skin)
    if chest:
        b+=p('M122 173 L137 186 L120 204 L90 184 L80 174 Q74 166 83 164 L107 176 L116 169Z',skin)
    else:
        b+=p('M122 171 L138 184 L113 234 L96 264 Q86 269 84 259 L94 221Z',skin)
    b+=p('M63 221 L82 228 L94 222 L103 230 Q107 241 97 243 L75 240Z',skin)
    b+=p('M63 110 L59 137 Q77 152 98 137 L95 112Z',skin)
    b+=p('M51 67 Q61 47 83 50 Q110 54 113 79 L108 107 Q95 129 73 125 L56 110Z',skin)
    b+=e(110,90,6,9,skin)
    b+=p('M51 92 Q39 73 51 57 Q66 39 87 44 Q110 43 118 67 L113 82 L103 71 Q80 62 60 79 L60 91Z','#493326')
    b+=p('M55 102 L70 111 Q90 105 107 99 L104 117 L84 139 L65 130Z','#493326')
    b+=p('M59 84 L73 80 M88 80 L102 84 M61 92 L71 91 M90 91 L100 93 M79 91 L74 104 L81 105',other='stroke-width="2.5"')
    b+=e(66,92,2,2, '#382F29','stroke="none"')+e(95,93,2,2,'#382F29','stroke="none"')
    return b

seated_j=p('M44 391 Q27 336 78 321 L172 339 Q196 372 174 421 L61 428Z','#C2AB8A')
seated_j+=p('M112 398 L104 445 L83 454 Q73 465 88 469 L131 464 L142 402Z','#BA8258')
seated_j+=p('M195 398 L204 439 L233 450 Q244 463 231 469 L188 461 L174 402Z','#BA8258')
seated_j+=p('M83 461 L128 456 M104 445 L130 451 M190 455 L232 462 M205 439 L190 449',other='stroke="#79563E" stroke-width="4"')
seated_j+=p('M112 144 L160 144 Q178 148 186 164 L218 225 L191 244 L177 218 L171 270 Q207 273 220 311 L230 409 Q187 439 149 419 Q113 440 80 417 L69 350 L75 276 L62 242 L78 169 Q87 148 112 144Z','#F4E3C2')
seated_j+=p('M114 146 Q134 165 157 144 L157 120 L116 118Z','#BA8258')
seated_j+=p('M154 145 Q172 141 182 159 L171 266 Q132 319 78 347 L51 366 Q84 276 117 247 Q146 202 154 145Z','#687449')
seated_j+=p('M165 168 Q149 258 90 311 M116 314 Q153 349 142 401 M175 310 L201 400',other='stroke="#B99D78" stroke-width="3"')
seated_j+=p('M67 242 L84 252 L117 276 L154 288 L169 307 Q169 318 160 317 L147 304 L113 302 L83 282 L68 266Z','#BA8258')
seated_j+=p('M196 238 L215 224 L226 202 L224 186 Q227 179 232 185 L236 199 L251 188 Q260 187 257 194 L247 205 L261 199 Q268 201 262 207 L241 220 L225 250 Q215 260 207 250Z','#BA8258')
# Reuse the exact approved facial paths and short-hair silhouette, without the
# standing body: identity is retained while the teaching posture changes.
seated_j+=J[J.index(e(102,95,7,11,'#BA8258')):]
F12=bg+group(seated_j,94,39,1.1)+group(listener(),463,167,1.02)+group(listener(True),720,181,1.0)

# F08: a classroom analogy; adult hands on left give, smaller hands on right
# receive. These are ordinary human hands, never a picture of God's anatomy.
F08='<path d="M0 0H960V600H0Z" fill="#FFF8E9" stroke="none"/>'
F08+=p('M0 520 H960V600H0Z','#EBD8B6','stroke="none"')
# Rear adult hand, then box, then foreground supporting palm.
F08+=p('M0 145 L88 153 L180 171 L324 157 Q377 157 401 180 L392 202 L317 198 L242 236 L157 251 L0 213Z','#BE8B64')
F08+=p('M0 137 L81 148 L64 242 L0 228Z','#F4E3C2')
gift=inside(ROOT/'ministry/art/shared/gift-box.svg')
F08+=group(gift,75,-4,.81)
F08+=p('M0 290 L110 286 L245 338 L363 355 L485 349 Q510 350 499 366 L467 377 L503 376 Q520 382 505 393 L454 408 L356 410 L230 388 L101 364 L0 385Z','#BE8B64')
F08+=p('M0 278 L82 280 L70 380 L0 398Z','#F4E3C2')
# Smaller receiving hands remain open with a visible gap before the gift.
F08+=p('M960 317 L854 314 L755 293 L699 278 Q681 272 682 284 L702 303 L662 307 L638 297 Q626 297 632 310 L661 334 L718 345 L772 345 L852 367 L960 378Z','#D4A074')
F08+=p('M960 454 L861 423 L771 434 L710 412 L679 397 Q663 395 668 409 L687 424 L650 420 L621 405 Q605 406 620 423 L655 447 L711 465 L771 467 L864 483 L960 516Z','#D4A074')
F08+=p('M960 303 L887 307 L872 372 L960 391Z','#F4E3C2')
F08+=p('M960 444 L889 430 L871 486 L960 529Z','#F4E3C2')
F08+=p('M665 320 L695 328 M648 419 L678 436 M708 440 L751 451',other='stroke="#996D4B" stroke-width="2.5"')

SCENES={'SCN-F08-LE-01':F08,'SCN-F10-RT-01':F10,'SCN-F12-BA-01':F12}
