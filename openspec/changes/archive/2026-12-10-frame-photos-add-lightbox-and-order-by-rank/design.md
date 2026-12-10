# Design

## Context

See `proposal.md` for the motivation. The facts that shape the approach:

- The 270 photos in `public/images/species/` are stored in their own proportions, at most 960 pixels wide. The crop is one stylesheet rule on `.photo` (`aspect-ratio: 3 / 2; object-fit: cover`), and `Photo.tsx` hard-codes `width={960} height={640}`.
- A comparison of the 68 photos whose proportions are far from 3:2, rendered at thumbnail size, gave about 42 where the centre crop is fine, 16 where a crop moved onto the head is clearly best, 5 where only the whole photo works, and 3 that fail in every framing. Seven photos are under 600 pixels on their longer side.
- The app's Content Security Policy (set in `vite.config.ts`) has `style-src 'self'`: no `style="…"` attributes in markup. Biome colours therefore use `[data-biome]` rules.
- Photos sit inside other controls in two places: the atlas card is one link around photo and text (`BiomeScreen.tsx`), and a reverse-question option is one button around photo and name (`SpeciesPicker.tsx`).
- Three screens listen for keys on `window`: `QuizScreen` (biome keys, Enter), `ReverseQuiz` (1 to 4, Enter) and `MeetScreen` (arrow keys).
- The reveal state for "Prikaži prevod" lives in different places: inside `RevealNames` (quiz question, species page, "Upoznaj životinje"), in `ReverseQuiz` for the four options, and in `BiomeScreen` as "revealed for this biome".
- `content/credits.json` is written by `npm run content:images` and not edited by hand. That script uses the macOS tool `sips`; the content check also runs on Linux in the GitHub Actions workflow.
- `flattenSpecies` in `src/content/species.ts` sorts each species' biomes into the fixed biome order. `speciesOfBiome` in `catalog.ts` returns single-biome species first, then multi-biome ones, in file order; it also feeds the sources page, the credits page and the review page. `meetList` already sorts by rank.

## Goals / Non-Goals

**Goals:**

- One framing per photo, chosen by a person and stored in the content, applied by one component everywhere.
- A lightbox that needs no new dependency and keeps the app's accessibility level.
- Ordering fixed at the source, so no screen can list biomes or species in the old order by accident.

**Non-Goals:**

- No swipe gesture, zoom or pan in the lightbox, and no address for it.
- No change to the 3:2 frame shape or to the grid layout.
- No smaller or larger copies of the photos, and no other asset optimisation.
- No automatic detection of where the animal is in a photo.

## Decisions

### 1. The framing is a field of the species entry: `photoFrame`

`photoFrame?: number | 'whole'` on `SpeciesEntry`, so it is available in both the per-biome files and `multi-biome-species.json`. A number is a whole percent from 0 to 100; absent means the centre crop.

*Why not in `credits.json`*, next to the stored file name: that file is generated, and a hand-edited value there would be overwritten or silently kept for a different photo. *Why not a separate file*: the framing belongs to the same decision as `commonsFile` and is reviewed with it.

The cost is that a replaced photo keeps the old framing. Two guards: `npm run content:images` prints a warning naming every species whose photo it replaced while `photoFrame` is set, and the content check rejects a position on a photo whose proportions match the frame (within 2%).

### 2. A position maps directly to `object-position`

The number is the `object-position` percentage along the axis the crop removes: vertical when the photo is taller than 3:2, horizontal when it is wider. So 0 is the top (or left) of the photo, 50 is today's centre crop, 100 the bottom (or right). `Photo.tsx` picks the axis from the recorded size of the photo (decision 5).

To put the top of the animal at the top edge of the frame, the value is `y_top / (H − W × 2 / 3) × 100`, where `y_top` is the pixel row of the top of the animal, `W` and `H` the photo's size; clamped to 0–100. The curator measures `y_top` and checks the result on the review page.

*Alternative considered*: a crop rectangle per photo, which could also zoom. Rejected: zooming in shows less of the animal, and one number is easier to set and to check.

### 3. The position is applied through the element's style object

`Photo.tsx` sets `style={{ objectPosition: … }}`. React assigns style properties through the element's style object, which `style-src 'self'` does not block; the policy blocks only style attributes in markup and `<style>` elements. This allows an exact percentage with no generated stylesheet.

This must be verified in the built app (`npm run build` served statically, and the packaged Mac app), because the policy is only present in the build. *Fallback if it is blocked*: 101 generated rules `[data-photo-pos='N'] { object-position: … }`, in two sets for the two axes. The spec is the same either way.

### 4. `Photo` renders a frame element with the image inside

Today `.photo` is the `<img>`. It becomes a frame (`<span class="photo">`, block-level, 3:2, `overflow: hidden`) with:

