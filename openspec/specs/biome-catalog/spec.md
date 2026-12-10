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

### Requirement: Species are animals of several groups
Species SHALL be animals only. Mammals and birds SHALL be joined by reptiles, amphibians, fish and invertebrates where they are characteristic of the biome.

#### Scenario: No plants
- **WHEN** the catalog is checked
- **THEN** every entry is an animal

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

### Requirement: Species found in Montenegro are marked
Species that live in the wild in Montenegro SHALL carry the mark "Živi u Crnoj Gori".

#### Scenario: Local species is marked
- **WHEN** a species such as the chamois is shown
- **THEN** the mark "Živi u Crnoj Gori" is shown with it

### Requirement: Photos are real, credited and correctly licensed
Every photo SHALL be a real photograph of the named species under a licence that permits redistribution. The catalog SHALL record the author, the licence and the source link of every photo. A scientific illustration of the species MAY take the place of a photograph only when no photograph with an allowed licence on Wikimedia Commons shows the whole animal recognisably; such a species SHALL be listed, with the reason, under "Illustrations" in `docs/content.md`.

#### Scenario: Credit data is complete
- **WHEN** the catalog is checked
- **THEN** every photo has an author, a licence name and a source link

#### Scenario: Unusable licence is rejected
- **WHEN** a candidate photo has no licence that permits redistribution
- **THEN** it is not used

#### Scenario: Illustration where no photograph shows the animal
- **WHEN** the only Commons photographs of the bowhead whale show a tail, a skeleton or a tiny whale seen from the air
- **THEN** a public-domain scientific illustration may be used, and the bowhead whale is listed under "Illustrations" in `docs/content.md`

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

### Requirement: Every species has a Russian and an English name
Every species SHALL have its common name in Russian, written in Cyrillic script, and in English, written in Latin script. No other languages SHALL be provided, and no other text of a species SHALL be translated. The content check SHALL reject a species that lacks either name, a Russian name with no Cyrillic letters, and an English name with Cyrillic letters.

#### Scenario: Both names are present
- **WHEN** the content is checked
- **THEN** every species has a Russian and an English name

#### Scenario: A missing name stops the build
- **WHEN** a species has no Russian name
- **THEN** the content check reports that species and the build fails

#### Scenario: Scripts are not mixed up
- **WHEN** the Russian name of a species is written in Latin letters
- **THEN** the content check reports that species

### Requirement: Core species are defined by rank
The species of rank 6 or higher SHALL form the core set, the animals a pupil should learn first. Every biome SHALL have at least 5 core species among the species that list it. The content check SHALL report a biome with fewer.

#### Scenario: Core set follows the ranks
- **WHEN** a species' rank is changed from 5 to 6
- **THEN** it becomes part of the core set with no other change

#### Scenario: Every biome has core species
- **WHEN** the content is checked
- **THEN** every biome is listed by at least 5 species of rank 6 or higher

### Requirement: The primary biome is listed first
Wherever the app lists the biomes of one multi-biome species, on screen or in an announcement to a screen reader, the primary biome SHALL come first and the other biomes SHALL follow in the fixed biome order. A species with no primary biome SHALL have its biomes in the fixed biome order. The list of biomes a question offers as answers SHALL keep the fixed biome order.

#### Scenario: Every place that lists a species' biomes
- **WHEN** a multi-biome species with a primary biome is shown on its species page, in "Upoznaj životinje", in the results of a round, in the feedback of a reverse question, on the page "Izvori", or announced after a multi-biome answer
- **THEN** its primary biome is the first biome listed or named

#### Scenario: Primary biome first
- **WHEN** the pupil opens the species page of the brown bear, which lives in Tundra, Tajga, Listopadne šume umjerenog pojasa and Visokoplaninski biom and whose primary biome is Tajga
- **THEN** the biomes are listed as Tajga, Tundra, Listopadne šume umjerenog pojasa, Visokoplaninski biom, and Tajga carries the mark "glavni biom"

#### Scenario: The others keep the fixed order
- **WHEN** the red fox, whose primary biome is Listopadne šume umjerenog pojasa, is listed in the results of a round
- **THEN** its biomes are listed as Listopadne šume umjerenog pojasa, Tajga, Stepe, Mediteranska vječnozelena vegetacija

#### Scenario: No primary biome
- **WHEN** the Atlantic salmon, which has no primary biome, is shown
- **THEN** its biomes are listed in the fixed biome order

#### Scenario: Answers are not reordered
- **WHEN** a multi-biome question is displayed or its feedback is shown
- **THEN** the twelve biomes of the answer list are in the fixed biome order, in their three groups

### Requirement: A photo shows a recognisable animal
In its recorded framing, every photo SHALL show the animal so that it can be recognised: the head SHALL be inside the frame, and the animal SHALL NOT be hidden by its surroundings. A photo that cannot meet this in any framing SHALL be replaced by another photo of the same species.

#### Scenario: Head inside the frame
- **WHEN** the photos are reviewed as framed
- **THEN** no photo shows a body without its head

#### Scenario: Unusable photo is replaced
- **WHEN** a photo shows a camouflaged animal that cannot be made out in any framing
- **THEN** another photo of that species is used, with its own credit

### Requirement: A photo is large enough to be opened
The longer side of every photo file SHALL be at least 600 pixels. The catalog SHALL record the width and height of every photo, and the content check SHALL reject a photo that is too small or whose recorded size differs from the file.

#### Scenario: Photo too small
- **WHEN** a photo of 392 by 580 pixels is checked
- **THEN** the content check fails and names the species

#### Scenario: Size is recorded
- **WHEN** the catalog is checked
- **THEN** every photo has a recorded width and height equal to those of its file
