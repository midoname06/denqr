import Link from '@/components/i18n/Link';

/** Términos del servicio, versión en español (mismo contenido que la italiana). */
export function TerminiEs() {
  return (
    <>
      <p>
        Estos términos regulan el uso de <strong>DenQr</strong>, el servicio disponible en{' '}
        <a href="https://denqr.com">denqr.com</a> para crear, personalizar y seguir códigos QR. Al
        crear una cuenta o usar el servicio aceptas lo siguiente.
      </p>

      <h2>1. El servicio</h2>
      <p>
        DenQr permite generar códigos QR <strong>estáticos</strong> (el contenido está dentro del
        código) y <strong>dinámicos</strong> (el código apunta a una dirección corta gestionada por
        nosotros, que puedes modificar y de la que puedes ver las estadísticas). Algunas
        funciones están reservadas a los planes de pago, como se indica en la página de precios.
      </p>

      <h2>2. Cuenta</h2>
      <ul>
        <li>Debes tener al menos 16 años y facilitar información veraz.</li>
        <li>Eres responsable de la confidencialidad de tus credenciales y de todo lo que ocurra con tu cuenta.</li>
        <li>También puedes acceder con una cuenta de Google: en ese caso se aplican además los términos de Google.</li>
        <li>Puedes eliminar tu cuenta en cualquier momento desde los ajustes o escribiéndonos.</li>
      </ul>

      <h2>3. Uso permitido</h2>
      <p>No puedes usar DenQr para crear códigos QR que enlacen a contenidos:</p>
      <ul>
        <li>ilegales, difamatorios, violentos o que inciten al odio;</li>
        <li>de phishing, malware o estafas, o que suplanten a otras personas o entidades;</li>
        <li>que infrinjan derechos de autor, marcas o la privacidad de terceros;</li>
        <li>pornográficos o, en general, no aptos para un público general sin el aviso adecuado.</li>
      </ul>
      <p>
        Nos reservamos el derecho de suspender o desactivar los códigos QR y las cuentas que
        incumplan estas normas, con o sin preaviso según la gravedad.
      </p>

      <h2>4. Contenidos</h2>
      <p>
        Los contenidos que introduces en los códigos QR (enlaces, textos, archivos) siguen siendo
        tuyos. Solo nos concedes la licencia técnica necesaria para conservarlos, mostrarlos y
        servirlos a quien escanee el código. Eres responsable de su licitud.
      </p>

      <h2>5. Tratamiento de datos por cuenta del cliente</h2>
      <p>
        Si usas DenQr para recoger datos de otras personas (respuestas de DenQr Form,
        cuestionarios, votaciones, ideas de IdeaLab, mensajes de DenQr Lost, contactos de una
        vCard, estadísticas de escaneo), <strong>tú eres el responsable del tratamiento</strong> de
        esos datos y DenQr es tu <strong>encargado del tratamiento</strong> conforme al art. 28 del
        RGPD. Esta sección constituye el acuerdo de tratamiento de datos entre tú y nosotros.
      </p>
      <ul>
        <li><strong>Objeto y duración:</strong> conservar, mostrar y enviarte los datos recogidos con tus códigos QR, mientras exista tu cuenta.</li>
        <li><strong>Datos e interesados:</strong> los datos que las personas introducen en tus páginas (por ejemplo nombre, email, teléfono, respuestas, votos, mensajes) y los datos técnicos de los escaneos, relativos a los visitantes de tus páginas.</li>
        <li><strong>Instrucciones:</strong> tratamos los datos solo para prestar el servicio y según tus instrucciones, que son los ajustes que eliges en el panel, salvo obligación legal.</li>
        <li><strong>Confidencialidad y seguridad:</strong> quien accede a los datos está obligado a la confidencialidad; aplicamos las medidas de seguridad del art. 32 descritas en la Política de privacidad.</li>
        <li><strong>Subencargados:</strong> nos autorizas a usar los proveedores indicados en la Política de privacidad (alojamiento, almacenamiento, envío de emails, inteligencia artificial). Te avisaremos por email antes de añadir uno nuevo y podrás oponerte por motivos legítimos, incluso cerrando la cuenta.</li>
        <li><strong>Transferencias:</strong> los datos pueden tratarse en Estados Unidos, con las garantías indicadas en la Política de privacidad (cláusulas contractuales tipo o Data Privacy Framework).</li>
        <li><strong>Asistencia:</strong> te ayudamos a responder a las solicitudes de los interesados (puedes exportar y eliminar los datos desde el panel) y, si es necesario, con las evaluaciones de impacto y las consultas a la autoridad.</li>
        <li><strong>Violaciones:</strong> te avisamos sin dilación indebida si detectamos una violación que afecte a tus datos.</li>
        <li><strong>Fin del servicio:</strong> al cerrar la cuenta los datos se eliminan, como indica la Política de privacidad; antes puedes exportarlos desde el panel.</li>
        <li><strong>Auditorías:</strong> si lo solicitas, te facilitamos la información necesaria para demostrar el cumplimiento de estas obligaciones.</li>
      </ul>
      <p>
        Por tu parte, te comprometes a tener una base jurídica para recoger los datos, a informar a
        las personas que rellenan tus páginas (con tu propia información de privacidad) y a no
        recoger categorías especiales de datos (salud, opiniones políticas, religión y similares) ni
        datos de menores sin las garantías que exige la ley.
      </p>


      <h2>6. Planes, pagos y renovaciones</h2>
      <ul>
        <li>Los planes de pago se renuevan automáticamente al terminar el periodo elegido, salvo que canceles antes de la renovación.</li>
        <li>Los pagos los gestiona Stripe; no conservamos los datos de tu tarjeta.</li>
        <li>Puedes cambiar de plan o cancelar en cualquier momento desde la sección Facturación: la cancelación surte efecto al final del periodo ya pagado.</li>
        <li>Salvo disposición legal en contrario, los importes ya pagados no son reembolsables.</li>
      </ul>

      <h2>7. Códigos QR dinámicos y continuidad</h2>
      <p>
        Los códigos QR dinámicos funcionan mientras estén activos tu cuenta y el plan que los
        incluye. Si un plan caduca, los códigos QR dinámicos que superen los límites del plan
        gratuito se <strong>ponen en pausa</strong>, no se borran: vuelven a estar activos al
        reactivar el plan.
      </p>

      <p>
        En el <strong>plan Free</strong> cada código QR dinámico está activo 6 meses; te avisamos
        por email una semana antes de que caduque. Después, quien lo escanee verá la página “QR
        caducado”: el QR sigue en tu panel y vuelve a estar activo al pasar a Starter o Pro. Una
        cuenta Free se <strong>elimina definitivamente</strong> 365 días después del registro, con
        todos sus códigos QR, estadísticas y archivos, tras un aviso por email; para conservarla
        basta con pasar a un plan de pago antes de esa fecha.
      </p>

      <h2>8. Disponibilidad y limitación de responsabilidad</h2>
      <p>
        Hacemos todo lo posible para mantener el servicio siempre disponible, pero no podemos
        garantizar que no haya interrupciones. En los límites permitidos por la ley, no respondemos
        de daños indirectos, lucro cesante o pérdida de datos derivados del uso o de la imposibilidad
        de uso del servicio. En cualquier caso, nuestra responsabilidad total no supera lo que
        hayas pagado a DenQr en los 12 meses anteriores.
      </p>

      <h2>9. Cambios en el servicio y en los términos</h2>
      <p>
        Podemos modificar el servicio y estos términos. Los cambios relevantes te serán comunicados
        por correo con al menos 15 días de antelación; si sigues usando el servicio después de esa
        fecha, los aceptas.
      </p>

      <h2>10. Ley aplicable y jurisdicción</h2>
      <p>
        Estos términos se rigen por la ley italiana. Para los consumidores se mantiene el fuero de
        su lugar de residencia; en los demás casos son competentes los tribunales de Milán.
      </p>

      <h2>11. Contacto</h2>
      <p>
        Para preguntas sobre estos términos:{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Para los datos personales
        consulta la <Link href="/privacy">Política de privacidad</Link>.
      </p>
    </>
  );
}
