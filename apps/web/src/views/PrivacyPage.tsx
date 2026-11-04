import { LegalPage } from '@/components/legal/LegalPage';
import { PreferenzeCookieLink } from '@/components/site/CookieBanner';
import { PrivacyEn } from '@/content/legal/privacy.en';
import { PrivacyEs } from '@/content/legal/privacy.es';
import { PrivacyFr } from '@/content/legal/privacy.fr';
import { PrivacyDe } from '@/content/legal/privacy.de';
import { PrivacyPt } from '@/content/legal/privacy.pt';
import type { Lingua } from '@/i18n/lingue';

const ALTRE_LINGUE = {
  en: { eyebrow: 'Notice', title: 'Privacy Policy', subtitle: 'Last updated: 4 November 2026', Corpo: PrivacyEn },
  es: { eyebrow: 'Información', title: 'Política de privacidad', subtitle: 'Última actualización: 4 de noviembre de 2026', Corpo: PrivacyEs },
  fr: { eyebrow: 'Information', title: 'Politique de confidentialité', subtitle: 'Dernière mise à jour : 4 novembre 2026', Corpo: PrivacyFr },
  de: { eyebrow: 'Information', title: 'Datenschutzerklärung', subtitle: 'Zuletzt aktualisiert: 4. November 2026', Corpo: PrivacyDe },
  pt: { eyebrow: 'Aviso', title: 'Política de privacidade', subtitle: 'Última atualização: 4 de novembro de 2026', Corpo: PrivacyPt },
} as const;

