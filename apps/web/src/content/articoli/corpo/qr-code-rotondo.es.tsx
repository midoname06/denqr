import Link from '@/components/i18n/Link';

export function CorpoEs() {
  return (
    <>
      <p>
        Un código QR redondo queda mejor en una pegatina, un tapón, una chapa o junto a un logo circular. El
        código en sí sigue siendo una cuadrícula, porque así lo leen los móviles, pero puedes hacerlo redondo
        de tres maneras: con módulos redondeados, con esquinas circulares y con un marco en círculo. Así se
        hace sin perder legibilidad.
      </p>

      <h2>Por qué un código QR no puede ser redondo de verdad</h2>
      <p>
        El móvil reconoce un QR por los tres cuadrados de las esquinas (los «ojos») y lee los datos de una
        cuadrícula de cuadraditos, los módulos. Si recortas el código en círculo, pierdes esquinas y módulos
        y el código deja de funcionar. Lo que sí se puede hacer es <strong>redondear las formas</strong> y
        poner el código dentro de un círculo, sin tocar la cuadrícula.
      </p>

      <h2>Cómo crear un código QR redondo con DenQr</h2>
      <ol>
        <li>Abre el <Link href="/genera">generador</Link>, elige el tipo e introduce el contenido.</li>
        <li>En <strong>Plantilla</strong> elige una forma suave de los módulos, por ejemplo <strong>Redondeado</strong> o <strong>Floral</strong>.</li>
        <li>En <strong>Ojos</strong> elige <strong>Círculo</strong>: las esquinas se vuelven redondas y el código cambia de aspecto al instante.</li>
        <li>En <strong>Marco</strong> elige <strong>Círculo</strong>, <strong>Círculo relleno</strong>, <strong>Anillo</strong> o <strong>Círculo punteado</strong> y escribe una llamada como «Escanéame».</li>
        <li>Descarga el SVG si va a la imprenta o en una pegatina troquelada, y pruébalo con el móvil.</li>
      </ol>

      <h2>Qué forma se lee mejor</h2>
      <p>
        No todas las formas son iguales. Los módulos unidos, como los <strong>Estándar</strong> y{' '}
        <strong>Floral</strong>, los leen casi todas las apps. Los separados, como <strong>Puntos</strong>,{' '}
        <strong>Estrellas</strong> o <strong>Diamante</strong>, dejan huecos blancos entre módulos: muchas
        cámaras de móvil los leen igualmente, pero algunas apps y lectores online tienen problemas. Si el
        código tiene que funcionar con cualquiera, elige módulos unidos y ojos redondos: el efecto redondo ya
        se consigue así.
      </p>

      <h2>Reglas para un código QR redondo que funcione</h2>
      <ul>
        <li><strong>No recortes el código en círculo</strong> con un programa de diseño: el círculo va alrededor del código, no encima.</li>
        <li><strong>Deja el margen:</strong> entre el código y el borde del círculo hace falta espacio libre.</li>
        <li><strong>Contraste alto:</strong> módulos oscuros sobre fondo claro, también dentro de un marco de color.</li>
        <li><strong>Tamaño adecuado:</strong> en una pegatina redonda, el cuadrado del código debe medir al menos 2 cm.</li>
        <li><strong>Pruébalo con varios móviles</strong> y al menos una app distinta de la cámara antes de imprimir en serie.</li>
      </ul>
      <p>
        Para poner también tu logo en el centro, consulta la guía{' '}
        <Link href="/risorse/qr-code-con-logo">Cómo poner un logo en un código QR</Link>.
      </p>
    </>
  );
}
