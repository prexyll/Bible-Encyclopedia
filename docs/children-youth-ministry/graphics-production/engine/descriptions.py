"""What the Bible says and what the artist imagined, for every picture. A description (alt) says what is seen; its note
says what kind of picture it is, where the Bible tells it, and which details are not in the text.

The owner's rule (2026-12-29): never present an illustrative detail as a Bible fact. Tagalog and Cebuano wait for a
native reader. A [reference] in square brackets opens the verse in the reader's own language, as in the lessons.
"""
LANGUAGES = ('en', 'tl', 'ceb')
REVIEW = {'en': 'checked against the KJV', 'tl': 'native review pending', 'ceb': 'native review pending'}
LEAD = {
    'event': ('From the Bible: {ref}. Faces, clothes and place are imagined.',
              'Mula sa Biblia: {ref}. Likhang-isip ang mga mukha, damit at lugar.',
              'Gikan sa Biblia: {ref}. Hinanduraw ang mga nawong, sinina ug dapit.'),
    'story': ('A story Jesus told: {ref}. Faces, clothes and place are imagined.',
              'Kuwentong isinalaysay ni Jesus: {ref}. Likhang-isip ang mga mukha, damit at lugar.',
              'Sugilanon nga gisulti ni Jesus: {ref}. Hinanduraw ang mga nawong, sinina ug dapit.'),
    'words': ('A picture for the words of {ref}. It does not show one Bible event.',
              'Larawan para sa mga salita ng {ref}. Hindi ito isang pangyayari sa Biblia.',
              'Hulagway alang sa mga pulong sa {ref}. Dili kini usa ka panghitabo sa Biblia.'),
    'coming': ('What the Bible says will come: {ref}. How it looks here is imagined.',
               'Ang sinasabi ng Biblia na darating: {ref}. Likhang-isip ang anyo nito rito.',
               'Ang giingon sa Biblia nga moabot: {ref}. Hinanduraw ang dagway niini dinhi.'),
    'today': ('An example from today for {ref}. It is not a Bible event.',
              'Halimbawa sa panahon ngayon para sa {ref}. Hindi ito pangyayari sa Biblia.',
              'Panig-ingnan karong panahona alang sa {ref}. Dili kini panghitabo sa Biblia.'),
    'person': ('From the Bible: {ref}. The face, clothes and colours are imagined.',
               'Mula sa Biblia: {ref}. Likhang-isip ang mukha, damit at mga kulay.',
               'Gikan sa Biblia: {ref}. Hinanduraw ang nawong, sinina ug mga kolor.'),
}
KIND = {**dict.fromkeys('J10 J11 J14 J15 J16'.split(), 'story'), **dict.fromkeys('F06 F11 F14 L02 L05 L09 T39 T41'.split(), 'words'),
        **dict.fromkeys('L11 L12 L13'.split(), 'coming'),
        **dict.fromkeys('F03 F04 F09 F13 F15 L03 L04 L06 L07 R01 R03 R04 R05 R06 R07 R08 R09 R10 R11 R12 R18 R19'.split(), 'today')}
