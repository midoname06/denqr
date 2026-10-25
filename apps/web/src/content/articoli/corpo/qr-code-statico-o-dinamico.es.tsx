import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoEs() {
  return (
    <>
      <p>
        Cuando creas un código QR en línea, tarde o temprano te preguntan si lo quieres{' '}
        <strong>estático</strong> o <strong>dinámico</strong>. El dibujo es el mismo: cambia lo que ocurre
        después de imprimir. Esta guía explica la diferencia en dos minutos y te ayuda a elegir sin tener que
        reimprimir nada meses después.
      </p>

      <h2>Qué es un código QR estático</h2>
      <p>
        En un código QR estático la información está <strong>escrita dentro del dibujo</strong>: una
        dirección web, un texto, la contraseña del Wi-Fi. Quien lo escanea lee directamente ese contenido.
      </p>
      <ul>
        <li>Funciona para siempre: no depende de ningún servicio, ni siquiera del sitio que lo creó.</li>
        <li>No se puede modificar. Si cambia la dirección, el código impreso ya no sirve.</li>
        <li>No se pueden contar los escaneos, porque nadie ve quién lo escanea.</li>
        <li>Cuanto más largo es el contenido, más denso y difícil de leer se vuelve el dibujo.</li>
      </ul>

      <h2>Qué es un código QR dinámico</h2>
      <p>
        Un código QR dinámico contiene una <strong>dirección corta</strong> gestionada por el servicio que lo
        crea. Cuando alguien lo escanea, pasa por esa dirección y se le envía al destino que elegiste. El
        destino lo puedes cambiar cuando quieras: el código impreso sigue siendo el mismo.
      </p>
      <ul>
        <li>Cambias el enlace, el menú o el archivo sin reimprimir.</li>
        <li>Ves cuántos escaneos recibes, en qué días y a qué hora, desde qué países y con qué dispositivos.</li>
        <li>El dibujo sigue siendo sencillo, porque dentro solo hay una dirección corta.</li>
        <li>Puedes ponerlo en pausa o fijar una fecha de caducidad.</li>
        <li>
          Depende del servicio que lo gestiona: si se cierra la cuenta, el código deja de funcionar. Por eso
          importa a quién eliges.
        </li>
      </ul>

      <h2>Las diferencias, en breve</h2>
      <ul>
        <li><strong>Modificarlo tras imprimir:</strong> estático no, dinámico sí.</li>
        <li><strong>Estadísticas de escaneos:</strong> estático no, dinámico sí.</li>
        <li><strong>Funciona aunque el servicio cierre:</strong> estático sí, dinámico no.</li>
        <li><strong>Legibilidad:</strong> el dibujo dinámico es más sencillo, sobre todo con contenidos largos.</li>
        <li><strong>Coste:</strong> el estático es gratis en todas partes, el dinámico suele tener límites o suscripción.</li>
      </ul>

      <h2>Cuál elegir</h2>
      <p>Hazte una sola pregunta: <strong>¿este código podría tener que cambiar después de imprimirlo?</strong></p>
      <ul>
        <li>
          <strong>Dinámico</strong> para todo lo que se actualiza o que quieres medir: el menú de un
          restaurante, folletos y carteles, tarjetas de visita, envases, campañas, eventos, el enlace a un
          sitio que puede cambiar.
        </li>
        <li>
          <strong>Estático</strong> para contenidos que no cambiarán nunca y que no necesitas medir: la
          contraseña del Wi-Fi de casa, un texto corto, un contacto personal, una etiqueta interna.
        </li>
      </ul>
      <p>
        La duda típica: “lo imprimo en mil folletos”. Si hay mil copias en circulación, elige dinámico. Un
        error en el enlace, descubierto tras imprimir, con un código estático cuesta mil folletos.
      </p>

      <h2>Cómo saber si un código QR es dinámico</h2>
      <p>
        Escanéalo y mira la dirección antes de que se abra la página. Si es una dirección corta del servicio
        (algo como <code>qr.denqr.com/abc123</code>) es dinámico. Si es directamente el sitio de destino, es
        estático.
      </p>

      <h2>Cómo funciona con DenQr</h2>
      <p>
        Con DenQr puedes crear códigos QR estáticos sin límites y sin suscripción, y códigos QR dinámicos en el
        plan <strong>Free</strong> (hasta 3, 500 escaneos cada uno, activos 6 meses) o en los planes <strong>Starter</strong> (desde {euro(PREZZI_SEO.starter.mese)} al
        mes) y <strong>Pro</strong> (desde {euro(PREZZI_SEO.pro.mese)} al mes), que incluyen más y quitan el límite de
        escaneos. Si un plan caduca, los códigos QR dinámicos que superen el límite del plan gratuito se ponen
        en pausa, no se borran, y vuelven a estar activos al reactivar el plan. Los detalles están en la página
        de <Link href="/prezzi">Precios</Link>.
      </p>
      <p>
        Puedes probarlo ahora mismo con un <Link href="/genera/sito-web">código QR para un sitio web</Link>: lo
        creas, lo imprimes y después cambias el destino desde el panel cuando lo necesites.
      </p>
    </>
  );
}
