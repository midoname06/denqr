import { LegalPage } from '@/components/legal/LegalPage';
import { PreferenzeCookieLink } from '@/components/site/CookieBanner';
import { PrivacyEn } from '@/content/legal/privacy.en';
import { PrivacyEs } from '@/content/legal/privacy.es';
import { PrivacyFr } from '@/content/legal/privacy.fr';
import { PrivacyDe } from '@/content/legal/privacy.de';
import { PrivacyPt } from '@/content/legal/privacy.pt';
import type { Lingua } from '@/i18n/lingue';

const ALTRE_LINGUE = {
  en: { eyebrow: 'Notice', title: 'Privacy Policy', subtitle: 'Last updated: 20 October 2026', Corpo: PrivacyEn },
  es: { eyebrow: 'Información', title: 'Política de privacidad', subtitle: 'Última actualización: 20 de octubre de 2026', Corpo: PrivacyEs },
  fr: { eyebrow: 'Information', title: 'Politique de confidentialité', subtitle: 'Dernière mise à jour : 20 octobre 2026', Corpo: PrivacyFr },
  de: { eyebrow: 'Information', title: 'Datenschutzerklärung', subtitle: 'Zuletzt aktualisiert: 20. Oktober 2026', Corpo: PrivacyDe },
  pt: { eyebrow: 'Aviso', title: 'Política de privacidade', subtitle: 'Última atualização: 20 de outubro de 2026', Corpo: PrivacyPt },
} as const;

