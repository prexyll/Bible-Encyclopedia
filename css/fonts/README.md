# FOT Sans

The owner chose Source Sans 3 Regular for all reading and navigation (2026-12-21). These local WOFF2 fonts are Latin/Greek and common-symbol subsets of Adobe Source Sans 3, renamed **FOT Sans** to respect the reserved name under the SIL Open Font License. The original glyph outlines are unchanged; unsupported scripts including Hebrew/Aramaic use the system fallback. Regular is used for body text, bold for emphasis, italic/bold italic when required. See LICENSE.md.

Upstream: https://github.com/adobe-fonts/source-sans/tree/release/WOFF2/TTF (Regular, Bold, It, BoldIt). FontTools subset retains Latin (U+0000–024F, 1E00–1EFF), Greek (0370–03FF, 1F00–1FFF), punctuation and common symbols. No remote font CDN. The first timeline paints with a system fallback, then loads regular and bold; italic faces load only as needed. All four are cached by the service worker. The master exporter copies the complete tracked css directory, including fonts and license.

# Print Studio serif

`print-serif-regular.woff2` and `print-serif-bold.woff2` are EB Garamond, Latin subset, unchanged from the `@fontsource/eb-garamond` 6.0.0 package (upstream https://github.com/octaviopardo/EBGaramond12). SIL Open Font License, see LICENSE.md. Used only on printed tracts, so that lines break the same way on every device. They load when Print Studio opens and are saved for offline use.

# Print Studio Scripture face

`print-verse-italic.woff2` is Source Serif 4 Medium Italic (500), Latin subset, unchanged from the `@fontsource/source-serif-4` 6.0.0 package (upstream https://github.com/adobe-fonts/source-serif). SIL Open Font License, see LICENSE.md. Only Bible quotations on a printed tract are set in it; explanations are upright. It covers every character in the verses the tracts quote (English, Tagalog and Cebuano).
