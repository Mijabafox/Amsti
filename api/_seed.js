// Startdaten: werden einmalig in die Datenbank geschrieben, wenn sie leer ist.
// Danach werden alle Änderungen direkt auf der Website gemacht.

const HOTEL_Q = 'ibis Amsterdam City West, Transformatorweg 36, 1014 AK Amsterdam';

const stops = [
  // Freitag
  ['fri', '16:00', 'Check-in im ibis Amsterdam City West', 'Westpoort', 'Im Hotelpreis',
    'Zimmer beziehen, Wertsachen verstauen und das GVB-72h-Ticket (21,50 €) in der GVB-App aktivieren. Physische Ausweise + Karte/Bargeld einstecken!',
    HOTEL_Q, 52.3869, 4.8530],
  ['fri', '17:00', 'AMAZE Amsterdam (5 Min. vom Hotel)', 'Westpoort', 'ca. 27 € (Studis ca. 22 €)',
    'Einstündiges audiovisuelles Erlebnis der Macher von ID&T mit Lasern, Nebel und Club-Sound. Öffnungszeiten wechseln je nach Saison (dienstags zu) – Zeitslot beim Online-Buchen checken.',
    'AMAZE Amsterdam, Elementenstraat 25, Amsterdam', 52.3893, 4.8472],
  ['fri', '18:30', 'Ab in die Innenstadt (Centraal Station)', 'Innenstadt', 'Im 72h-Ticket',
    'Mit Bus 22 vor dem Hotel oder Metro M51 ab Isolatorweg in ca. 12–15 Min. zur Centraal Station.',
    'Amsterdam Centraal', 52.3791, 4.9003],
  ['fri', '19:30', 'Amsterdam Light Festival Grachtenfahrt', 'Grachtengürtel', 'ab ca. 23 €',
    '15. Ausgabe vom 26.11.2026 bis 17.01.2027, Lichter täglich 16:30–23:00 Uhr. Stromma startet am Damrak Pier 4, KINboat ab Centraal (oft inkl. Glühwein/Snack).',
    'Stromma Damrak Pier 4, Amsterdam', 52.3765, 4.8960],
  ['fri', '21:00', 'Rotlichtviertel (De Wallen) & Coffeeshop-Abend', 'De Wallen', 'Eintritt frei (Shops 18+)',
    'Spaziergang vom Dam über Oudezijds Voorburgwal & Achterburgwal bis zum Nieuwmarkt. Keine Fotos von den Fenstern, nicht auf der Strasse kiffen oder trinken! Danach in die Lounge von Prix d\'Ami oder Abraxas.',
    'Oude Kerk, Oudekerksplein 23, Amsterdam', 52.3744, 4.8980],
  ['fri', '23:15', 'Late-Night-Pommes & Party am Leidseplein', 'Leidseplein', 'Pommes ab 3,50 €',
    'Am FEBO-Automaten snacken und im Melkweg oder Paradiso weiterfeiern (Alterslimit je Event auf der Website prüfen). Heimweg per Nachtbus N81 ab Centraal.',
    'Leidseplein, Amsterdam', 52.3641, 4.8828],
  // Samstag
  ['sat', '10:00', 'Fahrt nach De Pijp zum Albert Cuyp Markt', 'De Pijp', 'Im 72h-Ticket',
    'Metro M51 bis Centraal, dort in die Noord/Zuidlijn (M52) bis Station De Pijp umsteigen.',
    'Station De Pijp, Amsterdam', 52.3545, 4.8920],
  ['sat', '10:30', 'Albert Cuyp Markt & Brunch', 'De Pijp', '20–30 € Bargeld mitnehmen',
    'Mo–Sa ca. 9–17 Uhr, sonntags zu. Probieren: warme Stroopwafels bei Rudi\'s (ca. 2–3 €), Broodje Haring oder Brunch bei Omelegg.',
    'Albert Cuyp Market, Amsterdam', 52.3558, 4.8937],
  ['sat', '13:00', 'Kombi: Heineken Experience & Moco Museum (18+)', 'Museumplein', '39 € Kombi-Ticket',
    'Online vorab buchen (spart einiges gegenüber Einzeltickets). Erst Heineken-Tour inkl. Bier (Sa ca. 10:30–19:30, letzter Einlass ca. 17:15), dann ca. 10 Min. zu Fuss ins Moco Museum (Banksy & Digital Art).',
    'Heineken Experience, Stadhouderskade 78, Amsterdam', 52.3578, 4.8918],
  ['sat', '16:30', 'Innenstadt-Loop: De 9 Straatjes, Spui & Boerejongens', 'Innenstadt', 'Kostenlos / individuell',
    'Durch die neun Grachtengassen bummeln, am Spui Kult-Pommes bei Vleminckx holen und optional bei Boerejongens Centrum oder Tweede Kamer vorbeischauen.',
    'De 9 Straatjes, Amsterdam', 52.3704, 4.8850],
  ['sat', '19:30', 'Fähre F3 nach Noord & A\'DAM LOOKOUT', 'Amsterdam-Noord', '16,50 € (+7,50 € Schaukel)',
    'Hinter Centraal die kostenlose Fähre F3 (Buiksloterweg) nehmen. Oben 360°-Blick auf 100 m Höhe und auf der Over-the-Edge-Schaukel über den Rand schwingen. Am Turm nur Kartenzahlung.',
    'A\'DAM Lookout, Overhoeksplein 5, Amsterdam', 52.3843, 4.9022],
  ['sat', '22:30', 'Madam Skybar & Clubnacht im Shelter', 'Amsterdam-Noord', 'Tickets online sichern',
    'Drinks oben im Madam, danach in den Underground-Club Shelter im Keller des Turms. Shelter ist 18+ (einzelne Events 21+, Ticketseite checken), komplett bargeldlos, Handykamera wird abgeklebt. Heimweg per F3 + Nachtbus N81.',
    'Shelter, Overhoeksplein 1, Amsterdam', 52.3841, 4.9017],
  // Sonntag
  ['sun', '10:00', 'Ausschlafen & Hotelfrühstück', 'Hotel', 'Je nach Buchung',
    'Am Wochenende gibt es im ibis Frühstück bis ca. 11:00 Uhr.',
    HOTEL_Q, 52.3869, 4.8530],
  ['sun', '11:30', 'Fähre F4 zur NDSM-Werft', 'Amsterdam-Noord', 'Kostenlose Fähre',
    'Bis Centraal, hinter dem Bahnhof die Fähre F4 Richtung NDSM-Werf nehmen (ca. 14 Min. über das IJ).',
    'NDSM-Werf veerpont, Amsterdam', 52.4005, 4.8930],
  ['sun', '12:30', 'STRAAT Museum (Street-Art-Halle)', 'NDSM-Werf', '19,50 € (Studis 13,50 €)',
    'Über 160 riesige Street-Art-Werke in einer alten Schiffbauhalle (So 10–17 Uhr). Im Winter warm anziehen! Danach Kaffee bei Noorderlicht oder Pllek.',
    'STRAAT Museum, NDSM-Plein 1, Amsterdam', 52.4010, 4.8920],
  ['sun', '15:00', 'Blast Galaxy Arcade', 'Amsterdam-Noord', 'ca. 12,50–15 € Flatrate',
    'Einmal zahlen, unbegrenzt an über 100 Retro-Automaten zocken. Achtung: Adresse und Öffnungszeiten sind im Netz widersprüchlich – vorher auf blastgalaxy.nl prüfen.',
    'Blast Galaxy, Amsterdam', 52.4012, 4.8975],
  ['sun', '18:30', 'Dinner in den Foodhallen', 'Oud-West', 'ca. 12–22 €',
    'Über 20 Streetfood-Stände in einem alten Tramdepot (So ca. 12–00 Uhr) – jeder holt sich, worauf er Bock hat.',
    'Foodhallen, Hannie Dankbaarpassage 16, Amsterdam', 52.3667, 4.8682],
  ['sun', '21:30', 'Heimweg oder Lofi Sunday Session', 'Westpoort', 'Optional',
    'Entspannt zurück ins Hotel – oder checken, ob im Club Lofi (Basisweg 63, nahe Hotel) eine Sunday Session läuft.',
    'Lofi, Basisweg 63, Amsterdam', 52.3895, 4.8395],
  // Montag
  ['mon', '10:00', 'Check-out (bis 12:00) & Gepäck', 'Hotel / Sloterdijk', 'Hotel gratis',
    'Koffer an der 24h-Rezeption abgeben oder am Bahnhof Sloterdijk (ca. 1 km zu Fuss) in ein Schliessfach.',
    'Station Amsterdam Sloterdijk', 52.3889, 4.8378],
  ['mon', '10:30', 'Option A: Noordermarkt, Winkel 43 & Barney\'s', 'Jordaan', 'Kuchen & Tee ca. 8–10 €',
    'Montags vormittags ist Trödel- & Stoffmarkt am Noordermarkt. Bei Winkel 43 den berühmten Apfelkuchen essen – wer mag, 5 Min. weiter in die Haarlemmerstraat (Barney\'s Lounge). Stimmt ab: A oder B?',
    'Winkel 43, Noordermarkt 43, Amsterdam', 52.3800, 4.8859],
  ['mon', '10:30', 'Option B: Souvenirs in Kalverstraat & Bloemenmarkt', 'Innenstadt', 'Individuell',
    'Letzte Käse-Souvenirs, Stroopwafels oder Klamotten in der Kalverstraat und am schwimmenden Blumenmarkt besorgen. Stimmt ab: A oder B?',
    'Bloemenmarkt, Singel, Amsterdam', 52.3667, 4.8916]
];

