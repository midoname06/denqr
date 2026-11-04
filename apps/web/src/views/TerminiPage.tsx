import { LegalPage } from '@/components/legal/LegalPage';
import { TerminiEn } from '@/content/legal/termini.en';
import { TerminiEs } from '@/content/legal/termini.es';
import { TerminiFr } from '@/content/legal/termini.fr';
import { TerminiDe } from '@/content/legal/termini.de';
import { TerminiPt } from '@/content/legal/termini.pt';
import type { Lingua } from '@/i18n/lingue';

const ALTRE_LINGUE = {
  en: { eyebrow: 'Terms of use', title: 'Terms of service', subtitle: 'Last updated: 4 November 2026', Corpo: TerminiEn },
  es: { eyebrow: 'Condiciones de uso', title: 'Términos del servicio', subtitle: 'Última actualización: 4 de noviembre de 2026', Corpo: TerminiEs },
  fr: { eyebrow: 'Conditions d’utilisation', title: 'Conditions d’utilisation', subtitle: 'Dernière mise à jour : 4 novembre 2026', Corpo: TerminiFr },
  de: { eyebrow: 'Nutzungsbedingungen', title: 'Nutzungsbedingungen', subtitle: 'Zuletzt aktualisiert: 4. November 2026', Corpo: TerminiDe },
  pt: { eyebrow: 'Condições de uso', title: 'Termos de serviço', subtitle: 'Última atualização: 4 de novembro de 2026', Corpo: TerminiPt },
} as const;

