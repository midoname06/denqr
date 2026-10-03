/**
 * Colori dei grafici (torte, legende) nel design system: verde scuro, lime e
 * neutri caldi. Una torta ha bisogno di più tinte distinguibili, ma restano
 * tutte nella famiglia del brand invece di oro, indaco, viola e verde
 * scollegati. Ordinate per contrasto tra vicini.
 */
export const CHART_COLORS = ['#163300', '#9FE870', '#6B6E69', '#4E7A2F', '#D9DCD5'] as const;

/** Dispositivi: il mobile (la gran parte delle scansioni) prende il lime. */
export const DEVICE_COLORS: Record<string, string> = {
  mobile: '#9FE870',
  desktop: '#163300',
  tablet: '#6B6E69',
};

/** Voce senza tipo riconosciuto. */
export const CHART_FALLBACK = '#D9DCD5';
