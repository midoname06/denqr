import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Um QR Code redondo fica melhor em um adesivo, uma tampa, um bóton ou ao lado de um logotipo circular. O
        código em si continua sendo uma grade, porque é assim que os celulares o leem, mas você pode deixá-lo
        redondo de três formas: com módulos arredondados, com cantos circulares e com uma moldura em círculo.
        Veja como fazer sem perder legibilidade.
      </p>

      <h2>Por que um QR Code não pode ser redondo de verdade</h2>
      <p>
        O celular reconhece um QR pelos três quadrados dos cantos (os “olhos”) e lê os dados em uma grade de
        quadradinhos, os módulos. Se você recortar o código em círculo, perde cantos e módulos e o código para
        de funcionar. O que dá para fazer é <strong>arredondar as formas</strong> e colocar o código dentro de
        um círculo, sem mexer na grade.
      </p>

      <h2>Como criar um QR Code redondo com a DenQr</h2>
      <ol>
        <li>Abra o <Link href="/genera">gerador</Link>, escolha o tipo e insira o conteúdo.</li>
        <li>Em <strong>Modelo</strong> escolha uma forma suave dos módulos, por exemplo <strong>Arredondado</strong> ou <strong>Floral</strong>.</li>
        <li>Em <strong>Olhos</strong> escolha <strong>Círculo</strong>: os cantos ficam redondos e o código muda de aparência na hora.</li>
        <li>Em <strong>Moldura</strong> escolha <strong>Círculo</strong>, <strong>Círculo cheio</strong>, <strong>Anel</strong> ou <strong>Círculo pontilhado</strong> e escreva um convite como “Escaneie aqui”.</li>
        <li>Baixe o SVG se for para a gráfica ou para um adesivo com corte especial, e teste com o celular.</li>
      </ol>

      <h2>Qual forma é lida melhor</h2>
      <p>
        Nem todas as formas são iguais. Os módulos unidos, como os <strong>Padrão</strong> e{' '}
        <strong>Floral</strong>, são lidos por quase todos os aplicativos. Os separados, como{' '}
        <strong>Pontos</strong>, <strong>Estrelas</strong> ou <strong>Diamante</strong>, deixam espaços brancos
        entre os módulos: muitas câmeras de celular os leem mesmo assim, mas alguns aplicativos e leitores
        on-line têm dificuldade. Se o código precisa funcionar com qualquer um, escolha módulos unidos e olhos
        redondos: o efeito redondo já aparece assim.
      </p>

      <h2>Regras para um QR Code redondo que funcione</h2>
      <ul>
        <li><strong>Não recorte o código em círculo</strong> em um programa de design: o círculo fica em volta do código, não por cima.</li>
        <li><strong>Deixe a margem:</strong> entre o código e a borda do círculo é preciso espaço livre.</li>
        <li><strong>Contraste alto:</strong> módulos escuros sobre fundo claro, também dentro de uma moldura colorida.</li>
        <li><strong>Tamanho certo:</strong> em um adesivo redondo, o quadrado do código deve medir pelo menos 2 cm.</li>
        <li><strong>Teste com vários celulares</strong> e com pelo menos um aplicativo diferente da câmera antes de imprimir em série.</li>
      </ul>
      <p>
        Para colocar também o seu logotipo no centro, veja o guia{' '}
        <Link href="/risorse/qr-code-con-logo">Como colocar um logotipo em um QR Code</Link>.
      </p>
    </>
  );
}