/** Informativa privacy (GDPR, art. 13). Italiano qui sotto; le altre lingue in `content/legal`. */
export function PrivacyPage({ lingua = 'it' }: { lingua?: Lingua }) {
  const altra = lingua === 'it' ? null : ALTRE_LINGUE[lingua];
  if (altra) {
    const { Corpo, ...testata } = altra;
    return (
      <LegalPage {...testata} updated="4 novembre 2026">
        <Corpo />
      </LegalPage>
    );
  }
  return (
    <LegalPage eyebrow="Informativa" title="Privacy Policy" updated="4 novembre 2026">
      <p>
        Questa informativa descrive come <strong>DenQr</strong> (di seguito «noi») raccoglie e
        tratta i dati personali di chi visita il sito <a href="https://denqr.com">denqr.com</a>,
        crea un account, scansiona un QR Code generato con il servizio o compila una pagina
        collegata a un QR Code (moduli, quiz, votazioni, idee, oggetti smarriti). È resa ai sensi
        degli artt. 13 e 14 del Regolamento (UE) 2016/679 («GDPR») e del Codice in materia di
        protezione dei dati personali (D.lgs. 196/2003).
      </p>

      <h2>1. Titolare del trattamento</h2>
      <p>
        Il titolare del trattamento è <strong>[DATI DEL TITOLARE: nome o ragione sociale,
        indirizzo, partita IVA o codice fiscale]</strong>, che gestisce il servizio DenQr. Per
        qualsiasi richiesta relativa ai tuoi dati puoi scrivere a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> oppure a{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Non abbiamo nominato un
        responsabile della protezione dei dati (DPO), perché non è obbligatorio per la nostra
        attività.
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
        <li>
          Indirizzo IP e tipo di browser al momento dell’accesso e dei tentativi di accesso, per la
          sicurezza dell’account; l’IP compare anche nel registro delle attività del tuo spazio di
          lavoro.
        </li>
        <li>Contenuti che inserisci nei QR Code (link, testi, file caricati, contatti di una vCard).</li>
        <li>Email delle persone che inviti nel tuo spazio di lavoro.</li>
        <li>Dati di fatturazione, se sottoscrivi un piano a pagamento.</li>
      </ul>
      <h3>Se scansioni un QR Code dinamico</h3>
      <ul>
        <li>
          Data e ora della scansione, paese e città approssimativi (ricavati dall’IP), tipo di
          dispositivo, sistema operativo, browser, lingua e sito di provenienza. L’indirizzo IP
          completo <strong>non viene conservato</strong>: per contare i visitatori unici ne
          salviamo solo un’impronta cifrata (hash con una chiave segreta che cambia ogni giorno),
          da cui non si può risalire all’IP. La geolocalizzazione approssimativa usa il
          database{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licenza CC BY 4.0), consultato localmente: l’IP non viene inviato a DB-IP.
        </li>
      </ul>
      <h3>Se compili una pagina collegata a un QR Code</h3>
      <p>
        I nostri clienti possono creare con DenQr moduli (DenQr Form), quiz, votazioni, spazi per
        raccogliere idee (IdeaLab), pagine con più link (DenQr Page) e QR per oggetti smarriti
        (DenQr Lost). Se li usi, trattiamo i dati che inserisci (per esempio risposte, nome, email,
        telefono, voto, idea o messaggio), oltre a un’impronta cifrata dell’IP e un cookie tecnico
        che servono a evitare voti o invii doppi. Per questi dati il titolare è il cliente che ha
        creato la pagina: noi li trattiamo per suo conto, come responsabile del trattamento (art.
        28 GDPR), e solo per far funzionare il servizio. Per esercitare i tuoi diritti rivolgiti a
        chi ti ha proposto il QR Code; se non sai chi è, scrivici e ti aiuteremo. Con DenQr Lost
        inoltriamo il tuo messaggio, con i contatti che scegli di lasciare, al proprietario
        dell’oggetto, senza mostrarti i suoi dati.
      </p>
      <h3>Se ci scrivi o ti iscrivi alla newsletter</h3>
      <ul>
        <li>Nome, email, telefono (se lo indichi) e il contenuto del messaggio.</li>
        <li>Per la newsletter: indirizzo email, data di iscrizione e IP come prova del consenso.</li>
      </ul>
      <h3>Quali dati sono obbligatori</h3>
      <p>
        Nome, email e password (o l’accesso con Google) sono necessari per creare l’account: senza,
        non possiamo fornirti il servizio. I dati di fatturazione servono solo per i piani a
        pagamento. Tutto il resto (telefono, iscrizione alla newsletter, cookie statistici e di
        marketing) è facoltativo e il servizio funziona anche senza.
      </p>

      <h2>3. Perché li trattiamo</h2>
      <ul>
        <li>
          <strong>Per erogare il servizio</strong> (base giuridica: esecuzione del contratto, art. 6.1.b
          GDPR): creare e gestire il tuo account, generare e far funzionare i QR Code e le pagine
          collegate, mostrarti le statistiche.
        </li>
        <li>
          <strong>Per la sicurezza</strong> (legittimo interesse, art. 6.1.f): prevenire abusi,
          accessi non autorizzati e frodi.
        </li>
        <li>
          <strong>Per comunicazioni di servizio</strong> (esecuzione del contratto): conferma
          dell’email, reimpostazione password, avvisi sull’account, sui piani e sulle scadenze.
        </li>
        <li>
          <strong>Per newsletter e consigli via email</strong> (consenso, art. 6.1.a): solo se
          spunti la casella in registrazione o attivi «Novità» nelle impostazioni. Puoi revocare il
          consenso in ogni momento dalle impostazioni o dal link presente in ogni email.
        </li>
        <li>
          <strong>Per statistiche del sito e misurazione degli annunci</strong> (consenso): solo
          se lo accetti nel banner dei cookie (vedi il punto 8).
        </li>
        <li>
          <strong>Per obblighi di legge</strong> (art. 6.1.c): conservazione dei documenti fiscali
          e risposta alle richieste delle autorità.
        </li>
      </ul>
      <p>
        Non prendiamo decisioni basate unicamente su un trattamento automatizzato che producano
        effetti giuridici su di te, e non facciamo profilazione a scopo pubblicitario.
      </p>

      <h2>4. Chi tratta i dati per nostro conto</h2>
      <p>
        Ci affidiamo a fornitori che agiscono come responsabili del trattamento, vincolati da un
        accordo sul trattamento dei dati:
      </p>
      <ul>
        <li><strong>Railway</strong> (USA) — hosting dell’applicazione e del database.</li>
        <li><strong>Cloudflare</strong> (USA) — rete di distribuzione, protezione del sito, archiviazione dei file caricati e dei backup, inoltro della posta.</li>
        <li><strong>Resend</strong> (USA) — invio delle email di servizio e, solo con il tuo consenso, della newsletter.</li>
        <li><strong>Stripe</strong> (Irlanda/USA) — gestione dei pagamenti; i dati della carta sono trattati esclusivamente da Stripe e non passano mai dai nostri server.</li>
        <li><strong>Anthropic</strong> (USA) — intelligenza artificiale per leggere un menu fotografato, tradurre un menu e proporre le domande di un modulo; riceve solo il file o il testo che invii per quella funzione, che non viene usato per addestrare i suoi modelli.</li>
        <li><strong>Google</strong> (Irlanda/USA) — solo se accedi con Google, se usi la mappa di Google nel QR Posizione o se accetti i cookie statistici o di marketing.</li>
      </ul>
      <p>
        Il database e l’applicazione si trovano negli <strong>Stati Uniti</strong>: i tuoi dati
        vengono quindi trasferiti fuori dallo Spazio economico europeo. Il trasferimento avviene
        verso fornitori aderenti all’EU-U.S. Data Privacy Framework, dove disponibile, e comunque
        sulla base delle clausole contrattuali standard approvate dalla Commissione europea (art.
        46 GDPR). Puoi chiederci una copia di queste garanzie scrivendo a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>.
      </p>
      <p>
        Non vendiamo i tuoi dati e non li cediamo a terzi per loro finalità di marketing.
      </p>

      <h2>5. Per quanto tempo li conserviamo</h2>
      <ul>
        <li>Dati dell’account: finché l’account esiste, poi cancellati entro 30 giorni dalla sua eliminazione.</li>
        <li>Account del piano Free: eliminati 365 giorni dopo la registrazione, con QR Code, statistiche e file, dopo un avviso via email (salvo passaggio a un piano a pagamento).</li>
        <li>File caricati con il piano Free: 30 giorni, poi eliminati con un avviso.</li>
        <li>QR Code nel cestino: eliminati definitivamente dopo 30 giorni.</li>
        <li>Statistiche di scansione, risposte a moduli e quiz, voti e idee: finché esiste il QR Code a cui si riferiscono o finché il cliente non li elimina.</li>
        <li>Messaggi di DenQr Lost: 12 mesi.</li>
        <li>Tentativi di accesso (email, IP, browser): 90 giorni. Sessioni scadute: 30 giorni. Indirizzi IP nel registro delle attività: 12 mesi.</li>
        <li>Richieste di assistenza e messaggi dal modulo contatti: 24 mesi dalla chiusura.</li>
        <li>Iscrizione alla newsletter: fino alla revoca del consenso.</li>
        <li>Documenti fiscali: 10 anni, come previsto dalla legge.</li>
        <li>Backup di sicurezza: i dati eliminati restano nei backup automatici al massimo 14 giorni.</li>
      </ul>

      <h2>6. I tuoi diritti</h2>
      <p>
        Puoi in qualsiasi momento chiedere l’accesso ai tuoi dati, la loro rettifica o
        cancellazione, la limitazione del trattamento, la portabilità, oppure opporti al
        trattamento basato sul legittimo interesse. Puoi revocare in ogni momento i consensi dati
        (newsletter, cookie statistici e di marketing) senza che ciò pregiudichi i trattamenti già
        effettuati. Scrivi a <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: rispondiamo
        entro 30 giorni. Alcune operazioni puoi farle da solo dalla dashboard (modifica del profilo,
        esportazione in CSV di statistiche e risposte); per eliminare l’account scrivici.
      </p>
      <p>
        Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati personali
        (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>)
        o all’autorità di controllo del Paese dell’Unione europea in cui vivi o lavori.
      </p>

      <h2>7. Età minima</h2>
      <p>
        Il servizio è riservato a chi ha almeno 16 anni. Non raccogliamo consapevolmente dati di
        minori di 16 anni: se pensi che un minore ci abbia fornito dati personali, scrivici e li
        cancelleremo.
      </p>

      <h2 id="cookie">8. Cookie e servizi di terze parti</h2>
      <p>
        <strong>Cookie tecnici (sempre attivi).</strong> Sul sito: il cookie di sessione{' '}
        <code>qrv_session</code> che ti tiene connesso (scade dopo 8 ore o all’uscita) e, durante
        l’accesso con Google, i cookie temporanei <code>qrv_oauth_state</code>,{' '}
        <code>qrv_oauth_next</code>, <code>qrv_oauth_lingua</code> e{' '}
        <code>qrv_oauth_newsletter</code> (10 minuti), che proteggono l’accesso e ricordano la
        pagina, la lingua e la scelta sulla newsletter. Sulle pagine dei QR Code (
        <code>qr.denqr.com</code>): <code>dq_vote</code>, <code>dq_votante</code> e{' '}
        <code>dq_quiz</code>, che impediscono di votare o rispondere due volte. Nel browser salviamo
        inoltre alcune preferenze locali (scelta sui cookie, filtri, ultima pagina visitata) che
        non lasciano mai il tuo dispositivo.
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
        <strong>Servizi di terze parti caricati solo quando li usi.</strong> La mappa del QR
        Posizione e del geo-fencing (Google Maps oppure OpenStreetMap con la ricerca indirizzi
        Nominatim: indirizzo cercato e IP inviati al fornitore della mappa); Stripe nella pagina di
        pagamento (dati della carta inseriti direttamente su Stripe, noi non li vediamo); Unsplash
        per le foto stock del menu digitale (miniature caricate dal loro CDN); i video di YouTube
        inseriti in una DenQr Page (in modalità privacy avanzata, youtube-nocookie.com). Il
        carattere tipografico del sito denqr.com è servito dai nostri server; le pagine dei QR Code
        su qr.denqr.com e alcune email lo caricano da Google Fonts, che riceve l’indirizzo IP.
      </p>

      <h2>9. Utenti in Brasile e in altri Paesi</h2>
      <p>
        Se vivi in Brasile, trattiamo i tuoi dati anche nel rispetto della Lei Geral de Proteção de
        Dados (LGPD, Lei 13.709/2018), con le stesse basi giuridiche indicate sopra. Hai diritto di
        ottenere conferma del trattamento, accesso, correzione, anonimizzazione, blocco o
        cancellazione dei dati non necessari, portabilità, informazioni sulla condivisione con
        terzi e revoca del consenso, scrivendo a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>, e puoi presentare reclamo
        all’Autoridade Nacional de Proteção de Dados (ANPD). Per gli utenti del Regno Unito e della
        Svizzera valgono gli stessi diritti previsti dal GDPR, con reclamo rispettivamente all’ICO
        e all’IFPDT.
      </p>

      <h2>10. Sicurezza</h2>
      <p>
        Proteggiamo i dati con connessioni cifrate (HTTPS), password conservate con algoritmi di
        hash, verifica in due passaggi facoltativa, accessi limitati al personale autorizzato e
        backup giornalieri. Se si verificasse una violazione dei dati che può mettere a rischio i
        tuoi diritti, la comunicheremo al Garante e, quando previsto, anche a te.
      </p>

      <h2>11. Modifiche</h2>
      <p>
        Potremmo aggiornare questa informativa. La data in cima indica l’ultima revisione; in caso di
        modifiche sostanziali ti avviseremo via email o con un avviso nel servizio.
      </p>
    </LegalPage>
  );
}