const food = [
  ['Vlaams Friteshuis Vleminckx', 'centrum', 'Innenstadt (Spui)', 'streetfood', 'ab 3,50 €', 'Täglich ca. 11–19 Uhr, Do länger',
    'Kult-Pommes im Papierkegel mit über 25 Saucen. Tipp: «Patatje Oorlog» (Erdnusssauce, Mayo & Zwiebeln).',
    'Vlaams Friteshuis Vleminckx, Voetboogstraat 33, Amsterdam', 52.3676, 4.8899],
  ['FEBO (Snack-Automat)', 'centrum', 'Innenstadt / Leidsestraat', 'streetfood', 'ca. 2,50–5 €', 'Bis spät nachts',
    'Typisch holländisch: Kroket, Frikandel oder Kaassoufflé per Karte direkt aus der Wand ziehen.',
    'FEBO Leidsestraat, Amsterdam', 52.3655, 4.8845],
  ['Xi\'an Delicious Food', 'centrum', 'Nahe Leidseplein', 'streetfood', 'ca. 9–14 €', 'Mittags & abends',
    'Handgezogene Nudeln, Dumplings und «Chinese Burger» – günstige Grundlage vor dem Feiern.',
    'Xi\'an Delicious Food, Lange Leidsedwarsstraat, Amsterdam', 52.3640, 4.8838],
  ['Café de Reiger', 'centrum', 'Jordaan', 'sitdown', 'ca. 16–22 €', 'Abends',
    'Authentisches braunes Café mit richtig guter Küche und entspannter Atmosphäre.',
    'Cafe de Reiger, Nieuwe Leliestraat 34, Amsterdam', 52.3765, 4.8810],
  ['Moeders', 'centrum', 'Jordaan', 'sitdown', 'ca. 15–20 €', 'Abends (reservieren!)',
    'Holländische Hausmannskost (Stamppot, Erbsensuppe) umgeben von tausenden Mutter-Fotos.',
    'Moeders, Rozengracht 251, Amsterdam', 52.3728, 4.8775],
  ['Winkel 43', 'centrum', 'Noordermarkt (Jordaan)', 'brunch', 'ca. 5–10 €', 'Mo ab morgens',
    'Der berühmteste Apfelkuchen Amsterdams mit einer Riesenportion Sahne.',
    'Winkel 43, Noordermarkt 43, Amsterdam', 52.3800, 4.8859],
  ['Warung Spang Makandra', 'depijp', 'De Pijp', 'streetfood', 'ca. 9–12 € (nur bar!)', 'Mittags & abends',
    'Surinamisch-javanische Küche (Roti & Erdnusssuppe). Riesenportionen für wenig Geld.',
    'Warung Spang Makandra, Gerard Doustraat 39, Amsterdam', 52.3569, 4.8908],
  ['Omelegg – De Pijp', 'depijp', 'De Pijp', 'brunch', 'ca. 6–12 €', 'Wochenende ab morgens',
    'Beliebter Brunch-Spot für kreative Omeletts. Früh kommen, keine Reservierung.',
    'Omelegg, Ferdinand Bolstraat 143, Amsterdam', 52.3536, 4.8925],
  ['Brouwerij Troost De Pijp', 'depijp', 'De Pijp', 'sitdown', 'ca. 15–22 €', 'Mittags & abends',
    'Eigene Craft-Biere, Burger und Flammkuchen in einer ehemaligen Klosterbrauerei.',
    'Brouwerij Troost, Cornelis Troostplein 21, Amsterdam', 52.3500, 4.8890],
  ['Café Noorderlicht', 'noord', 'NDSM-Werf', 'sitdown', 'ca. 12–20 €', 'Mi–So',
    'Gewächshaus-Café direkt am Wasser mit Burgern, Pommes und Lagerfeuer-Vibe.',
    'Noorderlicht Cafe, NDSM-Plein 102, Amsterdam', 52.4017, 4.8905],
  ['Pllek', 'noord', 'NDSM-Werf', 'sitdown', 'ca. 16–24 €', 'Täglich',
    'Strandbar aus Schiffscontainern mit Blick über das IJ – perfekt nach dem STRAAT Museum.',
    'Pllek, TT. Neveritaweg 59, Amsterdam', 52.3996, 4.8935],
  ['Foodhallen', 'west', 'Oud-West', 'sitdown', 'ca. 12–22 €', 'Täglich ab 12 Uhr',
    'Über 20 Streetfood-Stände (Bao, Bitterballen, Tacos, Burger) plus Bars in einer historischen Halle.',
    'Foodhallen, Hannie Dankbaarpassage 16, Amsterdam', 52.3667, 4.8682],
  ['Dumplings (Nassauplein)', 'west', 'Westerpark', 'streetfood', 'ca. 4–14 €', 'Tagsüber & abends',
    'Kult-Imbiss am Westerpark auf dem Weg vom Hotel ins Zentrum.',
    'Dumplings, Nassauplein 60, Amsterdam', 52.3864, 4.8808],
  ['Brouwerij Troost Westergas', 'west', 'Westerpark (Hotelnähe)', 'sitdown', 'ca. 15–22 €', 'Mittags & abends',
    'Brauhaus-Küche, Burger und frisches Craft-Bier im Westerpark.',
    'Brouwerij Troost Westergas, Pazzanistraat 27, Amsterdam', 52.3863, 4.8742]
];

