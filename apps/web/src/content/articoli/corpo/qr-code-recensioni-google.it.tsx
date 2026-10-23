import Link from '@/components/i18n/Link';

export function CorpoIt() {
  return (
    <>
      <p>
        I clienti soddisfatti raramente lasciano una recensione di loro iniziativa: non perché non
        vogliano, ma perché cercare la tua scheda su Google, trovarla e aprire il modulo richiede troppi
        passaggi. Un QR Code che apre direttamente la finestra “Scrivi una recensione” toglie quasi tutta
        la fatica: inquadra, metti le stelle, scrivi due righe, fatto.
      </p>

      <h2>1. Prendi il link per le recensioni da Google</h2>
      <ol>
        <li>Accedi al tuo <strong>Profilo dell’attività su Google</strong> (la scheda che compare su Google Maps e nella Ricerca).</li>
        <li>Cerca il pulsante <strong>“Chiedi recensioni”</strong> (o “Ricevi più recensioni”).</li>
        <li>Copia il link che Google ti propone: è un indirizzo breve che apre direttamente il modulo della recensione.</li>
      </ol>
      <p>
        Prima di andare avanti, apri il link dal telefono e controlla che si apra la scheda giusta, con il
        nome della tua attività.
      </p>

      <h2>2. Crea il QR Code</h2>
      <ol>
        <li>
          Apri il <Link href="/genera/recensioni">generatore di QR Code per le recensioni Google</Link> e
          incolla il link.
        </li>
        <li>Personalizza colori e logo, se vuoi, mantenendo un buon contrasto.</li>
        <li>Aggiungi una cornice con l’invito, per esempio “Ti è piaciuto? Lasciaci una recensione”.</li>
        <li>Scarica il file in SVG o PDF per la stampa e provalo con il telefono.</li>
      </ol>
      <p>
        Conviene un QR Code dinamico: se un giorno cambi scheda o vuoi mandare le persone su un’altra
        pagina, cambi la destinazione senza ristampare, e intanto vedi quante volte viene scansionato.
      </p>

      <h2>3. Dove metterlo</h2>
      <ul>
        <li><strong>Al momento giusto:</strong> quando il cliente è appena stato contento. Al tavolo a fine pasto, alla cassa, alla consegna.</li>
        <li><strong>Sullo scontrino o sulla ricevuta</strong>, e nel biglietto di ringraziamento dentro i pacchi.</li>
        <li><strong>Al bancone o alla reception</strong>, su un cartellino da tavolo ben visibile.</li>
        <li><strong>Nelle email</strong> di conferma o di ringraziamento, come immagine cliccabile.</li>
      </ul>
      <p>
        Per la stampa valgono le regole di sempre: almeno 3-4 cm su un cartellino, scuro su chiaro,
        finitura opaca. Le trovi tutte nella guida{' '}
        <Link href="/risorse/stampare-qr-code">Come stampare un QR Code che si legge sempre</Link>.
      </p>

      <h2>4. Come chiedere (senza infrangere le regole di Google)</h2>
      <p>
        Google ha regole precise sulle recensioni, e infrangerle può portare alla rimozione delle
        recensioni o a limitazioni sulla scheda. In pratica:
      </p>
      <ul>
        <li><strong>Non offrire premi</strong> in cambio di una recensione: niente sconti, omaggi o estrazioni.</li>
        <li><strong>Chiedi a tutti</strong>, non solo ai clienti che pensi siano contenti.</li>
        <li><strong>Non scrivere recensioni</strong> per conto dei clienti e non farne scrivere a dipendenti o amici.</li>
        <li>Chiedi in modo semplice e sincero: “Se ti è piaciuto, una recensione ci aiuta molto”.</li>
      </ul>

      <h2>5. Dopo: rispondi alle recensioni</h2>
      <p>
        Rispondere a tutte le recensioni, anche alle critiche, mostra a chi legge che l’attività è
        presente e attenta. Una risposta breve e cortese a una recensione negativa spesso vale più di
        dieci recensioni positive.
      </p>

      <h2>Gli errori più comuni</h2>
      <ul>
        <li>Usare il link della scheda invece di quello per scrivere la recensione: il cliente deve cercare il pulsante.</li>
        <li>Mettere il codice dove nessuno si ferma, o troppo piccolo per essere notato.</li>
        <li>Non dire cosa succede quando lo si inquadra.</li>
        <li>Offrire uno sconto in cambio della recensione.</li>
      </ul>
    </>
  );
}
