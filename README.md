# Biomi

Kviz i atlas bioma i karakterističnih životinjskih vrsta, za učenike IX razreda osnovne škole u Crnoj Gori.

- **Kviz:** aplikacija pokaže životinju (fotografiju, domaći i latinski naziv), a učenik bira biom iz cijelog spiska od dvanaest bioma. Poslije svakog odgovora vidi da li je odgovor tačan i kratko objašnjenje kako je životinja prilagođena svom staništu. Krug ima 20 pitanja; promašene životinje se na kraju pitaju još jednom.
- **Atlas:** opis svakog bioma, njegovi regionalni nazivi (stepa, prerija, pampa…) i svih 20 životinja, bez ocjenjivanja.
- **Izvori:** odakle su podaci i ko je autor svake fotografije.

Sav tekst je na crnogorskom/srpskom jeziku, ijekavicom i latinicom. Spisak bioma prati predmetni program Biologija za IX razred. Aplikacija radi bez interneta: sve fotografije i tekstovi su u njoj.

Aplikacija postoji u dva oblika iz istog koda: kao **web aplikacija** u pregledaču i kao **Mac aplikacija** koja se instalira iz disk slike (`.dmg`).

## Instalacija Mac aplikacije

1. Otvori fajl `Biomi-1.0.0-universal.dmg` (nalazi se u folderu `release/` poslije komande `npm run electron:build`).
2. U prozoru koji se otvori prevuci ikonicu **Biomi** na folder **Applications**.
3. Izbaci disk sliku (u Finderu, dugme ⏏ pored „Biomi”).

Aplikacija radi na Mac računarima sa Apple Silicon i Intel procesorom, na macOS 13 (Ventura) ili novijem.

### Prvo pokretanje: odobrenje u System Settings

Aplikacija nije potpisana Apple Developer ID sertifikatom niti notarizovana (za to je potreban plaćeni Apple Developer nalog). Ima samo takozvani ad-hoc potpis, koji je dovoljan da se pokrene.

- **Ako je aplikacija napravljena na istom Mac računaru** ili prenesena USB diskom, obično se otvara odmah, bez upozorenja.
- **Ako je stigla preuzimanjem sa interneta, mejlom ili kroz aplikaciju za poruke,** macOS je označi kao preuzetu i prvi put je ne otvara. Tada:
  1. Otvori **Biomi** iz foldera Applications. Pojaviće se poruka da macOS ne može da provjeri aplikaciju. Klikni **Done** (Gotovo).
  2. Otvori **System Settings → Privacy & Security** (Podešavanja sistema → Privatnost i bezbjednost).
  3. Pri dnu, u odjeljku **Security**, stoji da je „Biomi” blokiran. Klikni **Open Anyway** (Ipak otvori) i potvrdi lozinkom ili Touch ID-jem.
  4. U sljedećoj poruci klikni **Open**.

  Ovo se radi samo jednom; poslije se aplikacija otvara normalno.

## Razvoj

### Šta je potrebno