const shops = [
  ['Prix d\'Ami', 'lounge', 'Riesige Lounge', 'Innenstadt (2 Min. ab Centraal)', 'Karte & bar',
    'Grosser Coffeeshop auf mehreren Etagen mit Sofas, Billard, Snacks und grossen Screens. Gut für Gruppen.',
    'Prix d\'Ami, Haringpakkerssteeg 3, Amsterdam', 52.3768, 4.8950],
  ['Abraxas', 'lounge', 'Versteckte Gasse', 'Innenstadt (nahe Kalverstraat)', 'Karte & bar',
    'Versteckt in der Jonge Roelensteeg mit verwinkeltem Interieur über mehrere Ebenen.',
    'Coffeeshop Abraxas, Jonge Roelensteeg 12, Amsterdam', 52.3712, 4.8910],
  ['Boerejongens Centrum', 'quality', 'Top-Beratung', 'Innenstadt (Utrechtsestraat)', 'Karte & bar (meist Take-away)',
    'Sieht aus wie eine edle Apotheke – bekannt für sehr gute Qualität und Beratung.',
    'Boerejongens Centrum, Utrechtsestraat 21, Amsterdam', 52.3644, 4.8970],
  ['Barney\'s Lounge', 'lounge', 'Moderne Lounge', 'Haarlemmerstraat (nahe Jordaan)', 'Karte & bar',
    'Moderne Lounge mit guten Sitzplätzen und kalten Drinks – auf dem Weg in den Jordaan.',
    'Barney\'s Lounge, Haarlemmerstraat 105, Amsterdam', 52.3816, 4.8895],
  ['The Bulldog The First', 'lounge', 'Kult-Spot De Wallen', 'Rotlichtviertel', 'Karte & bar',
    'Ältester Coffeeshop der Stadt (seit 1975) mitten in De Wallen – touristisch, aber kultig.',
    'The Bulldog The First, Oudezijds Voorburgwal 90, Amsterdam', 52.3740, 4.8977],
  ['Tweede Kamer', 'quality', 'Tradition & Qualität', 'Innenstadt (nahe Spui)', 'Karte & bar',
    'Kleiner klassischer Coffeeshop mit Holzoptik und sehr guter Auswahl – eher für einen kurzen Stopp.',
    'Coffeeshop Tweede Kamer, Heisteeg 6, Amsterdam', 52.3687, 4.8880]
];

const clubs = [
  ['Shelter', '18plus', 'Noord (unter dem A\'DAM-Turm)', 'Techno / House',
    '18+ laut Hausregeln, einzelne Events 21+ (Ticketseite checken). Komplett bargeldlos, Handykamera wird abgeklebt, keine Anzüge oder Fussballtrikots.',
    'Shelter, Overhoeksplein 1, Amsterdam', 52.3841, 4.9017],
  ['Melkweg', '18plus', 'Leidseplein', 'Hip-Hop / Pop / Electro / Live',
    'Legendärer Laden mit mehreren Sälen. Vorab auf der Website prüfen, ob die Party 18+ ist.',
    'Melkweg, Lijnbaansgracht 234a, Amsterdam', 52.3648, 4.8810],
  ['Paradiso', '18plus', 'Nahe Leidseplein', 'Indie / Electro / Clubnächte',
    'Kult-Location in einer alten Kirche, junges Publikum. Tickets vorab online sichern.',
    'Paradiso, Weteringschans 6-8, Amsterdam', 52.3622, 4.8838],
  ['Escape', '18plus', 'Rembrandtplein', 'House / Electro / R&B',
    'Grosser Mainstream-Club mit starker Lichtshow und jungem Publikum. Gepflegter Casual-Look.',
    'Escape, Rembrandtplein 11, Amsterdam', 52.3663, 4.8968],
  ['Lofi', '18plus', 'Westpoort (nahe Hotel)', 'Underground / Electronic',
    'Direkt beim Hotel, oft entspannte Sunday Sessions. Alterslimit je Event checken.',
    'Lofi, Basisweg 63, Amsterdam', 52.3895, 4.8395],
  ['Jimmy Woo', '21plus', 'Leidseplein', 'Urban / Commercial',
    'Laut ADE-Angaben 21+. Wenn einer von euch 19 oder 20 ist, werdet ihr abgewiesen.',
    'Jimmy Woo, Korte Leidsedwarsstraat 18, Amsterdam', 52.3637, 4.8822],
  ['Chicago Social Club', '21plus', 'Leidseplein', 'Urban / Commercial',
    'Generell 21+ (einzelne Abende 18+). Nur physischer Ausweis, kein Foto.',
    'Chicago Social Club, Leidseplein 12, Amsterdam', 52.3640, 4.8825],
  ['Supperclub', '21plus', 'Singel', 'Club / Show',
    'Clubnächte laut eigenen Regeln 21+.',
    'Supperclub, Singel 460, Amsterdam', 52.3672, 4.8907]
];

const checks = [
  'Physische Ausweise / Reisepässe (Pflicht für Hotel, Clubs & Coffeeshops!)',
  'Kredit-/Debitkarte + 40–50 € Bargeld für Märkte & Coffeeshops',
  'AMAZE Ticket online buchen (ca. 27 €, Zeitslot Fr 17 Uhr)',
  'Light Festival Grachtenfahrt (Stromma/KINboat für Fr Abend)',
  'Kombi-Ticket Moco Museum + Heineken Experience (39 €)',
  'A\'DAM Lookout + Schaukel online (16,50 € + 7,50 €)',
  'Shelter-Tickets für Samstag',
  'Apps geladen: GVB (72h-Ticket 21,50 €) & 9292'
];

const pad = (n) => String(n).padStart(2, '0');
const items = [];
stops.forEach((s, i) => items.push({ id: 'st_' + pad(i), type: 'stop', day: s[0], time: s[1], name: s[2], area: s[3], price: s[4], desc: s[5], q: s[6], lat: s[7], lng: s[8] }));
food.forEach((s, i) => items.push({ id: 'fo_' + pad(i), type: 'food', name: s[0], area: s[1], areaLabel: s[2], cat: s[3], price: s[4], hours: s[5], desc: s[6], q: s[7], lat: s[8], lng: s[9] }));
shops.forEach((s, i) => items.push({ id: 'sh_' + pad(i), type: 'shop', name: s[0], cat: s[1], badge: s[2], areaLabel: s[3], payment: s[4], desc: s[5], q: s[6], lat: s[7], lng: s[8] }));
clubs.forEach((s, i) => items.push({ id: 'cl_' + pad(i), type: 'club', name: s[0], age: s[1], areaLabel: s[2], music: s[3], desc: s[4], q: s[5], lat: s[6], lng: s[7] }));
checks.forEach((t, i) => items.push({ id: 'ck_' + pad(i), type: 'check', text: t, done: false, by: '', order: i }));

// Version 2: gemeinsames Budget (Kosten vor Ort, ohne Hotel & Anreise)
const budget = [
  ['GVB 72h-Ticket', 'transit', 21.5],
  ['AMAZE Amsterdam', 'tickets', 26.95],
  ['Light Festival Grachtenfahrt', 'tickets', 22.75],
  ['Heineken Experience + Moco (Kombi)', 'tickets', 39],
  ['A\'DAM Lookout', 'tickets', 16.5],
  ['A\'DAM Over-the-Edge-Schaukel', 'tickets', 7.5],
  ['STRAAT Museum', 'tickets', 19.5],
  ['Blast Galaxy', 'tickets', 15],
  ['Essen & Snacks (Fr–Mo)', 'food', 95],
  ['Coffeeshops & Lounge-Drinks', 'shop', 35],
  ['2 Clubnächte + Drinks', 'night', 65]
].map((b, i) => ({ id: 'bu_' + pad(i), type: 'budget', name: b[0], cat: b[1], amount: b[2], mode: 'pp', paidBy: '', order: i + 1 }));

