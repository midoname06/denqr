import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoEs() {
  return (
    <>
      <p>
        Un menú con código QR es un código impreso en la mesa, en la barra o en el escaparate que los
        clientes escanean con la cámara del móvil: se abre el menú de tu local, sin descargar ninguna
        app. Para un restaurante, un bar o una pizzería significa dejar de imprimir un menú nuevo cada
        vez que cambia un precio o un plato.
      </p>
      <p>
        Esta guía te lleva del menú en papel al código QR listo para imprimir. Hacen falta unos 20 minutos.
      </p>

      <h2>Qué necesitas antes de empezar</h2>
      <ul>
        <li>El menú actual: vale una foto o un PDF, o simplemente la lista de platos con los precios.</li>
        <li>El nombre del local y, si quieres, el logotipo y algunas fotos de los platos.</li>
        <li>Para cada plato, los alérgenos que hay que indicar.</li>
      </ul>

      <h2>Cómo crear el menú con código QR, paso a paso</h2>
      <ol>
        <li>
          <strong>Elige el tipo “Menú”.</strong> Desde el{' '}
          <Link href="/genera/menu">generador de códigos QR para menús</Link> parte de la plantilla lista:
          ya está configurada como menú digital, con secciones (entrantes, principales, bebidas…) y platos.
        </li>
        <li>
          <strong>Sube el menú que ya tienes.</strong> Puedes fotografiar o subir el PDF del menú en papel:
          DenQr lee secciones, platos y precios y los introduce por ti. Si prefieres, escribe los platos a
          mano.
        </li>
        <li>
          <strong>Revisa cada línea.</strong> Una lectura automática puede equivocarse con un precio o una
          palabra: repasa nombres, precios y descripciones antes de publicar. Añade los alérgenos a cada
          plato: es información que el cliente debe poder encontrar.
        </li>
        <li>
          <strong>Elige el estilo.</strong> Disposición, colores, tipografías y fotos de tu local. El menú
          tiene que leerse bien en el móvil: pocas fotos bien elegidas, texto claro y precios bien visibles.
        </li>
        <li>
          <strong>Añade los idiomas.</strong> Si tienes clientes extranjeros, puedes traducir el menú: quien
          lo abre elige el idioma que prefiera, con el mismo código QR.
        </li>
        <li>
          <strong>Genera el código QR y descarga el archivo.</strong> Para imprimir elige el formato de alta
          calidad (SVG o PDF): se mantiene nítido incluso en un expositor grande.
        </li>
      </ol>

      <h2>Por qué conviene un código QR dinámico</h2>
      <p>
        Un código QR <strong>estático</strong> contiene la dirección escrita dentro del dibujo: si cambia
        la dirección, hay que volver a imprimirlo todo. Un código QR <strong>dinámico</strong> apunta a una
        dirección corta gestionada por DenQr: el dibujo no cambia nunca y tú modificas el menú cuando
        quieras, incluso desde el móvil. Cambias un precio a las 18:00 y a las 18:01 los clientes ya lo ven
        actualizado, con el mismo código QR ya impreso en las mesas. Para un menú es casi siempre la
        opción correcta.
      </p>
      <p>
        Además, en las estadísticas ves cuántas veces se abre el menú, en qué días y a qué hora: una idea
        concreta de los momentos de más afluencia de tu local.
      </p>

      <h2>Cómo imprimirlo y dónde colocarlo</h2>
      <ul>
        <li>
          <strong>Tamaño:</strong> al menos 4 × 4 cm en las mesas; en escaparates o carteles, más grande, de
          8 cm en adelante, para que se escanee desde un paso de distancia.
        </li>
        <li>
          <strong>Contraste:</strong> código oscuro sobre fondo claro. Evita colores parecidos entre el código
          y el fondo y no pongas el código QR sobre imágenes o texturas.
        </li>
        <li>
          <strong>Margen:</strong> deja un espacio en blanco alrededor del código, sin textos que lo toquen.
        </li>
        <li>
          <strong>Una frase al lado:</strong> “Escanea para ver el menú”. Mucha gente no sabe que basta la
          cámara.
        </li>
        <li>
          <strong>Material:</strong> plastificado mate o un soporte rígido: los reflejos del papel brillante
          dificultan la lectura.
        </li>
        <li>
          <strong>Dónde:</strong> en cada mesa, en la barra, en el escaparate y en el ticket o el posavasos.
        </li>
      </ul>
      <p>
        Antes de imprimir las copias, prueba el código con dos móviles distintos, uno reciente y uno
        antiguo, y con poca luz.
      </p>

      <h2>Los errores más comunes</h2>
      <ul>
        <li>Imprimir un código QR estático que apunta a un PDF: al primer cambio de precio hay que reimprimirlo todo.</li>
        <li>Un menú en PDF enorme que carga despacio: con poca cobertura el cliente se rinde.</li>
        <li>Olvidar los alérgenos, o no tener una alternativa para quien no quiere usar el móvil.</li>
        <li>No probar el código impreso antes de repartirlo.</li>
      </ul>

      <h2>Cuánto cuesta</h2>
      <p>
        El menú digital está incluido en los planes <strong>Starter</strong> (desde {euro(PREZZI_SEO.starter.mese)} al
        mes) y <strong>Pro</strong> (desde {euro(PREZZI_SEO.pro.mese)} al mes). Puedes ver qué incluye cada plan en
        la página de <Link href="/prezzi">Precios</Link>.
      </p>
    </>
  );
}
