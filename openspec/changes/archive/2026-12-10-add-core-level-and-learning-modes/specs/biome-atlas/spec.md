# Spec Delta

## ADDED Requirements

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
