import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';
import type { Articolo } from './tipi';

const euro = (n: number) => n.toFixed(2).replace('.', ',');

function Corpo() {
  return (
    <>
      <p>
        Un menu con QR Code è un codice stampato sul tavolo, sul bancone o in vetrina che i clienti
        inquadrano con la fotocamera del telefono: si apre il menu del tuo locale, senza scaricare
        nessuna app. Per un ristorante, un bar o una pizzeria significa smettere di stampare un menu
        nuovo a ogni cambio di prezzo o di piatto.
      </p>
      <p>
        Questa guida ti porta dal menu cartaceo al QR Code pronto da stampare. Servono circa 20 minuti.
      </p>

      <h2>Cosa ti serve prima di iniziare</h2>
      <ul>
        <li>Il menu attuale: una foto o un PDF vanno benissimo, oppure l’elenco dei piatti con i prezzi.</li>
        <li>Il nome del locale e, se vuoi, il logo e qualche foto dei piatti.</li>
        <li>Per ogni piatto, gli allergeni da indicare.</li>
      </ul>

      <h2>Come creare il menu con QR Code, passo dopo passo</h2>
      <ol>
        <li>
          <strong>Scegli il tipo “Menu”.</strong> Dalla pagina del{' '}
          <Link href="/genera/menu">generatore di QR Code per il menu</Link> parti dal modello pronto:
          è già impostato come menu digitale, con sezioni (antipasti, primi, bevande…) e piatti.
        </li>
        <li>
          <strong>Carica il menu che hai già.</strong> Puoi fotografare o caricare il PDF del menu
          cartaceo: DenQr legge sezioni, piatti e prezzi e li inserisce al posto tuo. In alternativa
          scrivi i piatti a mano.
        </li>
        <li>
          <strong>Controlla ogni voce.</strong> Una lettura automatica può sbagliare un prezzo o una
          parola: ricontrolla nomi, prezzi e descrizioni prima di pubblicare. Aggiungi gli allergeni
          a ogni piatto: sono informazioni che il cliente deve poter trovare.
        </li>
        <li>
          <strong>Scegli lo stile.</strong> Disposizione, colori, caratteri e foto del tuo locale. Il
          menu deve restare leggibile da telefono: poche foto ben scelte, testo chiaro, prezzi in
          evidenza.
        </li>
        <li>
          <strong>Aggiungi le lingue.</strong> Se hai clienti stranieri, puoi far tradurre il menu:
          chi lo apre sceglie la lingua che preferisce, con lo stesso QR Code.
        </li>
        <li>
          <strong>Genera il QR Code e scarica il file.</strong> Per la stampa scegli il formato in
          alta qualità (SVG o PDF): resta nitido anche su un espositore grande.
        </li>
      </ol>

      <h2>Perché conviene un QR Code dinamico</h2>
      <p>
        Un QR Code <strong>statico</strong> contiene l’indirizzo scritto dentro il disegno: se cambi
        indirizzo, devi ristampare tutto. Un QR Code <strong>dinamico</strong> punta a un indirizzo
        breve gestito da DenQr: il disegno non cambia mai, e tu modifichi il menu quando vuoi, anche
        dal telefono. Cambi un prezzo alle 18:00 e alle 18:01 i clienti lo vedono già aggiornato, con
        lo stesso QR Code già stampato sui tavoli. Per un menu è la scelta giusta quasi sempre.
      </p>
      <p>
        In più, dalle statistiche vedi quante volte il menu viene aperto, in quali giorni e a che ora:
        un’idea concreta dei momenti di punta del tuo locale.
      </p>

      <h2>Come stampare e dove metterlo</h2>
      <ul>
        <li>
          <strong>Dimensione:</strong> sui tavoli almeno 4 × 4 cm; su vetrina o locandina più grande,
          da 8 cm in su, perché si legga a un passo di distanza.
        </li>
        <li>
          <strong>Contrasto:</strong> codice scuro su sfondo chiaro. Evita colori simili tra codice e
          sfondo e non mettere il QR Code su immagini o texture.
        </li>
        <li>
          <strong>Margine:</strong> lascia uno spazio bianco attorno al codice, senza scritte che lo
          tocchino.
        </li>
        <li>
          <strong>Una frase accanto:</strong> “Inquadra per vedere il menu”. Molti non sanno che basta
          la fotocamera.
        </li>
        <li>
          <strong>Materiale:</strong> plastificato opaco o supporto rigido: i riflessi sulla carta
          lucida rendono difficile la lettura.
        </li>
        <li>
          <strong>Dove:</strong> su ogni tavolo, al bancone, in vetrina e sullo scontrino o sul sottobicchiere.
        </li>
      </ul>
      <p>
        Prima di stampare le copie, prova il codice con due telefoni diversi, uno recente e uno vecchio,
        e con poca luce.
      </p>

      <h2>Gli errori più comuni</h2>
      <ul>
        <li>Stampare un QR Code statico che punta a un PDF: al primo cambio di prezzo devi ristampare tutto.</li>
        <li>Un menu in PDF enorme che si carica lentamente: con poca rete il cliente rinuncia.</li>
        <li>Dimenticare gli allergeni, oppure non avere un’alternativa per chi non vuole usare il telefono.</li>
        <li>Non provare il codice stampato prima di distribuirlo.</li>
      </ul>

      <h2>Quanto costa</h2>
      <p>
        Il menu digitale è incluso nei piani <strong>Starter</strong> (da {euro(PREZZI_SEO.starter.mese)} € al
        mese) e <strong>Pro</strong> (da {euro(PREZZI_SEO.pro.mese)} € al mese). Puoi vedere cosa include ogni
        piano nella pagina <Link href="/prezzi">Prezzi</Link>.
      </p>
    </>
  );
}

