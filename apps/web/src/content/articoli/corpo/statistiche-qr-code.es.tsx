import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Has impreso un código QR en un folleto, un escaparate o un menú: ¿cuántas personas lo han usado?
        ¿Funciona mejor el cartel del centro o el de la estación? La respuesta existe, con una condición: el
        código tiene que ser <strong>dinámico</strong>. Esta guía explica cómo funciona la medición, qué
        puedes ver y cómo usar los números para decidir.
      </p>

      <h2>Por qué hace falta un código QR dinámico</h2>
      <p>
        Un código QR estático lleva directamente al destino: nadie puede contar quién lo escanea. Un código
        QR dinámico, en cambio, pasa por una dirección corta del servicio que lo gestiona: cada escaneo se
        registra y la persona llega a tu página en una fracción de segundo. Si tu código ya es estático, la
        única forma de medirlo es sustituirlo por uno dinámico. Más detalles en la guía{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">Código QR estático o dinámico</Link>.
      </p>

      <h2>Qué puedes ver</h2>
      <p>En la sección Estadísticas de DenQr, para todos los códigos o para uno solo:</p>
      <ul>
        <li><strong>Escaneos totales y únicos:</strong> cuántas veces se escaneó el código y por cuántas personas distintas, aproximadamente.</li>
        <li><strong>Evolución en el tiempo:</strong> día a día, para ver el efecto de un evento, una campaña o una nueva tirada.</li>
        <li><strong>Procedencia:</strong> países y ciudades principales, calculados de forma aproximada.</li>
        <li><strong>Dispositivos y sistemas operativos:</strong> móvil o tableta, iPhone o Android.</li>
        <li><strong>Exportación CSV:</strong> para analizar los datos en una hoja de cálculo o compartirlos.</li>
      </ul>
      <p>
        Las estadísticas son anónimas: no se guarda la dirección IP completa de quien escanea, y no se sabe{' '}
        <em>quién</em> escaneó, solo cuántas veces, cuándo y desde dónde de forma aproximada.
      </p>

      <h2>Cómo comparar dos ubicaciones</h2>
      <p>
        El truco es sencillo: <strong>un código distinto para cada ubicación</strong>. Si pones el mismo código
        QR en el folleto y en el escaparate, solo ves el total. Si creas dos, “Folleto octubre” y “Escaparate
        calle Mayor”, que llevan a la misma página, descubres cuál funciona mejor. Vale también para dos
        versiones del mismo folleto o para mesas en salas distintas.
      </p>

      <h2>Cómo leer los números</h2>
      <ul>
        <li><strong>Picos:</strong> un día con muchos más escaneos de lo normal suele tener una causa concreta (un evento, una publicación, un reparto). Encuéntrala y repítela.</li>
        <li><strong>Horas y días:</strong> en un menú te dicen cuándo el local está más lleno; en un cartel, cuándo pasa de verdad la gente.</li>
        <li><strong>Caída repentina:</strong> el soporte se ha estropeado, tapado o movido. Merece la pena comprobarlo en persona.</li>
        <li><strong>Pocos datos:</strong> con unas decenas de escaneos no saques conclusiones; espera a que crezcan.</li>
      </ul>

      <h2>Un paso más: las visitas en tu web</h2>
      <p>
        Los escaneos dicen cuántas personas escanearon el código; lo que hacen después en tu web lo ves con tu
        herramienta de analítica (por ejemplo Google Analytics). Para distinguir a quien llega desde el
        código QR, añade a la dirección de destino los parámetros UTM, como{' '}
        <code>?utm_source=qr&amp;utm_medium=folleto</code>. Con un código dinámico puedes cambiarlos cuando
        cambias de campaña, sin reimprimir.
      </p>

      <h2>Cuánto tiempo se guardan los datos</h2>
      <p>
        Depende del plan: 30 días con Free, 90 con Starter, un año con Pro. Si necesitas comparar temporadas
        o años, exporta el CSV con regularidad o elige el plan con el historial más largo. Los detalles están
        en la página de <Link href="/prezzi">Precios</Link>.
      </p>
      <p>
        Puedes empezar con un <Link href="/genera/sito-web">código QR dinámico para tu web</Link> y ver los
        primeros escaneos el mismo día.
      </p>
    </>
  );
}
