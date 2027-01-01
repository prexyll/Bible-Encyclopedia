# Known defect: the Crossword is a little too tall on a small phone

Open. Found on 2027-01-01; already in v264 and v265, and unchanged in v266. To be corrected in a change of its own.

- **Where:** Children's Ministry, Crossword (`crossword` in `ministry/games-more.js`), screen 360 x 640.
- **What a person sees:** in some puzzles the game scrolls by 2 to 13 pixels and the Check button is cut.
- **How often:** 27 of 200 puzzles on that screen (measured on v264 by the v265 release session). The words are chosen at random.
- **Test:** `tests/ministry-games-browser.mjs`, "small phone ... crossword, open: the game scrolls". Because the words are random it
  fails only sometimes. It is not disabled or weakened, and a failure with exactly these words is this defect.
- **For the correction:** make the puzzle fit for every set of words, and test the tallest of many puzzles instead of a random one,
  as the same test already does for the longest pairs.