/** Informativa privacy (GDPR, art. 13). Italiano qui sotto; le altre lingue in `content/legal`. */
export function PrivacyPage({ lingua = 'it' }: { lingua?: Lingua }) {
  const altra = lingua === 'it' ? null : ALTRE_LINGUE[lingua];
  if (altra) {
    const { Corpo, ...testata } = altra;
    return (
      <LegalPage {...testata} updated="20 ottobre 2026">
        <Corpo />
      </LegalPage>
    );
  }
  return (
    <LegalPage eyebrow="Informativa" title="Privacy Policy" updated="20 ottobre 2026">
      <p>
        Questa informativa descrive come <strong>DenQr</strong> (di seguito «noi») raccoglie e
        tratta i dati personali di chi visita il sito <a href="https://denqr.com">denqr.com</a>,
        crea un account o scansiona un QR Code generato con il servizio. È resa ai sensi del
        Regolamento (UE) 2016/679 («GDPR»).
      </p>

      <h2>1. Titolare del trattamento</h2>
      <p>
        Il titolare è DenQr. Per qualsiasi richiesta relativa ai tuoi dati puoi scrivere a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> oppure a{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
      </p>

      <h2>2. Quali dati raccogliamo</h2>
      <h3>Se crei un account</h3>
      <ul>
        <li>Nome, indirizzo email e password (conservata solo in forma cifrata, mai in chiaro).</li>
        <li>
          Se accedi con Google: nome, email, immagine del profilo e un identificativo tecnico
          fornito da Google. Non riceviamo la tua password Google e non possiamo accedere ai tuoi
          dati Google oltre a questi.
        </li>
        <li>Indirizzo IP e tipo di browser al momento dell’accesso, per la sicurezza dell’account.</li>
        <li>Contenuti che inserisci nei QR Code (link, testi, file caricati, contatti di una vCard).</li>
        <li>Dati di fatturazione, se sottoscrivi un piano a pagamento.</li>
      </ul>
      <h3>Se scansioni un QR Code dinamico</h3>
      <ul>
        <li>
          Data e ora della scansione, paese e città approssimativi (ricavati dall’IP), tipo di
          dispositivo, sistema operativo e browser. L’indirizzo IP completo{' '}
          <strong>non viene conservato</strong>. La geolocalizzazione approssimativa usa il
          database{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licenza CC BY 4.0), consultato localmente: l’IP non viene inviato a DB-IP.
        </li>
      </ul>
      <h3>Se ci scrivi o ti iscrivi alla newsletter</h3>
      <ul>
        <li>Nome, email, telefono (se lo indichi) e il contenuto del messaggio.</li>
        <li>Per la newsletter: indirizzo email, data di iscrizione e IP come prova del consenso.</li>
      </ul>

      <h2>3. Perché li trattiamo</h2>
      <ul>
        <li>
          <strong>Per erogare il servizio</strong> (base giuridica: esecuzione del contratto): creare
          e gestire il tuo account, generare e far funzionare i QR Code, mostrarti le statistiche.
        </li>
        <li>
          <strong>Per la sicurezza</strong> (legittimo interesse): prevenire abusi, accessi non
          autorizzati e frodi.
        </li>
        <li>
          <strong>Per comunicazioni di servizio</strong> (esecuzione del contratto): conferma
          dell’email, reimpostazione password, avvisi sull’account.
        </li>
        <li>
          <strong>Per la newsletter</strong> (consenso): solo se ti iscrivi, e puoi annullare
          l’iscrizione in ogni momento dal link presente in ogni email.
        </li>
        <li>
          <strong>Per obblighi di legge</strong>: conservazione dei documenti fiscali.
        </li>
      </ul>

      <h2>4. Chi tratta i dati per nostro conto</h2>
      <p>
        Ci affidiamo a fornitori che agiscono come responsabili del trattamento, tutti vincolati
        da contratto e conformi al GDPR:
      </p>
      <ul>
        <li><strong>Railway</strong> — hosting dell’applicazione e del database.</li>
        <li><strong>Cloudflare</strong> — rete di distribuzione, protezione del sito, archiviazione dei file caricati e inoltro della posta.</li>
        <li><strong>Resend</strong> — invio delle email di servizio e della newsletter.</li>
        <li><strong>Google</strong> — solo se scegli di accedere con il tuo account Google.</li>
        <li><strong>Stripe</strong> — gestione dei pagamenti; i dati della carta sono trattati esclusivamente da Stripe e non passano mai dai nostri server.</li>
      </ul>
      <p>
        Alcuni di questi fornitori possono trattare dati al di fuori dell’Unione Europea, sulla base
        delle clausole contrattuali standard approvate dalla Commissione Europea.
      </p>

      <h2>5. Per quanto tempo li conserviamo</h2>
      <ul>
        <li>Dati dell’account: finché l’account esiste, poi cancellati entro 30 giorni dalla sua eliminazione.</li>
        <li>Statistiche di scansione: finché esiste il QR Code a cui si riferiscono.</li>
        <li>Messaggi dal modulo contatti: 24 mesi.</li>
        <li>Iscrizione alla newsletter: fino alla disiscrizione.</li>
        <li>Documenti fiscali: 10 anni, come previsto dalla legge.</li>
      </ul>

      <h2>6. I tuoi diritti</h2>
      <p>
        Puoi in qualsiasi momento chiedere l’accesso ai tuoi dati, la loro rettifica o
        cancellazione, la limitazione del trattamento, la portabilità, oppure opporti al
        trattamento basato sul legittimo interesse. Puoi revocare il consenso alla newsletter senza
        che ciò pregiudichi i trattamenti già effettuati. Scrivi a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: rispondiamo entro 30 giorni.
      </p>
      <p>
        Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati personali
        (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>).
      </p>

      <h2 id="cookie">7. Cookie e servizi di terze parti</h2>
      <p>
        <strong>Cookie tecnici (sempre attivi).</strong> Il cookie di sessione <code>qrv_session</code>{' '}
        che ti tiene connesso (scade dopo 8 ore o all’uscita) e il cookie temporaneo{' '}
        <code>qrv_oauth_state</code> (10 minuti) che protegge l’accesso con Google. Nel browser
        salviamo inoltre alcune preferenze locali (scelta sui cookie, filtri, ultima pagina
        visitata) che non lasciano mai il tuo dispositivo.
      </p>
      <p>
        <strong>Statistiche (solo con il tuo consenso).</strong> Se attivi la categoria
        “Statistiche” usiamo Google Analytics (Google Ireland Ltd.) per capire quali pagine
        vengono visitate e da dove arrivano i visitatori, in forma aggregata. Disattiviamo i
        segnali per la pubblicità personalizzata e Google non associa i dati a un tuo profilo
        pubblicitario; l’indirizzo IP non viene registrato da Analytics 4. Senza consenso lo
        strumento non viene caricato. Puoi cambiare scelta da{' '}
        <PreferenzeCookieLink />{' '}
        nel piè di pagina.
      </p>
      <p>
        <strong>Marketing (solo con il tuo consenso).</strong> Se attivi la categoria
        “Marketing”, carichiamo il tag di Google Ads (Google Ireland Ltd.) per misurare quali
        annunci portano nuove registrazioni e acquisti di un piano, e per mostrarti i nostri
        annunci su Google. Google può salvare cookie pubblicitari (ad esempio <code>_gcl_au</code>)
        e ricevere il tuo indirizzo IP e i dati del browser; per l’acquisto inviamo solo l’importo,
        mai i dati della carta. Senza consenso il tag non viene caricato. Puoi cambiare scelta in
        qualsiasi momento da{' '}
        <PreferenzeCookieLink />{' '}
        nel piè di pagina. Informativa di Google:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Servizi di terze parti caricati solo quando li usi.</strong> Google Maps nel
        generatore del QR Posizione e nel geo-fencing (indirizzo cercato e IP inviati a Google);
        Stripe nella pagina di pagamento (dati della carta inseriti direttamente su Stripe, noi non
        li vediamo); Unsplash per le foto stock del menu digitale (miniature caricate dal loro CDN).
        Il carattere tipografico del sito è servito dai nostri server, non da Google Fonts.
      </p>

      <h2>8. Modifiche</h2>
      <p>
        Potremmo aggiornare questa informativa. La data in cima indica l’ultima revisione; in caso di
        modifiche sostanziali ti avviseremo via email o con un avviso nel servizio.
      </p>
    </LegalPage>
  );
}
