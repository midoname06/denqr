import Link from '@/components/i18n/Link';
import { RiquadroGuida } from '@/components/site/RiquadroGuida';

export function CorpoEs() {
  return (
    <>
      <p>
        Para abrir WhatsApp en la PC, la computadora o el ordenador hay que escanear con el móvil el código QR que aparece en
        WhatsApp Web o en la app de escritorio. Se hace en pocos segundos, pero el menú que hay que abrir no
        está donde uno espera. Estos son los pasos para iPhone y Android, qué hacer si el código no se lee y
        cómo no caer en la estafa del QR de WhatsApp.
      </p>

      <h2>Cómo abrir WhatsApp Web con el código QR</h2>
      <ol>
        <li>En la computadora abre <strong>web.whatsapp.com</strong> en el navegador, o la app de WhatsApp para Windows o Mac: aparece un código QR.</li>
        <li>
          En el móvil abre WhatsApp. En <strong>Android</strong> toca los tres puntos de arriba a la derecha;
          en <strong>iPhone</strong> ve a <strong>Ajustes</strong>.
        </li>
        <li>Toca <strong>Dispositivos vinculados</strong> y luego <strong>Vincular un dispositivo</strong>. Si te lo pide, desbloquea con la cara, la huella o el código.</li>
        <li>Se abre la cámara: apunta al código QR de la pantalla del ordenador. En un momento tus chats aparecen también allí.</li>
      </ol>
      <p>
        No se usa la cámara normal del móvil: el QR de WhatsApp Web hay que escanearlo desde dentro de
        WhatsApp; si no, no pasa nada.
      </p>

      <RiquadroGuida
        slug="whatsapp"
        titolo="¿Tienes un negocio? Que tus clientes te escriban por WhatsApp"
        testo="Crea un código QR que abre un chat con tu número y un mensaje ya escrito, para el escaparate, las tarjetas y los folletos."
        label="Crear QR de WhatsApp"
      />

      <h2>WhatsApp en el PC: ¿navegador o app?</h2>
      <p>
        En el ordenador puedes usar WhatsApp de dos formas: en el navegador, abriendo <strong>web.whatsapp.com</strong>
        sin instalar nada, o con la <strong>app de WhatsApp para Windows o Mac</strong>. En los dos casos el
        código QR aparece en cuanto abres la página o la app, y se vincula igual desde el móvil. La app te
        avisa de los mensajes aunque el navegador esté cerrado; en un ordenador compartido es mejor el
        navegador, cerrando sesión al terminar. Si ya estás vinculado y quieres ver el QR otra vez, cierra
        sesión desde el menú de WhatsApp Web: el código vuelve a aparecer.
      </p>

      <h2>Si el código QR no se lee</h2>
      <ul>
        <li><strong>El código ha caducado:</strong> se renueva solo al cabo de un rato; si se queda gris, recarga la página.</li>
        <li><strong>La pantalla refleja o está muy oscura:</strong> sube el brillo, acerca o aleja el móvil y limpia la cámara.</li>
        <li><strong>El código es demasiado pequeño:</strong> amplía la página del navegador (Ctrl o Cmd y la tecla +).</li>
        <li><strong>Móvil o app sin actualizar:</strong> actualiza WhatsApp y vuelve a intentarlo.</li>
        <li><strong>Ya tienes 4 dispositivos vinculados:</strong> es el máximo; desvincula uno desde «Dispositivos vinculados».</li>
      </ul>
      <p>
        Si la cámara no funciona de ninguna manera, en la pantalla del QR también está la opción de
        vincular con el número de teléfono: WhatsApp muestra un código que se introduce en el móvil.
      </p>

      <h2>Si no aparece el código QR en la computadora</h2>
      <p>
        A veces la página de WhatsApp Web se queda cargando o muestra un recuadro vacío en lugar del QR.
        Casi siempre se arregla así:
      </p>
      <ul>
        <li><strong>Recarga la página</strong> o abre <strong>web.whatsapp.com</strong> en una ventana de incógnito.</li>
        <li><strong>Desactiva los bloqueadores</strong> de anuncios y las extensiones del navegador solo para esa página.</li>
        <li><strong>Usa un navegador actualizado:</strong> Chrome, Edge, Firefox o Safari en su última versión.</li>
        <li><strong>Revisa la conexión:</strong> en redes de oficina, escuela o con VPN, WhatsApp Web puede estar bloqueado.</li>
        <li><strong>Borra las cookies</strong> de web.whatsapp.com si el problema sigue.</li>
      </ul>

      <h2>Si la cámara del celular no se abre</h2>
      <p>
        Cuando tocas «Vincular un dispositivo» y no se abre la cámara, WhatsApp no tiene permiso para usarla.
        En <strong>Android</strong> ve a Ajustes del teléfono → Aplicaciones → WhatsApp → Permisos → Cámara;
        en <strong>iPhone</strong> ve a Configuración → WhatsApp y activa la Cámara. Luego cierra WhatsApp,
        ábrelo de nuevo y repite los pasos.
      </p>

      <h2>Vincular WhatsApp Web sin escanear el QR</h2>
      <ol>
        <li>En la pantalla del QR de la computadora elige <strong>Vincular con el número de teléfono</strong>.</li>
        <li>Escribe tu número con el código de país: la computadora muestra un código de 8 caracteres.</li>
        <li>
          En el celular abre WhatsApp → <strong>Dispositivos vinculados</strong> → <strong>Vincular un dispositivo</strong> y
          toca <strong>Vincular con el número de teléfono</strong>.
        </li>
        <li>Escribe el código que ves en la computadora: los chats aparecen en unos segundos.</li>
      </ol>
      <p>Es la mejor opción si la cámara está rota o si el QR no se lee de ninguna manera.</p>

      <h2>Cuánto tiempo sigue vinculado</h2>
      <p>
        El ordenador sigue vinculado aunque el móvil esté apagado o sin conexión, hasta 4 dispositivos a
        la vez. Eso sí, hay que abrir WhatsApp en el móvil principal al menos cada 14 días; si no, los
        dispositivos vinculados se desconectan y hay que escanear el QR de nuevo. En un ordenador que no es
        tuyo, cuando termines, cierra sesión desde el menú de WhatsApp Web o desvincula el dispositivo desde
        el móvil.
      </p>

      <h2>Cuidado con la estafa del QR de WhatsApp</h2>
      <p>
        Escanear el QR de WhatsApp Web da acceso a <strong>todos tus chats</strong> a quien haya abierto esa
        página. Por eso nunca escanees un QR de WhatsApp que te envíe alguien, ni siquiera un amigo o un
        supuesto servicio de atención al cliente: escanea solo el código que ves en tu propio ordenador. De
        vez en cuando revisa «Dispositivos vinculados» y desvincula los que no reconozcas.
      </p>

      <h2>Cómo sacar tu propio código QR de WhatsApp</h2>
      <p>
        Además del QR para vincular la computadora, WhatsApp tiene un <strong>código QR de tu contacto</strong>:
        quien lo escanea puede escribirte sin guardar tu número. En <strong>Android</strong> toca los tres
        puntos → Ajustes y luego el icono del QR junto a tu nombre; en <strong>iPhone</strong> ve a Configuración
        y toca el icono del QR junto a tu nombre. Desde ahí puedes compartirlo o guardarlo como imagen.
      </p>

      <h2>¿Y el código QR para que te escriban por WhatsApp?</h2>
      <p>
        Es otra cosa: un QR para imprimir en escaparates, tarjetas y folletos que abre un chat con tu
        número, incluso con un mensaje ya escrito. El cliente no tiene que guardar tu contacto: escanea y
        escribe. Puedes crearlo con el{' '}
        <Link href="/genera/whatsapp">generador de códigos QR para WhatsApp</Link>.
      </p>
    </>
  );
}
