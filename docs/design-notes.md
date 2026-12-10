# Design notes

## Visual direction

Biomi looks like a school atlas:

- quiet "map paper" background, ink-coloured text and map-water blue for links and keyboard focus;
- one typeface (Seravek, which ships with macOS, with a system fallback), so nothing is loaded from the network;
- the one strong colour element is the **legend colour of each biome**, taken from school vegetation maps (tundra lilac-grey, taiga dark green, steppe ochre, desert sand and so on). It always appears next to the biome's name and never carries meaning on its own.

All colours are CSS custom properties in `src/styles.css`. The system theme is applied by the `prefers-color-scheme` media query with no JavaScript. A manual choice sets `data-theme` on the root element, which overrides the media query.

Swatches get their colour from a `data-biome` attribute, not from an inline `style`, because the Content Security Policy of the production build (`style-src 'self'`) does not allow inline styles.

Species photos are an exception that the policy allows: the crop position of a photo (`photoFrame` in the content) is set by React through the element's style object (`element.style.objectPosition`), not as a `style` attribute in the markup, and `style-src 'self'` blocks only the latter. Checked on 10 December 2026 in the built web app served as static files and in the packaged Mac app: the position is applied and no policy violation is reported.

## Photos

Every species photo sits in a 3:2 frame, so a layout never moves from one species to the next. The frame is for recognising the animal, not for composition: a positioned crop puts the top of the head at the top edge. A photo framed as `"whole"` is shown entirely, and the rest of the frame is filled with a blurred, darkened copy of the same file instead of an empty colour. Any photo can be opened in a lightbox that shows the whole photo fitted to the window, never enlarged beyond the file's own size so it stays sharp. The lightbox is dark in both themes, like a photo viewer, so its colours do not follow the theme. The round enlarge button on a card is a darkened disc with a white border, so it stays visible on light and dark photos; the disc is drawn smaller than its 44-pixel target and sits in the corner, so it hides as little of the animal as possible.

## Contrast

Ratios computed with the WCAG (Web Content Accessibility Guidelines) 2.2 relative-luminance formula from the token values in `src/styles.css`. Level AA asks for 4.5 : 1 for body text and 3 : 1 for non-text indicators such as the focus ring.

