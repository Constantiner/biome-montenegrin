# Proposal

## Why

Every species photo is cropped to a 3:2 frame around its centre. For about 25 of the 270 photos that crop removes the head, or both ends of a long animal, so the pupil cannot recognise the animal the question is about. Two smaller ordering problems make the atlas harder to learn from: the biomes of a multi-biome species are listed in the fixed biome order, not with the primary biome first, and the species of a biome are listed in the order of the content files, not best-known first.

## What Changes

**Photo framing**

- Each photo gets one of three framings, recorded with the species in the content: the centre crop (the default, no setting), a crop at a stored position, or the whole photo with a blurred copy of itself filling the rest of the frame.
- A positioned crop starts at the top of the animal, with no margin above the head: the frame is for recognising the animal, not for composition.
- The same framing is used wherever a photo sits in a layout: quiz question, reverse question, "Upoznaj životinje", species page and atlas grid.
- About 16 photos get a position and about 5 are shown whole; each is measured and checked by eye on the development photo review page, which now shows every photo as framed.

**Lightbox**

- Every photo can be opened in a full-window lightbox that shows the whole photo fitted to the window.
- The lightbox shows only the species name, the Latin name, the Russian and English names if they are revealed, and the photo credit where the credit is allowed. It never shows a biome.
- The translation decision comes from the page behind: names revealed on the page are shown in the lightbox, hidden names stay hidden, and the lightbox has no "Prikaži prevod" button of its own.
- The lightbox closes with a round cross button in the top right corner (named "Zatvori" for screen readers, no visible text), with Escape, and with a press outside the photo.
- On pages with several photos (the atlas grid, a reverse question) the pupil steps to the previous and next photo with on-screen buttons and the arrow keys.
- The lightbox has no address of its own and no swipe gesture.

**Photo replacements**

- Three photos that are not recognisable in any framing are replaced: steppe grasshopper, bird of paradise, crayfish.
- Photos whose longer side is under 600 pixels are replaced (7 today: Eurasian lynx, polar bear, chiru, dorcas gazelle, bowhead whale, seahorse, olm), and the content check rejects such photos from now on.

**Ordering**

- Wherever the app lists the biomes of one species, the primary biome comes first; the others keep the fixed biome order. The answer list of a question keeps the fixed biome order.
- The species of a biome in the atlas are listed best-known first (by rank), with multi-biome species mixed in by their rank instead of at the end.

**Recorded existing behaviour**

- The button "Prikaži prevod" above the species grid of a biome page already exists but is not in the specs; this change records it, because the lightbox shares its state.

## Capabilities

### New Capabilities

- `species-photos`: how a species photo is framed inside a layout, and the lightbox that shows the whole photo.

### Modified Capabilities

- `biome-atlas`: the species of a biome are ordered by rank; the grid's "Prikaži prevod" button is recorded.
- `biome-catalog`: the biomes of a species are listed primary first; a photo must be recognisable in its frame and at least 600 pixels on its longer side.

## Impact

- **Content**: a new optional framing field on species entries in `content/species/*.json` and `content/multi-biome-species.json`; photo width and height added to `content/credits.json`; about 10 photos replaced in `public/images/species/` with new credits.
- **Code**: `src/components/Photo.tsx` and a new lightbox component; every screen that shows a photo (`QuizScreen`, `ReverseQuiz` with `SpeciesPicker`, `MeetScreen`, `SpeciesScreen`, `BiomeScreen`); the card structure of the atlas grid and of the species picker (an "enlarge" button next to the link or answer button); `src/content/species.ts`, `catalog.ts`, `types.ts`, `validate.ts`; `src/texts.ts`; `src/styles.css`; the development page `src/dev/ContactSheet.tsx`.
- **Scripts**: `scripts/content-images.ts` records photo sizes and warns when it replaces a photo that has a framing; `scripts/content-check.ts` checks framings and sizes.
- **Docs**: `docs/content.md` (framing field, photo size rule), `docs/design-notes.md`, `README.md` manual checks.
- **Dependencies**: none added. The app stays offline and keeps its Content Security Policy.