- for a crop: one `<img>` with `object-fit: cover` and the position;
- for `'whole'`: a backdrop `<img alt="" aria-hidden="true">` with `object-fit: cover`, a blur and a darkening filter, scaled up slightly so the blurred edge is outside the frame; and on top the real `<img>` with `object-fit: contain`.

A `<span>` is used because the frame sits inside a link or a button in some places. The class names passed in by screens (`quiz__photo`, `species-card__photo` and so on) move to the frame. The backdrop uses the same file, so it costs no extra request; only about 5 photos use it.

*Alternative considered*: a CSS background image for the backdrop. Rejected: it needs the photo address in a style attribute or one rule per photo.

### 5. Photo sizes are recorded in `credits.json`

`PhotoCredit` gains `width` and `height`. They are needed in three places: the crop axis (decision 2), the `width` and `height` attributes of the lightbox image so the lightbox does not jump as the photo loads, and the size rule of the catalog spec.

A small pure function reads the size from the bytes of a JPEG file (it scans for the start-of-frame segment). It lives in `scripts/images/`, has unit tests, and is used by:

- `content-images.ts`: on every run, before anything else and without the network, it writes the size of every existing photo into `credits.json`. That also backfills the 270 existing photos.
- `content-check.ts`: it compares the recorded size with the file and applies the 600-pixel rule. This keeps the check free of `sips`, so it runs on Linux.

*Alternative considered*: a package such as `image-size`. Rejected: one more dependency for about 30 lines.

### 6. The lightbox is a native `<dialog>` opened with `showModal()`

One `Lightbox` component. The browser then provides the focus trap, makes the page behind inert and closes on Escape (the `cancel` event). The dialog fills the window with an opaque dark background, because a translucent one let the page show through behind the controls. A press on the dark area outside the photo and its controls is a click whose target is the dialog element itself. The dialog is named "Fotografija: <name>" with `aria-label`; the caption is a live region so stepping announces the new name.

Contents, top to bottom: the image (`max-width: 100%`, a `max-height` that leaves room for the caption, natural size as the upper limit), then the name, the Latin name, the translated names when the page has them revealed, the credit when allowed, and, for several photos, the stepping controls: previous, position, next. The close button is a round cross with no visible text, named "Zatvori" with `aria-label`, positioned absolutely in the top right corner of the window, where it may lie over the photo; it is first in the tab order and has focus on opening. It looks like the enlarge button of the cards (a dark disc with a white border), so it shows on any photo, and it leaves the whole height below it to the photo and the caption. Controls are at least 44 by 44 pixels. Transitions are fades only, and none under reduced motion.

*Alternative considered*: a `<div role="dialog">` with a hand-written focus trap. Rejected: more code and more ways to get it wrong. *Alternative considered*: a route such as `#/atlas/tundra/vuk/foto`. Rejected by the user: no routing for photos.

### 7. Each screen owns the lightbox state through one hook

