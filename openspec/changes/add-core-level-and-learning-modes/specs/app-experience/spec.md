# Spec Delta

## MODIFIED Requirements

### Requirement: Ijekavian Montenegrin/Serbian in Latin script
All text the pupil sees SHALL be in the ijekavian standard, in Latin script, using the terms of the Montenegrin subject programme for biology (for example "kopneni biomi", "vodeni biomi", "vječnozelena"). The only exceptions SHALL be Latin scientific names, the names of photo authors, the names of licences, and the Russian and English names of species, which are shown only when the pupil asks for them.

#### Scenario: No foreign-language interface text
- **WHEN** any screen is displayed and no translation has been asked for
- **THEN** every label, button, message and explanation is in ijekavian Latin script

#### Scenario: No Cyrillic and no ekavian forms
- **WHEN** the app's text is checked
- **THEN** it contains no Cyrillic letters outside the Russian species names, and no ekavian forms such as "reka" or "vreme"

#### Scenario: Only species names are translated
- **WHEN** the pupil reveals a translation
- **THEN** only the species name appears in Russian and English, and every other text stays as it was
