/**
 * Regioni e città offerte a menu nelle regole Smart URL "Posizione".
 *
 * I valori sono i nomi **inglesi** usati dal GeoIP (DB-IP Lite espone solo
 * `names.en`): è quello che il motore confronta a ogni scansione. Le
 * etichette sono in italiano. Per le regioni italiane si salva anche il
 * nome italiano come alias, così la regola regge a un cambio di database.
 */
export interface OpzioneGeo {
  /** Nome inglese (quello confrontato dal motore). */
  value: string;
  label: string;
  /** Altri nomi con cui il GeoIP potrebbe chiamare lo stesso posto. */
  alias?: string[];
}

export const REGIONI: Record<string, OpzioneGeo[]> = {
  IT: [
    { value: 'Abruzzo', label: 'Abruzzo' },
    { value: 'Aosta Valley', label: 'Valle d’Aosta', alias: ["Valle d'Aosta", 'Aosta'] },
    { value: 'Apulia', label: 'Puglia', alias: ['Puglia'] },
    { value: 'Basilicata', label: 'Basilicata' },
    { value: 'Calabria', label: 'Calabria' },
    { value: 'Campania', label: 'Campania' },
    { value: 'Emilia-Romagna', label: 'Emilia-Romagna' },
    { value: 'Friuli Venezia Giulia', label: 'Friuli-Venezia Giulia', alias: ['Friuli-Venezia Giulia'] },
    { value: 'Lazio', label: 'Lazio', alias: ['Latium'] },
    { value: 'Liguria', label: 'Liguria' },
    { value: 'Lombardy', label: 'Lombardia', alias: ['Lombardia'] },
    { value: 'Marche', label: 'Marche', alias: ['The Marches'] },
    { value: 'Molise', label: 'Molise' },
    { value: 'Piedmont', label: 'Piemonte', alias: ['Piemonte'] },
    { value: 'Sardinia', label: 'Sardegna', alias: ['Sardegna'] },
    { value: 'Sicily', label: 'Sicilia', alias: ['Sicilia'] },
    { value: 'Trentino-Alto Adige', label: 'Trentino-Alto Adige', alias: ['Trentino-South Tyrol', 'Trentino-Alto Adige/Südtirol'] },
    { value: 'Tuscany', label: 'Toscana', alias: ['Toscana'] },
    { value: 'Umbria', label: 'Umbria' },
    { value: 'Veneto', label: 'Veneto' },
  ],
  FR: [
    'Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Brittany', 'Centre-Val de Loire', 'Corsica',
    'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandy', 'Nouvelle-Aquitaine', 'Occitanie',
    'Pays de la Loire', "Provence-Alpes-Côte d'Azur",
  ].map((v) => ({ value: v, label: v })),
  DE: [
    'Baden-Württemberg', 'Bavaria', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hesse', 'Lower Saxony',
    'Mecklenburg-Vorpommern', 'North Rhine-Westphalia', 'Rhineland-Palatinate', 'Saarland', 'Saxony',
    'Saxony-Anhalt', 'Schleswig-Holstein', 'Thuringia',
  ].map((v) => ({ value: v, label: v })),
  ES: [
    'Andalusia', 'Aragon', 'Asturias', 'Balearic Islands', 'Basque Country', 'Canary Islands', 'Cantabria',
    'Castile and León', 'Castille-La Mancha', 'Catalonia', 'Extremadura', 'Galicia', 'La Rioja', 'Madrid',
    'Murcia', 'Navarre', 'Valencia',
  ].map((v) => ({ value: v, label: v })),
  CH: [
    'Aargau', 'Basel-City', 'Bern', 'Fribourg', 'Geneva', 'Grisons', 'Lucerne', 'Neuchâtel', 'St. Gallen',
    'Ticino', 'Valais', 'Vaud', 'Zug', 'Zurich',
  ].map((v) => ({ value: v, label: v })),
  GB: ['England', 'Scotland', 'Wales', 'Northern Ireland'].map((v) => ({ value: v, label: v })),
  US: [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida',
    'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine',
    'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska',
    'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
    'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas',
    'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
  ].map((v) => ({ value: v, label: v })),
};

