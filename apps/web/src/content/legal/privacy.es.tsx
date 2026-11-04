import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Política de privacidad, versión en español (mismo contenido que la italiana). */
export function PrivacyEs() {
  return (
    <>
      <p>
        Esta información describe cómo <strong>DenQr</strong> («nosotros») recoge y trata los datos
        personales de quienes visitan <a href="https://denqr.com">denqr.com</a>, crean una cuenta,
        escanean un código QR generado con el servicio o rellenan una página vinculada a un código
        QR (formularios, cuestionarios, votaciones, ideas, objetos perdidos). Se facilita conforme a
        los artículos 13 y 14 del Reglamento (UE) 2016/679 («RGPD») y al Código italiano de
        protección de datos personales (Decreto Legislativo 196/2003).
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable del tratamiento es <strong>[DATOS DEL RESPONSABLE: nombre o razón social,
        dirección, NIF/IVA o código fiscal]</strong>, que gestiona el servicio DenQr. Para cualquier
        solicitud sobre tus datos puedes escribir a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> o a{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. No hemos designado un delegado
        de protección de datos (DPO), porque no es obligatorio para nuestra actividad.
      </p>

      <h2>2. Qué datos recogemos</h2>
      <h3>Si creas una cuenta</h3>
      <ul>
        <li>Nombre, dirección de email y contraseña (guardada solo de forma cifrada, nunca en texto plano).</li>
        <li>
          Si accedes con Google: nombre, email, foto de perfil y un identificador técnico
          proporcionado por Google. No recibimos tu contraseña de Google ni podemos acceder a tus
          datos de Google más allá de estos.
        </li>
        <li>
          Dirección IP y tipo de navegador al iniciar sesión y en los intentos de acceso, para la
          seguridad de la cuenta; la IP aparece también en el registro de actividad de tu espacio
          de trabajo.
        </li>
        <li>Contenidos que introduces en los códigos QR (enlaces, textos, archivos subidos, contactos de una vCard).</li>
        <li>Email de las personas que invitas a tu espacio de trabajo.</li>
        <li>Datos de facturación, si contratas un plan de pago.</li>
      </ul>
      <h3>Si escaneas un código QR dinámico</h3>
      <ul>
        <li>
          Fecha y hora del escaneo, país y ciudad aproximados (obtenidos de la IP), tipo de
          dispositivo, sistema operativo, navegador, idioma y sitio de procedencia. La dirección IP
          completa <strong>no se conserva</strong>: para contar los visitantes únicos solo
          guardamos una huella cifrada (un hash con una clave secreta que cambia cada día), a partir
          de la cual no se puede recuperar la IP. La geolocalización aproximada usa la base de
          datos{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licencia CC BY 4.0), consultada localmente: la IP no se envía a DB-IP.
        </li>
      </ul>
      <h3>Si rellenas una página vinculada a un código QR</h3>
      <p>
        Nuestros clientes pueden crear con DenQr formularios (DenQr Form), cuestionarios,
        votaciones, espacios para recoger ideas (IdeaLab), páginas con varios enlaces (DenQr Page) y
        códigos QR para objetos perdidos (DenQr Lost). Si los usas, tratamos los datos que
        introduces (por ejemplo respuestas, nombre, email, teléfono, voto, idea o mensaje), además
        de una huella cifrada de la IP y una cookie técnica que sirven para evitar votos o envíos
        duplicados. Para estos datos el responsable es el cliente que creó la página: nosotros los
        tratamos por cuenta suya, como encargado del tratamiento (art. 28 RGPD), y solo para que el
        servicio funcione. Para ejercer tus derechos dirígete a quien te ofreció el código QR; si no
        sabes quién es, escríbenos y te ayudaremos. Con DenQr Lost reenviamos tu mensaje, con los
        datos de contacto que decidas dejar, al propietario del objeto, sin mostrarte los suyos.
      </p>
      <h3>Si nos escribes o te suscribes al boletín</h3>
      <ul>
        <li>Nombre, email, teléfono (si lo indicas) y el contenido del mensaje.</li>
        <li>Para el boletín: dirección de email, fecha de suscripción e IP como prueba del consentimiento.</li>
      </ul>
      <h3>Qué datos son obligatorios</h3>
      <p>
        Nombre, email y contraseña (o el acceso con Google) son necesarios para crear la cuenta: sin
        ellos no podemos prestarte el servicio. Los datos de facturación solo hacen falta para los
        planes de pago. Todo lo demás (teléfono, suscripción al boletín, cookies estadísticas y de
        marketing) es opcional y el servicio funciona igualmente.
      </p>

      <h2>3. Para qué los tratamos</h2>
      <ul>
        <li>
          <strong>Para prestar el servicio</strong> (base jurídica: ejecución del contrato, art.
          6.1.b RGPD): crear y gestionar tu cuenta, generar y hacer funcionar los códigos QR y las
          páginas vinculadas, mostrarte las estadísticas.
        </li>
        <li>
          <strong>Por seguridad</strong> (interés legítimo, art. 6.1.f): prevenir abusos, accesos
          no autorizados y fraudes.
        </li>
        <li>
          <strong>Para comunicaciones del servicio</strong> (ejecución del contrato): confirmación
          del email, restablecimiento de la contraseña, avisos sobre la cuenta, los planes y los
          vencimientos.
        </li>
        <li>
          <strong>Para el boletín y consejos por email</strong> (consentimiento, art. 6.1.a): solo si
          marcas la casilla al registrarte o activas «Novedades» en los ajustes. Puedes retirar el
          consentimiento en cualquier momento desde los ajustes o con el enlace presente en cada
          email.
        </li>
        <li>
          <strong>Para estadísticas del sitio y medición de anuncios</strong> (consentimiento):
          solo si lo aceptas en el banner de cookies (ver el punto 8).
        </li>
        <li>
          <strong>Por obligaciones legales</strong> (art. 6.1.c): conservación de documentos
          fiscales y respuesta a las solicitudes de las autoridades.
        </li>
      </ul>
      <p>
        No tomamos decisiones basadas únicamente en un tratamiento automatizado que produzcan
        efectos jurídicos sobre ti, ni elaboramos perfiles con fines publicitarios.
      </p>

      <h2>4. Quién trata los datos por cuenta nuestra</h2>
      <p>
        Trabajamos con proveedores que actúan como encargados del tratamiento, vinculados por un
        acuerdo de tratamiento de datos:
      </p>
      <ul>
        <li><strong>Railway</strong> (EE. UU.) — alojamiento de la aplicación y de la base de datos.</li>
        <li><strong>Cloudflare</strong> (EE. UU.) — red de distribución, protección del sitio, almacenamiento de los archivos subidos y de las copias de seguridad, reenvío del correo.</li>
        <li><strong>Resend</strong> (EE. UU.) — envío de los emails del servicio y, solo con tu consentimiento, del boletín.</li>
        <li><strong>Stripe</strong> (Irlanda/EE. UU.) — gestión de los pagos; los datos de la tarjeta los trata exclusivamente Stripe y nunca pasan por nuestros servidores.</li>
        <li><strong>Anthropic</strong> (EE. UU.) — inteligencia artificial para leer un menú fotografiado, traducir un menú y proponer las preguntas de un formulario; solo recibe el archivo o el texto que envías para esa función, que no se usa para entrenar sus modelos.</li>
        <li><strong>Google</strong> (Irlanda/EE. UU.) — solo si accedes con Google, usas el mapa de Google en el QR Ubicación o aceptas las cookies estadísticas o de marketing.</li>
      </ul>
      <p>
        La base de datos y la aplicación se encuentran en <strong>Estados Unidos</strong>: por
        tanto, tus datos se transfieren fuera del Espacio Económico Europeo. La transferencia se
        realiza a proveedores adheridos al EU-U.S. Data Privacy Framework, cuando es posible, y en
        todo caso sobre la base de las cláusulas contractuales tipo aprobadas por la Comisión
        Europea (art. 46 RGPD). Puedes pedirnos una copia de estas garantías escribiendo a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>.
      </p>
      <p>No vendemos tus datos ni los cedemos a terceros para sus propios fines de marketing.</p>

      <h2>5. Cuánto tiempo los conservamos</h2>
      <ul>
        <li>Datos de la cuenta: mientras exista la cuenta; después se borran en un plazo de 30 días desde su eliminación.</li>
        <li>Cuentas del plan Free: eliminadas 365 días después del registro, con los códigos QR, las estadísticas y los archivos, tras un aviso por email (salvo que pases a un plan de pago).</li>
        <li>Archivos subidos con el plan Free: 30 días, después se eliminan con un aviso.</li>
        <li>Códigos QR en la papelera: eliminados definitivamente a los 30 días.</li>
        <li>Estadísticas de escaneo, respuestas a formularios y cuestionarios, votos e ideas: mientras exista el código QR al que se refieren o hasta que el cliente los elimine.</li>
        <li>Mensajes de DenQr Lost: 12 meses.</li>
        <li>Intentos de acceso (email, IP, navegador): 90 días. Sesiones caducadas: 30 días. Direcciones IP en el registro de actividad: 12 meses.</li>
        <li>Solicitudes de asistencia y mensajes del formulario de contacto: 24 meses desde su cierre.</li>
        <li>Suscripción al boletín: hasta que retires el consentimiento.</li>
        <li>Documentos fiscales: 10 años, como exige la ley.</li>
        <li>Copias de seguridad: los datos eliminados permanecen en las copias automáticas un máximo de 14 días.</li>
      </ul>

      <h2>6. Tus derechos</h2>
      <p>
        Puedes solicitar en cualquier momento el acceso a tus datos, su rectificación o supresión,
        la limitación del tratamiento, la portabilidad, u oponerte al tratamiento basado en el
        interés legítimo. Puedes retirar en cualquier momento los consentimientos otorgados
        (boletín, cookies estadísticas y de marketing) sin que ello afecte a los tratamientos ya
        realizados. Escribe a <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>:
        respondemos en un plazo de 30 días. Algunas operaciones puedes hacerlas tú mismo desde el
        panel (modificar el perfil, exportar en CSV estadísticas y respuestas); para eliminar la
        cuenta, escríbenos.
      </p>
      <p>
        También tienes derecho a presentar una reclamación ante la autoridad italiana de protección
        de datos (<a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>)
        o ante la autoridad de control del país de la Unión Europea en el que vives o trabajas
        (en España, la AEPD).
      </p>

      <h2>7. Edad mínima</h2>
      <p>
        El servicio está reservado a personas de al menos 16 años. No recogemos a sabiendas datos
        de menores de 16 años: si crees que un menor nos ha facilitado datos personales,
        escríbenos y los borraremos.
      </p>

      <h2 id="cookie">8. Cookies y servicios de terceros</h2>
      <p>
        <strong>Cookies técnicas (siempre activas).</strong> En el sitio: la cookie de sesión{' '}
        <code>qrv_session</code>, que mantiene tu sesión iniciada (caduca a las 8 horas o al cerrar
        sesión) y, durante el acceso con Google, las cookies temporales{' '}
        <code>qrv_oauth_state</code>, <code>qrv_oauth_next</code>, <code>qrv_oauth_lingua</code> y{' '}
        <code>qrv_oauth_newsletter</code> (10 minutos), que protegen el acceso y recuerdan la
        página, el idioma y la elección sobre el boletín. En las páginas de los códigos QR (
        <code>qr.denqr.com</code>): <code>dq_vote</code>, <code>dq_votante</code> y{' '}
        <code>dq_quiz</code>, que impiden votar o responder dos veces. En el navegador guardamos
        además algunas preferencias locales (elección sobre las cookies, filtros, última página
        visitada) que nunca salen de tu dispositivo.
      </p>
      <p>
        <strong>Estadísticas (solo con tu consentimiento).</strong> Si activas la categoría
        «Estadísticas» usamos Google Analytics (Google Ireland Ltd.) para saber qué páginas se
        visitan y de dónde llegan los visitantes, de forma agregada. Desactivamos las señales de
        publicidad personalizada y Google no asocia los datos a un perfil publicitario tuyo;
        Analytics 4 no registra la dirección IP. Sin consentimiento la herramienta no se carga.
        Puedes cambiar tu elección desde{' '}
        <PreferenzeCookieLink>Preferencias de cookies</PreferenzeCookieLink>{' '}
        en el pie de página.
      </p>
      <p>
        <strong>Marketing (solo con tu consentimiento).</strong> Si activas la categoría
        «Marketing», cargamos la etiqueta de Google Ads (Google Ireland Ltd.) para medir qué
        anuncios generan nuevos registros y compras de un plan, y para mostrarte nuestros anuncios
        en Google. Google puede guardar cookies publicitarias (por ejemplo <code>_gcl_au</code>) y
        recibir tu dirección IP y los datos del navegador; en la compra solo enviamos el importe,
        nunca los datos de la tarjeta. Sin consentimiento la etiqueta no se carga. Puedes cambiar tu
        elección en cualquier momento desde{' '}
        <PreferenzeCookieLink>Preferencias de cookies</PreferenzeCookieLink>{' '}
        en el pie de página. Información de Google:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Servicios de terceros que se cargan solo cuando los usas.</strong> El mapa del QR
        Ubicación y del geo-fencing (Google Maps, u OpenStreetMap con la búsqueda de direcciones
        Nominatim: la dirección buscada y la IP se envían al proveedor del mapa); Stripe en la
        página de pago (los datos de la tarjeta se introducen directamente en Stripe, nosotros no
        los vemos); Unsplash para las fotos de stock del menú digital (miniaturas cargadas desde su
        CDN); los vídeos de YouTube insertados en una DenQr Page (en modo de privacidad mejorada,
        youtube-nocookie.com). La tipografía de denqr.com se sirve desde nuestros servidores; las
        páginas de los códigos QR en qr.denqr.com y algunos emails la cargan desde Google Fonts, que
        recibe la dirección IP.
      </p>

      <h2>9. Usuarios en Brasil y en otros países</h2>
      <p>
        Si vives en Brasil, tratamos tus datos también conforme a la Lei Geral de Proteção de Dados
        (LGPD, Ley 13.709/2018), con las mismas bases jurídicas indicadas arriba. Tienes derecho a
        obtener confirmación del tratamiento, acceso, corrección, anonimización, bloqueo o
        eliminación de los datos innecesarios, portabilidad, información sobre el intercambio con
        terceros y revocación del consentimiento, escribiendo a{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>, y puedes presentar una
        reclamación ante la Autoridade Nacional de Proteção de Dados (ANPD). Los usuarios del Reino
        Unido y de Suiza tienen los mismos derechos que prevé el RGPD, con reclamación ante el ICO y
        el PFPDT respectivamente.
      </p>

      <h2>10. Seguridad</h2>
      <p>
        Protegemos los datos con conexiones cifradas (HTTPS), contraseñas guardadas con algoritmos
        de hash, verificación en dos pasos opcional, accesos limitados al personal autorizado y
        copias de seguridad diarias. Si se produjera una violación de datos que pudiera poner en
        riesgo tus derechos, la comunicaríamos a la autoridad italiana de protección de datos y,
        cuando corresponda, también a ti.
      </p>

      <h2>11. Cambios</h2>
      <p>
        Podemos actualizar esta información. La fecha de arriba indica la última revisión; en caso
        de cambios importantes te avisaremos por email o con un aviso en el servicio.
      </p>
    </>
  );
}
