import Link from '@/components/i18n/Link';
import { RiquadroGuida } from '@/components/site/RiquadroGuida';

export function CorpoIt() {
  return (
    <>
      <p>
        Per usare WhatsApp dal computer bisogna inquadrare con il telefono il QR Code che compare su
        WhatsApp Web o nell’app desktop. È un’operazione di pochi secondi, ma il menu da aprire non è
        dove ci si aspetta. Ecco i passi per iPhone e Android, cosa fare se il codice non si legge e
        come non cadere nella truffa del QR di WhatsApp.
      </p>

      <h2>Come inquadrare il QR Code di WhatsApp Web</h2>
      <ol>
        <li>Sul computer apri <strong>web.whatsapp.com</strong> nel browser, oppure l’app WhatsApp per Windows o Mac: compare un QR Code.</li>
        <li>
          Sul telefono apri WhatsApp. Su <strong>Android</strong> tocca i tre puntini in alto a destra; su{' '}
          <strong>iPhone</strong> vai in <strong>Impostazioni</strong>.
        </li>
        <li>Tocca <strong>Dispositivi collegati</strong> e poi <strong>Collega un dispositivo</strong>. Se richiesto, sblocca con il volto, l’impronta o il codice.</li>
        <li>Si apre la fotocamera: inquadra il QR Code sullo schermo del computer. In un attimo le chat compaiono anche lì.</li>
      </ol>
      <p>
        Non si usa la normale fotocamera del telefono: il QR di WhatsApp Web va inquadrato da dentro
        WhatsApp, altrimenti non succede nulla.
      </p>

      <RiquadroGuida
        slug="whatsapp"
        titolo="Hai un’attività? Fatti scrivere su WhatsApp"
        testo="Crea un QR Code che apre la chat con il tuo numero e un messaggio già pronto: da mettere in vetrina, sui biglietti e sui volantini."
        label="Crea il QR WhatsApp"
      />

      <h2>WhatsApp sul PC: browser o app?</h2>
      <p>
        Sul computer puoi usare WhatsApp in due modi: dal browser, aprendo <strong>web.whatsapp.com</strong>
        senza installare nulla, oppure con l’<strong>app WhatsApp per Windows o Mac</strong>. In tutti e due i
        casi il QR Code compare appena apri la pagina o l’app, e si collega nello stesso modo dal telefono.
        L’app ti avvisa dei messaggi anche a browser chiuso; su un computer condiviso è meglio il browser,
        ricordandoti di uscire alla fine. Se sei già collegato e vuoi rivedere il QR, esci dal menu di
        WhatsApp Web: il codice ricompare.
      </p>

      <h2>Se il QR Code non si legge</h2>
      <ul>
        <li><strong>Il codice è scaduto:</strong> dopo un po’ si rinnova da solo; se resta grigio, ricarica la pagina.</li>
        <li><strong>Lo schermo riflette o è troppo scuro:</strong> alza la luminosità, avvicina o allontana il telefono e pulisci la fotocamera.</li>
        <li><strong>Il codice è troppo piccolo:</strong> ingrandisci la pagina del browser (Ctrl o Cmd e il tasto +).</li>
        <li><strong>Telefono o app non aggiornati:</strong> aggiorna WhatsApp e riprova.</li>
        <li><strong>Hai già 4 dispositivi collegati:</strong> è il massimo; scollegane uno da «Dispositivi collegati».</li>
      </ul>
      <p>
        Se la fotocamera proprio non funziona, nella schermata del QR c’è anche l’opzione per collegarsi
        con il numero di telefono: WhatsApp mostra un codice da inserire sul telefono.
      </p>

      <h2>Quanto resta collegato</h2>
      <p>
        Il computer resta collegato anche se il telefono è spento o senza rete, fino a 4 dispositivi
        insieme. Bisogna però aprire WhatsApp sul telefono principale almeno ogni 14 giorni, altrimenti i
        dispositivi collegati vengono scollegati e serve inquadrare di nuovo il QR. Su un computer non tuo,
        quando hai finito, esci dal menu di WhatsApp Web o scollega il dispositivo dal telefono.
      </p>

      <h2>Attenzione alla truffa del QR di WhatsApp</h2>
      <p>
        Inquadrare il QR di WhatsApp Web dà accesso a <strong>tutte le tue chat</strong> a chi ha aperto
        quella pagina. Per questo non inquadrare mai un QR di WhatsApp che ti manda qualcuno, nemmeno un
        amico o un presunto servizio clienti: inquadra solo il codice che vedi sul tuo computer. Ogni tanto
        controlla «Dispositivi collegati» e scollega quelli che non riconosci.
      </p>

      <h2>E il QR Code per farti scrivere su WhatsApp?</h2>
      <p>
        È un’altra cosa: un QR da stampare su vetrine, biglietti e volantini che apre una chat con il tuo
        numero, magari con un messaggio già scritto. Il cliente non deve salvare il contatto: inquadra e
        scrive. Lo crei con il <Link href="/genera/whatsapp">generatore di QR Code per WhatsApp</Link>.
      </p>
    </>
  );
}
