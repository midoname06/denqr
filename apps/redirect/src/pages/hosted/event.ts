import { LOCALE_INTL, traduttore, type Lingua } from '../../lingua.js';
import { esc, firma, hostedShell, hrefSicuro, ICONA } from './shared.js';

/**
 * Pagina dell'Evento dinamico: quando, dove, di cosa si tratta, e due modi
 * per metterlo in agenda (file .ics per Apple/Outlook, link per Google).
 */

interface EventoDati {
  title: string;
  start: string;
  end: string;
  place: string;
  description: string;
  url: string;
}

/* Fuso esplicito: su Railway il processo gira in UTC e senza `timeZone`
   un evento alle 18:30 verrebbe mostrato alle 16:30. Gli utenti sono
   italiani; se un giorno servirà, il fuso potrà entrare nel payload. */
const FUSO = 'Europe/Rome';
/* Formati delle date nella lingua della pagina. */
function formati(l: Lingua) {
  const loc = LOCALE_INTL[l];
  return {
    fmtData: new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: FUSO }),
    fmtOra: new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', timeZone: FUSO }),
    fmtMese: new Intl.DateTimeFormat(loc, { month: 'short', timeZone: FUSO }),
    fmtGiorno: new Intl.DateTimeFormat(loc, { day: 'numeric', timeZone: FUSO }),
  };
}

/** "20260915T180000Z" — il formato che Google Calendar vuole nell'URL. */
function toGoogleDate(v: Date): string {
  return v.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function eventPage(d: EventoDati, opzioni: { icsUrl: string }, l: Lingua = 'it'): string {
  const t = traduttore(l);
  const { fmtData, fmtOra, fmtMese, fmtGiorno } = formati(l);
  const inizio = new Date(d.start);
  const fine = d.end && !Number.isNaN(Date.parse(d.end)) ? new Date(d.end) : null;
  const stessoGiorno = fine ? fmtData.format(inizio) === fmtData.format(fine) : true;

  const quando = stessoGiorno
    ? `${fmtData.format(inizio)} · ${fmtOra.format(inizio)}${fine ? ` – ${fmtOra.format(fine)}` : ''}`
    : `${fmtData.format(inizio)}, ${fmtOra.format(inizio)} → ${fine ? `${fmtData.format(fine)}, ${fmtOra.format(fine)}` : ''}`;

  const google = new URL('https://calendar.google.com/calendar/render');
  google.searchParams.set('action', 'TEMPLATE');
  google.searchParams.set('text', d.title);
  google.searchParams.set('dates', `${toGoogleDate(inizio)}/${toGoogleDate(fine ?? new Date(inizio.getTime() + 3_600_000))}`);
  if (d.place) google.searchParams.set('location', d.place);
  if (d.description) google.searchParams.set('details', d.description);

  const giorno = fmtGiorno.format(inizio);
  const mese = fmtMese.format(inizio).replace('.', '');

  const body = `
  <article class="card">
    <div class="testata">
      <div class="data" aria-hidden="true"><span class="g">${giorno}</span><span class="m">${esc(mese)}</span></div>
      <h1>${esc(d.title)}</h1>
    </div>
    <div class="corpo">
      <ul class="righe">
        <li><span class="ic">${ICONA.clock}</span><span class="tx"><span class="lb">${esc(t('Quando'))}</span><span class="vl">${esc(quando)}</span></span></li>
        ${
          d.place
            ? `<li><a href="https://maps.google.com/?q=${encodeURIComponent(d.place)}" target="_blank" rel="noopener"><span class="ic">${ICONA.pin}</span><span class="tx"><span class="lb">${esc(t('Dove'))}</span><span class="vl">${esc(d.place)}</span></span></a></li>`
            : ''
        }
        ${
          d.url
            ? `<li><a href="${esc(hrefSicuro(d.url))}" target="_blank" rel="noopener"><span class="ic">${ICONA.globe}</span><span class="tx"><span class="lb">${esc(t('Maggiori informazioni'))}</span><span class="vl">${esc(d.url.replace(/^https?:\/\//, ''))}</span></span></a></li>`
            : ''
        }
      </ul>
      ${d.description ? `<p class="descr">${esc(d.description)}</p>` : ''}
      <a class="btn btn-primary" href="${esc(opzioni.icsUrl)}" download>${ICONA.calendar}<span>${esc(t('Aggiungi al calendario'))}</span></a>
      <a class="btn btn-outline" href="${esc(google.toString())}" target="_blank" rel="noopener">Google Calendar</a>
    </div>
  </article>
  ${firma('chiaro')}`;

  const css = `
    .card { background:#fff; border-radius:22px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.35); }
    .testata { display:flex; align-items:center; gap:16px; padding:22px; background:#0C1B29; color:#fff; }
    .data { display:flex; flex-direction:column; align-items:center; justify-content:center; width:62px; height:66px; border-radius:14px; background:#FDB312; color:#0C1B29; flex:none; }
    .data .g { font-size:26px; font-weight:900; line-height:1; }
    .data .m { font-size:11px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; margin-top:3px; }
    h1 { margin:0; font-size:21px; font-weight:800; line-height:1.2; letter-spacing:-.01em; text-wrap:balance; }
    .corpo { padding:18px 22px 22px; display:flex; flex-direction:column; gap:10px; }
    .righe { list-style:none; margin:0; padding:0; display:grid; gap:9px; }
    .righe li > a, .righe li { display:flex; align-items:center; gap:12px; text-decoration:none; color:inherit; }
    .righe li { background:#F6F8FB; border-radius:12px; padding:11px 13px; }
    .righe li:has(> a) { padding:0; }
    .righe li > a { width:100%; padding:11px 13px; border-radius:12px; }
    .righe li > a:active { background:#EEF2F7; }
    .ic { display:flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:999px; background:#fff; color:#3D5DF9; flex:none; }
    .ic svg { width:17px; height:17px; }
    .tx { min-width:0; display:flex; flex-direction:column; }
    .lb { font-size:11.5px; color:#94A3B8; line-height:1.3; }
    .vl { font-size:15px; font-weight:600; color:#0C1B29; line-height:1.35; }
    .descr { margin:6px 0 0; font-size:15px; line-height:1.55; color:#64748B; white-space:pre-line; }
    .btn { margin-top:6px; } .btn + .btn { margin-top:0; }
  `;

  return hostedShell({
    lingua: l,
    title: d.title,
    description: `${quando}${d.place ? ` · ${d.place}` : ''}`,
    css,
    body,
  });
}
