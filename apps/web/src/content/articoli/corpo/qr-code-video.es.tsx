import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Un código QR para un vídeo pone en marcha una grabación en cuanto alguien lo escanea con el móvil:
        la presentación de un producto en el envase, un tutorial de montaje en el manual, el saludo de los
        novios en la tarjeta de mesa, la visita virtual de una casa en el cartel de “se vende”. Sin enlaces
        que copiar ni títulos que buscar en YouTube.
      </p>
      <p>
        Esta guía explica las dos opciones (un vídeo en YouTube o Vimeo, o un archivo MP4 que ya está en
        línea), cómo crear el código paso a paso y cómo evitar que quien lo escanea se quede delante de
        una pantalla en blanco.
      </p>

      <h2>Dos formas de enlazar un vídeo</h2>
      <ul>
        <li>
          <strong>Enlace de YouTube o Vimeo.</strong> El vídeo se queda donde lo publicaste y la página del
          QR lo muestra listo para reproducir. Es la opción adecuada para vídeos largos o de alta calidad:
          no hay límites de peso y la reproducción es rápida con cualquier conexión.
        </li>
        <li>
          <strong>Enlace directo a un archivo (MP4 o WebM).</strong> Si el vídeo ya está en línea en tu web
          o en un espacio de almacenamiento, pega el enlace al archivo: la página del QR lo reproduce sin
          pasar por otros sitios, sin publicidad y sin vídeos recomendados al final. El vídeo se queda
          donde está, así que en DenQr no ocupa espacio.
        </li>
      </ul>

      <h2>Cómo crear el código QR del vídeo, paso a paso</h2>
      <ol>
        <li>
          Abre el <Link href="/genera/video">generador de códigos QR para vídeos</Link>.
        </li>
        <li>
          Pega el <strong>enlace del vídeo</strong>: YouTube, Vimeo o el enlace directo a un archivo .mp4
          o .webm.
        </li>
        <li>
          Añade un <strong>título</strong> y, si quieres, un par de líneas de descripción: aparecen debajo
          del vídeo y explican a quien lo abre qué está viendo.
        </li>
        <li>
          Si necesitas un paso siguiente, añade un <strong>botón</strong> con su enlace: “Compra el
          producto”, “Reserva una visita”, “Escríbenos por WhatsApp”.
        </li>
        <li>
          Elige si el vídeo debe <strong>empezar solo</strong>. En ese caso arranca sin sonido: los móviles
          bloquean el audio automático y quien lo ve lo activa con un toque.
        </li>
        <li>
          Personaliza el código (colores, forma, logotipo, marco con texto) y descárgalo en PNG o SVG.
        </li>
        <li>
          <strong>Pruébalo</strong> con un iPhone y con un Android, también con datos móviles y no solo con
          el wifi de casa.
        </li>
      </ol>

      <h2>Por qué el código QR del vídeo es dinámico</h2>
      <p>
        Un vídeo no se puede “escribir” dentro de un código QR: el código solo contiene una dirección corta
        que lleva a la página del vídeo. Por eso en DenQr el QR Vídeo es siempre{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dinámico</Link>, y la ventaja es concreta: si
        mañana grabas una versión mejor, cambias el vídeo desde el panel y el código ya impreso muestra
        enseguida la nueva. En las <Link href="/risorse/statistiche-qr-code">estadísticas</Link> ves
        además cuántas personas lo escanean, cuándo y desde qué dispositivo.
      </p>

      <h2>Dónde usarlo: algunas ideas concretas</h2>
      <ul>
        <li><strong>Envases y etiquetas:</strong> cómo se usa el producto, en 30 segundos.</li>
        <li><strong>Manuales e instrucciones:</strong> el montaje mostrado en lugar de descrito.</li>
        <li><strong>Inmuebles:</strong> la visita de la casa en el cartel del escaparate o del portal.</li>
        <li><strong>Eventos y bodas:</strong> un saludo, el tráiler o el vídeo recuerdo.</li>
        <li><strong>Tiendas y ferias:</strong> la demostración de un producto junto a la estantería o en el estand.</li>
        <li><strong>Currículums y portfolios:</strong> una breve presentación en vídeo impresa en la hoja.</li>
      </ul>

      <h2>Cómo preparar el vídeo para que se vea bien en el móvil</h2>
      <ul>
        <li>
          <strong>Breve:</strong> quien escanea un código en la calle o en una tienda mira unos pocos
          segundos. Pon la información importante al principio.
        </li>
        <li>
          <strong>Ligero:</strong> si usas un archivo MP4 bastan 720p y una compresión normal (H.264
          funciona en todas partes). Un archivo enorme carga despacio con datos móviles.
        </li>
        <li>
          <strong>Comprensible sin sonido:</strong> muchos lo ven con el volumen a cero. Añade subtítulos o
          textos en el vídeo.
        </li>
        <li>
          <strong>Vertical o cuadrado</strong> si solo lo verán desde el móvil: ocupa toda la pantalla.
        </li>
      </ul>

      <h2>Los errores más comunes</h2>
      <ul>
        <li>Vídeo de YouTube configurado como “privado”: quien escanea el código no lo ve. Usa “público” u “oculto”.</li>
        <li>Código que lleva directamente a un archivo para descargar en lugar de a una página que lo reproduce.</li>
        <li>Ningún texto junto al código: añade “Mira el vídeo” o “Escanea para ver cómo se monta”.</li>
        <li>Código demasiado pequeño o con poco contraste. Para las medidas adecuadas está la guía sobre <Link href="/risorse/stampare-qr-code">cómo imprimir un código QR</Link>.</li>
        <li>No haberlo probado fuera del wifi de casa.</li>
      </ul>
    </>
  );
}