// Version 3: Infos/Notfall + Preis-Update mit Quellen (Stand 01.12.2026).
// «patch» ändert nur Einträge, die noch nie auf der Website bearbeitet wurden.
const EST = 'Schätzung aus Reiseführern';
const v3 = {
  add: [
    { id: 'in_00', type: 'info', name: 'Notruf (Polizei, Feuerwehr, Ambulanz)', text: 'Europaweite Notrufnummer, kostenlos, auch ohne SIM-Guthaben.', tel: '112', order: 1 },
    { id: 'in_01', type: 'info', name: 'Polizei, kein Notfall', text: 'Diebstahl melden, verlorene Ausweise usw.', tel: '0900 8844', order: 2 },
    { id: 'in_02', type: 'info', name: 'Hotel: ibis Amsterdam City West', text: 'Transformatorweg 36, 1014 AK Amsterdam. 24h-Rezeption, Gepäckaufbewahrung am Abreisetag.', tel: '', order: 3 },
    { id: 'in_03', type: 'info', name: 'Metro-Umleitung 04.–06.12.2026', text: 'Genau an eurem Wochenende fährt die Metro geändert. Vor jeder Fahrt in der GVB- oder 9292-App checken, Bus 22 ab Hotel ist die Alternative.', tel: '', order: 4 }
  ],
  patch: {
    st_01: { price: 'ca. 27 € (Studis ca. 22 €)', priceSrc: 'Ticketportal, Stand 01.12.2026' },
    st_03: { price: 'ab 22,75 € (Stromma online)', priceSrc: 'stromma.com, 01.12.2026' },
    st_08: { price: '39 € Kombi (statt 47,90 €)', priceSrc: 'heinekenexperience.com, 01.12.2026' },
    st_10: { price: '16,50 € online • mit Schaukel 24 €', priceSrc: 'adamlookout.com, 01.12.2026' },
    st_14: { price: '21,50 € (Studis 16,50 €)', priceSrc: 'straatmuseum.com, 01.12.2026', desc: 'Über 160 riesige Street-Art-Werke in einer alten Schiffbauhalle (Fr–So 10–17 Uhr). Im Winter warm anziehen! Danach Kaffee bei Noorderlicht oder Pllek.' },
    st_15: { price: 'ca. 12,50–15 € Eintritt', priceSrc: 'Eintritt: Fever (Datum unklar); Essen: blastgalaxy.nl', desc: 'Einmal zahlen, unbegrenzt an über 100 Retro-Automaten zocken. Vor Ort: Pommes 3,85 €, Bier ab 3,95 €. Adresse und Öffnungszeiten vorher auf blastgalaxy.nl prüfen.' },
    st_06: { priceSrc: 'GVB-Tarif 2026' }, st_02: { priceSrc: 'GVB-Tarif 2026' },
    fo_00: { price: 'Preis nicht online', hours: 'Mo–Mi, Fr–So 11–19 • Do 11–20', priceSrc: 'vleminckxdesausmeester.nl, 01.12.2026', desc: 'Kult-Pommes in drei Grössen im Papierkegel, über 25 Saucen (Sauce kostet extra). Tipp: «Patatje Oorlog». Keine Sitzplätze, Schlange geht schnell.' },
    fo_01: { priceSrc: EST }, fo_02: { priceSrc: EST }, fo_03: { priceSrc: EST },
    fo_04: { price: 'ca. 16–21,50 €', hours: 'Täglich ab 17 Uhr, Küche bis 22 Uhr', priceSrc: 'Preis: Expatica; Zeiten: moeders.com' },
    fo_05: { price: 'Kuchen + Cappuccino ca. 9,60 €', priceSrc: 'Gästebewertung 08/2026' },
    fo_06: { priceSrc: EST }, fo_07: { priceSrc: EST }, fo_08: { priceSrc: EST }, fo_09: { priceSrc: EST },
    fo_10: { hours: 'Täglich, Küche bis 22 Uhr', priceSrc: 'Zeiten: pllek.nl; Preis: ' + EST },
    fo_11: { priceSrc: EST }, fo_12: { priceSrc: EST }, fo_13: { priceSrc: EST },
    bu_06: { amount: 21.5 }
  }
};

// Version 4: Viertel & Küchen als eigene Listen, neue Food-Spots, Rotlichtviertel & Erotik
const areas = [['centrum', 'Innenstadt & Jordaan'], ['chinatown', 'Chinatown (Zeedijk)'], ['depijp', 'De Pijp'], ['zuid', 'Oud-Zuid'], ['noord', 'Noord / NDSM'], ['west', 'West / Oud-West']]
  .map((a, i) => ({ id: 'ar_' + a[0], type: 'area', key: a[0], name: a[1], order: i + 1 }));
const cuisines = [['traditionell', 'Holländisch traditionell'], ['snacks', 'Pommes & Snacks'], ['burger', 'Burger & Bier'], ['steak', 'Steak'], ['ramen', 'Ramen & Nudeln'], ['asiatisch', 'Asiatisch'], ['suriname', 'Surinamisch / Indonesisch'], ['brunch', 'Brunch & Café'], ['mix', 'Streetfood-Mix']]
  .map((c, i) => ({ id: 'cu_' + c[0], type: 'cuisine', key: c[0], name: c[1], order: i + 1 }));
const food4 = [
  { id: 'fo_14', type: 'food', name: 'Nam Kee', area: 'chinatown', areaLabel: 'Zeedijk (Chinatown)', cat: 'streetfood', cuisine: 'asiatisch', price: 'ca. 12–18 €', priceSrc: EST, hours: 'Mittags & abends', desc: 'Kult-Chinese mitten in Chinatown, berühmt für Austern in schwarzer Bohnensauce und Ente. Schnell, laut, günstig.', q: 'Nam Kee, Zeedijk 111, Amsterdam', lat: 52.3743, lng: 4.9001 },
  { id: 'fo_15', type: 'food', name: 'Fou Fow Ramen', area: 'centrum', areaLabel: 'Elandsgracht (Jordaan)', cat: 'streetfood', cuisine: 'ramen', price: 'ca. 15–18 €', priceSrc: EST, hours: 'Abends, Adresse vorher checken', desc: 'Kleiner Ramen-Laden mit kräftiger Brühe. Oft Schlange, keine Reservierung.', q: 'Fou Fow Ramen, Elandsgracht 2A, Amsterdam', lat: 52.3696, lng: 4.8806 },
  { id: 'fo_16', type: 'food', name: 'Loetje', area: 'zuid', areaLabel: 'Johannes Vermeerstraat (Oud-Zuid)', cat: 'sitdown', cuisine: 'steak', price: 'ca. 20–28 €', priceSrc: EST, hours: 'Mittags & abends', desc: 'Amsterdamer Klassiker für «Biefstuk» mit Pommes und Mayo. Gute Station vor oder nach dem Heineken-/Moco-Besuch.', q: 'Loetje, Johannes Vermeerstraat 52, Amsterdam', lat: 52.3529, lng: 4.8823 }
];
const adult = [
  ['Fenster in De Wallen', 'fenster', 'Oudezijds Achterburgwal & Oudekerksplein', 'Preis vor Ort klären', 'laut Stadt bis 03:00',
    'Sexarbeit in den Fenstern ist in den Niederlanden legal und reguliert (alles 18+). Preis und Leistung immer vorher an der Tür klären, Kondom ist Pflicht, «Nein» heisst Nein. Strassenstrich ist illegal – nur lizenzierte Fenster. Niemals fotografieren.',
    'Oudezijds Achterburgwal, Amsterdam', 52.3729, 4.8986],
  ['PIC – Prostitution Information Center', 'info', 'Enge Kerksteeg (bei der Oude Kerk)', 'Eintritt frei', 'Öffnungszeiten vorher checken',
    'Infozentrum von Ex-Sexarbeiterinnen: ehrliche Antworten zu Regeln, Preisen und Etikette – auch Führungen durch De Wallen.',
    'Prostitution Information Center, Enge Kerksteeg 3, Amsterdam', 52.3747, 4.8982],
  ['Red Light Secrets – Museum of Prostitution', 'museum', 'Oudezijds Achterburgwal', 'ca. 15 €', 'Täglich, meist bis spät',
    'Museum in einem echten Fensterbordell: wie Sexarbeit hier funktioniert, inklusive Blick aus dem Fenster nach draussen. Gute Einstimmung vor dem Rundgang.',
    'Red Light Secrets Museum, Oudezijds Achterburgwal 60H, Amsterdam', 52.3737, 4.8988],
  ['Casa Rosso', 'show', 'Oudezijds Achterburgwal', 'Preis online checken', 'Abends',
    'Bekannteste Live-Erotik-Show der Stadt, sehr touristisch und eher Varieté als Club. Tickets mit Drinks online oft günstiger.',
    'Casa Rosso, Oudezijds Achterburgwal 106, Amsterdam', 52.3726, 4.8985],
  ['Sexmuseum Venustempel', 'museum', 'Damrak (nahe Centraal)', 'ca. 10 €', 'Täglich',
    'Ältestes Sexmuseum der Welt, mehr lustig als heiss – kurzer, günstiger Stopp auf dem Weg vom Bahnhof.',
    'Sexmuseum Amsterdam Venustempel, Damrak 18, Amsterdam', 52.3767, 4.8964],
  ['Condomerie', 'shop', 'Warmoesstraat', 'Ab wenigen €', 'Tagsüber',
    'Erster Kondom-Fachladen der Welt mit absurd vielen Sorten – das lustigste Mitbringsel aus De Wallen.',
    'Condomerie, Warmoesstraat 141, Amsterdam', 52.3735, 4.8960]
].map((a, i) => ({ id: 'ad_' + pad(i), type: 'adult', name: a[0], kind: a[1], areaLabel: a[2], price: a[3], priceSrc: EST, hours: a[4], desc: a[5], q: a[6], lat: a[7], lng: a[8] }));
const v4 = {
  add: [...areas, ...cuisines, ...food4, ...adult,
    { id: 'in_04', type: 'info', name: 'Abzocke in De Wallen', text: 'Strassenverkäufer, die «Coke, Ecstasy» flüstern, verkaufen oft gefährliche Fälschungen – ignorieren. Keine «Geheimtipps» von Schleppern annehmen.', tel: '', order: 5 }],
  patch: {
    fo_00: { cuisine: 'snacks' }, fo_01: { cuisine: 'snacks' }, fo_02: { cuisine: 'ramen' }, fo_03: { cuisine: 'traditionell' }, fo_04: { cuisine: 'traditionell' },
    fo_05: { cuisine: 'brunch' }, fo_06: { cuisine: 'suriname' }, fo_07: { cuisine: 'brunch' }, fo_08: { cuisine: 'burger' }, fo_09: { cuisine: 'burger' },
    fo_10: { cuisine: 'burger' }, fo_11: { cuisine: 'mix' }, fo_12: { cuisine: 'asiatisch' }, fo_13: { cuisine: 'burger' }
  }
};