| Pair                                                   | Light theme            | Ratio     | Dark theme             | Ratio     | Needed  | Met |
| ------------------------------------------------------ | ---------------------- | --------- | ---------------------- | --------- | ------- | --- |
| Body text                                              | `#18232b` on `#f5f7f8` | 14.87 : 1 | `#e5ebee` on `#11181d` | 14.89 : 1 | 4.5 : 1 | yes |
| Body text on surface                                   | `#18232b` on `#ffffff` | 15.98 : 1 | `#e5ebee` on `#1a232a` | 13.24 : 1 | 4.5 : 1 | yes |
| Secondary text                                         | `#53616a` on `#f5f7f8` | 5.95 : 1  | `#a2afb7` on `#11181d` | 7.98 : 1  | 4.5 : 1 | yes |
| Secondary text on surface                              | `#53616a` on `#ffffff` | 6.39 : 1  | `#a2afb7` on `#1a232a` | 7.10 : 1  | 4.5 : 1 | yes |
| Link                                                   | `#1d5f8c` on `#f5f7f8` | 6.37 : 1  | `#84bde6` on `#11181d` | 8.87 : 1  | 4.5 : 1 | yes |
| Button text on accent                                  | `#ffffff` on `#1d5f8c` | 6.85 : 1  | `#0d1a24` on `#84bde6` | 8.74 : 1  | 4.5 : 1 | yes |
| Selected theme option                                  | `#f5f7f8` on `#18232b` | 14.87 : 1 | `#11181d` on `#e5ebee` | 14.89 : 1 | 4.5 : 1 | yes |
| Right answer text on its background                    | `#1b6e37` on `#e3f3e8` | 5.48 : 1  | `#7bd394` on `#173323` | 7.55 : 1  | 4.5 : 1 | yes |
| Right answer text on page                              | `#1b6e37` on `#f5f7f8` | 5.86 : 1  | `#7bd394` on `#11181d` | 9.89 : 1  | 4.5 : 1 | yes |
| Wrong answer text on its background                    | `#b3261e` on `#fbe7e5` | 5.50 : 1  | `#ff9a90` on `#3d1d1b` | 7.39 : 1  | 4.5 : 1 | yes |
| Wrong answer text on page                              | `#b3261e` on `#f5f7f8` | 6.08 : 1  | `#ff9a90` on `#11181d` | 8.77 : 1  | 4.5 : 1 | yes |
| "Skoro!" text on its background                        | `#8a5300` on `#fdf1d8` | 5.65 : 1  | `#f0bd5e` on `#3a2b10` | 7.92 : 1  | 4.5 : 1 | yes |
| "Skoro!" verdict on surface                            | `#8a5300` on `#ffffff` | 6.33 : 1  | `#f0bd5e` on `#1a232a` | 9.22 : 1  | 4.5 : 1 | yes |
| Missed biome mark on surface                           | `#1b6e37` on `#ffffff` | 6.30 : 1  | `#7bd394` on `#1a232a` | 8.79 : 1  | 4.5 : 1 | yes |
| "glavni biom" tag on right answer                      | `#1d5f8c` on `#e3f3e8` | 5.95 : 1  | `#84bde6` on `#173323` | 6.78 : 1  | 4.5 : 1 | yes |
| "glavni biom" tag on surface                           | `#1d5f8c` on `#ffffff` | 6.85 : 1  | `#84bde6` on `#1a232a` | 7.89 : 1  | 4.5 : 1 | yes |
| Core badge star on page (non-text)                     | `#8a5300` on `#f5f7f8` | 5.89 : 1  | `#f0bd5e` on `#11181d` | 10.36 : 1 | 3 : 1   | yes |
| "Core set finished" message                            | `#18232b` on `#e3f3e8` | 13.89 : 1 | `#e5ebee` on `#173323` | 11.37 : 1 | 4.5 : 1 | yes |
| Focus ring on page (non-text)                          | `#1d5f8c` on `#f5f7f8` | 6.37 : 1  | `#9fd0f2` on `#11181d` | 10.90 : 1 | 3 : 1   | yes |
| Lightbox text (both themes)                            | `#e5ebee` on `#0a0e11` | 16.10 : 1 | same                   | 16.10 : 1 | 4.5 : 1 | yes |
| Lightbox secondary text and credit                     | `#a2afb7` on `#0a0e11` | 8.63 : 1  | same                   | 8.63 : 1  | 4.5 : 1 | yes |
| Lightbox link                                          | `#84bde6` on `#0a0e11` | 9.60 : 1  | same                   | 9.60 : 1  | 4.5 : 1 | yes |
| Lightbox button text                                   | `#e5ebee` on `#222629` | 12.67 : 1 | same                   | 12.67 : 1 | 4.5 : 1 | yes |
| Lightbox focus ring (non-text)                         | `#9fd0f2` on `#0a0e11` | 11.79 : 1 | same                   | 11.79 : 1 | 3 : 1   | yes |
| Enlarge icon over a white photo (worst case, non-text) | `#ffffff` on `#6c6e70` | 5.12 : 1  | same                   | 5.12 : 1  | 3 : 1   | yes |

Right and wrong answers are also marked with an icon and the words "Tačno" and "Netačno", so they can be told apart without colour. In a multi-biome question, a biome that was not ticked but is correct gets a dashed green border, a check icon and the words "tačan odgovor"; the "Skoro!" verdict has its own icon (an open circle) and word, besides its amber colour.

In multi-biome questions the checkbox sits at the end of each row, so the key badge, swatch and biome name stay where they are in single-biome questions and the list does not move between kinds of question.

In a reverse question the four species cards use the same marks as the biome rows: green border and fill with "Tačno", red with "Netačno", and for the right species when another was picked a dashed green border with "tačan odgovor". The core badge is a star icon with a text alternative ("osnovne životinje naučene"), so it does not rely on its amber colour either.

If a colour token changes, recompute its row and update this table.