/** Termini e condizioni d'uso del servizio. Italiano qui sotto; le altre lingue in `content/legal`. */
export function TerminiPage({ lingua = 'it' }: { lingua?: Lingua }) {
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
    <LegalPage eyebrow="Condizioni d’uso" title="Termini di servizio" updated="4 novembre 2026">
      <p>
        Questi termini regolano l’uso di <strong>DenQr</strong>, il servizio disponibile su{' '}
        <a href="https://denqr.com">denqr.com</a> per creare, personalizzare e monitorare QR Code.
        Creando un account o usando il servizio accetti quanto segue.
      </p>

      <h2>1. Il servizio</h2>
      <p>
        DenQr permette di generare QR Code <strong>statici</strong> (il contenuto è dentro il codice)
        e <strong>dinamici</strong> (il codice punta a un indirizzo breve gestito da noi, che puoi
        modificare e di cui puoi vedere le statistiche). Alcune funzionalità sono riservate ai piani
        a pagamento, come indicato nella pagina dei prezzi.
      </p>

      <h2>2. Account</h2>
      <ul>
        <li>Devi avere almeno 16 anni e fornire informazioni veritiere.</li>
        <li>Sei responsabile della riservatezza delle tue credenziali e di tutto ciò che avviene con il tuo account.</li>
        <li>Puoi accedere anche con un account Google: in tal caso valgono anche i termini di Google.</li>
        <li>Puoi eliminare il tuo account in qualsiasi momento dalle impostazioni o scrivendoci.</li>
      </ul>

      <h2>3. Uso consentito</h2>
      <p>Non puoi usare DenQr per creare QR Code che rimandino a contenuti:</p>
      <ul>
        <li>illegali, diffamatori, violenti o che incitino all’odio;</li>
        <li>di phishing, malware, truffe o che imitino altri soggetti;</li>
        <li>che violino diritti d’autore, marchi o la privacy di terzi;</li>
        <li>pornografici o comunque non adatti a un pubblico generale senza adeguato avviso.</li>
      </ul>
      <p>
        Ci riserviamo di sospendere o disattivare i QR Code e gli account che violano queste regole,
        con o senza preavviso a seconda della gravità.
      </p>

      <h2>4. Contenuti</h2>
      <p>
        I contenuti che inserisci nei QR Code (link, testi, file) restano tuoi. Ci concedi solo la
        licenza tecnica necessaria a conservarli, mostrarli e servirli a chi scansiona il codice.
        Sei tu responsabile della loro liceità.
      </p>

      <h2>5. Trattamento dei dati per conto del cliente</h2>
      <p>
        Se usi DenQr per raccogliere dati di altre persone (risposte a DenQr Form, quiz, votazioni,
        idee di IdeaLab, messaggi di DenQr Lost, contatti di una vCard, statistiche delle
        scansioni), per quei dati il <strong>titolare del trattamento sei tu</strong> e DenQr è il
        tuo <strong>responsabile del trattamento</strong> ai sensi dell’art. 28 del GDPR. Questa
        sezione costituisce l’accordo sul trattamento dei dati tra te e noi.
      </p>
      <ul>
        <li><strong>Oggetto e durata:</strong> conservare, mostrare e inviarti i dati raccolti con i tuoi QR Code, per tutta la durata del tuo account.</li>
        <li><strong>Dati e interessati:</strong> i dati che le persone inseriscono nelle tue pagine (per esempio nome, email, telefono, risposte, voti, messaggi) e i dati tecnici delle scansioni, relativi ai visitatori delle tue pagine.</li>
        <li><strong>Istruzioni:</strong> trattiamo i dati solo per fornire il servizio e secondo le tue istruzioni, che sono le impostazioni che scegli nella dashboard, salvo obblighi di legge.</li>
        <li><strong>Riservatezza e sicurezza:</strong> chi accede ai dati è vincolato alla riservatezza; applichiamo le misure di sicurezza dell’art. 32 descritte nella Privacy Policy.</li>
        <li><strong>Sub-responsabili:</strong> ci autorizzi a usare i fornitori elencati nella Privacy Policy (hosting, archiviazione, invio email, intelligenza artificiale). Ti avviseremo via email prima di aggiungerne uno nuovo e potrai opporti per motivi legittimi, anche chiudendo l’account.</li>
        <li><strong>Trasferimenti:</strong> i dati possono essere trattati negli Stati Uniti, con le garanzie indicate nella Privacy Policy (clausole contrattuali standard o Data Privacy Framework).</li>
        <li><strong>Assistenza:</strong> ti aiutiamo a rispondere alle richieste delle persone interessate (puoi esportare ed eliminare i dati dalla dashboard) e, se necessario, con le valutazioni d’impatto e le consultazioni con l’autorità.</li>
        <li><strong>Violazioni:</strong> ti avvisiamo senza ingiustificato ritardo se scopriamo una violazione che riguarda i tuoi dati.</li>
        <li><strong>Fine del servizio:</strong> alla chiusura dell’account i dati vengono cancellati, come indicato nella Privacy Policy; prima puoi esportarli dalla dashboard.</li>
        <li><strong>Verifiche:</strong> su richiesta ti forniamo le informazioni necessarie a dimostrare il rispetto di questi obblighi.</li>
      </ul>
      <p>
        Da parte tua, ti impegni ad avere una base giuridica per raccogliere i dati, a informare le
        persone che compilano le tue pagine (con una tua informativa) e a non raccogliere dati
        particolari (salute, opinioni politiche, religione e simili) o dati di minori senza le
        garanzie richieste dalla legge.
      </p>


      <h2>6. Piani, pagamenti e rinnovi</h2>
      <ul>
        <li>I piani a pagamento si rinnovano automaticamente alla scadenza del periodo scelto, salvo disdetta prima del rinnovo.</li>
        <li>I pagamenti sono gestiti da Stripe; non conserviamo i dati della tua carta.</li>
        <li>Puoi cambiare piano o disdire in qualsiasi momento dalla sezione Fatturazione: la disdetta ha effetto alla fine del periodo già pagato.</li>
        <li>Salvo diversa indicazione di legge, gli importi già pagati non sono rimborsabili.</li>
      </ul>

      <h2>7. QR Code dinamici e continuità</h2>
      <p>
        I QR Code dinamici funzionano finché il tuo account e il piano che li include sono attivi.
        Se un piano scade, i QR Code dinamici eccedenti i limiti del piano gratuito vengono
        <strong> messi in pausa</strong>, non cancellati: tornano attivi riattivando il piano.
      </p>

      <p>
        Sul <strong>piano Free</strong> ogni QR Code dinamico resta attivo 6 mesi; una settimana
        prima della scadenza ti avvisiamo via email. Dopo, chi lo inquadra vede la pagina “QR
        scaduto”: il QR resta nella tua dashboard e torna attivo passando a Starter o Pro. Un
        account Free viene <strong>eliminato definitivamente</strong> 365 giorni dopo la
        registrazione, con tutti i QR Code, le statistiche e i file, dopo un avviso via email; per
        tenerlo basta passare a un piano a pagamento prima di quella data.
      </p>

      <h2>8. Disponibilità e limiti di responsabilità</h2>
      <p>
        Facciamo il possibile per mantenere il servizio sempre disponibile, ma non possiamo
        garantire l’assenza di interruzioni. Nei limiti consentiti dalla legge, non rispondiamo di
        danni indiretti, perdita di profitto o di dati derivanti dall’uso o dall’impossibilità
        d’uso del servizio. In ogni caso la nostra responsabilità complessiva non supera quanto hai
        pagato a DenQr nei 12 mesi precedenti.
      </p>

      <h2>9. Modifiche al servizio e ai termini</h2>
      <p>
        Possiamo modificare il servizio e questi termini. Le modifiche rilevanti ti saranno
        comunicate via email con almeno 15 giorni di anticipo; continuando a usare il servizio dopo
        tale data le accetti.
      </p>

      <h2>10. Legge applicabile e foro</h2>
      <p>
        Questi termini sono regolati dalla legge italiana. Per i consumatori resta fermo il foro del
        luogo di residenza; negli altri casi è competente il foro di Milano.
      </p>

      <h2>11. Contatti</h2>
      <p>
        Per domande su questi termini: <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
        Per i dati personali vedi la <a href="/privacy">Privacy Policy</a>.
      </p>
    </LegalPage>
  );
}