// Jede Version wird genau einmal nachgeladen, bestehende Einträge bleiben unberührt.
// Version 5: echte Fotos (Wikimedia Commons) mit Urheberangabe
let photos = {};
try { photos = require('./_images.js'); } catch (e) { /* noch keine Fotos */ }

// Version 6: Spots aus der Crew-Liste (Google Maps, Stand 01.12.2026) + Wagamama & Hard Rock Cafe
const GM = 'Google Maps, 01.12.2026';
const v6 = {
  add: [
    { id: 'cu_italienisch', type: 'cuisine', key: 'italienisch', name: 'Italienisch & Pizza', order: 10 },
    { id: 'cu_orientalisch', type: 'cuisine', key: 'orientalisch', name: 'Libanesisch & Orientalisch', order: 11 },
    { id: 'cu_suesses', type: 'cuisine', key: 'suesses', name: 'Süsses & Gebäck', order: 12 },
    { id: 'fo_17', type: 'food', name: 'Ramen Kingdom', area: 'centrum', areaLabel: 'Innenstadt', cat: 'sitdown', cuisine: 'ramen', price: 'EUR 20–30', priceSrc: GM, rating: '4,8 (3.664)', hours: 'Schliesst um 22:00', desc: 'Ramen-Bar mit Super-Mario-Deko im Fenster. Sehr beliebt, mit Wartezeit rechnen.', q: 'Ramen Kingdom, Amsterdam' },
    { id: 'fo_18', type: 'food', name: 'Caldi e Freddi', area: 'centrum', areaLabel: 'Innenstadt', cat: 'streetfood', cuisine: 'italienisch', price: 'EUR 1–10', priceSrc: GM, rating: '4,8 (1.836)', hours: 'Schliesst um 17:30', desc: 'Italienisches Take-away mit Focaccia und Panini – am besten an der Gracht essen.', q: 'Caldi e Freddi, Amsterdam' },
    { id: 'fo_19', type: 'food', name: "Davie's Amsterdam", area: 'centrum', areaLabel: 'Amsterdam', cat: 'streetfood', cuisine: '', price: 'EUR 10–20', priceSrc: GM, rating: '4,8 (860)', hours: 'Dienstags zu, ab Mi 11:00', desc: 'Restaurant aus eurer Google-Liste.', q: "Davie's Amsterdam" },
    { id: 'fo_20', type: 'food', name: 'The Lebanese Sajeria', area: 'centrum', areaLabel: 'Innenstadt', cat: 'streetfood', cuisine: 'orientalisch', price: 'EUR 10–20', priceSrc: GM, rating: '4,6 (3.411)', hours: 'Schliesst um 20:00', desc: 'Frisch gebackenes libanesisches Saj-Brot mit Zaatar, Käse oder Fleisch.', q: 'The Lebanese Sajeria, Amsterdam' },
    { id: 'fo_21', type: 'food', name: 'Van Stapele Koekmakerij', area: 'centrum', areaLabel: 'Innenstadt (nahe Spui)', cat: 'brunch', cuisine: 'suesses', price: 'ca. 3 € pro Cookie', priceSrc: 'Preis: Schätzung; Rest: ' + GM, rating: '4,8 (16.583)', hours: 'Schliesst um 18:00', desc: 'Nur eine Sorte: warmer Schoko-Cookie mit weisser Füllung. Kult, Schlange geht schnell.', q: 'Van Stapele Koekmakerij, Amsterdam' },
    { id: 'fo_22', type: 'food', name: 'Le Smash', area: 'centrum', areaLabel: 'Innenstadt', cat: 'streetfood', cuisine: 'burger', price: 'EUR 10–20', priceSrc: GM, rating: '4,3 (1.704)', hours: 'Schliesst um 22:00', desc: 'Smash-Burger mit Pommes.', q: 'Le Smash, Amsterdam' },
    { id: 'fo_23', type: 'food', name: 'Wagamama', area: 'centrum', areaLabel: 'Mehrere Filialen, z. B. am Leidseplein', cat: 'sitdown', cuisine: 'ramen', price: 'ca. 15–20 €', priceSrc: 'Schätzung aus Reiseführern', hours: 'Mittags & abends', desc: 'Ramen, Katsu Curry und Gyoza – sichere Bank, wenn alle was anderes wollen.', q: 'wagamama Amsterdam Leidseplein' },
    { id: 'fo_24', type: 'food', name: 'Hard Rock Cafe Amsterdam', area: 'centrum', areaLabel: 'Max Euweplein (Leidseplein)', cat: 'sitdown', cuisine: 'burger', price: 'ca. 20–30 €', priceSrc: 'Schätzung aus Reiseführern', hours: 'Mittags bis spät', desc: 'Burger, Ribs und Rock-Memorabilia mit Terrasse an der Gracht, direkt am Leidseplein.', q: 'Hard Rock Cafe Amsterdam, Max Euweplein', lat: 52.3622, lng: 4.8840 },
    { id: 'sh_06', type: 'shop', name: 'Number One Smartshop', cat: 'smart', badge: 'Smartshop', areaLabel: 'Innenstadt', payment: 'Karte & bar', rating: '4,8 (1.049)', desc: 'Smartshop mit grosser Auswahl (Trüffel, Kratom, Zubehör). Schliesst um 22:00. Beratung ernst nehmen, nicht mit Alkohol mischen.', q: 'Number One Smartshop, Amsterdam' },
    { id: 'sh_07', type: 'shop', name: 'The Headshop Amsterdam', cat: 'smart', badge: 'Head- & Smartshop', areaLabel: 'Innenstadt', payment: 'Karte & bar', rating: '4,5 (587)', desc: 'Traditionsreicher Headshop mit Pfeifen, Papers und Smartshop-Sortiment. Schliesst um 22:00.', q: 'The Headshop Amsterdam' }
  ],
  patch: { fo_00: { rating: '4,5 (6.044)', price: 'EUR 1–10', priceSrc: GM + '; Zeiten: vleminckxdesausmeester.nl' } }
};