- macOS (za Mac aplikaciju i za komandu `npm run icons`; web aplikacija se može razvijati i na drugim sistemima)
- [Node.js](https://nodejs.org/) 22.12 ili noviji, sa npm-om
- Bez Apple Developer naloga i bez sertifikata za potpisivanje

### Prvi koraci

```sh
npm install
npm run dev
```

Web aplikacija se otvara na adresi koju ispiše `npm run dev` (obično `http://localhost:5173/`). Pri prvom pokretanju Electrona (`npm run electron:dev`) preuzima se njegov program, pa to potraje malo duže.

### Skripte

| Skripta                  | Šta radi                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `npm run dev`            | Pokreće web aplikaciju za razvoj, sa automatskim osvježavanjem                                       |
| `npm run build`          | Provjerava sadržaj i tipove, pa pravi web aplikaciju u folderu `dist/`; staje ako sadržaj ima grešku |
| `npm run preview`        | Lokalno poslužuje napravljenu web aplikaciju iz `dist/` (prvo `npm run build`)                       |
| `npm run electron:dev`   | Pokreće web aplikaciju za razvoj i otvara je u Electronu                                             |
| `npm run electron:build` | Pravi web aplikaciju i pakuje Mac disk sliku (`.dmg`) u folder `release/`                            |
| `npm run test`           | Jednom pokreće sve testove                                                                           |
| `npm run test:watch`     | Pokreće testove pri svakoj izmjeni                                                                   |
| `npm run typecheck`      | Provjerava tipove bez pravljenja aplikacije                                                          |
| `npm run lint`           | Provjerava stil koda                                                                                 |
| `npm run format`         | Preformatira fajlove po dogovorenom stilu                                                            |
| `npm run format:check`   | Provjerava formatiranje bez izmjena                                                                  |
| `npm run content:check`  | Provjerava pravila sadržaja (biomi, vrste, fotografije, licence, jezik)                              |
| `npm run content:images` | Preuzima fotografije koje nedostaju, sa podacima o autorima i licencama                              |
| `npm run icons`          | Pravi ikonicu aplikacije (`build/icon.icns`) i ikonicu za pregledač iz `build/icon.svg`              |
| `npm run check`          | Pokreće `typecheck`, `lint`, `content:check` i `test` zajedno                                        |

Web aplikacija iz `dist/` radi sa bilo kog običnog web servera, i iz podfoldera sajta.

### Kako je napravljena

- React i TypeScript, Vite za pravljenje, obični CSS bez biblioteka.
- Ekrani se biraju adresom poslije znaka `#` (na primjer `#/atlas/stepe`), pa radi i iz fajla u Mac aplikaciji i dugme „nazad” u pregledaču.
- Napredak (koje je životinje učenik naučio) i izbor izgleda čuvaju se samo na tom računaru.
- Mac aplikacija (Electron) prikazuje samo svoje fajlove; spoljne veze (izvori fotografija) otvaraju se u pregledaču.
- Odluke o dizajnu i kontrast boja: [docs/design-notes.md](docs/design-notes.md).

## Sadržaj: dodavanje i ispravke

Sav sadržaj je u običnim JSON fajlovima koje može da pročita i ispravi i neko ko ne programira:

- `content/biomes.json`: dvanaest bioma, njihovi opisi i regionalni nazivi;
- `content/species/<biom>.json`: po 20 životinja za svaki biom, sa objašnjenjem i izvorom;
- `content/credits.json` i `public/images/species/`: fotografije i podaci o autorima (pravi ih `npm run content:images`).

Ispravka teksta: izmijeni fajl, pa pokreni `npm run content:check`. Za novu ili zamijenjenu životinju upiši je u fajl bioma, pa pokreni `npm run content:images` (preuzima samo fotografije koje nedostaju; za drugu fotografiju upiši polje `commonsFile` i dodaj `-- --only <id> --refresh`). Format, pravila izbora vrsta i provjera izvora opisani su u [docs/content.md](docs/content.md).

`npm run build` neće napraviti aplikaciju ako sadržaj krši neko pravilo; poruka kaže koja životinja i šta treba ispraviti.

## Provjera prije predaje

Automatske provjere: `npm run check` i `npm run build`. Ručne provjere, sa rezultatom posljednjeg prolaza (9. decembar 2026). „✓” znači provjereno; prazno polje čeka provjeru osobe za računarom.

| Provjera                                                                    | Web                      | Mac aplikacija                                                        |
| --------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------- |
| Svijetla i tamna tema, i praćenje teme sistema                              | ✓                        |                                                                       |
| Prozor širok 360 piksela: bez pomjeranja u stranu, svih 12 bioma dostupno   | ✓                        |                                                                       |
| Cio krug samo tastaturom (brojevi, Enter)                                   | ✓ (i automatski test)    | ✓ (kroz alat za otklanjanje grešaka)                                  |
| Čitač ekrana (VoiceOver) najavi da li je odgovor tačan i koji je biom tačan | najava provjerena testom |                                                                       |
| Rad bez interneta (Wi-Fi isključen)                                         | –                        | nijedan zahtjev van aplikacije; sa isključenim Wi-Fi-jem nije probano |
| Nijedan zahtjev prema drugim sajtovima tokom kruga i posjete atlasu         | ✓                        | ✓                                                                     |
| Instalacija iz disk slike i prvo pokretanje                                 | –                        | sadržaj disk slike ✓; prevlačenje i odobrenje nisu probani            |
| Pokretanje na Apple Silicon i na Intel procesoru                            | –                        | ✓ (Intel dio kroz Rosettu)                                            |
| Veza na izvor fotografije otvara se u pregledaču                            |                          | zabrana napuštanja prozora ✓; otvaranje u pregledaču nije probano     |
| Ikonica u Docku i u folderu Applications                                    | –                        |                                                                       |
