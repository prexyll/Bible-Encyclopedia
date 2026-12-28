# J09 Samaritan woman, version 3: extended hand only

Status (2026-12-28): **waiting for owner approval.** Based on v2. Only the extended hand was redrawn.

**Which hand:** she faces the viewer's left, turned partly toward us. Her left side is on the right of the picture,
so the extended arm is her **right** arm and it takes a right hand. A left hand was not drawn.

Reference: in the [anatomical position](https://radiopaedia.org/articles/anatomical-position) the palms face forward
and the thumbs point away from the body. Raise the right arm sideways with the palm still forward and the thumb is on
top, as drawn. This was checked against that rule, not against a hand photograph.

Changed: palm toward the viewer, thumb growing from its pad beside the wrist, palm and finger creases, palm blended
into the wrist, a slightly lighter palm colour. A pixel comparison with v2 finds differences only inside
x 215-435, y 729-865 of the 1360 x 1960 picture.

The other (left) hand hangs with its back toward us and the thumb to the front. It is correct and was not changed.

![Hand](hand-closeup.jpg)

`python3 content-review/j09-woman-test/v3/render.py` rebuilds `woman-v3.png`, `woman-v3.svg`, `scene-v3.png` and the
close-up.