// Version 7: offizielle Websites (für Vorschaubild, Speisekarte, Tickets)
const W = {
  st_01: 'https://amaze.amsterdam', st_03: 'https://amsterdamlightfestival.com/en', st_07: 'https://albertcuyp-markt.amsterdam',
  st_08: 'https://www.heinekenexperience.com/en', st_10: 'https://www.adamlookout.com/en', st_11: 'https://www.shelteramsterdam.nl',
  st_14: 'https://straatmuseum.com/en', st_15: 'https://blastgalaxy.nl', st_16: 'https://foodhallen.nl', st_19: 'https://winkel43.nl',
  fo_00: 'https://vleminckxdesausmeester.nl', fo_04: 'https://moeders.com', fo_05: 'https://winkel43.nl', fo_07: 'https://omelegg.com',
  fo_08: 'https://brouwerijtroost.nl', fo_09: 'https://noorderlichtcafe.nl', fo_10: 'https://pllek.nl', fo_11: 'https://foodhallen.nl',
  fo_13: 'https://brouwerijtroost.nl', cl_00: 'https://www.shelteramsterdam.nl', cl_01: 'https://www.melkweg.nl', cl_02: 'https://www.paradiso.nl'
};
const v8 = { patch: { fo_06: { web: 'https://spangmakandra.nl' }, fo_21: { web: 'https://vanstapele.com/en' } } };
const v7 = { patch: Object.fromEntries(Object.entries(W).map(([id, web]) => [id, { web }])) };

// Version 9: Notfall-Nummern (Stand 02.12.2026, eda.admin.ch / olvg.nl) und Packliste
const PACK = ['ID oder Pass (gültig!)', 'Krankenkassenkarte', 'Bankkarte (viele Orte nehmen kein Bargeld)', 'Etwas Bargeld in €', 'Handy-Ladekabel', 'Powerbank', 'Reiseadapter (nur für 3-polige Schweizer Stecker)', 'Warme, wasserfeste Jacke', 'Bequeme Schuhe', 'Ohrstöpsel (Club & Zimmer)', 'Zahnbürste & Toilettensachen', 'Medikamente', 'Studentenausweis (Rabatte)'];
const v9 = {
  add: [
    { id: 'in_05', type: 'info', name: 'Arzt abends, nachts & am Wochenende (Huisartsenpost West)', text: 'Für alles, was nicht lebensbedrohlich ist. Vorher anrufen, nicht einfach hingehen. Sitzt im Spital OLVG West, Jan Tooropstraat 164.', tel: '088 00 30 600', order: 1.5 },
    { id: 'in_06', type: 'info', name: 'Spital OLVG West (Notaufnahme)', text: 'Jan Tooropstraat 164, 1061 AE Amsterdam. Nächstes grosses Spital zum Hotel (ca. 2 km). Bei Lebensgefahr immer 112.', tel: '020 510 89 11', order: 1.6 },
    { id: 'in_07', type: 'info', name: 'Schweizer Botschaft Den Haag', text: 'Lange Voorhout 42, Den Haag. Pass verloren, Verhaftung, schwerer Unfall. Ausserhalb der Bürozeiten wird auf die EDA-Helpline umgeleitet.', tel: '+31 70 364 28 31', order: 2.5 },
    { id: 'in_08', type: 'info', name: 'EDA-Helpline (24 h, aus dem Ausland)', text: 'Notfälle von Schweizer Bürgern im Ausland, rund um die Uhr.', tel: '+41 58 465 33 33', order: 2.6 },
    { id: 'in_09', type: 'info', name: 'Karte sperren', text: 'Jede Bank hat eine eigene Sperrnummer, sie steht auf der Rückseite der Karte und in der Bank-App (dort kann man meist auch direkt sperren). Tipp: eure Nummer hier mit dem Stift eintragen.', tel: '', order: 2.7 },
    ...PACK.map((t, i) => ({ id: 'pa_' + pad(i), type: 'pack', text: t, order: i + 1 }))
  ]
};

// Version 10: Hin- und Rückflug (KLM-Buchungsmail vom 13.11.2026) + Wege Flughafen <-> Hotel
const KLM = 'KLM-Buchungsbestätigung';
const BSL = 'EuroAirport Basel Mulhouse Freiburg';
const v10 = {
  add: [
    { id: 'fl_00', type: 'stop', day: 'fri', time: '12:00', name: 'Am EuroAirport Basel sein', area: 'Basel', offmap: true, price: '', desc: 'KLM empfiehlt 2 Std. vor Abflug am Flughafen. Online-Check-in vorher in der KLM-App erledigen, Bordkarte aufs Handy. Handgepäck bis 55 × 35 × 25 cm und 12 kg (kann man gratis aufgeben) plus ein persönlicher Gegenstand (40 × 30 × 15 cm). Laut Buchung beim Check-in oder am Gate den Studentenausweis zeigen.', q: BSL },
    { id: 'fl_01', type: 'stop', day: 'fri', time: '14:00', name: 'Hinflug KL1946 Basel → Amsterdam', area: 'Flug', flight: 'KL1946', offmap: true, price: '', priceSrc: KLM, desc: 'Abflug 14:00 in Basel (BSL), Landung 15:35 in Schiphol (AMS). Flugdauer 1h35, Embraer 190, Economy. Gate und Verspätungen: Knopf «Flugstatus live» oder KLM-App.', q: BSL },
    { id: 'fl_02', type: 'stop', day: 'fri', time: '15:45', name: 'Ankunft Schiphol → Zug nach Sloterdijk', area: 'Schiphol', price: 'ca. 5–6 €', priceSrc: 'Schätzung, im NS- oder 9292-Planer prüfen', desc: 'Nach der Landung den Schildern «Treinen / Trains» folgen. Sprinter oder Intercity Richtung Amsterdam Centraal bis Amsterdam Sloterdijk (ca. 10–15 Min.). Einfach die Bankkarte oder das Handy beim Eingang ans Lesegerät halten und beim Aussteigen wieder (OVpay). Das GVB-72h-Ticket gilt NICHT für den Zug von Schiphol. Ab Sloterdijk zu Fuss oder mit Bus 22 zum Hotel.', q: 'Schiphol Airport Station, Amsterdam', lat: 52.3092, lng: 4.7621 },
    { id: 'fl_10', type: 'stop', day: 'mon', time: '13:15', name: 'Gepäck holen & ab nach Schiphol', area: 'Sloterdijk', price: 'ca. 5–6 €', priceSrc: 'Schätzung, im NS- oder 9292-Planer prüfen', desc: 'Koffer an der Hotel-Rezeption bzw. im Schliessfach holen. Von Station Sloterdijk fährt alle paar Minuten ein Zug nach Schiphol (ca. 10–15 Min.), wieder mit Bankkarte/Handy ein- und auschecken.', q: 'Station Amsterdam Sloterdijk', lat: 52.3889, lng: 4.8378 },
    { id: 'fl_11', type: 'stop', day: 'mon', time: '14:10', name: 'Am Flughafen Schiphol sein', area: 'Schiphol', price: '', desc: '2 Std. vor Abflug (KLM-Empfehlung). Schiphol ist gross und die Sicherheitskontrolle kann dauern. Online-Check-in für den Rückflug vorher in der KLM-App machen.', q: 'Schiphol Airport, Amsterdam', lat: 52.3105, lng: 4.7683 },
    { id: 'fl_12', type: 'stop', day: 'mon', time: '16:10', name: 'Rückflug KL1947 Amsterdam → Basel', area: 'Flug', flight: 'KL1947', price: '', priceSrc: KLM, desc: 'Abflug 16:10 in Schiphol (AMS), Landung 17:25 in Basel (BSL). Flugdauer 1h15, Embraer 175, Economy. Tot ziens Amsterdam!', q: 'Schiphol Airport, Amsterdam', lat: 52.3105, lng: 4.7683 },
    { id: 'ck_10', type: 'check', text: 'Online-Check-in KLM (Hinflug KL1946, ist offen) + Bordkarte aufs Handy', done: false, order: 1 },
    { id: 'ck_11', type: 'check', text: 'Studentenausweis einpacken: laut KLM-Buchung beim Check-in/Gate vorzeigen', done: false, order: 2 }
  ],
  patch: { st_00: { time: '16:30' } }
};

