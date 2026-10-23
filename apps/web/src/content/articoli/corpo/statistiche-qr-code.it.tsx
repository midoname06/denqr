import Link from '@/components/i18n/Link';

export function CorpoIt() {
  return (
    <>
      <p>
        Hai stampato un QR Code su un volantino, una vetrina o un menu: quante persone lo hanno usato?
        Funziona di più il manifesto in centro o quello in stazione? La risposta c’è, a una condizione: il
        codice deve essere <strong>dinamico</strong>. Questa guida spiega come funziona la misura, cosa puoi
        vedere e come usare i numeri per decidere.
      </p>

      <h2>Perché serve un QR Code dinamico</h2>
      <p>
        Un QR Code statico porta direttamente alla destinazione: nessuno può contare chi lo inquadra. Un
        QR Code dinamico, invece, passa da un indirizzo breve del servizio che lo gestisce: ogni scansione
        viene registrata e poi la persona arriva alla tua pagina in una frazione di secondo. Se il tuo
        codice è già statico, l’unico modo per misurarlo è sostituirlo con uno dinamico. Più dettagli
        nella guida <Link href="/risorse/qr-code-statico-o-dinamico">QR Code statico o dinamico</Link>.
      </p>

      <h2>Cosa puoi vedere</h2>
      <p>Nella sezione Statistiche di DenQr, per tutti i codici o per uno solo:</p>
      <ul>
        <li><strong>Scansioni totali e uniche:</strong> quante volte il codice è stato inquadrato e da quante persone diverse, circa.</li>
        <li><strong>Andamento nel tempo:</strong> giorno per giorno, per vedere l’effetto di un evento, di una campagna o di una nuova stampa.</li>
        <li><strong>Provenienza:</strong> paesi e città principali, ricavati in modo approssimativo.</li>
        <li><strong>Dispositivi e sistemi operativi:</strong> telefono o tablet, iPhone o Android.</li>
        <li><strong>Esportazione CSV:</strong> per analizzare i dati in un foglio di calcolo o condividerli.</li>
      </ul>
      <p>
        Le statistiche sono anonime: l’indirizzo IP completo di chi scansiona non viene conservato, e
        non si sa <em>chi</em> ha scansionato, solo quante volte, quando e da dove in modo approssimativo.
      </p>

      <h2>Come confrontare due posizioni</h2>
      <p>
        Il trucco è semplice: <strong>un codice diverso per ogni posizione</strong>. Se metti lo stesso QR Code
        sul volantino e sulla vetrina, vedi solo il totale. Se ne crei due, “Volantino ottobre” e
        “Vetrina via Roma”, che portano alla stessa pagina, scopri quale funziona meglio. Vale anche per
        due versioni dello stesso volantino o per tavoli in sale diverse.
      </p>

      <h2>Come leggere i numeri</h2>
      <ul>
        <li><strong>Picchi:</strong> un giorno con molte più scansioni del solito di solito ha una causa precisa (un evento, un post, una consegna). Trovala e ripetila.</li>
        <li><strong>Orari e giorni:</strong> su un menu ti dicono quando il locale è più pieno; su un manifesto, quando la gente passa davvero.</li>
        <li><strong>Calo improvviso:</strong> il supporto si è rovinato, è stato coperto o spostato. Vale la pena controllare di persona.</li>
        <li><strong>Pochi numeri:</strong> con qualche decina di scansioni non trarre conclusioni; aspetta che i dati crescano.</li>
      </ul>

      <h2>Un passo in più: le visite sul tuo sito</h2>
      <p>
        Le scansioni dicono quante persone hanno inquadrato il codice; quello che fanno dopo sul tuo sito
        lo vedi con il tuo strumento di analisi (per esempio Google Analytics). Per distinguere chi arriva
        dal QR Code aggiungi all’indirizzo di destinazione i parametri UTM, come{' '}
        <code>?utm_source=qr&amp;utm_medium=volantino</code>. Con un codice dinamico li puoi cambiare
        quando cambi campagna, senza ristampare.
      </p>

      <h2>Quanto a lungo restano i dati</h2>
      <p>
        Dipende dal piano: 30 giorni con Free, 90 con Starter, un anno con Pro. Se ti servono confronti tra
        stagioni o tra un anno e l’altro, esporta il CSV periodicamente o scegli il piano con lo storico
        più lungo. I dettagli sono nella pagina <Link href="/prezzi">Prezzi</Link>.
      </p>
      <p>
        Puoi iniziare con un <Link href="/genera/sito-web">QR Code dinamico per il tuo sito</Link> e
        guardare le prime scansioni già il giorno stesso.
      </p>
    </>
  );
}
