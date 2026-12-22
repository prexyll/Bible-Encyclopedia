/* Phase 8 lesson manuscript; no calculator changes. */
const FOT_CALENDAR_LESSONS = [
  {
    "id": 1,
    "title": "Origin of Calendars",
    "refs": "Genesis 1:14; Genesis 8:22",
    "history": "Calendars organize recurring days, lunar months, seasons, and years. Different civilizations developed systems for farming, taxation, worship, and civic life; there was no single historical inventor of the calendar.",
    "bible": "Genesis 1:14 describes heavenly lights for signs, seasons, days, and years. It does not prescribe the later Gregorian or fixed Hebrew calendar. Distinguish a biblical description of time from a modern historical reconstruction."
  },
  {
    "id": 2,
    "title": "Solar Calendars",
    "refs": "Genesis 1:14; Ecclesiastes 3:1",
    "history": "A solar calendar aims to keep its year aligned with the seasonal cycle, about 365.2422 days. Calendar rules use whole days and periodic corrections; the Gregorian calendar is a familiar example.",
    "bible": "The seasons matter for sowing and harvest (Genesis 8:22). A solar calendar's civil dates are not themselves biblical commands."
  },
  {
    "id": 3,
    "title": "Lunar Calendars",
    "refs": "Psalm 104:19; 1 Samuel 20:5",
    "history": "Lunar months follow the Moon's phases; the synodic month averages about 29.53 days. Twelve lunar months are about eleven days shorter than a solar year, so purely lunar dates move through the seasons.",
    "bible": "Psalm 104:19 associates the moon with seasons, and 1 Samuel 20:5 mentions a new-moon observance. Neither verse specifies a modern astronomical algorithm."
  },
  {
    "id": 4,
    "title": "Lunisolar Calendars",
    "refs": "Exodus 12:2; Deuteronomy 16:1",
    "history": "Lunisolar systems use lunar months while inserting occasional months to keep festivals near their intended seasons. Ancient intercalation practices varied by community and period.",
    "bible": "Deuteronomy 16:1 places Passover in Abib. Modern fixed intercalation rules should not automatically be projected onto every biblical-era year."
  },
  {
    "id": 5,
    "title": "Hebrew Calendar",
    "refs": "Exodus 12:2; Leviticus 23:4",
    "history": "The contemporary fixed Hebrew calendar uses a calculated lunisolar system with leap months and postponement rules. Earlier Jewish calendars depended more on observed months and season judgments; the transition was gradual and historically complex.",
    "bible": "Hillel II is traditionally associated with calendar standardization in the fourth century AD, but the fully developed fixed rules cannot securely be assigned to one reformer on that date."
  },
  {
    "id": 6,
    "title": "Egyptian Calendar",
    "refs": "Genesis 41:1; Exodus 12:2",
    "history": "Ancient Egypt used a 365-day civil year of twelve 30-day months plus five additional days. Without leap adjustment, its civil dates drifted relative to the seasons. Egyptian lunar calendars also existed.",
    "bible": "Joseph's Egyptian setting provides historical context, but Genesis 41 does not state that Joseph invented or instituted Egypt's calendar."
  },
  {
    "id": 7,
    "title": "Babylonian Calendar",
    "refs": "Daniel 1:1; Esther 3:7",
    "history": "Babylonian month reckoning was lunisolar, with month starts tied historically to lunar visibility and added months to maintain seasonal alignment. Later astronomical calculation and intercalation patterns became increasingly systematic.",
    "bible": "Month names adopted in postexilic Jewish usage reflect contact with Mesopotamian culture. Do not infer an exact modern date from a biblical month alone."
  },
  {
    "id": 8,
    "title": "Ancient Roman Calendar",
    "refs": "Luke 2:1; Acts 18:2",
    "history": "Roman civil dating evolved from earlier traditions into the late Republican calendar, which suffered from irregular intercalations. Traditional stories about Romulus and Numa are not independently verified descriptions of calendar invention.",
    "bible": "The New Testament's Roman administrative context should be distinguished from the much older legends about Rome's first calendars."
  },
  {
    "id": 9,
    "title": "Julian Calendar",
    "refs": "Luke 2:1; Galatians 4:4",
    "history": "Julius Caesar instituted the Julian reform effective 45 BC, using a 365-day year with a leap day every fourth year. Sosigenes of Alexandria is traditionally credited with advising the reform; the extent of his role is not fully documented.",
    "bible": "Julian dates can help describe Roman-era events, but Gospel chronology requires separate textual and historical evidence. The calendar does not establish a certain crucifixion date."
  },
  {
    "id": 10,
    "title": "Gregorian Calendar",
    "refs": "Genesis 1:14; Ecclesiastes 3:1",
    "history": "Pope Gregory XIII promulgated the Gregorian reform in 1582. It corrected the Julian calendar's seasonal drift and uses leap years divisible by four, except century years unless divisible by 400. Adoption differed among countries.",
    "bible": "The Gregorian calendar is a civil chronology tool, not a calendar instituted in Scripture. Historical dates should identify whether they are Julian or Gregorian."
  },
  {
    "id": 11,
    "title": "Islamic Hijri Calendar",
    "refs": "Genesis 1:14; Psalm 104:19",
    "history": "The Islamic Hijri calendar counts years from the Hijra era (AD 622) and ordinarily uses twelve lunar months without a seasonal leap month. The calendar era is conventionally associated with Caliph Umar's administration; historical details deserve careful qualification.",
    "bible": "It is useful for comparative history, but Islamic religious observances are not biblical feasts. Distinguish the Hijri year number from the date of the Hijra itself."
  },
  {
    "id": 12,
    "title": "Hebrew Months",
    "refs": "Exodus 12:2; Exodus 13:4; Esther 3:7",
    "history": "Biblical texts mention Abib and later month names such as Nisan and Adar. The religious year begins with the month of the Exodus in Exodus 12, while other year-counting conventions developed in Jewish tradition.",
    "bible": "When teaching month names, distinguish biblical names, later Hebrew names, and modern civil calendar equivalents. A month never maps permanently to one Gregorian date."
  },
  {
    "id": 13,
    "title": "Biblical Feasts",
    "refs": "Leviticus 23:1-44; Deuteronomy 16:1-17",
    "history": "Leviticus 23 presents the appointed times, including Passover, Unleavened Bread, Firstfruits, Weeks, Trumpets, the Day of Atonement, and Tabernacles. Their timing uses biblical months and harvest context.",
    "bible": "Explain the feasts first in their covenantal setting for Israel. Any prophetic typology or fulfillment teaching should be clearly labeled as interpretation, not confused with calendar arithmetic."
  },
  {
    "id": 14,
    "title": "Jewish Hours",
    "refs": "John 11:9; Matthew 20:1-12; John 4:6",
    "history": "Daylight hours were commonly counted from sunrise in twelve variable seasonal parts. Thus a 'third hour' is approximately midmorning, a 'sixth hour' around midday, and a 'ninth hour' midafternoon, not fixed modern clock readings.",
    "bible": "The approximate conversion depends on season, locality, and the writer's convention. Compare Gospel passages carefully instead of forcing every hour reference into an exact minute."
  },
  {
    "id": 15,
    "title": "Jewish Night Watches",
    "refs": "Exodus 14:24; Judges 7:19; Mark 13:35",
    "history": "Night could be divided into watches. Old Testament passages refer to a middle watch and a morning watch; Mark 13:35 names evening, midnight, cockcrowing, and morning in a four-watch arrangement.",
    "bible": "Watches are portions of the night, not daylight hours. The number and naming of watches varied by era and cultural setting."
  },
  {
    "id": 16,
    "title": "Roman Timekeeping",
    "refs": "Mark 15:25; John 19:14; Acts 23:23",
    "history": "Romans used sundials, water clocks, civil dates, and military watch schedules. Ancient writers could count daylight hours from sunrise, while night watches organized guard duty.",
    "bible": "Differences between Mark 15:25 and John 19:14 should be examined as a textual and historical question. A proposed Roman-hour explanation is a hypothesis, not a proven universal rule."
  },
  {
    "id": 17,
    "title": "Leap Years",
    "refs": "Genesis 8:22; Ecclesiastes 3:1",
    "history": "Leap rules reconcile whole-day civil calendars with astronomical cycles. The Julian system generally adds one day every fourth year; the Gregorian century exception improves long-term seasonal alignment. Lunisolar calendars instead may add a month.",
    "bible": "A leap year is a human calendar correction, not an additional biblical season. Avoid using modern leap rules to claim exact dates for unverified ancient events."
  },
  {
    "id": 18,
    "title": "Calendar Calculations",
    "refs": "Genesis 1:14; Luke 3:1",
    "history": "Date conversion requires a declared calendar, year-numbering system, geographic context, and historical assumptions. The Julian day number is a useful continuous count; civil BC/AD reckoning has no year zero.",
    "bible": "For Bible events, distinguish stated biblical intervals from estimated historical anchors. Phase 8 lessons explain calculation principles; interactive calculators are deferred to a later increment."
  },
  {
    "id": 19,
    "title": "Biblical and Prophetic Chronology",
    "refs": "Daniel 9:24-27; Luke 3:1-3; Acts 1:7",
    "history": "Biblical chronology combines reigns, genealogies, festival references, and external historical anchors. Some dates are well established; others depend on debated synchronisms or interpretation.",
    "bible": "The app teaches, as Biblical Truth — Rightly Divided, a premillennial, pretribulational view while identifying interpretive conclusions. Acts 1:7 cautions against claiming knowledge of future dates that Scripture has not revealed."
  }
];
