"""The approved samples S01 to S03 and S06 to S10 as production scenes, with their words in three languages.
(S04 and S05 were drawn again with livelier poses: F10 and F01 in scenes_a.py.)"""
from kit import samples

SCENES = {}


def use(sample, ident, tl, ceb, imagined=(), kind='event', simple=False, title=None):
    s = samples.SCENES[sample]
    SCENES[ident] = dict(draw=s['draw'], lesson=s['lesson'], title=title or s['title'], ref=s['ref'], alt=dict(en=s['alt'], tl=tl, ceb=ceb), imagined=imagined, kind=kind,
                         ages=s['ages'], sheet=True, simple=simple, picture=True, box=None, sample=sample)


use('S01', 'T12', 'Nakaluhod at nakayapak si Moises sa harap ng halamang nag-aapoy na hindi natutupok. Nasa tabi niya ang kanyang panyapak.',
    'Nagluhod si Moises nga walay sapin sa atubangan sa sapinit nga nagdilaab apan wala mahurot. Anaa sa iyang kilid ang iyang sapin.', ('bush',))
use('S02', 'J09', 'Nagpapahinga si Jesus sa tabi ng balon at nakikipag-usap sa isang babaeng Samaritana na may hawak na banga.',
    'Nagpahulay si Jesus tupad sa atabay ug nakigsulti sa usa ka babaye nga Samarianhon nga nagkupot sa iyang tibod.', ('well',))
use('S03', 'J32', 'Nakaupo si Felipe sa karo kasama ng opisyal na taga-Etiopia at isinasalaysay si Jesus mula sa bukas na balumbon.',
    'Naglingkod si Felipe sa karwahe uban sa opisyal nga taga-Etiopia ug nagsugilon bahin kang Jesus gikan sa abli nga linukot.', ('chariot',))
use('S06', 'F12X', 'Nananalangin ang isang ina at ang kanyang anak na babae sa tabi ng kama sa gabi.',
    'Nag-ampo ang usa ka inahan ug ang iyang anak nga babaye tupad sa katre sa gabii.', (), 'today')
use('S07', 'T05X', 'Nagpapasalamat si Noe sa Dios sa tabi ng dambana kasama ng kanyang pamilya. Nasa likod ang daong, at may bahaghari sa ulap.',
    'Nagpasalamat si Noe sa Dios tupad sa halaran uban sa iyang pamilya. Anaa sa luyo ang arka, ug may balangaw sa panganod.', ('noah-ark', 'animals'), simple=True)
use('S08', 'J16X', 'Nakaupo ang gutom na anak sa piling ng mga baboy at naaalala ang bahay ng kanyang ama.',
    'Naglingkod ang gigutom nga anak taliwala sa mga baboy ug nahinumdom sa balay sa iyang amahan.', (), 'story')
use('S09', 'R15', 'Magkakasamang inihahambing ng mga kabataan at isang guro ang mga talata ng Biblia sa palibot ng mesa.',
    'Dungan nga gitandi sa mga batan-on ug sa usa ka magtutudlo ang mga bersikulo sa Biblia libot sa lamesa.', (), 'today')
use('S10', 'J01X', 'Sa gabi, sinasabi ng anghel ng Panginoon ang mabuting balita sa natatakot na mga pastol, at nagliliwanag sa palibot nila.',
    'Sa kagabhion, gisulti sa anghel sa Ginoo ang maayong balita sa nahadlok nga mga magbalantay, ug midan-ag ang kahayag libot kanila.', ('angel-look',), simple=True)
