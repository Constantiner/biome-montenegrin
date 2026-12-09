/**
 * Every interface text, in ijekavian Latin script.
 * Kept in one file so the language check (npm run content:check) and later corrections
 * have one place to look.
 */
export const t = {
  appName: 'Biomi',
  appTagline: 'Upoznaj biome Zemlje i životinje koje u njima žive',

  nav: {
    label: 'Glavni meni',
    quiz: 'Kviz',
    atlas: 'Atlas',
    info: 'Izvori',
    skipToContent: 'Preskoči na sadržaj',
  },

  theme: {
    label: 'Izgled',
    system: 'Sistem',
    light: 'Svijetla',
    dark: 'Tamna',
  },

  groups: {
    zonalni: 'Kopneni biomi (zonalni)',
    'ostali-kopneni': 'Ostali kopneni biomi',
    vodeni: 'Vodeni biomi',
  },
  zonalHint: 'od pola prema ekvatoru',

  classes: {
    sisar: 'sisar',
    ptica: 'ptica',
    gmizavac: 'gmizavac',
    vodozemac: 'vodozemac',
    riba: 'riba',
    beskicmenjak: 'beskičmenjak',
  },

  start: {
    title: 'Kviz: u kom biomu živi?',
    intro:
      'Pokazaćemo ti 20 životinja. Za svaku izaberi biom u kom živi. Poslije svakog odgovora pročitaj objašnjenje: tu je ono najvažnije – kako je životinja prilagođena svom staništu.',
    chooseBiomes: 'Životinje iz bioma',
    all: 'Svi',
    none: 'Nijedan',
    startRound: 'Počni kviz',
    continueRound: 'Nastavi započeti kviz',
    needOneBiome: 'Izaberi bar jedan biom.',
    learned: (n: number, total: number) => `Naučeno: ${n} od ${total} životinja`,
    learnedInBiome: (n: number, total: number) => `${n}/${total}`,
    learnedInBiomeLabel: (n: number, total: number) => `naučeno ${n} od ${total}`,
    reset: 'Počni ispočetka',
    resetConfirm:
      'Da li sigurno želiš da obrišeš zapamćeni napredak? Sve životinje će ponovo biti nenaučene.',
    resetYes: 'Da, obriši napredak',
    resetNo: 'Odustani',
    resetDone: 'Napredak je obrisan.',
  },

  quiz: {
    question: 'U kom biomu živi?',
    questionMulti: 'U kojim biomima živi?',
    multiHint: (n: number) => `Živi u ${n} bioma. Označi ih sve, pa provjeri.`,
    check: 'Provjeri',
    needOne: 'Označi bar jedan biom.',
    almost: 'Skoro!',
    primary: 'glavni biom',
    allBiomes: (list: string) => `Biomi ove životinje: ${list}.`,
    primaryLead: (biome: string) => `Glavni biom: ${biome}.`,
    rightLeadMulti: 'Da, označio si sve biome ove životinje.',
    almostLead: (missed: string) => `Dobro je, ali nisi označio: ${missed}.`,
    wrongLeadMulti: 'Nije tačno.',
    streak: (n: number) => `${n} zaredom!`,
    announceMulti: (verdict: string, list: string, primary: string | null) =>
      `${verdict} Biomi: ${list}.${primary ? ` Glavni biom: ${primary}.` : ''}`,
    multiKeyboardHint:
      'Biome označavaš i tasterima 1–9, 0, Q i W, a odgovor provjeravaš tasterom Enter.',
    progress: (n: number, total: number) => `${n} / ${total}`,
    progressLabel: (n: number, total: number) => `Pitanje ${n} od ${total}`,
    repeatBadge: 'Ponavljanje',
    repeatLabel: (n: number, total: number) => `Ponavljanje promašenih: ${n} od ${total}`,
    correct: 'Tačno',
    wrong: 'Netačno',
    yourAnswer: 'tvoj odgovor',
    rightAnswer: 'tačan odgovor',
    congratulations: ['Bravo!', 'Odlično!', 'Svaka čast!', 'Tako je!', 'Sjajno!'],
    wrongLead: (biome: string) => `Ova životinja živi u biomu: ${biome}.`,
    rightLead: (biome: string) => `Da, ova životinja živi u biomu: ${biome}.`,
    announceCorrect: (biome: string) => `Tačno. Biom: ${biome}.`,
    announceWrong: (chosen: string, biome: string) =>
      `Netačno. Izabrao si ${chosen}. Tačan odgovor je ${biome}.`,
    next: 'Dalje',
    nextHint: 'ili pritisni Enter',
    toResults: 'Rezultati',
    biomesLabel: 'Izaberi biom',
    keyboardHint: 'Biom možeš izabrati i tasterima 1–9, 0, Q i W.',
    quit: 'Prekini kviz',
  },

  results: {
    title: 'Rezultat',
    score: (n: number, total: number) => `${n} od ${total}`,
    scoreLabel: 'tačnih odgovora iz prvog pokušaja',
    perfect: 'Sve tačno iz prvog pokušaja. Svaka čast!',
    good: 'Odlično! Pogledaj još jednom životinje koje si promašio.',
    keepGoing: 'Dobar početak. Pogledaj životinje koje si promašio i probaj ponovo.',
    missedTitle: 'Promašene životinje',
    newRound: 'Novi kviz',
    toAtlas: 'Otvori atlas',
  },

  atlas: {
    title: 'Atlas bioma',
    intro:
      'Ovdje možeš na miru da pročitaš sve o biomima i životinjama, bez ocjenjivanja. Izaberi biom.',
    species: (n: number) => `${n} životinja`,
    regionalNames: 'Drugi nazivi i oblasti',
    animals: 'Životinje ovog bioma',
    back: 'Svi biomi',
    backToBiome: (biome: string) => `Nazad: ${biome}`,
    biome: 'Biom',
    animalClass: 'Grupa',
    habitatSource: 'Izvor za biom',
    biomes: 'Biomi',
    multiBiome: 'više bioma',
    close: 'Zatvori',
  },

  species: {
    inMontenegro: 'Živi u Crnoj Gori',
    photo: (name: string) => `Fotografija: ${name}`,
    photoMissing: 'Fotografija nije dostupna',
    credit: 'Foto',
    license: 'licenca',
    source: 'izvor',
    explanation: 'Objašnjenje',
  },

  info: {
    title: 'Izvori',
    sourcesTitle: 'Izvori podataka',
    sourcesIntro:
      'Spisak bioma prati predmetni program Biologija za IX razred u Crnoj Gori. Biom svake životinje provjeren je u izvoru navedenom pored nje.',
    creditsTitle: 'Fotografije i licence',
    creditsIntro:
      'Sve fotografije su sa Wikimedia Commons, pod slobodnim licencama. Hvala autorima!',
    creditsColumns: { species: 'Životinja', author: 'Autor', license: 'Licenca', source: 'Izvor' },
    habitatSourcesTitle: 'Izvor za biom svake životinje',
    multiSourcesTitle: 'Životinje koje žive u više bioma',
    open: 'otvori',
    generalTitle: 'Glavni izvori',
    general: [
      {
        title: 'Predmetni program Biologija za VI–IX razred osnovne škole',
        note: 'Nacionalni savjet za obrazovanje Crne Gore, 2017',
        url: 'https://www.ucg.ac.me/skladiste/blog_10933/objava_105281/fajlovi/Program%20Biologija%20za%20osnovnu%20%C5%A1kolu.pdf',
      },
      {
        title: 'Animal Diversity Web',
        note: 'Muzej zoologije Univerziteta u Mičigenu',
        url: 'https://animaldiversity.org/',
      },
      {
        title: 'IUCN Crvena lista ugroženih vrsta',
        note: 'Međunarodna unija za zaštitu prirode',
        url: 'https://www.iucnredlist.org/',
      },
      {
        title: 'Wikipodaci',
        note: 'nazivi vrsta na srpskom jeziku',
        url: 'https://www.wikidata.org/',
      },
      { title: 'Wikimedia Commons', note: 'fotografije', url: 'https://commons.wikimedia.org/' },
    ],
    codeTitle: 'Kod aplikacije',
    codeText:
      'Aplikacija je otvorenog koda, pod licencom MIT. Kod, tekstovi i spisak izmjena nalaze se na GitHubu:',
    codeLink: 'github.com/Constantiner/biome-montenegrin',
  },

  notFound: 'Ova stranica ne postoji.',
  home: 'Na početak',
} as const;
