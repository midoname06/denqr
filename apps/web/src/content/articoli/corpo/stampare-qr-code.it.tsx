import Link from '@/components/i18n/Link';

export function CorpoIt() {
  return (
    <>
      <p>
        Un QR Code che non si legge è peggio di nessun QR Code: chi lo inquadra ci prova due volte e
        rinuncia. Quasi sempre il problema non è il codice, ma la stampa: troppo piccolo, poco contrasto,
        un riflesso, un margine mangiato dal taglio. Questa guida raccoglie le regole che contano, prima
        di mandare in tipografia cento copie.
      </p>
      <h2>Stampare un QR Code in 3 passi</h2>
      <ol>
        <li>
          <strong>Crea il codice</strong> con il <Link href="/genera">generatore di QR Code</Link>: scegli il tipo
          (sito, menu, Wi-Fi, biglietto da visita…), scrivi il contenuto e personalizza colori e logo.
        </li>
        <li>
          <strong>Scaricalo per la stampa</strong>: in <strong>SVG</strong>, gratis e nitido a ogni dimensione,
          oppure in <strong>PDF</strong> già impaginato su un foglio A4 pronto per la stampante (con i piani a
          pagamento). Per una stampa piccola va bene anche un PNG grande.
        </li>
        <li>
          <strong>Stampa una prova</strong> alla dimensione reale e inquadrala con due telefoni prima di stampare
          tutte le copie.
        </li>
      </ol>


      <h2>1. La dimensione giusta dipende dalla distanza</h2>
      <p>
        La regola pratica: il lato del QR Code deve essere almeno <strong>un decimo della distanza</strong> da
        cui lo si inquadra. Qualche riferimento:
      </p>
      <ul>
        <li><strong>Biglietto da visita, etichetta, packaging:</strong> almeno 2 × 2 cm (letto a 20 cm).</li>
        <li><strong>Tavolo, volantino, menu:</strong> 3-4 cm (letto a 30-40 cm).</li>
        <li><strong>Locandina A4 o A3 in vetrina:</strong> 8-10 cm (letto a 1 m).</li>
        <li><strong>Manifesto o cartellone:</strong> 20 cm e oltre (letto a qualche metro).</li>
      </ul>
      <p>
        Più il contenuto è lungo, più il disegno è fitto e più spazio serve. Un{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR Code dinamico</Link> contiene solo un indirizzo
        breve, quindi resta semplice e si legge bene anche piccolo.
      </p>

      <h2>2. Contrasto: scuro su chiaro</h2>
      <ul>
        <li>Codice scuro su fondo chiaro. Il contrario (chiaro su scuro) non tutti i telefoni lo leggono.</li>
        <li>Se usi i colori del marchio, scegli la tinta più scura per il codice e una molto chiara per lo sfondo.</li>
        <li>Niente immagini, fotografie o texture dietro al codice.</li>
        <li>Attenzione ai gradienti: va bene se tutto il codice resta scuro, non se una parte schiarisce troppo.</li>
      </ul>

      <h2>3. Il margine bianco attorno</h2>
      <p>
        Lo standard chiede uno spazio vuoto attorno al codice, la “zona di quiete”, di almeno 4 moduli
        (i quadratini che lo compongono). Non mettere testo, linee o bordi a contatto con il codice e
        lascia margine anche verso il bordo di taglio del foglio: la taglierina sbaglia di qualche
        millimetro.
      </p>

      <h2>4. Il formato del file</h2>
      <ul>
        <li><strong>SVG o PDF</strong> (vettoriali) per la tipografia: restano nitidi a qualsiasi dimensione.</li>
        <li><strong>PNG</strong> per il web, le email o una stampa da ufficio; scaricalo grande e non ingrandirlo dopo.</li>
        <li>Non usare uno screenshot del codice e non comprimerlo in JPG: i bordi diventano sfumati.</li>
      </ul>
      <p>
        Un <strong>QR Code vettoriale</strong> non è fatto di pixel ma di forme: puoi ingrandirlo da un’etichetta
        a un cartellone e i bordi restano perfetti. Per questo è il formato che chiedono le tipografie. Su DenQr
        l’SVG si scarica gratis, anche per i codici statici; il PDF pronto da stampare arriva con il piano
        Starter e l’EPS con Pro. A 300 dpi, la risoluzione di stampa standard, un PNG da 1024 pixel misura circa
        8,7 cm e uno da 2048 pixel circa 17 cm: oltre, i bordi cominciano a sfocarsi.
      </p>

      <h2>5. Materiali e finiture</h2>
      <ul>
        <li>Carta o plastificazione <strong>opaca</strong>: i riflessi della carta lucida sono la prima causa di letture fallite.</li>
        <li>Evita lamine, stampa a caldo, rilievi e verniciature proprio sopra il codice.</li>
        <li>Su superfici curve (bottiglie, tazze) tienilo piccolo rispetto alla curvatura, o si deforma.</li>
        <li>All’esterno usa materiali resistenti al sole: un codice sbiadito perde contrasto.</li>
      </ul>
      <h2>Stampare un QR Code su adesivi ed etichette</h2>
      <p>
        Gli adesivi sono uno dei modi più pratici per portare un QR Code nel mondo reale: in vetrina, alla cassa,
        su un prodotto o su un macchinario. Qualche consiglio specifico:
      </p>
      <ul>
        <li><strong>Dimensione:</strong> il codice deve misurare almeno 2 × 2 cm, margine bianco escluso. Su un adesivo tondo il quadrato del codice deve stare tutto dentro il cerchio.</li>
        <li><strong>Materiale:</strong> vinile opaco o carta adesiva opaca; il vinile lucido riflette la luce e rende difficile la lettura.</li>
        <li><strong>Sul vetro:</strong> se l’adesivo va in vetrina, stampalo con fondo bianco coprente: un codice su trasparente non si legge con l’interno scuro dietro.</li>
        <li><strong>Fogli di etichette:</strong> scarica il codice in SVG o PDF e mettilo nel modello del tuo foglio di etichette per stamparne molte insieme.</li>
        <li><strong>All’esterno:</strong> usa vinile laminato resistente ai raggi UV, così il codice non perde contrasto al sole.</li>
      </ul>
      <p>
        Se gli adesivi restano attaccati a lungo, usa un{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR Code dinamico</Link>: se cambia il sito o l’offerta,
        aggiorni la destinazione senza staccare né ristampare niente.
      </p>


      <h2>6. Una frase che dica cosa fare</h2>
      <p>
        Accanto al codice scrivi cosa succede: “Inquadra per vedere il menu”, “Scansiona per salvare il
        contatto”, “Collegati al Wi-Fi”. Molte persone non sanno che basta la fotocamera, e una frase
        chiara aumenta le scansioni. Una cornice con l’invito, che puoi aggiungere dal generatore, fa lo
        stesso lavoro.
      </p>

      <h2>7. La prova prima della tiratura</h2>
      <ol>
        <li>Stampa un esemplare alla dimensione reale, sul materiale reale.</li>
        <li>Leggilo con almeno due telefoni diversi, un iPhone e un Android, uno recente e uno vecchio.</li>
        <li>Prova alla distanza vera e con la luce del posto in cui starà, anche di sera.</li>
        <li>Controlla che porti alla pagina giusta. Solo allora ordina le copie.</li>
      </ol>

      <h2>Riassunto veloce</h2>
      <ul>
        <li>Lato del codice ≥ un decimo della distanza di lettura.</li>
        <li>Scuro su chiaro, niente sfondi complicati.</li>
        <li>Margine bianco attorno, lontano dal taglio.</li>
        <li>SVG o PDF per la stampa, finitura opaca.</li>
        <li>Una frase con l’invito e una prova prima di stampare.</li>
      </ul>
      <p>
        Puoi creare il tuo codice dal <Link href="/genera">generatore di QR Code</Link>: quando lo salvi,
        DenQr controlla il disegno e non accetta quelli che renderebbero il codice illeggibile, per
        esempio con un contrasto troppo basso.
      </p>
    </>
  );
}
