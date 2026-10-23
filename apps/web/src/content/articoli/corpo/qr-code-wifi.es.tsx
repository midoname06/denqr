import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Un código QR de Wi-Fi permite a los invitados conectarse a tu red escaneándolo con el móvil: sin
        contraseñas que dictar, que leer en un papelito o que teclear equivocándose en una letra. Es útil en
        un bar, un alojamiento, una oficina, una tienda o en casa cuando vienen amigos.
      </p>
      <p>
        Esta guía explica cómo crearlo, cómo elegir los ajustes correctos, qué escribir en el cartel que
        imprimes y cómo evitar los problemas más comunes.
      </p>

      <h2>Qué necesitas</h2>
      <ul>
        <li>El <strong>nombre exacto de la red</strong> (SSID), con mayúsculas y minúsculas.</li>
        <li>La <strong>contraseña</strong>, escrita exactamente como la teclearías en el móvil.</li>
        <li>El tipo de protección: casi siempre <strong>WPA</strong> (incluye WPA2 y WPA3). Lo encuentras en los ajustes del router.</li>
        <li>Si la red está <strong>oculta</strong> (no aparece en la lista de redes disponibles).</li>
      </ul>

      <h2>Cómo crear el código QR de Wi-Fi, paso a paso</h2>
      <ol>
        <li>
          Abre el <Link href="/genera/wifi">generador de códigos QR para Wi-Fi</Link>.
        </li>
        <li>
          Escribe el <strong>nombre de la red</strong> y la <strong>contraseña</strong>. Revisa cada carácter: un
          error aquí significa un código que no conecta a nadie.
        </li>
        <li>
          Elige la <strong>protección</strong> (WPA para casi todas las redes; “ninguna” solo si la red es
          abierta) y, si hace falta, marca la opción de red oculta.
        </li>
        <li>
          Personaliza los colores o añade el logotipo si quieres, manteniendo el código oscuro sobre fondo
          claro: con poco contraste los móviles tienen problemas para leerlo.
        </li>
        <li>
          Descarga el archivo. Para imprimir elige SVG o un PNG de alta resolución.
        </li>
        <li>
          <strong>Pruébalo</strong> antes de imprimir: escanéalo con un iPhone y con un Android y comprueba que
          conecta de verdad.
        </li>
      </ol>

      <h2>Cómo lo usan los invitados</h2>
      <p>
        Los invitados abren la <strong>cámara</strong> y apuntan al código: aparece la propuesta “Conectarse a
        la red…” y con un toque están dentro. En iPhone funciona con la cámara de serie; en la mayoría de los
        Android recientes también. No hace falta ninguna app. En un ordenador no funciona: allí hay que teclear
        la contraseña.
      </p>

      <h2>El cartel para imprimir</h2>
      <p>
        El código solo no basta: un buen cartel dice qué hacer y tiene una solución de reserva para quien no
        consiga escanearlo. Una versión que funciona, para adaptar a tu local:
      </p>
      <ul>
        <li><strong>Título:</strong> “Wi-Fi para invitados”.</li>
        <li><strong>Instrucción:</strong> “Abre la cámara y escanea el código para conectarte”.</li>
        <li><strong>Reserva, en pequeño:</strong> “Red: NombreDeLaRed · Contraseña: …”.</li>
        <li><strong>El código</strong>, grande, en el centro, con un margen blanco alrededor.</li>
      </ul>
      <p>
        Tamaño y posición: al menos 4 × 4 cm en las mesas, más grande (8 cm o más) en un cartel o rótulo
        colgado. Ponlo donde la gente se detiene: en recepción, en la barra, en la mesa, en la mesita de noche
        de la habitación. Plastifica la hoja con acabado mate, porque los reflejos del papel brillante
        dificultan la lectura.
      </p>

      <h2>Seguridad: dos cosas que debes saber</h2>
      <ul>
        <li>
          <strong>La contraseña está dentro del código.</strong> El invitado no la ve ni la teclea, pero quien
          decodifique el código QR puede leerla. Por eso conviene crear una <strong>red de invitados</strong>{' '}
          separada de la red principal: casi todos los routers la ofrecen.
        </li>
        <li>
          <strong>Si cambias la contraseña, el código impreso deja de funcionar.</strong> El código QR del Wi-Fi
          es por naturaleza <Link href="/risorse/qr-code-statico-o-dinamico">estático</Link>: todo lo que hace
          falta está escrito en el dibujo. Tras cambiar la contraseña tienes que crear uno nuevo y sustituir las
          hojas. Tenlo en cuenta antes de imprimir cien carteles.
        </li>
      </ul>

      <h2>Los errores más comunes</h2>
      <ul>
        <li>Nombre de la red escrito distinto del real (mayúsculas, espacios al final, “l” e “I”).</li>
        <li>Protección equivocada: si la red es WPA y eliges “ninguna”, el móvil no se conecta.</li>
        <li>Red oculta sin marcar la opción correspondiente.</li>
        <li>Código demasiado pequeño, con poco contraste o tapado por un reflejo.</li>
        <li>No haberlo probado con un móvil distinto del tuyo.</li>
      </ul>

      <h2>¿Y si quieres añadir el menú?</h2>
      <p>
        En bares y restaurantes el Wi-Fi y el menú suelen estar en la misma mesa. El código QR del menú, a
        diferencia del del Wi-Fi, es dinámico: puedes cambiar platos y precios sin reimprimir. Si quieres saber
        cómo hacerlo, está la guía{' '}
        <Link href="/risorse/menu-qr-code-ristorante">Cómo crear un menú con código QR para tu restaurante</Link>.
      </p>
    </>
  );
}