SAY = {
    'animals': ('The animals shown are examples.', 'Mga halimbawa lamang ang mga hayop na nakaguhit.', 'Mga panig-ingnan lamang ang mga mananap nga gidrowing.'),
    'modest': ('The bushes are drawn for modesty.', 'Iginuhit ang mga halaman para sa kahinhinan.', 'Gidrowing ang mga tanom alang sa kaligdong.'),
    'fig': ('They sewed fig leaves together and made aprons [Genesis 3:7]. The clothes are drawn longer for modesty.',
            'Nagtahi sila ng mga dahon ng igos [Genesis 3:7]. Mas mahaba ang damit dito para sa kahinhinan.',
            'Nagtahi sila og mga dahon sa igos [Genesis 3:7]. Mas taas ang sinina dinhi alang sa kaligdong.'),
    'offering': ('The Bible does not mention altars, fire or kneeling here.', 'Hindi binabanggit ng Biblia rito ang dambana, apoy o pagluhod.', 'Wala maghisgot ang Biblia dinhi og halaran, kalayo o pagluhod.'),
    'ark': ('The Bible gives the size, window and door of the ark [Genesis 6:15-16]. The rest of its look is imagined.',
            'Sinasabi ng Biblia ang sukat, bintana at pinto ng daong [Genesis 6:15-16]. Likhang-isip ang iba pang anyo nito.',
            'Gisulti sa Biblia ang sukod, bentana ug pultahan sa arka [Genesis 6:15-16]. Hinanduraw ang uban pa nga dagway niini.'),
    'tower': ('The Bible does not describe the shape of the tower.', 'Hindi inilalarawan ng Biblia ang hugis ng tore.', 'Wala ihulagway sa Biblia ang porma sa torre.'),
    'lot': ('Lot and other people travelled with them [Genesis 12:5].', 'Kasama rin nila si Lot at iba pang mga tao [Genesis 12:5].', 'Kauban usab nila si Lot ug ang ubang mga tawo [Genesis 12:5].'),
    'isaac': ('The Bible does not tell Isaac’s age here, or say that they embraced.', 'Hindi sinasabi rito ng Biblia ang edad ni Isaac o na sila ay nagyakap.', 'Wala isulti dinhi sa Biblia ang edad ni Isaac o nga naggakos sila.'),
    'pot': ('The cooking pot and fire are imagined.', 'Likhang-isip ang palayok at apoy.', 'Hinanduraw ang kolon ug kalayo.'),
    'angels': ('The Bible does not say how many angels there were or how they looked.', 'Hindi sinasabi ng Biblia kung ilan ang mga anghel o ano ang anyo nila.', 'Wala isulti sa Biblia kon pila ang mga anghel o unsa ang ilang dagway.'),
    'eleven-brothers': ('Joseph had eleven brothers. Only some are shown.', 'Labing-isa ang kapatid ni Jose. Ilan lamang ang nakaguhit.', 'Napulo ug usa ang igsoon ni Jose. Pipila lamang ang gidrowing.'),
    'sister': ('This passage says only “his sister” [Exodus 2:4]. Another passage names Miriam as the sister of Moses [Numbers 26:59].',
               '“Kapatid na babae” lamang ang sinasabi rito [Exodus 2:4]. Sa ibang talata, si Miriam ang kapatid ni Moises [Numbers 26:59].',
               '“Igsoong babaye” lamang ang giingon dinhi [Exodus 2:4]. Sa laing bersikulo, si Miriam ang igsoon ni Moises [Numbers 26:59].'),
    'family': ('The family members are imagined.', 'Likhang-isip ang mga kasapi ng pamilya.', 'Hinanduraw ang mga sakop sa pamilya.'),
    'few': ('Only a few of the people are shown.', 'Ilan lamang sa mga tao ang nakaguhit.', 'Pipila lamang sa mga tawo ang gidrowing.'),
    'bowls': ('The bowls and baskets are imagined.', 'Likhang-isip ang mga mangkok at basket.', 'Hinanduraw ang mga panaksan ug bukag.'),
    'tables': ('The Bible does not describe the shape of the tables of stone.', 'Hindi inilalarawan ng Biblia ang hugis ng mga tapyas na bato.', 'Wala ihulagway sa Biblia ang porma sa mga papan nga bato.'),
    'tabernacle': ('The tabernacle and its court are drawn simply, not to scale.', 'Payak ang guhit ng tabernakulo at looban nito, at hindi ayon sa sukat.', 'Yano ang drowing sa tabernakulo ug sa sawang niini, ug dili sumala sa sukod.'),
    'two-men': ('The Bible does not name the two men who carried the grapes.', 'Hindi pinangalanan ng Biblia ang dalawang nagbuhat ng ubas.', 'Wala nganli sa Biblia ang duha nga nagpas-an sa ubas.'),
    'pole': ('The Bible does not describe the shape of the pole.', 'Hindi inilalarawan ng Biblia ang hugis ng tikin.', 'Wala ihulagway sa Biblia ang porma sa tukon.'),
    'gilgal': ('The stones were set up in Gilgal [Joshua 4:20]. The river is drawn near to help learners.',
               'Itinayo ang mga bato sa Gilgal [Joshua 4:20]. Iginuhit na malapit ang ilog upang makatulong sa mga nag-aaral.',
               'Gipatindog ang mga bato sa Gilgal [Joshua 4:20]. Gidrowing nga duol ang suba aron makatabang sa mga nagtuon.'),
    'seven': ('Seven priests had trumpets [Joshua 6:4]. Only some are shown.', 'Pitong saserdote ang may trumpeta [Joshua 6:4]. Ilan lamang ang nakaguhit.', 'Pito ka pari ang may trumpeta [Joshua 6:4]. Pipila lamang ang gidrowing.'),
    'three-hundred': ('Gideon had three hundred men, and each had a trumpet too [Judges 7:16]. Only a few men are shown, without the trumpets.',
                      'Tatlong daan ang tauhan ni Gideon, at may trumpeta rin ang bawat isa [Judges 7:16]. Ilan lamang ang nakaguhit, at walang trumpeta.',
                      'Tulo ka gatos ang mga tawo ni Gideon, ug may trumpeta usab ang matag usa [Judges 7:16]. Pipila lamang ang gidrowing, ug walay trumpeta.'),
    'samuel': ('The Bible speaks of the lamp of God [1 Samuel 3:3]. The room, and Samuel kneeling, are imagined.',
               'Binabanggit ng Biblia ang ilawan ng Dios [1 Samuel 3:3]. Likhang-isip ang silid at ang pagluhod ni Samuel.',
               'Naghisgot ang Biblia sa lampara sa Dios [1 Samuel 3:3]. Hinanduraw ang lawak ug ang pagluhod ni Samuel.'),
    'saul-knelt': ('The Bible does not say that Saul knelt.', 'Hindi sinasabi ng Biblia na lumuhod si Saul.', 'Wala isulti sa Biblia nga miluhod si Saul.'),
    'brass': ('The Bible says that Goliath’s helmet and coat of mail were of brass [1 Samuel 17:5]. Here they are drawn grey.',
              'Sinasabi ng Biblia na tanso ang helmet at baluti ni Goliath [1 Samuel 17:5]. Kulay-abo ang guhit dito.',
              'Ang Biblia nag-ingon nga tumbaga ang helmet ug kutamaya ni Goliat [1 Samuel 17:5]. Abohon ang drowing dinhi.'),
    'crown': ('The Bible does not mention a crown here.', 'Hindi binabanggit ng Biblia rito ang korona.', 'Wala maghisgot ang Biblia dinhi og korona.'),
    'dream': ('God spoke with Solomon in a dream by night in Gibeon [1 Kings 3:5]. The room, crown, scroll and kneeling are imagined.',
              'Nakipag-usap ang Dios kay Solomon sa panaginip sa gabi sa Gabaon [1 Kings 3:5]. Likhang-isip ang silid, korona, balumbon at pagluhod.',
              'Nakigsulti ang Dios kang Solomon sa damgo sa kagabhion sa Gabaon [1 Kings 3:5]. Hinanduraw ang lawak, korona, linukot ug pagluhod.'),
    'ravens': ('They brought bread and flesh [1 Kings 17:6]. The Bible does not say how many ravens came.',
               'Tinapay at karne ang dala nila [1 Kings 17:6]. Hindi sinasabi ng Biblia kung ilan ang uwak.',
               'Tinapay ug karne ang ilang gidala [1 Kings 17:6]. Wala isulti sa Biblia kon pila ang mga uwak.'),
    'carmel': ('The bullock, the water barrels and the prophets of Baal are in the Bible account, but are not shown.',
               'Nasa ulat ng Biblia ang toro, ang mga banga ng tubig at ang mga propeta ni Baal, ngunit hindi nakaguhit.',
               'Anaa sa asoy sa Biblia ang toro, ang mga banga sa tubig ug ang mga propeta ni Baal, apan wala gidrowing.'),
    'bystander': ('The man standing by is imagined.', 'Likhang-isip ang lalaking nakatayo sa tabi.', 'Hinanduraw ang lalaki nga nagtindog sa kilid.'),
    'gate': ('The Bible does not say that Jonah stood at the gate.', 'Hindi sinasabi ng Biblia na tumayo si Jonas sa pintuan ng lunsod.', 'Wala isulti sa Biblia nga mitindog si Jonas sa ganghaan sa siyudad.'),
    'fish': ('The Bible does not say what kind of great fish it was.', 'Hindi sinasabi ng Biblia kung anong uri ng malaking isda ito.', 'Wala isulti sa Biblia kon unsang matanga sa dakong isda kini.'),
    'den': ('The Bible does not say how many lions there were, or that Daniel knelt in the den. The angel he spoke of [Daniel 6:22] is not shown.',
            'Hindi sinasabi ng Biblia kung ilan ang mga leon o na lumuhod si Daniel sa yungib. Hindi nakaguhit ang anghel na binanggit niya [Daniel 6:22].',
            'Wala isulti sa Biblia kon pila ang mga leyon o nga miluhod si Daniel sa lungib. Wala gidrowing ang anghel nga iyang gihisgotan [Daniel 6:22].'),
    'friends': ('Job’s three friends came afterward [Job 2:11].', 'Dumating pagkatapos ang tatlong kaibigan ni Job [Job 2:11].', 'Miabot human niini ang tulo ka higala ni Job [Job 2:11].'),
    'desk': ('The room, the desk and the moment of writing are imagined.', 'Likhang-isip ang silid, mesa at sandali ng pagsulat.', 'Hinanduraw ang lawak, lamesa ug higayon sa pagsulat.'),
    'manger': ('The Bible names the manger. It does not mention a stable, an ox, sheep or a lamp beside it.',
               'Binabanggit ng Biblia ang sabsaban. Hindi nito binabanggit ang kuwadra, baka, tupa o ilawan sa tabi nito.',
               'Gihisgotan sa Biblia ang pasungan. Wala kini maghisgot og kuwadra, baka, karnero o lampara tupad niini.'),
    'wise-men': ('The Bible does not say how many wise men came. It does not mention Joseph in the house [Matthew 2:11].',
                 'Hindi sinasabi ng Biblia kung ilan ang mga pantas. Hindi nito binabanggit si Jose sa bahay [Matthew 2:11].',
                 'Wala isulti sa Biblia kon pila ang mga maalamon. Wala kini maghisgot kang Jose sa balay [Matthew 2:11].'),
    'number': ('The Bible does not say how many people were there.', 'Hindi sinasabi ng Biblia kung ilan ang mga taong naroon.', 'Wala isulti sa Biblia kon pila ka tawo ang didto.'),
    'room': ('The room and the lamp are imagined.', 'Likhang-isip ang silid at ilawan.', 'Hinanduraw ang lawak ug lampara.'),
    'disciples': ('Only some of the disciples are shown.', 'Ilan lamang sa mga alagad ang nakaguhit.', 'Pipila lamang sa mga tinun-an ang gidrowing.'),
    'grass': ('The Bible says that there was much grass in the place [John 6:10]. Here the ground is drawn dry.',
              'Sinasabi ng Biblia na madamo ang lugar [John 6:10]. Tuyo ang lupa sa guhit na ito.',
              'Ang Biblia nag-ingon nga daghan ang balili niadtong dapita [John 6:10]. Uga ang yuta niining drowinga.'),
    'stone': ('The round shape of the stone is imagined.', 'Likhang-isip ang bilog na hugis ng bato.', 'Hinanduraw ang lingin nga porma sa bato.'),
    'colt': ('Matthew tells of an ass and a colt [Matthew 21:7]. Only one animal is shown.', 'Isang asno at isang bisiro ang binabanggit ni Mateo [Matthew 21:7]. Isa lamang ang nakaguhit.', 'Usa ka asno ug usa ka nati ang gihisgotan ni Mateo [Matthew 21:7]. Usa lamang ang gidrowing.'),
    'table': ('The table and the food are imagined.', 'Likhang-isip ang mesa at pagkain.', 'Hinanduraw ang lamesa ug pagkaon.'),
    'three-disciples': ('Peter and the two sons of Zebedee were with Him [Matthew 26:37]. Only two of the three are shown.',
                        'Kasama Niya si Pedro at ang dalawang anak ni Zebedeo [Matthew 26:37]. Dalawa lamang sa tatlo ang nakaguhit.',
                        'Kauban Niya si Pedro ug ang duha ka anak ni Zebedeo [Matthew 26:37]. Duha lamang sa tulo ang gidrowing.'),
    'hill': ('The Bible does not say that the crosses stood on a hill.', 'Hindi sinasabi ng Biblia na nasa burol ang mga krus.', 'Wala isulti sa Biblia nga diha sa bungtod ang mga krus.'),
    'one-angel': ('Mark tells of a young man in a white garment [Mark 16:5]. Luke tells of two men in shining garments [Luke 24:4].',
                  'Isang binatang nakaputi ang binabanggit ni Marcos [Mark 16:5]. Dalawang lalaking may nagniningning na damit ang kay Lucas [Luke 24:4].',
                  'Usa ka batan-on nga nagsul-ob og puti ang gihisgotan ni Marcos [Mark 16:5]. Duha ka lalaki nga nagsidlak ang bisti ang kang Lucas [Luke 24:4].'),
    'others': ('Other disciples were there too [John 21:2].', 'May iba pang mga alagad doon [John 21:2].', 'Didto usab ang ubang mga tinun-an [John 21:2].'),
    'eleven': ('Eleven disciples were there [Matthew 28:16]. Only some are shown.', 'Labing-isang alagad ang naroon [Matthew 28:16]. Ilan lamang ang nakaguhit.', 'Napulo ug usa ka tinun-an ang didto [Matthew 28:16]. Pipila lamang ang gidrowing.'),
    'two-in-white': ('The two men in white [Acts 1:10] are not shown.', 'Hindi nakaguhit ang dalawang lalaking nakaputi [Acts 1:10].', 'Wala gidrowing ang duha ka lalaki nga nagsul-ob og puti [Acts 1:10].'),
    'children': ('The Bible does not mention children here.', 'Hindi binabanggit ng Biblia rito ang mga bata.', 'Wala maghisgot ang Biblia dinhi og mga bata.'),
    'shore': ('The people on the shore are imagined.', 'Likhang-isip ang mga tao sa pampang.', 'Hinanduraw ang mga tawo sa baybayon.'),
    'holds': ('What the hand holds is imagined.', 'Likhang-isip ang hawak ng kamay.', 'Hinanduraw ang gigunitan sa kamot.'),
    'skins': ('God clothed Adam with a coat of skins [Genesis 3:21]. The plain clothing is a simple drawing, and the bird is imagined.',
              'Dinamitan ng Dios si Adan ng balat [Genesis 3:21]. Payak ang guhit ng damit, at likhang-isip ang ibon.',
              'Gisul-oban sa Dios si Adan og panit [Genesis 3:21]. Yano ang drowing sa sinina, ug hinanduraw ang langgam.'),
    'wind': ('The Holy Ghost cannot be seen [John 14:17], so He is not drawn. Jesus spoke of the wind to teach about the Spirit [John 3:8].',
             'Hindi nakikita ang Espiritu Santo [John 14:17], kaya hindi Siya iginuhit. Binanggit ni Jesus ang hangin upang magturo tungkol sa Espiritu [John 3:8].',
             'Dili makita ang Espiritu Santo [John 14:17], busa wala Siya gidrowing. Gihisgotan ni Jesus ang hangin aron magtudlo bahin sa Espiritu [John 3:8].'),
    'made-of': ('The Bible does not say what the manger was made of.', 'Hindi sinasabi ng Biblia kung saan yari ang sabsaban.', 'Wala isulti sa Biblia kon unsa ang gigamit paghimo sa pasungan.'),
}
MORE = {k: v.split() for k, v in dict(
    T01='animals', T02='animals modest', T03='fig', T04='offering', T05='ark animals', T06='tower', T07='lot animals', T08='isaac', T09='pot', T09B='angels',
    T10='eleven-brothers', T11='sister', T13='family', T14='few', T15='few bowls', T16='tables', T17='tabernacle', T18='two-men', T19='pole few', T20='gilgal', T21='seven',
    T22='three-hundred', T24='samuel', T25='saul-knelt', T26='brass', T27='crown', T28='dream', T30='ravens', T31='carmel few', T32='bystander', T33='gate few', T33B='fish',
    T34='few', T35='den', T36='bystander', T37='few', T38='friends', T40='desk', J01='manger', J02='wise-men', J03='number', J08='room', J12='disciples', J13='grass few',
    J17='number', J18='stone', J20='colt', J21='disciples', J22='disciples table', J23='three-disciples', J24='hill', J25='one-angel stone', J26='others', J27='eleven',
    J28='disciples two-in-white', J29='few', J30='number', J34='children', J35='shore', F07='hill stone', F11='wind').items()}
