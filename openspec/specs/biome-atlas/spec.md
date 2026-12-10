# biome-atlas Specification

## Purpose

Lets the pupil read through the biomes and their species without being tested, so that learning can come before the quiz.

## Requirements

### Requirement: Browse the biomes
The atlas SHALL list all twelve biomes in their groups with their regional names, and SHALL let the pupil open any of them.

#### Scenario: Open a biome
- **WHEN** the pupil chooses a biome in the atlas
- **THEN** the biome's description, its regional names with their regions, and its species are shown

### Requirement: Browse the species of a biome
For an open biome, the atlas SHALL show every species of that biome with its photo, local name and Latin scientific name. A multi-biome species SHALL be shown under each biome it lists, with a visible note that it also lives in other biomes.

#### Scenario: All species are listed
- **WHEN** a biome listed by 20 species is open
- **THEN** those 20 species are shown, each with photo and both names

#### Scenario: Multi-biome species appear in each of their biomes
- **WHEN** the wolf lists Tajga, Tundra, Listopadne šume umjerenog pojasa and Stepe
- **THEN** the wolf is shown in the species list of each of those four biomes, marked as living in several biomes

### Requirement: Read a species
The atlas SHALL let the pupil open a species to see a larger photo, both names, the biome, the explanation, the mark "Živi u Crnoj Gori" when it applies, and the photo's author and licence. For a multi-biome species it SHALL show all of its biomes, each leading to that biome in the atlas, with the primary one marked "glavni biom".

#### Scenario: Open a species
- **WHEN** the pupil chooses a species in the atlas
- **THEN** its larger photo, names, biome, explanation and photo credit are shown

#### Scenario: Return to the biome
- **WHEN** the pupil closes the species
- **THEN** the atlas shows the same biome at the same place in its species list

#### Scenario: All biomes of a multi-biome species
- **WHEN** the pupil opens a multi-biome species that has a primary biome
- **THEN** every biome it lives in is listed and the primary one carries the mark "glavni biom"

#### Scenario: Return goes to the biome the pupil came from
- **WHEN** the pupil opens the wolf from the biome Stepe and closes it
- **THEN** the atlas shows Stepe, not the wolf's primary biome

### Requirement: Move between atlas and quiz
The pupil SHALL be able to switch between the atlas and the quiz from every screen. Switching to the atlas during a round SHALL NOT lose the round.

#### Scenario: Round is kept
- **WHEN** the pupil is on question 7, opens the atlas and returns to the quiz
- **THEN** the round continues at question 7 with the same score

### Requirement: Meet the animals without being asked
The app SHALL offer a browse mode, "Upoznaj životinje", that shows one species at a time with its photo, names, biomes and explanation, best-known first. It SHALL ask no question, keep no score and not change which species count as learned. The pupil SHALL be able to go forward and back and SHALL see the position. The mode SHALL follow the chosen level.

#### Scenario: What a card shows
- **WHEN** the wolf is shown in this mode
- **THEN** its photo, Montenegrin name, scientific name, all its biomes with the primary one marked, and its explanation are visible, with the position, for example 3 of 12

#### Scenario: Level "Osnovno"
- **WHEN** the level is "Osnovno"
- **THEN** only core species are shown

#### Scenario: Open for the chosen biomes
- **WHEN** the pupil has chosen Tundra and Tajga on the start screen and opens "Upoznaj životinje"
- **THEN** the species of the tundra are shown first, then those of the taiga, each once, best-known first

#### Scenario: Open from a biome page
- **WHEN** the pupil opens "Upoznaj životinje" on the atlas page of the steppe
- **THEN** only species of the steppe are shown

#### Scenario: Nothing is scored
- **WHEN** the pupil goes through all species in this mode
- **THEN** the count of learned species is unchanged

#### Scenario: From the last species to the quiz
- **WHEN** the pupil reaches the last species
- **THEN** the app offers to start a quiz with the same biomes

#### Scenario: Keyboard
- **WHEN** the pupil presses the right arrow key
- **THEN** the next species is shown and its name is announced to a screen reader

### Requirement: Species name in Russian and English on request
Wherever one species is presented, on its atlas page and in "Upoznaj životinje", the app SHALL offer a button, "Prikaži prevod", that reveals the Russian and the English name of that species, shown without language labels. The names SHALL be hidden whenever another species or page is shown, and the pupil SHALL press the button again to see them. The revealed names SHALL be marked with their language for screen readers.

#### Scenario: Hidden until asked
- **WHEN** a species page is opened
- **THEN** no Russian or English name is visible

#### Scenario: Revealed on request
- **WHEN** the pupil presses "Prikaži prevod" on the page of the wolf
- **THEN** "Волк" and "Wolf" are shown, with no language labels

#### Scenario: Hidden again on the next species
- **WHEN** the pupil has revealed the names and moves to the next species
- **THEN** the names of the next species are hidden until the button is pressed again

### Requirement: The species of a biome are listed best-known first
For an open biome, the atlas SHALL list the species in the order of their rank, highest first. A multi-biome species SHALL take the place its rank gives it, not a separate place after the single-biome species. Species of the same rank SHALL keep one fixed order, the same on every visit.

#### Scenario: Highest rank first
- **WHEN** the pupil opens a biome whose species have the ranks 10, 8, 8, 5 and 2
- **THEN** the species of rank 10 is first and the species of rank 2 is last

#### Scenario: A multi-biome species is not pushed to the end
- **WHEN** the pupil opens Listopadne šume umjerenog pojasa, where the red deer, a multi-biome species of rank 10, has a higher rank than every single-biome species
- **THEN** the red deer is listed before every single-biome species of that biome

#### Scenario: Same order as "Upoznaj životinje"
- **WHEN** the pupil opens "Upoznaj životinje" from a biome page at the level "Sve"
- **THEN** the species come in the same order as in that biome's species list

### Requirement: Names of all species of a biome on request
Above the species list of an open biome, the atlas SHALL offer one button, "Prikaži prevod", that adds the Russian and the English name to every species of the list, shown without language labels and marked with their language for screen readers. The button SHALL disappear once pressed. The names SHALL be hidden again whenever another biome or page is shown.

#### Scenario: Hidden until asked
- **WHEN** a biome page is opened
- **THEN** no Russian or English name is visible in its species list

#### Scenario: Revealed for the whole list
- **WHEN** the pupil presses "Prikaži prevod" above the species list of the tundra
- **THEN** every species of the list shows its Russian and its English name, and the button is gone

#### Scenario: Hidden again on another biome
- **WHEN** the pupil has revealed the names for the tundra and opens the taiga
- **THEN** no Russian or English name is visible in the taiga's species list

#### Scenario: Hidden again after leaving
- **WHEN** the pupil has revealed the names for the tundra, opens a species page and returns to the tundra
- **THEN** no Russian or English name is visible until the button is pressed again