A hook, `useLightbox(species[], pageKey)`, holds which species is open (or none) and the set of species whose photo failed to load, and returns: the props for the `Lightbox`, an `open(id)` function, and an `onPhotoError(id)` function. The screen passes its list in page order (one species for a question, a species page or "Upoznaj životinje"; four for a reverse question; the grid's list for a biome page). Stepping moves through that list and skips failed photos; a failed photo gets no enlarge control.

The open state is tied to the page it was opened for with the pattern already used for reveals ("open for this key"): `pageKey` names the question, species or biome, so no effect resets state.

On close, the hook focuses the control of the species shown last and scrolls it into view (`block: 'nearest'`, no smooth scrolling under reduced motion). Controls are found by a `data-enlarge` attribute holding the species id.

### 8. The lightbox inherits the translation state of the screen

The translation is decided on the page only; the lightbox has no "Prikaži prevod" button and only reads the decision. `QuizScreen`, `SpeciesScreen` and `MeetScreen` hold "revealed for this question or species", in the same way `BiomeScreen` already holds "revealed for this biome", and pass `revealed` to the lightbox. `ReverseQuiz` already has this state. Because `RevealNames` no longer owns the state, it is removed and its two parts remain: `RevealButton` ("Prikaži prevod") and `TranslatedNames` (the Russian and English names, which take focus when they replace the button on the page). The decision ends when the page's own state ends (next question, next species, another biome), so the lightbox follows it without any state of its own.

*Alternative considered (and first built)*: a "Prikaži prevod" button in the lightbox that also reveals on the page. Rejected by the user: the translation is the page's decision, and the lightbox keeps only essential information.

### 9. Page shortcuts check for an open dialog

A helper next to `isTyping`, `isDialogOpen()` (`document.querySelector('dialog[open]') !== null`), is checked first in the three `window` key handlers. *Alternative considered*: stopping key events inside the dialog. Rejected: it depends on the order in which React and the page attach their listeners, and a guard in three known places is easier to test.

### 10. Two kinds of enlarge control

- **Plain photos** (question, species page, "Upoznaj životinje"): the frame is wrapped in a `<button class="photo-button">` with the name "Uvećaj fotografiju: {name}" and a zoom cursor. The image inside keeps its text alternative out of the button's name by being decorative there; the button's name carries the species name and never a biome.
- **Cards** (atlas grid, reverse-question options): the list item becomes the positioning parent and gets a second control after the link or answer button: a round button with a magnifier icon in the top right corner of the photo, with the same name. The link and the answer button are unchanged, so the keys 1 to 4, the roving focus of the species picker and the card links keep working. The enlarge button is a normal tab stop after its card.

A new `MagnifierIcon` joins the existing inline icons.

### 11. Biome order is set once, in `flattenSpecies`

`inBiomeOrder` gets the primary biome as an argument and puts it first. Every consumer of `species.biomes` then lists the primary biome first without its own change: the species page, "Upoznaj životinje", results, reverse-question feedback, the sources page, the lead text of a "Skoro!" answer and the screen-reader announcement. The answer list is built from `catalog.biomes`, not from the species, so it keeps the fixed order. The comment on `Species.biomes` and `homeBiome` are updated; `homeBiome` keeps its meaning.

### 12. One comparator for "best-known first"

A function `byRankDesc` is exported from `src/content/species.ts` and used by `meetList` and by a new `atlasSpecies(biomeId)` in `catalog.ts`, which `BiomeScreen` uses. Both sort the species in catalog order with a stable sort, so ties keep catalog order and the atlas and "Upoznaj životinje" agree. `speciesOfBiome` is left as it is for the sources page, the credits page and the review page.

### 13. Curation is done on the review page

`#/pregled-fotografija` (development only) changes to show each photo as framed, in a frame of thumbnail size, next to the whole photo, with the photo's size and its `photoFrame`. A filter shows only the photos worth a look: those with a framing, and those whose proportions differ from 3:2 by more than 10%.

Starting lists from the exploration, to be re-measured:

- **Position** (top of the animal at the top edge): corsac fox, prairie dog, gyrfalcon, cheetah, European wildcat, puma, Iberian lynx, coyote, gorilla, kea, black mamba, roe deer, African elephant, three-toed woodpecker, sand cat, and the Eurasian lynx if its replacement is also tall.
- **Whole**: Weddell seal, sea otter, huchen, emperor penguin, Iberian magpie.
- **Check again**: harpy eagle, whale shark, spider monkey, steppe eagle.

Outcome of the curation (checked on 10 December 2026): positions for the 15 photos of the position list plus the steppe eagle, spider monkey, tawny owl and Canada lynx; `"whole"` for the five photos of the whole list plus the harpy eagle (its 960×336 photo lost the wingtips), the emperor dragonfly and the replaced bowhead whale; the whale shark keeps the centre crop. The filter also lists 4:3 photos, which nearly all work with the centre crop. For the bowhead whale no Commons photo shows the whole animal (only tails, skeletons, or a tiny whale from the air), so the replacement is a public-domain NOAA illustration.

Replacements (10 species): steppe grasshopper, bird of paradise, crayfish (not recognisable); Eurasian lynx, polar bear, chiru, dorcas gazelle, bowhead whale, seahorse, olm (under 600 pixels). For each: pick a Wikimedia Commons file with an allowed licence, at least 960 pixels wide, close to 3:2 where possible, showing the whole animal clearly; set `commonsFile`; run `npm run content:images -- --only <id> --refresh`; review. If no suitable file exists for a species, stop and ask the user instead of lowering the rule.

## Risks / Trade-offs

- [The test environment (jsdom) may not implement `showModal()` and does not make the page inert] → Add a small stub in the test setup that sets and removes the `open` attribute; test the component's own logic (contents, stepping, shared reveal, guards) in Vitest, and the browser-provided parts (focus trap, Escape, backdrop press, focus return) by hand in the browser and the packaged app, recorded in the README manual checks.
- [The style-object approach could be blocked by the policy in some environment] → Verified early in the task list against the built web app and the packaged app; decision 3 names the fallback.
- [A replaced photo keeps a framing made for the old one] → The image script warns, the review page shows it, and the content check catches the case where the new photo no longer needs a position.
- [The enlarge button covers a corner of a small card photo] → Its 44-pixel target is drawn as a smaller semi-transparent disc that darkens when hovered or focused, and sits in the corner; the animal's head is at the top centre in positioned crops.
- [Twenty more tab stops on a biome page] → Accepted: every action must be reachable by keyboard, and the button follows its own card in the tab order.
- [Existing tests assert the old biome order and the old grid order] → Expected failures; they are updated in the ordering task group, which lands first.
- [No suitable replacement photo for a rare species such as the chiru or the olm] → Stop and ask; the user decides between a smaller photo with a recorded exception and another choice.
- [A small photo looks small in the lightbox on a large screen, because it is not enlarged beyond its own size] → Accepted for sharpness; the 600-pixel rule limits how small.
