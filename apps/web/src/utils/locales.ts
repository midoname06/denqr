/**
 * Elenchi di paesi e lingue per i menu dello Smart URL.
 *
 * Solo i codici stanno qui: i nomi li produce `Intl.DisplayNames` nella
 * lingua del sito, così non teniamo in casa 250 traduzioni da aggiornare a
 * mano — e i codici sono esattamente quelli che il motore di regole
 * confronta (`country` ISO-3166-1 alpha-2, `language` ISO-639-1).
 */

const CODICI_PAESE = [
  'AD','AE','AF','AG','AL','AM','AO','AR','AT','AU','AZ','BA','BB','BD','BE','BF','BG','BH','BI',
  'BJ','BN','BO','BR','BS','BT','BW','BY','BZ','CA','CD','CF','CG','CH','CI','CL','CM','CN','CO',
  'CR','CU','CV','CY','CZ','DE','DJ','DK','DM','DO','DZ','EC','EE','EG','ER','ES','ET','FI','FJ',
  'FR','GA','GB','GD','GE','GH','GM','GN','GQ','GR','GT','GW','GY','HN','HR','HT','HU','ID','IE',
  'IL','IN','IQ','IR','IS','IT','JM','JO','JP','KE','KG','KH','KI','KM','KN','KP','KR','KW','KZ',
  'LA','LB','LC','LI','LK','LR','LS','LT','LU','LV','LY','MA','MC','MD','ME','MG','MH','MK','ML',
  'MM','MN','MR','MT','MU','MV','MW','MX','MY','MZ','NA','NE','NG','NI','NL','NO','NP','NR','NZ',
  'OM','PA','PE','PG','PH','PK','PL','PT','PW','PY','QA','RO','RS','RU','RW','SA','SB','SC','SD',
  'SE','SG','SI','SK','SL','SM','SN','SO','SR','SS','ST','SV','SY','SZ','TD','TG','TH','TJ','TL',
  'TM','TN','TO','TR','TT','TV','TW','TZ','UA','UG','US','UY','UZ','VA','VC','VE','VN','VU','WS',
  'YE','ZA','ZM','ZW',
];

const CODICI_LINGUA = [
  'ar','bg','bn','cs','da','de','el','en','es','et','fa','fi','fr','he','hi','hr','hu','id','it',
  'ja','ko','lt','lv','ms','nl','no','pl','pt','ro','ru','sk','sl','sr','sv','th','tr','uk','ur',
  'vi','zh',
];

function nomi(tipo: 'region' | 'language', codici: string[]): { value: string; label: string }[] {
  let display: Intl.DisplayNames | null = null;
  try {
    display = new Intl.DisplayNames(['it'], { type: tipo });
  } catch {
    display = null; // ambienti senza ICU completo: restano i codici
  }

  return codici
    .map((code) => ({ value: code, label: display?.of(code) ?? code }))
    .sort((a, b) => a.label.localeCompare(b.label, 'it'));
}

/** Paesi in italiano, ordinati per nome. Il valore resta il codice ISO. */
export const OPZIONI_PAESE = nomi('region', CODICI_PAESE);

/** Lingue in italiano, ordinate per nome. Il valore resta il codice ISO. */
export const OPZIONI_LINGUA = nomi('language', CODICI_LINGUA);

/**
 * Fusi orari offerti per le regole a fascia oraria.
 *
 * `supportedValuesOf` li elenca tutti quando c'è (Node 18+/browser
 * moderni); altrimenti si ripiega su una manciata di fusi comuni, così il
 * menu non resta mai vuoto.
 */
export const OPZIONI_FUSO: { value: string; label: string }[] = (() => {
  const fallback = [
    'Europe/Rome','Europe/London','Europe/Madrid','Europe/Berlin','Europe/Paris',
    'America/New_York','America/Chicago','America/Los_Angeles','America/Sao_Paulo',
    'Asia/Dubai','Asia/Shanghai','Asia/Tokyo','Australia/Sydney','UTC',
  ];
  const tutti =
    typeof Intl.supportedValuesOf === 'function'
      ? (Intl.supportedValuesOf('timeZone') as string[])
      : fallback;
  return tutti.map((tz) => ({ value: tz, label: tz.replace(/_/g, ' ') }));
})();

/** Fuso del browser, come preselezione ragionevole. */
export function fusoDelBrowser(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}
