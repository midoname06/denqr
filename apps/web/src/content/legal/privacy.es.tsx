import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Política de privacidad, versión en español (mismo contenido que la italiana). */
export function PrivacyEs() {
  return (
    <>
      <p>
        Esta información explica cómo <strong>DenQr</strong> («nosotros») recoge y trata los datos
        personales de quienes visitan <a href="https://denqr.com">denqr.com</a>, crean una cuenta o
        escanean un código QR generado con el servicio. Se facilita conforme al Reglamento (UE)
        2016/679 («RGPD»).
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable es DenQr. Para cualquier solicitud sobre tus datos puedes escribir a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> o a{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
      </p>

      <h2>2. Qué datos recogemos</h2>
      <h3>Si creas una cuenta</h3>
      <ul>
        <li>Nombre, dirección de correo y contraseña (guardada solo cifrada, nunca en claro).</li>
        <li>
          Si accedes con Google: nombre, correo, imagen de perfil y un identificador técnico
          proporcionado por Google. No recibimos tu contraseña de Google y no podemos acceder a tus
          datos de Google más allá de estos.
        </li>
        <li>Dirección IP y tipo de navegador en el momento del acceso, por la seguridad de la cuenta.</li>
        <li>Contenidos que introduces en los códigos QR (enlaces, textos, archivos subidos, datos de contacto de una vCard).</li>
        <li>Datos de facturación, si contratas un plan de pago.</li>
      </ul>
      <h3>Si escaneas un código QR dinámico</h3>
      <ul>
        <li>
          Fecha y hora del escaneo, país y ciudad aproximados (obtenidos de la IP), tipo de
          dispositivo, sistema operativo y navegador. La dirección IP completa{' '}
          <strong>no se conserva</strong>. La geolocalización aproximada usa la base de datos{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licencia CC BY 4.0), consultada en local: la IP no se envía a DB-IP.
        </li>
      </ul>
      <h3>Si nos escribes o te suscribes al boletín</h3>
      <ul>
        <li>Nombre, correo, teléfono (si lo indicas) y el contenido del mensaje.</li>
        <li>Para el boletín: dirección de correo, fecha de suscripción e IP como prueba del consentimiento.</li>
      </ul>

      <h2>3. Por qué los tratamos</h2>
      <ul>
        <li>
          <strong>Para prestar el servicio</strong> (base jurídica: ejecución del contrato): crear y
          gestionar tu cuenta, generar y hacer funcionar los códigos QR, mostrarte las estadísticas.
        </li>
        <li>
          <strong>Por seguridad</strong> (interés legítimo): prevenir abusos, accesos no autorizados
          y fraudes.
        </li>
        <li>
          <strong>Para comunicaciones del servicio</strong> (ejecución del contrato): confirmación
          del correo, restablecimiento de contraseña, avisos sobre la cuenta.
        </li>
        <li>
          <strong>Para el boletín</strong> (consentimiento): solo si te suscribes, y puedes darte de
          baja en cualquier momento desde el enlace que aparece en cada correo.
        </li>
        <li>
          <strong>Por obligaciones legales</strong>: conservación de los documentos fiscales.
        </li>
      </ul>

      <h2>4. Quién trata los datos por cuenta nuestra</h2>
      <p>
        Contamos con proveedores que actúan como encargados del tratamiento, todos vinculados por
        contrato y conformes con el RGPD:
      </p>
      <ul>
        <li><strong>Railway</strong> — alojamiento de la aplicación y de la base de datos.</li>
        <li><strong>Cloudflare</strong> — red de distribución, protección del sitio, almacenamiento de los archivos subidos y reenvío de correo.</li>
        <li><strong>Resend</strong> — envío de los correos del servicio y del boletín.</li>
        <li><strong>Google</strong> — solo si eliges acceder con tu cuenta de Google.</li>
        <li><strong>Stripe</strong> — gestión de pagos; los datos de la tarjeta los trata exclusivamente Stripe y nunca pasan por nuestros servidores.</li>
      </ul>
      <p>
        Algunos de estos proveedores pueden tratar datos fuera de la Unión Europea, sobre la base de
        las cláusulas contractuales tipo aprobadas por la Comisión Europea.
      </p>

      <h2>5. Cuánto tiempo los conservamos</h2>
      <ul>
        <li>Datos de la cuenta: mientras la cuenta exista, y se eliminan en los 30 días siguientes a su eliminación.</li>
        <li>Estadísticas de escaneo: mientras exista el código QR al que se refieren.</li>
        <li>Mensajes del formulario de contacto: 24 meses.</li>
        <li>Suscripción al boletín: hasta la baja.</li>
        <li>Documentos fiscales: 10 años, como exige la ley.</li>
      </ul>

      <h2>6. Tus derechos</h2>
      <p>
        En cualquier momento puedes solicitar el acceso a tus datos, su rectificación o supresión,
        la limitación del tratamiento, la portabilidad, u oponerte al tratamiento basado en el
        interés legítimo. Puedes retirar el consentimiento al boletín sin que ello afecte a los
        tratamientos ya realizados. Escribe a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: respondemos en un plazo de 30
        días.
      </p>
      <p>
        También tienes derecho a presentar una reclamación ante una autoridad de protección de
        datos, por ejemplo el Garante italiano (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>
        ) o la autoridad de tu país de residencia.
      </p>

      <h2 id="cookie">7. Cookies y servicios de terceros</h2>
      <p>
        <strong>Cookies técnicas (siempre activas).</strong> La cookie de sesión{' '}
        <code>qrv_session</code>, que mantiene tu sesión iniciada (caduca a las 8 horas o al salir),
        y la cookie temporal <code>qrv_oauth_state</code> (10 minutos), que protege el acceso con
        Google. En el navegador guardamos además algunas preferencias locales (elección sobre
        cookies, filtros, última página visitada) que nunca salen de tu dispositivo.
      </p>
      <p>
        <strong>Estadísticas (solo con tu consentimiento).</strong> Si activas la categoría
        «Estadísticas» usamos Google Analytics (Google Ireland Ltd.) para saber qué páginas se
        visitan y de dónde llegan los visitantes, de forma agregada. Desactivamos las señales para
        la publicidad personalizada y Google no asocia los datos a un perfil publicitario tuyo;
        Analytics 4 no registra la dirección IP. Sin consentimiento la herramienta no se carga.
        Puedes cambiar tu elección desde{' '}
        <PreferenzeCookieLink>Preferencias de cookies</PreferenzeCookieLink> en el pie de página.
      </p>
      <p>
        <strong>Marketing (solo con tu consentimiento).</strong> Si activas la categoría
        «Marketing», cargamos la etiqueta de Google Ads (Google Ireland Ltd.) para medir qué
        anuncios generan nuevos registros y compras de un plan, y para mostrarte nuestros anuncios
        en Google. Google puede guardar cookies publicitarias (por ejemplo <code>_gcl_au</code>) y
        recibir tu dirección IP y los datos del navegador; en las compras enviamos solo el importe,
        nunca los datos de la tarjeta. Sin consentimiento la etiqueta no se carga. Puedes cambiar
        tu elección en cualquier momento desde{' '}
        <PreferenzeCookieLink>Preferencias de cookies</PreferenzeCookieLink> en el pie de página.
        Información de Google:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Servicios de terceros que se cargan solo cuando los usas.</strong> Google Maps en el
        generador del QR de ubicación y en la geovalla (la dirección buscada y la IP se envían a
        Google); Stripe en la página de pago (los datos de la tarjeta se introducen directamente en
        Stripe, nosotros no los vemos); Unsplash para las fotos de archivo del menú digital
        (miniaturas cargadas desde su CDN). La tipografía del sitio se sirve desde nuestros
        servidores, no desde Google Fonts.
      </p>

      <h2>8. Cambios</h2>
      <p>
        Podemos actualizar esta información. La fecha de arriba indica la última revisión; si hay
        cambios sustanciales te avisaremos por correo o con un aviso en el servicio.
      </p>
    </>
  );
}
