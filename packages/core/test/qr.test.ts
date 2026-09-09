import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import {
  DEFAULT_DESIGN,
  buildMatrix,
  encodeQrContent,
  getPlugin,
  parseDesign,
  parsePayload,
  renderSvg,
  resolveDestination,
  validateDesign,
  matchRule,
  Entitlements,
  AppError,
  QR_TYPES,
  patternStyles,
} from '../src/index.js';

const ctx = { appUrl: 'https://app.local', shortCode: 'AbCd12x' };

describe('encoding dei payload', () => {
  it('URL: normalizza il dominio senza schema', () => {
    expect(encodeQrContent({ typeId: 'url', mode: 'static', payload: { url: 'esempio.it' } }))
      .toBe('https://esempio.it');
  });

  it('WiFi: produce il formato WIFI: dello standard', () => {
    const out = encodeQrContent({
      typeId: 'wifi',
      mode: 'static',
      payload: { ssid: 'Ufficio;1', security: 'wpa', password: 'segreto', hidden: true },
    });
    expect(out).toBe('WIFI:T:WPA;S:Ufficio\\;1;P:segreto;H:true;;');
  });

  it('vCard: genera una vCard 3.0 valida', () => {
    const out = encodeQrContent({
      typeId: 'vcard',
      mode: 'static',
      payload: { firstName: 'Mario', lastName: 'Rossi', company: 'ACME', email: 'm@r.it' },
    });
    expect(out).toContain('BEGIN:VCARD');
    expect(out).toContain('VERSION:3.0');
    expect(out).toContain('FN:Mario Rossi');
    expect(out).toContain('EMAIL;TYPE=INTERNET:m@r.it');
    expect(out.trimEnd().endsWith('END:VCARD')).toBe(true);
  });

  it('WhatsApp: costruisce il link wa.me con il messaggio', () => {
    expect(
      encodeQrContent({
        typeId: 'whatsapp',
        mode: 'static',
        payload: { phone: '+39 331 123 4567', message: 'Ciao!' },
      }),
    ).toBe('https://wa.me/393311234567?text=Ciao!');
  });

  it('email: costruisce il mailto con oggetto e corpo', () => {
    const out = encodeQrContent({
      typeId: 'email',
      mode: 'static',
      payload: { to: 'a@b.it', subject: 'Ciao', body: 'Testo' },
    });
    expect(out.startsWith('mailto:a@b.it?')).toBe(true);
    expect(out).toContain('subject=Ciao');
  });

  it('email: gli spazi diventano %20, mai +', () => {
    // Con `URLSearchParams` lo spazio diventa `+`, che in un mailto NON è uno
    // spazio: i client di posta lo mostrano tale e quale e l'utente riceve il
    // messaggio pieno di `+`. Il test di sopra non lo vedeva perché usava
    // parole singole.
    const out = encodeQrContent({
      typeId: 'email',
      mode: 'static',
      payload: { to: 'a@b.it', subject: 'Richiesta preventivo', body: 'Buongiorno a tutti' },
    });
    expect(out).toContain('subject=Richiesta%20preventivo');
    expect(out).toContain('body=Buongiorno%20a%20tutti');
    expect(out).not.toContain('+');
  });

  it('bitcoin: anche l’etichetta usa %20', () => {
    const out = encodeQrContent({
      typeId: 'bitcoin',
      mode: 'static',
      payload: { address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', label: 'Caffe da asporto' },
    });
    expect(out).toContain('label=Caffe%20da%20asporto');
    expect(out).not.toContain('+');
  });

  it('dinamico: codifica sempre l’URL corto, non la destinazione', () => {
    const out = encodeQrContent({
      typeId: 'vcard',
      mode: 'dynamic',
      payload: { firstName: 'Mario', lastName: 'Rossi' },
      shortCode: 'AbCd12x',
      redirectBaseUrl: 'https://qrv.it/',
    });
    expect(out).toBe('https://qrv.it/AbCd12x');
  });

  it('rifiuta un payload non valido', () => {
    expect(() => parsePayload('email', { to: 'non-una-email' })).toThrow(AppError);
  });

  it('rifiuta il modo non supportato dal tipo', () => {
    expect(() => encodeQrContent({ typeId: 'linkinbio', mode: 'static', payload: {} }))
      .toThrow(/solo in versione dinamica/);
  });

  it('i tipi con pagina ospitata non hanno una destinazione diretta', () => {
    expect(resolveDestination('vcard', { firstName: 'A', lastName: 'B' }, ctx)).toBeNull();
    expect(resolveDestination('url', { url: 'https://x.it' }, ctx)).toBe('https://x.it');
  });
});

describe('matrice QR', () => {
  it('è realmente decodificabile: coincide con la libreria di riferimento', () => {
    const payload = 'https://denqr.it/AbCd12x';
    const mine = buildMatrix(payload, 'medium');
    const reference = QRCode.create(payload, { errorCorrectionLevel: 'M' });

    expect(mine.size).toBe(reference.modules.size);
    for (let r = 0; r < mine.size; r++) {
      for (let c = 0; c < mine.size; c++) {
        expect(mine.cells[r]![c]).toBe(Boolean(reference.modules.data[r * mine.size + c]));
      }
    }
  });

  it('cresce con la lunghezza del contenuto', () => {
    const corto = buildMatrix('ciao');
    const lungo = buildMatrix('x'.repeat(600));
    expect(lungo.size).toBeGreaterThan(corto.size);
  });

  it('rifiuta un payload vuoto', () => {
    expect(() => buildMatrix('')).toThrow();
  });
});

describe('renderer SVG', () => {
  const matrix = buildMatrix('https://denqr.it/test');

  it('è deterministico: stesso input, stesso output', () => {
    const a = renderSvg(matrix, DEFAULT_DESIGN, { idPrefix: 'x' });
    const b = renderSvg(matrix, DEFAULT_DESIGN, { idPrefix: 'x' });
    expect(a).toBe(b);
  });

  it('produce un SVG ben formato', () => {
    const svg = renderSvg(matrix, DEFAULT_DESIGN, { idPrefix: 'x' });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('viewBox');
  });

  it('applica il gradiente quando richiesto', () => {
    const svg = renderSvg(matrix, parseDesign({ gradient: '#FD292C' }), { idPrefix: 'g' });
    expect(svg).toContain('linearGradient id="g-grad"');
    expect(svg).toContain('url(#g-grad)');
  });

  it('lascia spazio al logo senza disegnare i moduli sottostanti', () => {
    const senza = renderSvg(matrix, DEFAULT_DESIGN, { idPrefix: 'a' });
    const con = renderSvg(matrix, parseDesign({ logo: 'https://x.it/l.png', logoSize: 0.25 }), { idPrefix: 'a' });
    expect(con).toContain('<image');
    expect(count(con, '<rect')).toBeLessThan(count(senza, '<rect') + 2);
  });

  it('disegna ogni stile di pattern, e ognuno in modo diverso dagli altri', () => {
    const perStile = new Map<string, string>();

    for (const pattern of patternStyles) {
      const svg = renderSvg(matrix, parseDesign({ pattern }), { idPrefix: 'p' });
      expect(svg.startsWith('<svg'), pattern).toBe(true);
      expect(svg.endsWith('</svg>'), pattern).toBe(true);
      // Nessun `NaN`/`undefined` finito dentro un attributo di coordinata.
      expect(svg, pattern).not.toMatch(/NaN|undefined/);
      // Deve aver disegnato dei moduli, non solo lo sfondo.
      expect(count(svg, '<rect') + count(svg, '<circle') + count(svg, '<path'), pattern)
        .toBeGreaterThan(10);
      perStile.set(pattern, svg);
    }

    // Due stili diversi non possono produrre lo stesso disegno.
    expect(new Set(perStile.values()).size).toBe(patternStyles.length);
  });
});

describe('validazione del design', () => {
  it('promuove il design predefinito', () => {
    const res = validateDesign(DEFAULT_DESIGN, buildMatrix('https://x.it'));
    expect(res.ok).toBe(true);
    expect(res.contrastRatio).toBeGreaterThan(4);
  });

  it('blocca un contrasto insufficiente', () => {
    const res = validateDesign(parseDesign({ foreground: '#EEEEEE', background: '#FFFFFF' }));
    expect(res.ok).toBe(false);
    expect(res.issues.some((i) => i.code === 'CONTRAST_TOO_LOW')).toBe(true);
  });

  it('segnala i colori invertiti', () => {
    const res = validateDesign(parseDesign({ foreground: '#FFFFFF', background: '#0C1B29' }));
    expect(res.issues.some((i) => i.code === 'INVERTED_COLORS')).toBe(true);
  });

  it('blocca la quiet zone assente', () => {
    const res = validateDesign(parseDesign({ margin: 0 }));
    expect(res.ok).toBe(false);
  });

  it('con un logo alza da sola la correzione d’errore ad alta', () => {
    // Con "medium" il codice esportato non si decodifica: il logo cancella
    // moduli che la correzione non riesce a recuperare. `parseDesign` alza
    // il livello da sé, così quel file non può nemmeno essere prodotto.
    expect(parseDesign({ logo: 'x', errorCorrection: 'low' }).errorCorrection).toBe('high');
    expect(parseDesign({ logo: 'x', errorCorrection: 'medium' }).errorCorrection).toBe('high');
    expect(parseDesign({ logo: null, errorCorrection: 'medium' }).errorCorrection).toBe('medium');
  });

  it('segnala un logo troppo grande per la correzione d’errore', () => {
    // Design costruito a mano, senza passare da `parseDesign`: la regola deve
    // continuare a valere per chi arriva da un'altra strada (es. l'API).
    const design = { ...parseDesign({ logo: 'x', logoSize: 0.34 }), errorCorrection: 'low' as const };
    const res = validateDesign(design);
    expect(res.issues.some((i) => i.code === 'LOGO_TOO_LARGE')).toBe(true);
  });
});

describe('rules engine', () => {
  const rules = [
    { priority: 0, match: 'all' as const, conditions: [{ field: 'os' as const, operator: 'eq' as const, value: 'iOS' }], payload: { url: 'https://apps.apple.com' } },
    { priority: 1, match: 'all' as const, conditions: [{ field: 'country' as const, operator: 'in' as const, value: ['IT', 'CH'] }], payload: { url: 'https://esempio.it/it' } },
    { priority: 2, match: 'all' as const, conditions: [{ field: 'time' as const, operator: 'gte' as const, value: '18:00' }], payload: { url: 'https://esempio.it/sera' } },
  ];

  it('sceglie la regola a priorità più alta che corrisponde', () => {
    expect(matchRule(rules, { os: 'iOS', country: 'IT' })?.payload).toEqual({ url: 'https://apps.apple.com' });
  });

  it('ricade sulla regola successiva', () => {
    expect(matchRule(rules, { os: 'Android', country: 'CH' })?.payload).toEqual({ url: 'https://esempio.it/it' });
  });

  it('confronta gli orari', () => {
    const evening = new Date('2026-09-02T19:30:00Z');
    expect(matchRule(rules, { os: 'Android', country: 'DE', now: evening })?.payload)
      .toEqual({ url: 'https://esempio.it/sera' });
  });

  it('restituisce null quando nessuna regola corrisponde', () => {
    const morning = new Date('2026-09-02T09:00:00Z');
    expect(matchRule(rules, { os: 'Android', country: 'DE', now: morning })).toBeNull();
  });

  it('la lingua ignora la variante regionale', () => {
    const rule = [{ priority: 0, match: 'all' as const, conditions: [{ field: 'language' as const, operator: 'eq' as const, value: 'it' }], payload: {} }];
    expect(matchRule(rule, { language: 'it-IT' })).not.toBeNull();
    expect(matchRule(rule, { language: 'en-US' })).toBeNull();
  });

  /* Stesso istante, due fusi: senza `timezone` la fascia oraria vorrebbe
     dire "ore del server", che non è quasi mai quello di chi crea il QR. */
  it('legge la fascia oraria nel fuso della regola', () => {
    const istante = new Date('2026-09-02T05:30:00Z'); // 05:30 UTC · 07:30 a Roma
    const mattina = (timezone: string) => [
      {
        priority: 0,
        match: 'all' as const,
        timezone,
        conditions: [
          { field: 'time' as const, operator: 'between' as const, value: ['06:00', '12:00'] },
        ],
        payload: { url: 'https://esempio.it/colazione' },
      },
    ];

    expect(matchRule(mattina('Europe/Rome'), { now: istante })?.payload).toEqual({
      url: 'https://esempio.it/colazione',
    });
    expect(matchRule(mattina('UTC'), { now: istante })).toBeNull();
  });

  describe('geo-fencing', () => {
    /* Duomo di Milano, raggio 500 m. */
    const duomo = [
      {
        priority: 0,
        match: 'all' as const,
        conditions: [
          { field: 'geo' as const, operator: 'within' as const, value: [45.4642, 9.19, 500] },
        ],
        payload: { url: 'https://esempio.it/duomo' },
      },
    ];

    it('corrisponde dentro al raggio', () => {
      // ~150 m dal centro
      expect(matchRule(duomo, { latitude: 45.4655, longitude: 9.19 })?.payload).toEqual({
        url: 'https://esempio.it/duomo',
      });
    });

    it('non corrisponde fuori dal raggio', () => {
      // Stazione Centrale, ~2 km
      expect(matchRule(duomo, { latitude: 45.4857, longitude: 9.2042 })).toBeNull();
    });

    it('senza coordinate non corrisponde, invece di indovinare', () => {
      expect(matchRule(duomo, { country: 'IT' })).toBeNull();
    });
  });
});

describe('entitlements', () => {
  const free = Entitlements.from({
    planCode: 'free',
    planName: 'Free',
    features: {
      dynamic_qr_limit: 3, static_qr_limit: null, scans_per_dynamic_qr: 500,
      analytics_retention_days: 30, download_formats: ['png', 'svg'],
      folders: false, templates: false, bulk: false, api: false,
      password_protection: false, expiration: false, smart_url: false, utm: false,
      geofencing: false, white_label: false, custom_domain: false, integrations: false,
      scan_alerts: false, sso_ready: false, team_seats: 1, storage_bytes: 0,
      file_upload_max_bytes: 0, bulk_batch_limit: 0, api_rate_limit_per_min: 0,
    },
    usage: { dynamic_qr_limit: 3 },
  });

  it('blocca oltre la quota', () => {
    expect(() => free.assertQuota('dynamic_qr_limit')).toThrow(/limite di 3/);
  });

  it('espone lo stato della quota', () => {
    expect(free.quota('dynamic_qr_limit')).toMatchObject({ limit: 3, used: 3, remaining: 0, exceeded: true });
  });

  it('blocca le funzioni non incluse', () => {
    expect(() => free.assertFeature('password_protection')).toThrow(/non include/);
  });

  it('blocca i formati non inclusi', () => {
    expect(() => free.assertFormat('pdf')).toThrow(/PDF/);
    expect(() => free.assertFormat('png')).not.toThrow();
  });

  it('tratta null come illimitato', () => {
    expect(free.quota('static_qr_limit').exceeded).toBe(false);
  });
});

describe('registry', () => {
  it('espone tutti i tipi con slug univoci', () => {
    const slugs = QR_TYPES.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('trova i plugin per id e per slug', () => {
    expect(getPlugin('url').slug).toBe('sito-web');
    expect(getPlugin('sito-web').id).toBe('url');
  });
});

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}
