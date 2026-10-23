import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Los clientes satisfechos rara vez dejan una reseña por iniciativa propia: no porque no quieran, sino
        porque buscar tu ficha en Google, encontrarla y abrir el formulario requiere demasiados pasos. Un
        código QR que abre directamente la ventana “Escribir una reseña” quita casi todo el esfuerzo: escanea,
        pon las estrellas, escribe dos líneas, listo.
      </p>

      <h2>1. Consigue el enlace para reseñas de Google</h2>
      <ol>
        <li>Entra en tu <strong>Perfil de Empresa en Google</strong> (la ficha que aparece en Google Maps y en el buscador).</li>
        <li>Busca el botón <strong>“Pedir reseñas”</strong> (o “Conseguir más reseñas”).</li>
        <li>Copia el enlace que te ofrece Google: es una dirección corta que abre directamente el formulario de la reseña.</li>
      </ol>
      <p>
        Antes de seguir, abre el enlace desde el móvil y comprueba que se abre la ficha correcta, con el
        nombre de tu negocio.
      </p>

      <h2>2. Crea el código QR</h2>
      <ol>
        <li>
          Abre el <Link href="/genera/recensioni">generador de códigos QR para reseñas de Google</Link> y pega el enlace.
        </li>
        <li>Personaliza colores y logotipo si quieres, manteniendo un buen contraste.</li>
        <li>Añade un marco con la invitación, por ejemplo “¿Te ha gustado? Déjanos una reseña”.</li>
        <li>Descarga el archivo en SVG o PDF para imprimir y pruébalo con el móvil.</li>
      </ol>
      <p>
        Conviene un código QR dinámico: si un día cambias de ficha o quieres enviar a la gente a otra página,
        cambias el destino sin reimprimir, y mientras tanto ves cuántas veces se escanea.
      </p>

      <h2>3. Dónde colocarlo</h2>
      <ul>
        <li><strong>En el momento justo:</strong> cuando el cliente acaba de quedar contento. En la mesa al final de la comida, en caja, en la entrega.</li>
        <li><strong>En el ticket o el recibo</strong>, y en la tarjeta de agradecimiento dentro de los paquetes.</li>
        <li><strong>En la barra o en recepción</strong>, en un expositor de mesa bien visible.</li>
        <li><strong>En los correos</strong> de confirmación o de agradecimiento, como imagen con enlace.</li>
      </ul>
      <p>
        Para imprimir valen las reglas de siempre: al menos 3-4 cm en un expositor, oscuro sobre claro,
        acabado mate. Las tienes todas en la guía{' '}
        <Link href="/risorse/stampare-qr-code">Cómo imprimir un código QR que siempre se lea</Link>.
      </p>

      <h2>4. Cómo pedirlo (sin saltarse las normas de Google)</h2>
      <p>
        Google tiene normas precisas sobre las reseñas, y saltárselas puede llevar a que se eliminen reseñas o
        a limitaciones en la ficha. En la práctica:
      </p>
      <ul>
        <li><strong>No ofrezcas premios</strong> a cambio de una reseña: nada de descuentos, regalos ni sorteos.</li>
        <li><strong>Pídela a todos</strong>, no solo a los clientes que crees que están contentos.</li>
        <li><strong>No escribas reseñas</strong> en nombre de los clientes ni hagas que las escriban empleados o amigos.</li>
        <li>Pídela de forma sencilla y sincera: “Si te ha gustado, una reseña nos ayuda mucho”.</li>
      </ul>

      <h2>5. Después: responde a las reseñas</h2>
      <p>
        Responder a todas las reseñas, también a las críticas, muestra a quien lee que el negocio está
        presente y atento. Una respuesta breve y amable a una reseña negativa a menudo vale más que diez
        positivas.
      </p>

      <h2>Los errores más comunes</h2>
      <ul>
        <li>Usar el enlace de la ficha en lugar del de escribir la reseña: el cliente tiene que buscar el botón.</li>
        <li>Poner el código donde nadie se detiene, o demasiado pequeño para verlo.</li>
        <li>No decir qué pasa al escanearlo.</li>
        <li>Ofrecer un descuento a cambio de la reseña.</li>
      </ul>
    </>
  );
}
