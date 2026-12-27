# Asset catalog

## Original review assets

| ID | Local file | Use and review note |
| --- | --- | --- |
| LE-CREATION | [creation.webp](review/art/creation.webp) | Meadow, river, birds and hare. Nature illustration. |
| BA-DAVID | [david.webp](review/art/david.webp) | David beside the Elah brook. Clothing and landscape need a named historical reviewer. |
| RT-STUDY | [assurance.webp](review/art/assurance.webp) | Contemporary desk, open Bible and lamp. Editorial illustration. |
| BA-REFERENCE | [study-sheet.webp](review/art/study-sheet.webp) | Shepherd poses, flock, dwelling, jar and pouch. Compare wardrobe and apparent age before using character figures. |
| BA-POSES | [poses.webp](review/art/poses.webp) | Character continuity revision based on BA-DAVID. |
| LE-COLOR | [coloring.webp](review/art/coloring.webp) | Original outlines for crayons, used on the sample activity page. |
| PR-CARDS | [print.html](review/print.html) | Original card and worksheet layouts use the review art and exact pilot memory verses. |

Artwork generated for this review. Approval and attribution for publication remain pending. The FOT repository contribution deals with review images only. Third-party assets are excluded. [Full-resolution PNG masters](review/art/masters/) · [ImageGen prompt set](ARTWORK_PROMPTS.md)

## Existing FOT and Bible Doodle Studio

FOT’s `js/art.js`, `js/lesson-figures.js`, `js/visual-art.js`, `js/fot-library-art.js`, `data/visuals.js` and `js/print-art.js` establish timeline symbols, lesson drawings, visual teaching, library art and print drawings. Reuse the FOT art discovery and print mechanisms after approval when existing figures serve the lesson. Preserve their asset IDs.

Bible Doodle Studio reviewed locally at `df12a4a1aea3078d3bfe420efae928312aa23a27`. Candidate inventory from `docs/ARTWORK_LIBRARY.md`, `docs/PROFESSIONAL_DOODLE_GUIDE.md` and `library/svg`: `portrait-david.svg` is a character reference, `sheep.svg` an animal study, `place-bethlehem-lane.svg` and `place-jordan-river.svg` landscape examples, `village-house.svg` and `water-jar.svg` material-culture examples. Record creator, rights, any upstream sources and intended period for each before porting. A repository listing without an explicit grant is insufficient. No BDS binaries or vectors were imported. Adapt techniques such as consistent wardrobe, reaction shots, and separate reference/scene images.

## Dependencies and external material

Prefer HTML/CSS/DOM, WebP and native storage/caching APIs. No runtime library or third-party font needed for the pilot. A ZIP library would add an audit and bundle cost. Browser `CompressionStream` does gzip/deflate streams and is insufficient by itself for ZIP. If ZIP becomes necessary, evaluate the currently MIT-licensed fflate and lock a reviewed version, license notice and size first. [fflate license](https://github.com/101arrowz/fflate/blob/master/LICENSE) · [CompressionStream documentation](https://developer.mozilla.org/en-US/docs/Web/API/CompressionStream)

The picture book, game and curriculum examples are reference-only. For future history references prefer museum collection metadata plus the object-level rights record. Period dating is reviewed separately from artistic license. [Met Open Access policy](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access).