/** Città principali per paese: suggerite a menu, ma resta possibile scriverne un'altra. */
export const CITTA: Record<string, string[]> = {
  IT: [
    'Agrigento', 'Alessandria', 'Ancona', 'Aosta', 'Arezzo', 'Ascoli Piceno', 'Asti', 'Avellino', 'Bari',
    'Barletta', 'Belluno', 'Benevento', 'Bergamo', 'Biella', 'Bologna', 'Bolzano', 'Brescia', 'Brindisi',
    'Cagliari', 'Caltanissetta', 'Campobasso', 'Caserta', 'Catania', 'Catanzaro', 'Chieti', 'Como', 'Cosenza',
    'Cremona', 'Crotone', 'Cuneo', 'Enna', 'Fermo', 'Ferrara', 'Florence', 'Foggia', 'Forlì', 'Frosinone',
    'Genoa', 'Gorizia', 'Grosseto', 'Imperia', 'Isernia', "L'Aquila", 'La Spezia', 'Latina', 'Lecce', 'Lecco',
    'Livorno', 'Lodi', 'Lucca', 'Macerata', 'Mantua', 'Massa', 'Matera', 'Messina', 'Milan', 'Modena', 'Monza',
    'Naples', 'Novara', 'Nuoro', 'Oristano', 'Padua', 'Palermo', 'Parma', 'Pavia', 'Perugia', 'Pesaro',
    'Pescara', 'Piacenza', 'Pisa', 'Pistoia', 'Pordenone', 'Potenza', 'Prato', 'Ragusa', 'Ravenna',
    'Reggio Calabria', 'Reggio Emilia', 'Rieti', 'Rimini', 'Rome', 'Rovigo', 'Salerno', 'Sassari', 'Savona',
    'Siena', 'Sondrio', 'Syracuse', 'Taranto', 'Teramo', 'Terni', 'Trapani', 'Trento', 'Treviso', 'Trieste',
    'Turin', 'Udine', 'Varese', 'Venice', 'Verbania', 'Vercelli', 'Verona', 'Vibo Valentia', 'Vicenza', 'Viterbo',
  ],
  FR: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Montpellier', 'Strasbourg', 'Bordeaux', 'Lille', 'Rennes', 'Reims', 'Toulon', 'Grenoble', 'Dijon'],
  DE: ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt am Main', 'Stuttgart', 'Düsseldorf', 'Leipzig', 'Dortmund', 'Essen', 'Bremen', 'Dresden', 'Hanover', 'Nuremberg'],
  ES: ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Zaragoza', 'Málaga', 'Murcia', 'Palma', 'Las Palmas de Gran Canaria', 'Bilbao', 'Alicante', 'Córdoba', 'Valladolid'],
  GB: ['London', 'Birmingham', 'Manchester', 'Glasgow', 'Liverpool', 'Leeds', 'Edinburgh', 'Bristol', 'Sheffield', 'Cardiff', 'Belfast', 'Newcastle upon Tyne'],
  CH: ['Zurich', 'Geneva', 'Basel', 'Lausanne', 'Bern', 'Winterthur', 'Lucerne', 'Lugano', 'St. Gallen'],
  AT: ['Vienna', 'Graz', 'Linz', 'Salzburg', 'Innsbruck', 'Klagenfurt'],
  NL: ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht', 'Eindhoven', 'Groningen'],
  BE: ['Brussels', 'Antwerp', 'Ghent', 'Charleroi', 'Liège', 'Bruges'],
  PT: ['Lisbon', 'Porto', 'Braga', 'Coimbra', 'Faro', 'Funchal'],
  US: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Miami', 'Seattle', 'Boston', 'Las Vegas', 'San Francisco', 'Washington'],
};

/** Nomi (inglese + alias) con cui una regione può comparire nel GeoIP. */
export function nomiRegione(paese: string, valore: string): string[] {
  const trovata = (REGIONI[paese] ?? []).find((r) => r.value === valore);
  return trovata ? [trovata.value, ...(trovata.alias ?? [])] : [valore];
}