// Version 11: Tagesplan ohne Touri-Programm (Geheimspots der Locals) + Stripclubs/Showbars/Clubs im Rotlicht-Teil.
// Recherche 03.12.2026 über Websuche, Koordinaten geschätzt, Zeiten teils unbestätigt (steht jeweils dabei).
const R = 'Recherche 03.12.2026';
const S = (id, day, time, name, area, price, priceSrc, desc, q, lat, lng, web) => Object.assign({ id, type: 'stop', day, time, name, area, price, priceSrc, desc, q, lat, lng }, web ? { web } : {});
const v11 = {
  remove: ['st_01', 'st_02', 'st_03', 'st_04', 'st_05', 'st_06', 'st_07', 'st_08', 'st_09', 'st_10', 'st_11', 'st_13', 'st_14', 'st_15', 'st_16', 'st_17', 'st_19', 'st_20'],
  add: [
    // Freitag: Jordaan wie die Locals, dann Warehouse beim Hotel
    S('gs_00', 'fri', '18:30', 'Ab in den Jordaan', 'Sloterdijk → Jordaan', 'ca. 3 € Zug', 'Schätzung', 'Zug Sloterdijk → Centraal (5 Min.), dann ca. 15 Min. zu Fuss über die Haarlemmerstraat in den Jordaan. Oder Bus 22 bis Haarlemmerplein.', 'Station Amsterdam Sloterdijk', 52.3889, 4.8378),
    S('gs_01', 'fri', '19:15', 'Znacht im Eetcafé De Reiger', 'Jordaan', 'Hauptgang ca. 18–25 €', 'Schätzung', 'Klassisches Jordaan-Eetcafé, holländisch-französisch, fast nur Locals. Früh hingehen, reservieren geht meist nicht. Öffnungszeiten vorher kurz checken.', 'De Reiger, Nieuwe Leliestraat 34, Amsterdam', 52.3755, 4.8815, 'https://dereigeramsterdam.nl'),
    S('gs_02', 'fri', '21:00', 'Bruine Cafés: Café Chris & Café de Tuin', 'Jordaan', 'Bier ca. 3,50–5 €', 'Schätzung', 'Café Chris (seit 1624, Bloemstraat 42) ist eine echte Nachbarschaftskneipe voller Stammgäste. 3 Min. weiter ist Café de Tuin (2e Tuindwarsstraat 13) mit Studenten, Alt-Jordaanern und Bitterballen.', 'Café Chris, Bloemstraat 42, Amsterdam', 52.3754, 4.8828),
    S('gs_03', 'fri', '23:30', 'Lofi: Amsterdub Weekender (Warehouse)', 'Sloterdijk, beim Hotel', 'Ticket ca. 15–25 €', 'Schätzung, Tickets über RA/Eventix', 'Ehemalige Busgarage, 10–15 Min. zu Fuss vom Hotel. Fr 22:00–06:00 Reggae, Dub & Bass von King Shiloh Soundsystem, 2 Räume. 18+, physischer Ausweis, bargeldlos. Oft ausverkauft, also vorher Tickets kaufen. Alternative für Techno: RADION.', 'Lofi, Basisweg 63, Amsterdam', 52.3894, 4.8483, 'https://ra.co/events/2479566'),
    // Samstag
    S('gs_10', 'sat', '10:30', 'Hering bei Stubbe\'s Haring', 'Singel, nahe Centraal', 'ca. 3–5 €', 'Vergleichspreis anderer Stände', 'Familienstand seit Generationen am Singel (Haarlemmersluis). Hering «op z\'n Amsterdams» mit Zwiebeln und Gurke. Di–Sa 10–18 Uhr.', 'Stubbe\'s Haring, Singel 8, Amsterdam', 52.3797, 4.8945),
    S('gs_11', 'sat', '11:15', 'Appeltaart im Café Papeneiland', 'Jordaan', 'Bier ca. 6 €', 'schlouk-map.com', 'Bruin Café aus dem 17. Jh. an der Brouwersgracht, gilt als bester Appeltaart der Stadt. Danach durch Haarlemmerdijk und Jordaan schlendern.', 'Café Papeneiland, Prinsengracht 2, Amsterdam', 52.3801, 4.8867, 'https://papeneiland.nl'),
    S('gs_12', 'sat', '14:00', 'Zmittag bei Warung Spang Makandra', 'De Pijp', 'ca. 10–20 € p. P.', 'enprimeurclub.com', 'Surinamisch-javanische Institution in De Pijp: Roti, Saoto-Suppe, grosse Portionen, günstig. Hin mit Tram 24 oder zu Fuss (ca. 25 Min.).', 'Warung Spang Makandra, Gerard Doustraat 39, Amsterdam', 52.3557, 4.8930, 'https://spangmakandra.nl'),
    S('gs_13', 'sat', '18:30', 'Holländisches Craft-Bier im Arendsnest', 'Grachtengürtel West', 'Bier ca. 5–7 €', 'Schätzung', 'Seit 2000 nur niederländische Biere, über 50 vom Fass. Ideal zum Durchprobieren. Achtung: heute ist Sinterklaas-Abend, einzelne Lokale schliessen früher.', 'Proeflokaal Arendsnest, Herengracht 90, Amsterdam', 52.3778, 4.8902, 'https://www.arendsnest.nl/en'),
    S('gs_14', 'sat', '20:00', 'Speakeasy Bar Oldenhof (klingeln)', 'Elandsgracht', 'Cocktail ca. 16 €', 'Spotted by Locals', 'Unmarkierte Tür, man muss klingeln. Drinnen Klubzimmer mit Ledersesseln, die Karte wechselt jede Saison.', 'Bar Oldenhof, Elandsgracht 84, Amsterdam', 52.3696, 4.8800, 'https://bar-oldenhof.com'),
    S('gs_15', 'sat', '21:30', 'Door 74 (Speakeasy) + Kroket bei Van Dobben', 'Rembrandtplein', 'Cocktail ca. 12–15 €, Kroket ca. 4–5 €', 'Nutzerkommentare/Schätzung', 'Der Speakeasy-Klassiker hinter einer unmarkierten Tür. Ohne Reservierung kaum Einlass: am Morgen per SMS reservieren (Nummer auf der Website prüfen). Um die Ecke macht Eetsalon Van Dobben laut Locals die beste Kroket der Stadt (Fr/Sa bis 02:00).', 'Door 74, Reguliersdwarsstraat 74, Amsterdam', 52.3659, 4.8938, 'https://www.reguliers.net/door74_en.php'),
    S('gs_16', 'sat', '23:30', 'RADION: AURA (Techno bis 07:00)', 'Slotervaart', 'Ticket ca. 17–32,50 €', 'Ticketpreise Herbst 2026', 'Techno im ehemaligen Zahnmedizin-Gebäude, 24h-Lizenz. Sa ab 23:00 AURA mit Amotik, Henning Baer u. a. 18+ (manche Events 21+), nur physischer Ausweis. Tickets vorher kaufen. Taxi ab Zentrum ca. 15 Min. Alternativen: OT301 «Melanż» (Overtoom 301) oder nochmals Lofi beim Hotel.', 'RADION, Louwesweg 1, Amsterdam', 52.3542, 4.8337),
    // Sonntag (st_12 Ausschlafen bleibt)
    S('gs_20', 'sun', '11:30', 'Roti bei Roopram', 'Oost (Dapperbuurt)', 'Roti ca. 9–13 €', 'Schätzung', 'Einfacher Imbiss mit Schlange, gilt als Referenz-Roti der Stadt. Sonntagszeiten unsicher, sonst Spang Makandra (So ab 13:00). Danach Oosterpark.', 'Roopram Roti, Eerste Van Swindenstraat 4, Amsterdam', 52.3628, 4.9285, 'https://roopramroti.nl'),
    S('gs_21', 'sun', '15:30', 'Café De Druif', 'Oostelijke Eilanden', '', '', 'Eines der ältesten Bruinen Cafés der Stadt, abseits jeder Grachtenroute. Hier trinkt die Nachbarschaft.', 'Café De Druif, Rapenburgerplein 83, Amsterdam', 52.3721, 4.9087),
    S('gs_22', 'sun', '17:00', 'Cocktails im Hiding in Plain Sight', 'Plantage', 'Cocktail ca. 14–16 €', 'Schätzung', 'Preisgekrönte Bar hinter einer unscheinbaren Fassade, 2 Min. von De Druif. Sonntags evtl. zu, dann Flying Dutchmen Cocktails (Singel 460, täglich ab 17:00).', 'Hiding in Plain Sight, Rapenburg 18, Amsterdam', 52.3714, 4.9047),
    S('gs_23', 'sun', '18:30', 'Fähre nach Noord + Znacht im Skatecafé', 'Noord', 'Fähre gratis', 'GVB', 'Gratisfähre ab Centraal (Rückseite) nach Noord, ca. 15 Min. zu Fuss. Restaurant, Bar und Club mit Skate-Rampe, direkt neben Garage Noord.', 'Skatecafé, Gedempt Hamerkanaal 42, Amsterdam', 52.3848, 4.9150),
    S('gs_24', 'sun', '21:00', 'Absacker im murmur', 'Noord', 'bis 22:00 gratis, danach ca. 5 €', 'RA, Okt. 2026', 'Kleine Listening-Bar mit gutem Soundsystem und Wein. Ob am Sonntag offen ist, vorher checken. Sonst zurück und ein Bier im Jordaan.', 'murmur, Johan van Hasseltweg 39, Amsterdam', 52.3880, 4.9230),
    // Montag (st_18 Check-out bleibt)
    S('gs_30', 'mon', '10:45', 'Frühstück am Ten Katemarkt', 'Oud-West', 'Snacks ca. 3–8 €', 'Schätzung', 'Alltagsmarkt der Locals (Mo–Sa ab 09:00): frische Stroopwafels, Kibbeling, Käse. Die Foodhallen nebenan bewusst auslassen. Um 12:30 zurück zum Hotel.', 'Ten Katemarkt, Ten Katestraat, Amsterdam', 52.3672, 4.8655),
    { id: 'ck_12', type: 'check', text: 'Tickets kaufen: Lofi Fr (RA/Eventix) und RADION Sa (Shop)', done: false, order: 3 },
    { id: 'ck_13', type: 'check', text: 'Door 74 am Samstagmorgen per SMS reservieren', done: false, order: 4 },
    // Rotlicht: Stripclubs, Showbars, Clubs
    { id: 'ad_10', type: 'adult', kind: 'strip', name: 'La Nuit Nº64 (Gentlemen\'s Club)', areaLabel: 'De Pijp, Stadhouderskade', price: 'Eintritt 50 € p. P.', priceSrc: 'lanuit64.com', hours: 'Mi–Sa 21:00–05:00', desc: 'Lizenzierter Stripclub (früher Club BonTon). Dresscode: gepflegt, Männer mit Kragenhemd, keine Sportkleidung, keine Verkleidung. Ab 18 (Frauen ab 21), Ausweis nötig. Fotos verboten. Lapdance laut Guides ab ca. 20 €, Champagner ab ca. 50 €.', q: 'La Nuit 64, Stadhouderskade 64, Amsterdam', lat: 52.3583, lng: 4.8930, web: 'https://www.lanuit64.com/en' },
    { id: 'ad_11', type: 'adult', kind: 'strip', name: 'Bananenbar & Banana Club', areaLabel: 'De Wallen, Oudezijds Achterburgwal', price: 'Bar ca. 30–50 € inkl. Drinks, Club ca. 10 € + Getränkepflicht', priceSrc: 'Bewertungen 2025/2026', hours: 'So–Do 20–02, Fr–Sa 20–03', desc: 'Showbar mit Bühne (Bananenbar) und Pole-Stripclub (Banana Club). Achtung: Berichte über Verkaufsdruck mit Zusatzpaketen für 120–200 €, also Gesamtpreis vorher fragen und nichts unterschreiben.', q: 'Bananenbar, Oudezijds Achterburgwal 37, Amsterdam', lat: 52.3740, lng: 4.8987 },
    { id: 'ad_12', type: 'adult', kind: 'show', name: 'Moulin Rouge Amsterdam (Live-Show)', areaLabel: 'De Wallen', price: 'ca. 40–50 €', priceSrc: 'Ticket-Websites 2026', hours: 'ab 20:00 (Wochenende früher) bis ca. 02:00', desc: 'Erotiktheater, ca. 60 Min. mit 4 Acts. Nicht das Pariser Cabaret.', q: 'Moulin Rouge, Oudezijds Achterburgwal 5, Amsterdam', lat: 52.3757, lng: 4.8997 },
    { id: 'ad_13', type: 'adult', kind: 'show', name: 'Sex Palace (Peep-Show)', areaLabel: 'De Wallen', price: '2 € pro 2 Min.', priceSrc: 'Vice / Tour-Websites', hours: 'abends, Zeiten unbestätigt', desc: 'Laut Vice die letzte Peep-Show der Stadt, Münzbetrieb in Kabinen. Kurioser Kurzstopp.', q: 'Sex Palace Peep Show, Oudezijds Achterburgwal, Amsterdam', lat: 52.3735, lng: 4.8982 },
    { id: 'ad_14', type: 'adult', kind: 'bordell', name: 'Club Golden Key', areaLabel: 'Oud-West, Overtoom', price: 'ca. 50 € inkl. Eintritt (laut Guide)', priceSrc: 'toursinamsterdam.com 2026, nicht offiziell', hours: 'Mo–Sa 20:00–04:00', desc: 'Seit 1986 familiengeführter Seksclub mit Bar, nahe Vondelpark. Der einzige lizenzierte Club, der sich belastbar finden liess. Preise und Leistungen vorher an der Bar klären.', q: 'Club Golden Key, Overtoom 294, Amsterdam', lat: 52.3605, lng: 4.8690 },
    { id: 'ad_15', type: 'adult', kind: 'fenster', name: 'Fenster im Singel-Gebiet', areaLabel: 'Zwischen Singel und Spuistraat', price: 'Preis an der Tür vereinbaren', priceSrc: '', hours: 'abends', desc: 'Kleiner und ruhiger als De Wallen, kaum Touristengruppen. Gleiche Regeln: keine Fotos, Preis und Leistung vorher klar abmachen, bar zahlen.', q: 'Oude Nieuwstraat, Amsterdam', lat: 52.3768, lng: 4.8915 },
    { id: 'ad_16', type: 'adult', kind: 'info', name: 'Regeln & Abzocke im Rotlicht', areaLabel: 'De Wallen', price: '', priceSrc: '', hours: '', desc: 'Keine Fotos oder Videos von Sexarbeitenden (Handy kann weg sein). Preis und Leistung immer vorher abmachen, kein Nachverhandeln. In Showbars vor dem Bestellen den Gesamtpreis fragen. Auf der Strasse: Alkohol (ca. 150 € Busse) und Kiffen (ca. 100 €) verboten. Strassendealer verkaufen oft gefährliche Fälschungen (z. B. Heroin als Kokain), nie auf der Strasse kaufen. Ausweis immer dabei.', q: 'Oude Kerk, Oudekerksplein 23, Amsterdam', lat: 52.3742, lng: 4.8980 }
  ],
  patch: { ad_03: { price: 'ca. 60–65 € ohne Getränke', priceSrc: 'Ticket-Websites, März 2026', hours: 'So–Do 19–02, Fr–Sa 19–03', desc: 'Bekanntestes Erotiktheater von De Wallen, Live-Shows im Wechsel. Tickets laut mehreren Quellen derzeit nur an der Tür.' } }
};

// Jedes Foto ist ein eigener Nachtrag, damit später ergänzte Fotos automatisch ankommen.
const photoVersions = Object.fromEntries(Object.entries(photos).map(([id, p]) => ['photo-' + id, { patch: { [id]: p } }]));

module.exports = Object.assign({ 1: items, 2: budget, 3: v3, 4: v4, 6: v6, 7: v7, 8: v8, 9: v9, 10: v10, 11: v11 }, photoVersions);
