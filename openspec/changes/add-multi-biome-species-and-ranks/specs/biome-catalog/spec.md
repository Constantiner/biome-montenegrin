# Spec Delta

## ADDED Requirements

### Requirement: A species lists every biome it lives in
Every species SHALL list the biomes it lives in: exactly one for a single-biome species, two or more for a multi-biome species. A biome SHALL be listed only when the species regularly breeds or feeds there. A species SHALL appear in the catalog once, whatever the number of its biomes.

#### Scenario: Single-biome species
- **WHEN** a species such as the polar bear is checked
- **THEN** it lists exactly one biome

#### Scenario: Multi-biome species
- **WHEN** a species such as the wolf is checked
- **THEN** it lists two or more different biomes, each from the fixed list of twelve

#### Scenario: A rare occurrence is not a biome
- **WHEN** a species such as the polar bear only occasionally reaches another biome
- **THEN** that biome is not listed and the species stays single-biome

#### Scenario: Earlier single-biome species are reclassified
- **WHEN** a species that was catalogued with one biome, such as the reindeer, regularly lives in a second biome
- **THEN** it lists both biomes and keeps its identifier, photo and photo credit

#### Scenario: No species is listed twice
- **WHEN** the catalog is checked
- **THEN** no scientific name and no species identifier occurs more than once

### Requirement: A multi-biome species names its primary biome when it has one
A multi-biome species SHALL name one of its biomes as primary when one biome clearly holds most of its range or shaped its most visible adaptations. When no biome stands out, the species SHALL have no primary biome. For a single-biome species the primary biome SHALL be its only biome.

#### Scenario: Primary biome is one of the listed biomes
- **WHEN** a multi-biome species with a primary biome is checked
- **THEN** the primary biome is among the biomes the species lists

#### Scenario: No primary biome
- **WHEN** a species such as the Atlantic salmon lives equally in two biomes
- **THEN** it lists both biomes and names no primary biome

### Requirement: Common multi-biome species are part of the catalog
The catalog SHALL include common, widely known animals that live in several biomes, such as the wolf, the brown bear, the red fox and the wild boar. There SHALL be at least 30 multi-biome species, and every biome SHALL be listed by at least one of them.

#### Scenario: Generalists are included
- **WHEN** the catalog is checked
- **THEN** the wolf, the brown bear, the red fox and the wild boar are present as multi-biome species

#### Scenario: Every biome has common species
- **WHEN** the multi-biome species are grouped by the biomes they list
- **THEN** each of the twelve biomes has at least one multi-biome species

### Requirement: Every species has a rank
Every species SHALL have a rank, a whole number from 1 to 10, where 10 marks the species most likely to be asked about in a 9th-grade biology class in Montenegro and 1 the least likely. The rule used to set ranks SHALL be written in the project documentation. The rank SHALL NOT be shown to the pupil.

#### Scenario: Rank is present and in range
- **WHEN** the catalog is checked
- **THEN** every species has a whole-number rank from 1 to 10

#### Scenario: Flagship species rank high
- **WHEN** the ranks of the polar bear, the lion and the wolf are compared with that of a little-known invertebrate
- **THEN** the three well-known species have the higher ranks

#### Scenario: Rank stays hidden
- **WHEN** the pupil looks at a species in the quiz or the atlas
- **THEN** no rank is displayed

## MODIFIED Requirements

### Requirement: Twenty species per biome
Every biome SHALL be listed by at least 20 animal species, of which at least 15 SHALL be single-biome species of that biome. A biome SHALL have fewer only when no further species meets the curation rule, and the shortfall SHALL be recorded with its reason in the project documentation.

#### Scenario: A complete biome
- **WHEN** the catalog is checked
- **THEN** each biome is listed by at least 20 species, at least 15 of them single-biome, or by fewer with a documented reason

#### Scenario: Reclassifying a species does not leave a gap
- **WHEN** a biome has 18 single-biome species and 6 multi-biome species list it
- **THEN** the check accepts the biome

#### Scenario: Too few single-biome species
- **WHEN** a biome has 14 single-biome species and 10 multi-biome species list it
- **THEN** the check reports that the biome needs more single-biome species

### Requirement: Species entry content
Every species SHALL have a local name, the Latin scientific name, one photo, and an explanation of three to five sentences. The explanation SHALL say why the species belongs to its biome by naming its adaptations, and SHALL mention other biomes where it also occurs when that is the case. The explanation of a multi-biome species SHALL say what lets the animal live in several biomes.

#### Scenario: Entry is complete
- **WHEN** the catalog is checked
- **THEN** no species lacks a local name, a scientific name, a photo or an explanation

#### Scenario: Explanation names adaptations
- **WHEN** the pupil reads the explanation of a species
- **THEN** it names at least one feature of the animal's body or behaviour and links it to the conditions of the biome

#### Scenario: Explanation of a multi-biome species
- **WHEN** the pupil reads the explanation of a multi-biome species such as the red fox
- **THEN** it names what lets the animal live in different biomes, for example its varied diet

### Requirement: Content is checked against named sources
The biome assignment of every species SHALL be checked against the habitat information of the IUCN (International Union for Conservation of Nature) Red List or an equally authoritative reference, and the catalog SHALL record which source was used. For a multi-biome species the source SHALL support every listed biome. The app SHALL list its sources on a page the pupil can open, and for a multi-biome species that page SHALL list all of its biomes and mark the primary one.

#### Scenario: Source is recorded
- **WHEN** the catalog is checked
- **THEN** every species has a recorded source for its biome assignment

#### Scenario: Sources page
- **WHEN** the pupil opens the page "Izvori"
- **THEN** the references used for biomes and species are listed

#### Scenario: Multi-biome species on the sources page
- **WHEN** the pupil finds a multi-biome species on the page "Izvori"
- **THEN** all of its biomes are listed next to its source, and the primary one is marked "glavni biom"

## REMOVED Requirements

### Requirement: One correct biome per species
**Reason**: Leaving out every animal with more than one defensible biome removed the best-known species (wolf, brown bear, red fox). Species now list all their biomes.
**Migration**: Each of the 240 existing species is reviewed: it keeps its single biome unless it regularly lives in another biome too, in which case it becomes a multi-biome species under the same identifier. All gain a rank. The uniqueness of scientific names moves to "A species lists every biome it lives in"; the choice of one main biome moves to "A multi-biome species names its primary biome when it has one".
