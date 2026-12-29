# Final graphics improvements

2026-12-29, branch `claude/ministry-artwork-integration`, version 249 of the app, schema v53. **For review only. Not merged, not
published.**

## Waited for the owner; all approved on 2026-12-29 (v251)
| What | Look at |
| --- | --- |
| T26, J13, T28 corrected (and the coloring sheets of T26 and J13) | `corrections/before-after.jpg` |
| F11 and R12, new pictures | `sheets/f11-r12-for-approval.jpg` |
| Five light layers | `sheets/lights-for-approval.jpg` |

The app shows the corrected T26, J13 and T28, and F11 and R12. The light layers are approved, but no lesson picture uses them yet.

## F11 and R12
- **F11, The Holy Ghost Lives in Believers.** A mother with an open Bible and two children; the wind moves the leaves and the washing.
  The Holy Ghost is not drawn: the world "seeth him not" (John 14:17). Jesus spoke of the wind when He taught about the Spirit (John
  3:8). The note under the picture says so. The picture does not say that these children have already believed.
- **R12, Addiction: What Rules Me?** A young man tells the truth. An adult he trusts and a counsellor listen, with an open Bible on
  the table. No drug, drink or screen is shown, and nobody is shamed.
- The notes in Tagalog and Cebuano wait for a native reader, like all the others.

## Light layers
**Newer:** lamplight was drawn again and all layers now lie behind the people ([FINAL-INVENTORY.md](FINAL-INVENTORY.md)). This was the first version:
five small files (4,172 bytes together): morning, sunset, night, rain, lamplight.
- The sheet shows each one under the person and over everything. **Advice: under the people.** Faces stay clear; over everything, night
  makes them too dark.
- Taken out after looking at every place: night on the fishing boat (the moon lies on the sail) and rain on the desert dunes (a sun is
  painted in the sky). 126 views remain.
- Limits then: the windows of a room stayed bright in lamplight (now corrected). Night also dims painted fires.

## "Show to the class"
- A lesson with an approved picture has a choice: **Text only**, **Picture only**, **Picture + text**. It starts with text only and
  remembers the teacher's last choice on that device. A lesson without a picture has no choice and stays in text.
- The memory verse, the discussion and the quiz stay in text, so no picture gives an answer away.
- No slide scrolls. Letters become a little smaller, never below 18 pixels; what still does not fit goes on to a slide of its own.
- A picture file is asked for only when a picture is chosen. If it does not come, the text stays and the teacher is told.
- The three choices are in English in every language until a native reader has checked the Tagalog and Cebuano words.
- The Presentation Control Center is not changed.
- The projector uses the lesson picture, 960 x 640. The sharper projector copies are not in the app; they would make the picture package
  larger.

Screens: `integration-review/class-slides.jpg`.

## Sizes (`node tools/measure-ministry.mjs`)
| Package | Files | Download (compressed) | On the device |
| --- | ---: | ---: | ---: |
| English lessons | 408 | 2.04 MB | 6.03 MB |
| Tagalog lessons | 408 | 2.15 MB | 7.02 MB |
| Cebuano lessons | 408 | 2.20 MB | 7.18 MB |
| Artwork (all languages) | 178 | 7.20 MB | 7.29 MB |
| Coloring sheets (all languages) | 38 | 1.79 MB | 1.87 MB |
| Complete, English | 617 | 10.97 MB | 15.00 MB |
| Complete, Tagalog | 617 | 11.08 MB | 16.00 MB |
| Complete, Cebuano | 617 | 11.13 MB | 16.15 MB |
| Complete, all three languages | 1421 | 15.21 MB | 28.84 MB |

Compressed: measured with gzip for text; WebP is compressed already. The real server was not measured. A language uses the same artwork
files as the others. The start of the app is 339 KB of 340 KB, as before. The ministry packages are optional and not part of the app's
own offline download (on the device: 7.6 MB for the app and 52.7 MB for the Bible library, about 16.9 MB compressed).

**Shared graphics are not repeated:** the three language packages hold no picture; the artwork package is one for all; no two picture
files are the same. `tests/ministry-size.test.mjs` keeps it so.

## Tests
Chromium in Claude's cloud computer. **Not tested:** a real old phone, a real projector, Safari and Firefox.

| Check | Result |
| --- | --- |
| Full Regression (units, database, 61 browser tests, speed, automatic updates and update history) | Pass, 67 of 67 |
| Old devices and slow internet | Pass, 2 of 2 |
| Stress | Pass, 1 of 1 |
| Slides: 335 lessons in 3 languages, two of six screen sizes each, every choice, every answer opened | Pass: 85,300 slides, none scrolls, no lesson text missing |
| Slides offline, without and with saved pictures | Pass |
| Slides in the five themes, contrast at least 4.5 to 1 | Pass |

The slides test found one fault on the way, now corrected: on a small phone the buttons took a second row after the slides were measured.
