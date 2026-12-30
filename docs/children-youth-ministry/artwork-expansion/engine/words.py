"""The note under every new picture: what the Bible says, and what the artist imagined (English, Tagalog, Cebuano).

The sentences of the first production (descriptions.py) are used again; here are only the new ones. Tagalog and Cebuano
wait for a native reader, as all other descriptions do."""
import kit  # noqa: F401
import descriptions as said

SAY = {
    'cards3': ('The cards are only reminders: the crown for God’s holiness, the cross for the blood of Jesus, and the open hand for faith.',
               'Mga paalala lamang ang mga kard: ang korona para sa kabanalan ng Dios, ang krus para sa dugo ni Jesus, at ang bukas na kamay para sa pananampalataya.',
               'Mga pahinumdom lamang ang mga kard: ang korona alang sa pagkabalaan sa Dios, ang krus alang sa dugo ni Jesus, ug ang abli nga kamot alang sa pagtuo.'),
    'gift': ('The present only helps us to understand: salvation is the gift of God, not of works.', 'Tulong lamang sa pag-unawa ang regalo: ang kaligtasan ay kaloob ng Dios, hindi sa mga gawa.',
             'Tabang lamang sa pagsabot ang regalo: ang kaluwasan gasa sa Dios, dili pinaagi sa mga buhat.'),
    'immersion': ('Baptism does not save. It follows believing [Acts 8:36-37].', 'Hindi nagliligtas ang bautismo. Sumusunod ito sa pananampalataya [Acts 8:36-37].', 'Dili makaluwas ang bautismo. Kini mosunod sa pagtuo [Acts 8:36-37].'),
    'unseen': ('God is not drawn.', 'Hindi iginuhit ang Dios.', 'Wala gidrowing ang Dios.'),
    'coats': ('The Bible does not describe the coats.', 'Hindi inilalarawan ng Biblia ang mga damit na balat.', 'Wala ihulagway sa Biblia ang mga sinina nga panit.'),
    'knife': ('Abraham also took a knife [Genesis 22:6]. It is not shown. The Bible does not tell Isaac’s age here.', 'May dala ring kutsilyo si Abraham [Genesis 22:6]. Hindi ito iginuhit. Hindi sinasabi rito ng Biblia ang edad ni Isaac.',
              'Nagdala usab si Abraham og kutsilyo [Genesis 22:6]. Wala kini gidrowing. Wala isulti dinhi sa Biblia ang edad ni Isaac.'),
    'ladder': ('The Bible does not describe the look of the ladder. The LORD stood above it [Genesis 28:13]; He is not drawn.', 'Hindi inilalarawan ng Biblia ang anyo ng hagdan. Nakatayo ang PANGINOON sa itaas nito [Genesis 28:13]; hindi Siya iginuhit.',
               'Wala ihulagway sa Biblia ang dagway sa hagdan. Ang GINOO nagbarog ibabaw niini [Genesis 28:13]; wala Siya gidrowing.'),
    'some': said.SAY['few'],
    'basket': ('The Bible calls the basket an ark of bulrushes [Exodus 2:3]. Its shape is imagined.', 'Tinatawag ng Biblia ang basket na arka na yari sa mga tambo [Exodus 2:3]. Likhang-isip ang hugis nito.',
               'Gitawag sa Biblia ang bukag nga arka nga hinimo sa mga bugang [Exodus 2:3]. Hinanduraw ang porma niini.'),
    'timbrel': ('Only a few of the people are shown. The look of the timbrels is imagined.', 'Ilan lamang sa mga tao ang nakaguhit. Likhang-isip ang anyo ng mga pandereta.', 'Pipila lamang sa mga tawo ang gidrowing. Hinanduraw ang dagway sa mga pandereta.'),
    'ark': ('The ark of the covenant was covered when Israel travelled [Numbers 4:5-6]. Only a few of the people are shown.', 'May takip ang kaban ng tipan kapag naglalakbay ang Israel [Numbers 4:5-6]. Ilan lamang sa mga tao ang nakaguhit.',
            'Gitabonan ang arka sa kasabotan sa dihang mobiyahe ang Israel [Numbers 4:5-6]. Pipila lamang sa mga tawo ang gidrowing.'),
    'cubits': ('The people stayed about two thousand cubits away from the ark [Joshua 3:4]. Here they are drawn nearer.', 'Mga dalawang libong siko ang layo ng bayan sa kaban [Joshua 3:4]. Mas malapit ang guhit dito.',
               'Mga duha ka libo ka maniko ang gilay-on sa katawhan gikan sa arka [Joshua 3:4]. Mas duol ang drowing dinhi.'),
    'jericho': ('The look of the city and its wall is imagined.', 'Likhang-isip ang anyo ng lunsod at ng pader nito.', 'Hinanduraw ang dagway sa siyudad ug sa kuta niini.'),
    'armour': ('The Bible names a helmet of brass, a coat of mail and a sword [1 Samuel 17:38-39]. Their look and the crown are imagined.', 'Binabanggit ng Biblia ang helmet na tanso, baluti at tabak [1 Samuel 17:38-39]. Likhang-isip ang anyo ng mga ito at ang korona.',
               'Gihisgotan sa Biblia ang helmet nga tumbaga, kutamaya ug espada [1 Samuel 17:38-39]. Hinanduraw ang dagway niini ug ang korona.'),
    'gourd': ('The Bible does not say what kind of plant the gourd was.', 'Hindi inilalarawan ng Biblia ang halamang ito.', 'Wala ihulagway sa Biblia kini nga tanom.'),
    'watchers': ('The men who found him praying [Daniel 6:11] are shown at the door. Where they stood is imagined.', 'Nasa pinto ang mga lalaking nakakita sa kanya na nananalangin [Daniel 6:11]. Likhang-isip kung saan sila nakatayo.',
                 'Anaa sa pultahan ang mga lalaki nga nakakita kaniya nga nag-ampo [Daniel 6:11]. Hinanduraw kon asa sila nagbarog.'),
    'magi': said.SAY['wise-men'],
    'travel': ('The Bible does not say how many wise men came or how they travelled.', 'Hindi sinasabi ng Biblia kung ilan ang mga pantas o kung paano sila naglakbay.', 'Wala isulti sa Biblia kon pila ang mga maalamon o giunsa nila pagbiyahe.'),
    'bush': ('The look of the bush and the fire is imagined. God is not drawn.', 'Likhang-isip ang anyo ng halaman at ng apoy. Hindi iginuhit ang Dios.', 'Hinanduraw ang dagway sa sapinit ug sa kalayo. Wala gidrowing ang Dios.'),
    'well': ('The look of the well is imagined.', 'Likhang-isip ang anyo ng balon.', 'Hinanduraw ang dagway sa atabay.'),
    'chariot': ('The Bible does not describe the chariot or say what animal pulled it.', 'Hindi inilalarawan ng Biblia ang karo o sinasabi kung anong hayop ang humila nito.', 'Wala ihulagway sa Biblia ang karwahe o isulti kon unsang mananap ang mibira niini.'),
    'noah-ark': said.SAY['ark'],
    'angel-look': ('The passage does not describe the look of the angel, or say how many shepherds there were.', 'Hindi inilalarawan ng talata ang anyo ng anghel, o sinasabi kung ilan ang mga pastol.',
                   'Wala ihulagway sa teksto ang dagway sa anghel, o isulti kon pila ang mga magbalantay.'),
    'court': ('The table, the food and the crowns are imagined.', 'Likhang-isip ang mesa, pagkain at mga korona.', 'Hinanduraw ang lamesa, pagkaon ug mga korona.'),
    'cock': ('The wall, the cock on it and the people by the fire are drawn close together to help learners.', 'Iginuhit na magkakalapit ang pader, ang tandang at ang mga tao sa tabi ng apoy upang makatulong sa mga nag-aaral.',
             'Gidrowing nga magkaduol ang kuta, ang manok nga sunoy ug ang mga tawo tupad sa kalayo aron makatabang sa mga nagtuon.'),
    'others-there': ('The other people in the picture are imagined.', 'Likhang-isip ang ibang mga tao sa larawan.', 'Hinanduraw ang ubang mga tawo sa hulagway.'),
}
# Scenes whose list of imagined things in the scene file was too short or too general.
MORE = {'T20X': ('ark', 'cubits'), 'T21X': ('jericho', 'some'), 'T22X': ('some',), 'T32X': ('others-there',), 'T36X': ('court',), 'J02X': ('travel',), 'J09X': ('others-there',), 'J19X': ('others-there',),
        'J26X': ('cock',), 'J32X': ('others-there',), 'J33X': ('others-there',), 'J36X': ('some', 'table'), 'T30X': ('table',), 'T03X': ('coats', 'unseen')}


def note(name, scene):
    refs = '; '.join(f'[{r}]' for r in full(scene['ref']))
    keys = MORE.get(name, scene['imagined'])
    return {lang: ' '.join([said.LEAD[scene['kind']][i].format(ref=refs)] + [SAY.get(k, said.SAY.get(k))[i] for k in keys]) for i, lang in enumerate(said.LANGUAGES)}


def full(ref):
    """'Luke 2:8-14; 9:12' and 'Genesis 3:15, 21' as whole references, each of which opens a passage."""
    out, book = [], ''
    for part in ref.split('; '):
        if not part[:part.rfind(' ') if ' ' in part else 0].strip():
            part = f'{book} {part}'
        book = part[:part.rfind(' ')] if ', ' not in part else part.split(':')[0].rsplit(' ', 1)[0]
        first, *rest = part.split(', ')
        out += [first] + [f"{first.split(':')[0]}:{r}" if ':' not in r else f'{book} {r}' for r in rest]
    return out
