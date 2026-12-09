# Sadržaj aplikacije: format i pravila

Sav sadržaj je u folderu `content/` i u `public/images/species/`. Kod ga samo čita, pa se greške u nazivima ili objašnjenjima ispravljaju direktno u ovim fajlovima, bez diranja koda. Poslije svake izmjene pokrenite `npm run content:check`.

## Fajlovi

| Fajl                                   | Sadržaj                                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `content/biomes.json`                  | 12 bioma: `id`, `name`, `group`, `description`, `regionalNames` (naziv i oblast)                        |
| `content/species/<id-bioma>.json`      | 20 vrsta jednog bioma                                                                                   |
| `content/credits.json`                 | Autor, licenca i izvor svake fotografije. Piše ga skripta `npm run content:images`; ručno se ne mijenja |
| `content/exceptions.json`              | Biomi sa manje od 20 vrsta i obrazloženje zašto                                                         |
| `public/images/species/<id-vrste>.jpg` | Fotografija vrste, široka najviše 960 piksela                                                           |

## Jedna vrsta

Primjer zapisa u `content/species/tundra.json`:

```json
{
  "id": "ptarmigan-primjer",
  "name": "Snježna jarebica",
  "scientificName": "Lagopus muta",
  "animalClass": "ptica",
  "explanation": "Snježna jarebica mijenja perje: zimi je potpuno bijela, a ljeti smeđe-siva, pa se uvijek stapa sa okolinom. Noge su joj do prstiju obrasle perjem, koje grije i služi kao krplje na snijegu. Po najvećoj hladnoći ukopava se u snijeg, gdje je toplije nego na površini.",
  "inMontenegro": false,
  "habitatSource": {
    "title": "Animal Diversity Web (Univerzitet u Mičigenu): Lagopus muta",
    "url": "https://animaldiversity.org/accounts/Lagopus_muta/"
  }
}
```

| Polje            | Pravilo                                                                                                                                                                                                                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | Mala slova, brojevi i crtice; jedinstven u cijelom katalogu; isto ime nosi i fotografija                                                                                                                                                                  |
| `name`           | Ustaljeni naziv na crnogorskom/srpskom, ijekavski, latinica                                                                                                                                                                                               |
| `scientificName` | Latinski naziv vrste, oblika `Rod vrsta`; ne smije se ponoviti u drugom biomu                                                                                                                                                                             |
| `animalClass`    | `sisar`, `ptica`, `gmizavac`, `vodozemac`, `riba` ili `beskicmenjak`                                                                                                                                                                                      |
| `explanation`    | 3 do 5 rečenica za učenika od 14 godina. Mora navesti bar jednu prilagođenost (tijelo ili ponašanje) i povezati je sa uslovima bioma. Ako vrsta živi i u drugom biomu, to se kaže. Bez skraćenica sa tačkom (npr., tj.), jer se rečenice broje po tačkama |
| `inMontenegro`   | `true` ako vrsta živi u divljini u Crnoj Gori                                                                                                                                                                                                             |
| `habitatSource`  | Izvor koji potvrđuje biom: Animal Diversity Web, a gdje nema stranice, IUCN Crvena lista ili Wikipedia                                                                                                                                                    |
| `commonsFile`    | Neobavezno: tačan naziv fajla na Wikimedia Commons, ako fotografija sa Wikidata nije dobra                                                                                                                                                                |

## Pravila izbora vrsta

1. **Jedan biom po vrsti.** Vrsta pripada biomu u kom se uglavnom razmnožava i hrani i čiji su je uslovi oblikovali. Ako su dva bioma jednako dobar odgovor (vuk, lisica, divlja svinja), vrsta se ne uzima.
2. **Provjera.** Biom se provjerava na Animal Diversity Web (ADW) Univerziteta u Mičigenu, u oznakama staništa (Terrestrial Biomes, Aquatic Biomes) i opisu staništa. Sajt IUCN Crvene liste ne dozvoljava automatski pristup, pa se za vrste bez stranice na ADW upisuje veza na pretragu IUCN Crvene liste ili članak na Wikipediji na engleskom. Izvor se upisuje u `habitatSource`. Skripta `npx tsx scripts/verify-species.ts` (uz `--json` za mašinski čitljiv izlaz) za svaku vrstu čita oznake staništa sa ADW i nazive sa Wikipodataka, pa se biom i naziv lako uporede sa sadržajem. ADW često ne razlikuje stepu od savane ni listopadnu šumu od tajge; tada odlučuje areal vrste.
3. **Ustaljen naziv.** Prednost imaju vrste sa ustaljenim domaćim nazivom. Naziv se uzima sa Wikipodataka ili Wikipedije na srpskom jeziku, prevodi u latinicu i ijekavicu, i provjerava u drugom izvoru kad djeluje neobično.
4. **Raznovrsnost.** Dvadeset vrsta jednog bioma pokriva različite kontinente (regionalne nazive bioma) i različite grupe životinja: sisare, ptice, gmizavce, vodozemce, ribe i beskičmenjake.
5. **Granični slučajevi.**
   - Životinje koje zavise od morskog leda ili antarktičke obale idu u _Polarne oblasti_ (polarni medvjed, carski pingvin).
   - Okeanske životinje koje kroz polarne vode samo prolaze idu u _Mora i okeani_.
   - Planinske životinje koje žive iznad granice šume idu u _Visokoplaninski biom_ (divokoza, snježni leopard).
   - Ribe i beskičmenjaci slatkih voda idu u _Kopnene vode_, bez obzira na kopneni biom oko vode.

## Fotografije

`npm run content:images` za svaku vrstu bez fotografije:

1. na Wikipodacima nađe vrstu po latinskom nazivu i pročita njenu sliku (ili uzme `commonsFile`, ako je naveden);
2. sa Wikimedia Commons pročita autora i licencu;
3. prihvati samo slobodne licence: javno vlasništvo (public domain), CC0, CC BY i CC BY-SA; odbija licence sa NC (bez komercijalne upotrebe) i ND (bez izmjena);
4. preuzme verziju široku 960 piksela u `public/images/species/<id>.jpg` i upiše podatke u `content/credits.json`.

Opcije: `--only <id>` obrađuje jednu vrstu, `--refresh` ponovo preuzima i postojeće fotografije.

Svaka fotografija se pregleda očima na kontrolnoj stranici (u razvojnom režimu: `npm run dev`, pa adresa `#/pregled-fotografija`). Ako fotografija prikazuje pogrešnu vrstu, crtež, lobanju ili preparat iz muzeja, upišite drugi fajl u `commonsFile` i pokrenite `npm run content:images -- --only <id> --refresh`.

## Šta provjerava `npm run content:check`

- tačno 12 bioma, pravim redom i u pravim grupama;
- da svaka vrsta ima sva polja, poznat biom i objašnjenje od 3 do 5 rečenica;
- da se nijedan latinski naziv ni `id` ne ponavljaju;
- 20 vrsta po biomu, ili manje uz obrazloženje u `exceptions.json`;
- da svaka vrsta ima fotografiju, autora, izvor i dozvoljenu licencu;
- da nigdje nema ćirilice ni čestih ekavskih oblika (reka, vreme, sever...), ni u sadržaju ni u tekstovima interfejsa (`src/texts.ts`).

Provjera ne može da ocijeni tačnost činjenica ni ljepotu jezika; to ostaje na čovjeku koji čita tekstove.
