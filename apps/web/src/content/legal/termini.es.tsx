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

      <h2>5. Planes, pagos y renovaciones</h2>
      <ul>
        <li>Los planes de pago se renuevan automáticamente al terminar el periodo elegido, salvo que canceles antes de la renovación.</li>
        <li>Los pagos los gestiona Stripe; no conservamos los datos de tu tarjeta.</li>
        <li>Puedes cambiar de plan o cancelar en cualquier momento desde la sección Facturación: la cancelación surte efecto al final del periodo ya pagado.</li>
        <li>Salvo disposición legal en contrario, los importes ya pagados no son reembolsables.</li>
      </ul>

      <h2>6. Códigos QR dinámicos y continuidad</h2>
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

      <h2>7. Disponibilidad y limitación de responsabilidad</h2>
      <p>
        Hacemos todo lo posible para mantener el servicio siempre disponible, pero no podemos
        garantizar que no haya interrupciones. En los límites permitidos por la ley, no respondemos
        de daños indirectos, lucro cesante o pérdida de datos derivados del uso o de la imposibilidad
        de uso del servicio. En cualquier caso, nuestra responsabilidad total no supera lo que
        hayas pagado a DenQr en los 12 meses anteriores.
      </p>

      <h2>8. Cambios en el servicio y en los términos</h2>
      <p>
        Podemos modificar el servicio y estos términos. Los cambios relevantes te serán comunicados
        por correo con al menos 15 días de antelación; si sigues usando el servicio después de esa
        fecha, los aceptas.
      </p>

      <h2>9. Ley aplicable y jurisdicción</h2>
      <p>
        Estos términos se rigen por la ley italiana. Para los consumidores se mantiene el fuero de
        su lugar de residencia; en los demás casos son competentes los tribunales de Milán.
      </p>

      <h2>10. Contacto</h2>
      <p>
        Para preguntas sobre estos términos:{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Para los datos personales
        consulta la <Link href="/privacy">Política de privacidad</Link>.
      </p>
    </>
  );
}