export const menuQrCodeRistorante: Articolo = {
  slug: 'menu-qr-code-ristorante',
  titolo: 'Come creare un menu con QR Code per il tuo ristorante',
  descrizione:
    'Guida passo passo per creare il menu digitale del tuo locale con un QR Code: dal menu cartaceo al codice pronto da stampare, in circa 20 minuti.',
  pubblicato: '2026-10-21',
  minuti: 6,
  Corpo,
  domande: [
    {
      question: 'I clienti devono scaricare un’app per vedere il menu?',
      answer:
        'No. Basta aprire la fotocamera del telefono e inquadrare il QR Code: il menu si apre nel browser, senza installare nulla.',
    },
    {
      question: 'Posso cambiare piatti e prezzi senza ristampare il QR Code?',
      answer:
        'Sì, se il QR Code è dinamico, come quello del menu di DenQr. Modifichi il menu dal telefono o dal computer e il codice già stampato mostra subito la versione aggiornata.',
    },
    {
      question: 'Posso avere il menu in più lingue?',
      answer:
        'Sì. Puoi aggiungere le traduzioni e chi apre il menu sceglie la lingua che preferisce, con lo stesso QR Code. Controlla sempre il risultato prima di pubblicare.',
    },
    {
      question: 'Quanto deve essere grande il QR Code sul tavolo?',
      answer:
        'Almeno 4 × 4 cm, con un margine bianco attorno e un buon contrasto tra codice e sfondo. Su vetrine e locandine usa almeno 8 cm.',
    },
    {
      question: 'Che cosa succede al QR Code se il piano scade?',
      answer:
        'Il QR Code dinamico viene messo in pausa, non cancellato, e torna attivo quando riattivi il piano.',
    },
  ],
  cta: { titolo: 'Crea il tuo menu', accento: 'con QR Code', testo: 'Parti dal modello pronto e hai il codice da stampare in pochi minuti.', label: 'Crea il menu digitale', to: '/genera/menu' },
};
