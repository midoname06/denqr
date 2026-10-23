import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Un código QR que no se lee es peor que ninguno: quien lo escanea lo intenta dos veces y se rinde. Casi
        nunca el problema es el código, sino la impresión: demasiado pequeño, poco contraste, un reflejo, un
        margen comido por el corte. Esta guía reúne las reglas que importan antes de mandar cien copias a la
        imprenta.
      </p>

      <h2>1. El tamaño correcto depende de la distancia</h2>
      <p>
        La regla práctica: el lado del código QR debe ser al menos <strong>una décima parte de la distancia</strong>{' '}
        desde la que se escanea. Algunas referencias:
      </p>
      <ul>
        <li><strong>Tarjeta de visita, etiqueta, envase:</strong> al menos 2 × 2 cm (leído a 20 cm).</li>
        <li><strong>Mesa, folleto, menú:</strong> 3-4 cm (leído a 30-40 cm).</li>
        <li><strong>Cartel A4 o A3 en un escaparate:</strong> 8-10 cm (leído a 1 m).</li>
        <li><strong>Póster o valla:</strong> 20 cm o más (leído a varios metros).</li>
      </ul>
      <p>
        Cuanto más largo es el contenido, más denso es el dibujo y más espacio necesita. Un{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">código QR dinámico</Link> solo contiene una
        dirección corta, así que sigue siendo sencillo y se lee bien incluso pequeño.
      </p>

      <h2>2. Contraste: oscuro sobre claro</h2>
      <ul>
        <li>Código oscuro sobre fondo claro. Al revés (claro sobre oscuro) no todos los móviles lo leen.</li>
        <li>Si usas los colores de tu marca, elige el tono más oscuro para el código y uno muy claro para el fondo.</li>
        <li>Nada de imágenes, fotos o texturas detrás del código.</li>
        <li>Cuidado con los degradados: valen si todo el código sigue oscuro, no si una parte se aclara demasiado.</li>
      </ul>

      <h2>3. El margen blanco alrededor</h2>
      <p>
        El estándar pide un espacio vacío alrededor del código, la “zona de silencio”, de al menos 4 módulos
        (los cuadraditos que lo forman). No dejes que textos, líneas o bordes toquen el código, y deja margen
        también hacia el borde de corte de la hoja: la guillotina se desvía unos milímetros.
      </p>

      <h2>4. El formato del archivo</h2>
      <ul>
        <li><strong>SVG o PDF</strong> (vectoriales) para la imprenta: se mantienen nítidos a cualquier tamaño.</li>
        <li><strong>PNG</strong> para la web, el correo o una impresión de oficina; descárgalo grande y no lo amplíes después.</li>
        <li>No uses una captura de pantalla del código ni lo comprimas en JPG: los bordes se difuminan.</li>
      </ul>

      <h2>5. Materiales y acabados</h2>
      <ul>
        <li>Papel o plastificado <strong>mate</strong>: los reflejos del papel brillante son la primera causa de lecturas fallidas.</li>
        <li>Evita láminas, estampación en caliente, relieves y barnices justo encima del código.</li>
        <li>En superficies curvas (botellas, tazas) mantenlo pequeño respecto a la curva, o se deforma.</li>
        <li>En exteriores usa materiales resistentes al sol: un código descolorido pierde contraste.</li>
      </ul>

      <h2>6. Una frase que diga qué hacer</h2>
      <p>
        Junto al código escribe qué pasa: “Escanea para ver el menú”, “Escanea para guardar el contacto”,
        “Conéctate al Wi-Fi”. Mucha gente no sabe que basta la cámara, y una frase clara aumenta los
        escaneos. Un marco con la invitación, que puedes añadir desde el generador, hace el mismo trabajo.
      </p>

      <h2>7. La prueba antes de la tirada</h2>
      <ol>
        <li>Imprime un ejemplar al tamaño real, en el material real.</li>
        <li>Léelo con al menos dos móviles distintos, un iPhone y un Android, uno reciente y uno antiguo.</li>
        <li>Pruébalo a la distancia real y con la luz del sitio donde estará, también de noche.</li>
        <li>Comprueba que lleva a la página correcta. Solo entonces pide las copias.</li>
      </ol>

      <h2>Resumen rápido</h2>
      <ul>
        <li>Lado del código ≥ una décima parte de la distancia de lectura.</li>
        <li>Oscuro sobre claro, sin fondos complicados.</li>
        <li>Margen blanco alrededor, lejos del corte.</li>
        <li>SVG o PDF para imprimir, acabado mate.</li>
        <li>Una frase con la invitación y una prueba antes de imprimir.</li>
      </ul>
      <p>
        Puedes crear tu código con el <Link href="/genera">generador de códigos QR</Link>: al guardarlo,
        DenQr revisa el diseño y no acepta los que harían el código ilegible, por ejemplo con muy poco
        contraste.
      </p>
    </>
  );
}
