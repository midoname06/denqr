import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Un código QR en la tarjeta de visita hace lo que una tarjeta de papel no sabe hacer: quien lo escanea
        recibe tus datos de contacto ya listos en el móvil, sin tener que copiar números y direcciones. El
        tipo de código QR que necesitas se llama <strong>vCard</strong>, por el nombre del formato estándar de
        contactos que iPhone y Android entienden por sí solos.
      </p>
      <p>
        En esta guía verás cómo crearlo, qué datos poner, cómo elegir entre la versión fija y la actualizable,
        y cómo imprimirlo para que se lea siempre.
      </p>

      <h2>Dos formas de hacer un código QR para la tarjeta de visita</h2>
      <h3>vCard estática: el contacto está dentro del código</h3>
      <p>
        Tus datos están escritos en el dibujo. Quien escanea el código ve la ficha del contacto y la guarda en
        la agenda con un toque.
      </p>
      <ul>
        <li>Funciona para siempre y no depende de ningún servicio.</li>
        <li>No se puede modificar: si cambias de número o de cargo, el código impreso sigue siendo el antiguo.</li>
        <li>Cuantos más campos añades, más denso y difícil de leer se vuelve el dibujo en una tarjeta pequeña.</li>
      </ul>
      <h3>vCard dinámica: una página de perfil que puedes actualizar</h3>
      <p>
        El código contiene una dirección corta que abre una página con tus datos y tus enlaces. Puedes cambiar
        la página cuando quieras, incluso después de imprimir las tarjetas.
      </p>
      <ul>
        <li>Actualizas teléfono, cargo, sitio web y redes sociales sin reimprimir.</li>
        <li>El dibujo sigue siendo sencillo, así que se lee mejor.</li>
        <li>Ves cuántas veces se escanea el código.</li>
        <li>Depende del servicio: el código funciona mientras la cuenta esté activa.</li>
      </ul>
      <p>
        Si imprimes muchas tarjetas, o si tu cargo y tus datos pueden cambiar, elige la versión{' '}
        <strong>dinámica</strong>. Si son pocas tarjetas y los datos son los de siempre, basta la estática. Para
        entender mejor la diferencia, tienes la guía{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">Código QR estático o dinámico</Link>.
      </p>

      <h2>Qué datos poner</h2>
      <p>
        La tarjeta es pequeña y la atención es poca: incluye lo necesario para que te vuelvan a llamar.
      </p>
      <ul>
        <li><strong>Nombre y apellidos</strong>, y si hace falta el cargo y la empresa.</li>
        <li><strong>Un teléfono</strong> (en el que de verdad quieras que te llamen) y <strong>un correo electrónico</strong>.</li>
        <li><strong>El sitio web</strong>, si tienes uno.</li>
        <li><strong>Las redes sociales profesionales</strong> (por ejemplo LinkedIn), si las usas para trabajar.</li>
        <li>La dirección solo si los clientes vienen a verte.</li>
      </ul>
      <p>
        Ojo con la privacidad: los datos de una vCard estática los puede leer <strong>cualquiera</strong> que
        escanee el código, incluso un desconocido que lo fotografíe sobre una mesa. Usa datos de contacto
        profesionales, no tu móvil personal ni la dirección de tu casa.
      </p>

      <h2>Cómo crear el código QR vCard, paso a paso</h2>
      <ol>
        <li>
          Abre el <Link href="/genera/vcard">generador de códigos QR vCard</Link>.
        </li>
        <li>Rellena los campos: nombre, cargo, empresa, teléfono, correo, sitio web y redes sociales.</li>
        <li>
          Elige el estilo: los colores de tu marca o negro sobre blanco. El contraste importa más que la
          estética.
        </li>
        <li>Descarga el código en SVG o en PNG de alta resolución, adecuados para imprimir.</li>
        <li>
          <strong>Pruébalo</strong> con un iPhone y con un Android antes de mandar las tarjetas a la imprenta:
          debe proponerte guardar el contacto con los datos correctos.
        </li>
      </ol>

      <h2>Cómo imprimirlo en la tarjeta</h2>
      <ul>
        <li>
          <strong>Tamaño:</strong> al menos 2 × 2 cm. En el reverso de una tarjeta estándar cabe bien un código
          de 2,5 cm.
        </li>
        <li>
          <strong>Contraste y margen:</strong> código oscuro sobre fondo claro, con un espacio blanco alrededor
          y sin texto que lo toque.
        </li>
        <li>
          <strong>Materiales y acabados:</strong> papel mate. Evita láminas, estampación en caliente o relieves
          sobre el código: los reflejos lo hacen ilegible.
        </li>
        <li>
          <strong>Una frase al lado:</strong> “Guarda mi contacto” o “Escanea para guardarme en tu agenda”.
          Mucha gente no sabe que basta la cámara.
        </li>
        <li>
          <strong>Prueba de impresión:</strong> imprime un ejemplar y léelo con dos móviles distintos antes de
          pedir las copias.
        </li>
      </ul>

      <h2>Dónde usar el mismo código QR, además de la tarjeta</h2>
      <ul>
        <li>En la firma del correo y en las presentaciones.</li>
        <li>En un roll-up o en el mostrador de una feria.</li>
        <li>En el escaparate o en el vehículo de empresa, para quien quiere el número sin copiarlo.</li>
      </ul>

      <h2>Los errores más comunes</h2>
      <ul>
        <li>Poner demasiados campos en una vCard estática: el código se vuelve ilegible a 2 cm.</li>
        <li>Imprimir el código demasiado pequeño o sobre un acabado brillante.</li>
        <li>Introducir el móvil personal y luego cambiarlo sin poder actualizar el código.</li>
        <li>No probar la tarjeta impresa con un móvil distinto del tuyo.</li>
      </ul>

      <h2>¿Y si quieres más que un contacto?</h2>
      <p>
        Si necesitas una página con varios enlaces, el botón “Guardar contacto” y tus redes sociales, está{' '}
        <Link href="/denqr-page">DenQr Page</Link>: una página que conectas a tu código QR, lista en pocos
        minutos.
      </p>
    </>
  );
}
