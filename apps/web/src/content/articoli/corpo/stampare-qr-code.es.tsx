import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Un código QR que no se lee es peor que ninguno: quien lo escanea lo intenta dos veces y se rinde. Casi
        nunca el problema es el código, sino la impresión: demasiado pequeño, poco contraste, un reflejo, un
        margen comido por el corte. Esta guía reúne lo que hay que saber para imprimir un QR: cómo crearlo y
        descargarlo, qué tamaño darle, qué formato usar y cómo probarlo antes de mandar cien copias a la
        imprenta.
      </p>

      <h2>Imprimir un QR en 3 pasos</h2>
      <ol>
        <li>
          <strong>Crea el código</strong> en el <Link href="/genera">generador de códigos QR</Link>: elige el
          tipo (web, menú, Wi-Fi, tarjeta de visita…), escribe el contenido y personaliza colores y logo.
        </li>
        <li>
          <strong>Descárgalo para imprimir</strong>: en <strong>SVG</strong>, gratis y nítido a cualquier
          tamaño, o en <strong>PDF</strong> ya colocado en una página A4 lista para la impresora (con los planes
          de pago). Para una impresión pequeña también vale un PNG grande.
        </li>
        <li>
          <strong>Imprime una prueba</strong> al tamaño real y escanéala con dos móviles antes de imprimir todas
          las copias.
        </li>
      </ol>

      <h2>1. El tamaño correcto depende de la distancia</h2>
      <p>
        La regla práctica: el lado del código QR debe ser al menos <strong>una décima parte de la distancia</strong>{' '}
        desde la que se escanea. Algunas referencias:
      </p>
      <ul>
        <li><strong>Tarjeta de visita, etiqueta, envase:</strong> al menos 2 × 2 cm (leído a 20 cm). Si descargas un PNG, basta con 1024 píxeles.</li>
        <li><strong>Mesa, folleto, menú:</strong> 3-4 cm (leído a 30-40 cm). PNG de 1024 píxeles o, mejor, SVG o PDF.</li>
        <li><strong>Cartel A4 o A3 en un escaparate:</strong> 8-10 cm (leído a 1 m). PNG de 2048 píxeles o un archivo vectorial.</li>
        <li><strong>Póster o valla:</strong> 20 cm o más (leído a varios metros). Solo SVG, PDF o EPS.</li>
      </ul>
      <p>
        Como referencia, a 300 ppp (la resolución estándar de impresión) un PNG de 1024 píxeles mide unos 8,7
        cm y uno de 2048 píxeles unos 17 cm: por encima de esos tamaños el borde empieza a verse borroso.
      </p>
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

      <h2>4. El formato del archivo: QR en SVG, PDF o PNG</h2>
      <ul>
        <li><strong>SVG o PDF</strong> (vectoriales) para la imprenta: se mantienen nítidos a cualquier tamaño.</li>
        <li><strong>EPS</strong> si la imprenta o el diseñador trabajan con Illustrator.</li>
        <li><strong>PNG</strong> para la web, el correo o una impresión de oficina; descárgalo grande y no lo amplíes después.</li>
        <li>No uses una captura de pantalla del código ni lo comprimas en JPG: los bordes se difuminan.</li>
      </ul>
      <p>
        Un <strong>QR vectorial</strong> no está hecho de píxeles sino de formas: puedes ampliarlo de una
        etiqueta a una valla y los bordes siguen siendo perfectos. Por eso es el formato que piden las
        imprentas. En DenQr el SVG se descarga gratis, también para los códigos estáticos; el PDF listo para
        imprimir llega con el plan Starter y el EPS con Pro.
      </p>

      <h2>5. Materiales y acabados</h2>
      <ul>
        <li>Papel o plastificado <strong>mate</strong>: los reflejos del papel brillante son la primera causa de lecturas fallidas.</li>
        <li>Evita láminas, estampación en caliente, relieves y barnices justo encima del código.</li>
        <li>En superficies curvas (botellas, tazas) mantenlo pequeño respecto a la curva, o se deforma.</li>
        <li>En exteriores usa materiales resistentes al sol: un código descolorido pierde contraste.</li>
      </ul>

      <h2>Imprimir un QR en pegatinas y etiquetas</h2>
      <p>
        Las pegatinas son una de las formas más prácticas de poner un QR en el mundo real: en el escaparate,
        en la caja, en un producto o en un equipo. Algunos consejos específicos:
      </p>
      <ul>
        <li><strong>Tamaño:</strong> que el código mida al menos 2 × 2 cm, sin contar el margen blanco. En una pegatina redonda, el cuadrado del código debe quedar entero dentro del círculo.</li>
        <li><strong>Material:</strong> vinilo mate o papel adhesivo mate; el vinilo brillante refleja la luz y dificulta la lectura.</li>
        <li><strong>En cristal:</strong> si la pegatina va en el escaparate, imprímela con fondo blanco opaco: un código sobre transparente no se lee con el interior oscuro detrás.</li>
        <li><strong>Hojas de etiquetas:</strong> descarga el código en PDF o SVG y colócalo en la plantilla de tu hoja de etiquetas para imprimir varias a la vez.</li>
        <li><strong>Exterior:</strong> usa vinilo laminado resistente a los rayos UV para que el código no pierda contraste con el sol.</li>
      </ul>
      <p>
        Si las pegatinas van a estar mucho tiempo pegadas, usa un{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">código QR dinámico</Link>: si cambia la web o la
        oferta, actualizas el destino sin despegar ni volver a imprimir nada.
      </p>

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
