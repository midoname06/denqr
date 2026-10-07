import Image from 'next/image';

/**
 * Il percorso di un QR Code in una sola immagine, senza parole (il sito è
 * multilingua): un QR stampato su un poster, il telefono che lo inquadra,
 * la pagina che si apre. Le tre scene sono illustrazioni generate con
 * Higgsfield (`scripts/higgsfield-image.mjs`); sfondi tolti, montaggio,
 * frecce e logo DenQr aggiunti a mano, così il marchio è quello vero.
 *
 * Sta nello spazio che resta a sinistra del builder, accanto all'anteprima
 * (vedi la prop `spazioSotto` di `QrBuilder`).
 */
export function PercorsoQr({ className }: { className?: string }) {
  return (
    <figure
      className={
        'overflow-hidden rounded-panel border border-line bg-surface ' + (className ?? '')
      }
    >
      <Image
        src="/home/percorso-qr.webp"
        alt="Come funziona un QR Code: si stampa su un poster o un biglietto, il telefono lo inquadra e si apre subito la pagina collegata. Il logo DenQr è in alto a destra."
        width={1632}
        height={918}
        sizes="(min-width: 1024px) 816px, 100vw"
        className="block h-auto w-full"
      />
    </figure>
  );
}
