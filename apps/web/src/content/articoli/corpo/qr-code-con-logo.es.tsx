import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Un código QR con el logotipo en el centro se reconoce al instante, parece más fiable y se asocia a tu
        marca. Pero hay un riesgo: el logotipo tapa una parte del dibujo, y si tapa demasiado el código deja de
        leerse. Así funciona y así se pone sin problemas.
      </p>

      <h2>Por qué un código QR aguanta un logotipo</h2>
      <p>
        Los códigos QR incluyen <strong>corrección de errores</strong>: una parte de los datos se repite para que
        el código se lea aunque esté algo dañado o tapado. En el nivel más alto se puede perder hasta un 30%
        del dibujo, aproximadamente. El logotipo aprovecha justo ese margen: tapa algunos módulos y el móvil
        reconstruye los que faltan.
      </p>
      <p>
        En DenQr, cuando añades un logotipo, la corrección de errores se pone automáticamente en el nivel{' '}
        <strong>alto</strong> y el logotipo ocupa más o menos una quinta parte del ancho del código: suficiente
        para verse, no tanto como para romper la lectura.
      </p>

      <h2>Cómo añadir el logotipo, paso a paso</h2>
      <ol>
        <li>
          Abre el <Link href="/genera">generador de códigos QR</Link> y elige el tipo que necesitas.
        </li>
        <li>En la sección de personalización abre la pestaña <strong>Logo</strong> y sube el archivo.</li>
        <li>Revisa la vista previa: el logotipo queda en el centro y los tres cuadrados de las esquinas deben verse bien.</li>
        <li>Elige colores con buen contraste: código oscuro, fondo claro.</li>
        <li>Descarga el código y <strong>pruébalo</strong> con al menos dos móviles antes de imprimirlo.</li>
      </ol>

      <h2>Qué logotipo funciona mejor</h2>
      <ul>
        <li><strong>Sencillo y compacto:</strong> el símbolo o la inicial, no el logotipo completo con un nombre largo.</li>
        <li><strong>Cuadrado o redondo:</strong> las formas muy anchas tapan más módulos a igual altura.</li>
        <li><strong>Con un fondo sólido</strong> (blanco o del color de la marca) y algo de margen alrededor: se distingue mejor del dibujo.</li>
        <li><strong>Un archivo de buena calidad:</strong> PNG con fondo transparente o SVG, no una foto pixelada.</li>
      </ul>

      <h2>Reglas para no estropear el código</h2>
      <ul>
        <li><strong>No tapes los “ojos”:</strong> los tres cuadrados de las esquinas sirven al móvil para encontrar el código.</li>
        <li><strong>No agrandes el logotipo:</strong> en DenQr el tamaño ya está fijado; si retocas el código en un programa de diseño, no lo hagas más grande, porque es la primera causa de que un código deje de leerse.</li>
        <li>
          <strong>Mejor un código dinámico:</strong> contiene una dirección corta, así que el dibujo tiene menos
          módulos y aguanta mejor el logotipo. Un código estático con una dirección larga es más denso y más
          frágil. Mira <Link href="/risorse/qr-code-statico-o-dinamico">estático o dinámico</Link>.
        </li>
        <li><strong>Imprímelo con tamaño suficiente:</strong> el logotipo resta algo de margen a la lectura, así que no bajes de 2,5-3 cm.</li>
        <li><strong>El contraste primero:</strong> ni el logotipo más bonito salva un código gris claro sobre blanco.</li>
      </ul>

      <h2>Cómo saber si es demasiado</h2>
      <p>
        Si el móvil tarda más de un segundo en reconocerlo, o solo algunos móviles lo leen, el código está al
        límite: simplifica el logotipo, aumenta el contraste o el tamaño de impresión. Al guardar, DenQr
        descarta los diseños que harían el código ilegible; aun así, la prueba con móviles distintos es el
        control que cuenta.
      </p>
      <p>
        Para el resto de reglas de impresión tienes la guía{' '}
        <Link href="/risorse/stampare-qr-code">Cómo imprimir un código QR que siempre se lea</Link>.
      </p>
    </>
  );
}
