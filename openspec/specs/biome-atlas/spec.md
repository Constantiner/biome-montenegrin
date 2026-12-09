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
For an open biome, the atlas SHALL show every species of that biome with its photo, local name and Latin scientific name.

#### Scenario: All species are listed
- **WHEN** a biome with 20 species is open
- **THEN** 20 species are shown, each with photo and both names

### Requirement: Read a species
The atlas SHALL let the pupil open a species to see a larger photo, both names, the biome, the explanation, the mark "Živi u Crnoj Gori" when it applies, and the photo's author and licence.

#### Scenario: Open a species
- **WHEN** the pupil chooses a species in the atlas
- **THEN** its larger photo, names, biome, explanation and photo credit are shown

#### Scenario: Return to the biome
- **WHEN** the pupil closes the species
- **THEN** the atlas shows the same biome at the same place in its species list

### Requirement: Move between atlas and quiz
The pupil SHALL be able to switch between the atlas and the quiz from every screen. Switching to the atlas during a round SHALL NOT lose the round.

#### Scenario: Round is kept
- **WHEN** the pupil is on question 7, opens the atlas and returns to the quiz
- **THEN** the round continues at question 7 with the same score
