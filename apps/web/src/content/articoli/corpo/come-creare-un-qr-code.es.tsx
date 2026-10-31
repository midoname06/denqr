import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Crear un código QR lleva un minuto y no hace falta instalar nada: basta un generador online, el
        contenido que quieres meter (un enlace, la contraseña del WiFi, un contacto…) y una prueba con el
        móvil antes de imprimirlo. Así se hace, paso a paso, y estos son los errores que conviene evitar.
      </p>

      <h2>Qué necesitas</h2>
      <ul>
        <li><strong>El contenido:</strong> la dirección de una web, un texto, una red WiFi, un número de teléfono, un archivo…</li>
        <li><strong>Un generador de códigos QR:</strong> por ejemplo el <Link href="/genera">generador gratuito de DenQr</Link>, que funciona desde el navegador, también en el móvil.</li>
        <li><strong>Un móvil</strong> para probar el código antes de usarlo.</li>
      </ul>

      <h2>Cómo crear un código QR en 6 pasos</h2>
      <ol>
        <li>
          <strong>Elige el tipo.</strong> «Sitio web» para un enlace, «WiFi» para la red, «vCard» para tus
          datos de contacto, «Archivo» para un PDF o una foto, «Texto» para un mensaje. El tipo decide qué
          pasa cuando alguien lo escanea.
        </li>
        <li><strong>Introduce el contenido.</strong> Pega el enlace o rellena los campos: la vista previa se actualiza mientras escribes.</li>
        <li>
          <strong>Elige estático o dinámico.</strong> El QR estático contiene el dato en sí: es gratis para
          siempre pero no se puede cambiar. El dinámico contiene una dirección corta: puedes cambiar el
          destino después de imprimirlo y ver los escaneos. Si tienes dudas, lee{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">código QR estático o dinámico</Link>.
        </li>
        <li><strong>Personalízalo.</strong> Colores de tu marca, forma de los módulos, logo en el centro y un marco con «Escanéame».</li>
        <li><strong>Descárgalo.</strong> PNG para pantallas y documentos, SVG (vectorial) para la imprenta.</li>
        <li><strong>Pruébalo.</strong> Escanéalo con dos móviles distintos, al tamaño al que lo vas a imprimir.</li>
      </ol>

      <h2>Crear un código QR desde el móvil o el ordenador</h2>
      <p>
        El proceso es el mismo: el generador se abre en el navegador, así que funciona en iPhone, Android,
        PC y Mac. En el ordenador es más cómodo personalizarlo y descargar el SVG; en el móvil es más rápido
        probarlo enseguida con la cámara.
      </p>

      <h2>Crear un código QR gratis: qué es gratis de verdad</h2>
      <p>
        En DenQr los QR estáticos son gratuitos, no caducan y no tienen límite de escaneos; para
        descargarlos basta una cuenta gratuita. Con la misma cuenta puedes probar hasta 3 QR dinámicos,
        activos durante 6 meses. Los planes de pago solo hacen falta si necesitas muchos códigos dinámicos,
        estadísticas más largas o funciones como el menú digital.
      </p>

      <h2>Los errores más comunes</h2>
      <ul>
        <li><strong>Enlace equivocado o provisional:</strong> revisa la dirección antes de imprimir; con un QR estático no hay vuelta atrás.</li>
        <li><strong>Poco contraste:</strong> módulos oscuros sobre fondo claro, siempre. El amarillo claro o el gris sobre blanco no se leen.</li>
        <li><strong>Demasiado pequeño:</strong> al menos 2 cm de lado en tarjetas y folletos, más si se escanea desde lejos.</li>
        <li><strong>Sin margen:</strong> deja un borde libre alrededor del código, sin textos ni imágenes encima.</li>
        <li><strong>Sin indicación:</strong> una frase como «Escanea para ver la carta» explica por qué escanearlo.</li>
      </ul>
      <p>
        Para medidas, materiales y comprobaciones de impresión, consulta la guía{' '}
        <Link href="/risorse/stampare-qr-code">Cómo imprimir un código QR que siempre se lea</Link>.
      </p>
    </>
  );
}
