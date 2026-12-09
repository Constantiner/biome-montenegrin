# Spec Delta

## MODIFIED Requirements

### Requirement: Browse the species of a biome
For an open biome, the atlas SHALL show every species of that biome with its photo, local name and Latin scientific name. A multi-biome species SHALL be shown under each biome it lists, with a visible note that it also lives in other biomes.

#### Scenario: All species are listed
- **WHEN** a biome with 20 single-biome species is open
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
