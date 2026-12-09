# biome-catalog Specification

## Purpose

Defines the learning content of the app: which biomes exist, how they are grouped and named, and the rules every species entry must meet so that the content is accurate, fair to quiz on and legally usable.

## Requirements

### Requirement: Fixed list of twelve biomes
The catalog SHALL contain exactly these twelve biomes, in this order: Tundra, Tajga, Listopadne šume umjerenog pojasa, Stepe, Mediteranska vječnozelena vegetacija, Pustinje i polupustinje, Savane, Tropske kišne šume, Visokoplaninski biom, Polarne oblasti, Mora i okeani, Kopnene vode.

#### Scenario: Full list is offered
- **WHEN** the pupil sees the list of biomes anywhere in the app
- **THEN** all twelve biomes are present, with none missing and none added

#### Scenario: Zonal biomes run from pole to equator
- **WHEN** the eight zonal land biomes are listed
- **THEN** they appear in the order Tundra, Tajga, Listopadne šume umjerenog pojasa, Stepe, Mediteranska vječnozelena vegetacija, Pustinje i polupustinje, Savane, Tropske kišne šume

### Requirement: Biomes are shown in three groups
The catalog SHALL assign every biome to one of three groups: "Kopneni biomi (zonalni)" for the eight zonal land biomes, "Ostali kopneni biomi" for Visokoplaninski biom and Polarne oblasti, and "Vodeni biomi" for Mora i okeani and Kopnene vode.

#### Scenario: Group headings are visible
- **WHEN** the biome list is displayed
- **THEN** each biome appears under the heading of its group

### Requirement: Regional names are shown with their biome
The catalog SHALL record the regional and alternative names of each biome, and the app SHALL display them together with that biome so they read as one biome. Stepe SHALL list stepa, prerija, pampa, veld and pusta. Savane SHALL list savana, ljanos and serado. Steppe names and savanna names SHALL NOT be shown as the same biome.

#### Scenario: Steppe names appear together
- **WHEN** the pupil looks at the biome Stepe
- **THEN** the names stepa, prerija, pampa, veld and pusta are shown inside that one biome entry, each with its region

#### Scenario: Savanna is separate from steppe
- **WHEN** the pupil looks at the biome list
- **THEN** Savane and Stepe are two different selectable biomes

#### Scenario: Other biomes list their alternative names
- **WHEN** the pupil looks at Tajga, Tropske kišne šume, Mediteranska vječnozelena vegetacija or Visokoplaninski biom
- **THEN** each shows its alternative names (for example borealna šuma; džungla and selva; makija, gariga, šaparal and fynbos; alpske livade, páramo and puna)

### Requirement: Each biome has a short description
Every biome SHALL have a description of its climate, vegetation and place on the globe, written for a 14-year-old.

#### Scenario: Description is available
- **WHEN** the pupil opens a biome in the atlas
- **THEN** the description of that biome is shown

### Requirement: Twenty species per biome
Every biome SHALL have 20 animal species. A biome SHALL have fewer than 20 only when no further species meets the curation rule, and the shortfall SHALL be recorded with its reason in the project documentation.

#### Scenario: A complete biome
- **WHEN** the catalog is checked
- **THEN** each biome has 20 species, or fewer with a documented reason

### Requirement: One correct biome per species
Every species SHALL belong to exactly one biome: the one where it mainly breeds and feeds and whose conditions shaped its most visible adaptations. A species SHALL NOT appear in two biomes. Species for which more than one biome is an equally defensible answer SHALL NOT be included.

#### Scenario: No species is listed twice
- **WHEN** the catalog is checked
- **THEN** no scientific name occurs under more than one biome

#### Scenario: Generalists are left out
- **WHEN** a candidate species such as the wolf or the red fox lives widely in several biomes
- **THEN** it is not part of the catalog

### Requirement: Species are animals of several groups
Species SHALL be animals only. Mammals and birds SHALL be joined by reptiles, amphibians, fish and invertebrates where they are characteristic of the biome.

#### Scenario: No plants
- **WHEN** the catalog is checked
- **THEN** every entry is an animal

### Requirement: Species entry content
Every species SHALL have a local name, the Latin scientific name, one photo, and an explanation of three to five sentences. The explanation SHALL say why the species belongs to its biome by naming its adaptations, and SHALL mention other biomes where it also occurs when that is the case.

#### Scenario: Entry is complete
- **WHEN** the catalog is checked
- **THEN** no species lacks a local name, a scientific name, a photo or an explanation

#### Scenario: Explanation names adaptations
- **WHEN** the pupil reads the explanation of a species
- **THEN** it names at least one feature of the animal's body or behaviour and links it to the conditions of the biome

### Requirement: Species found in Montenegro are marked
Species that live in the wild in Montenegro SHALL carry the mark "Živi u Crnoj Gori".

#### Scenario: Local species is marked
- **WHEN** a species such as the chamois is shown
- **THEN** the mark "Živi u Crnoj Gori" is shown with it

### Requirement: Photos are real, credited and correctly licensed
Every photo SHALL be a real photograph of the named species under a licence that permits redistribution. The catalog SHALL record the author, the licence and the source link of every photo.

#### Scenario: Credit data is complete
- **WHEN** the catalog is checked
- **THEN** every photo has an author, a licence name and a source link

#### Scenario: Unusable licence is rejected
- **WHEN** a candidate photo has no licence that permits redistribution
- **THEN** it is not used

### Requirement: Content is checked against named sources
The biome assignment of every species SHALL be checked against the habitat information of the IUCN (International Union for Conservation of Nature) Red List or an equally authoritative reference, and the catalog SHALL record which source was used. The app SHALL list its sources on a page the pupil can open.

#### Scenario: Source is recorded
- **WHEN** the catalog is checked
- **THEN** every species has a recorded source for its biome assignment

#### Scenario: Sources page
- **WHEN** the pupil opens the page "Izvori"
- **THEN** the references used for biomes and species are listed