PEOPLE = {  # the passage, and what is imagined besides the face and the clothes
    'ADAM': ('Genesis 2:19-20', 'skins'), 'NOAH': ('Genesis 6:13-22', 'holds'), 'DAVID': ('1 Samuel 16:16-23', ''), 'DANIEL': ('Daniel 6:10', ''), 'JONAH': ('Jonah 1:1-17', ''),
    'MARY': ('Luke 2:7', ''), 'ABRAHAM': ('Genesis 12:1-5', 'holds'), 'JOSEPH': ('Genesis 41:41-43', ''), 'SAMUEL': ('1 Samuel 3:1-10', 'holds'), 'ESTHER': ('Esther 2:17', ''),
    'PETER': ('Matthew 4:18-20', ''), 'ZACCHAEUS': ('Luke 19:2-8', 'holds'), 'RUTH': ('Ruth 2:17-23', ''), 'ELIJAH': ('2 Kings 1:8', ''), 'NICODEMUS': ('John 3:1-2', 'holds'),
    'TIMOTHY': ('2 Timothy 3:15', 'holds'), 'PAUL': ('2 Peter 3:15-16', 'holds'), 'MOSES': ('Exodus 4:2', ''), 'PHILIP': ('Acts 8:35', '')}
CARDS = {'MANGER': 'made-of', 'ARK': 'ark', 'GREAT-FISH': 'fish', 'EMPTY-TOMB': 'stone', 'BRASS-SERPENT': 'pole', 'TABLETS': 'tables'}
PLACES = {'BETHLEHEM-STABLE': 'manger', 'BETHLEHEM-STABLE-NIGHT': 'manger'}


def note(kind, ref, keys):
    """The note of one picture in the three languages."""
    refs = '; '.join(f'[{r.strip()}]' for r in ref.split(';'))
    return {lang: ' '.join(([LEAD[kind][i].format(ref=refs)] if kind else []) + [SAY[k][i] for k in keys]) for i, lang in enumerate(LANGUAGES)}


def scene(name, ref):
    return note(KIND.get(name, 'event'), ref, MORE.get(name, []))


def portrait(name):
    ref, keys = PEOPLE[name]
    return note('person', ref, keys.split())


def thing(key):
    return note(None, '', [key])
