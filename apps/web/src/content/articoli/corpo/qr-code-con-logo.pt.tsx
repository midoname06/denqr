import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Um QR Code com o logotipo no centro é reconhecido na hora, passa mais confiança e fica associado à sua
        marca. Mas há um risco: o logotipo cobre uma parte do desenho e, se cobrir demais, o código deixa de ser
        lido. Veja como funciona e como colocá-lo sem problemas.
      </p>

      <h2>Por que um QR Code aguenta um logotipo</h2>
      <p>
        Os QR Codes têm <strong>correção de erros</strong>: uma parte dos dados é repetida para que o código seja
        lido mesmo um pouco danificado ou coberto. No nível mais alto é possível perder até cerca de 30% do
        desenho. O logotipo aproveita justamente essa margem: cobre alguns módulos e o celular reconstrói os
        que faltam.
      </p>
      <p>
        Na DenQr, quando você adiciona um logotipo, a correção de erros passa automaticamente para o nível{' '}
        <strong>alto</strong> e o logotipo ocupa mais ou menos um quinto da largura do código: o suficiente
        para aparecer, sem atrapalhar a leitura.
      </p>

      <h2>Como adicionar o logotipo, passo a passo</h2>
      <ol>
        <li>
          Abra o <Link href="/genera">gerador de QR Code</Link> e escolha o tipo de que você precisa.
        </li>
        <li>Na seção de personalização, abra a aba <strong>Logo</strong> e envie o arquivo.</li>
        <li>Confira a pré-visualização: o logotipo fica no centro e os três quadrados dos cantos precisam aparecer bem.</li>
        <li>Escolha cores com bom contraste: código escuro, fundo claro.</li>
        <li>Baixe o código e <strong>teste</strong> com pelo menos dois celulares antes de imprimir.</li>
      </ol>

      <h2>Qual logotipo funciona melhor</h2>
      <ul>
        <li><strong>Simples e compacto:</strong> o símbolo ou a inicial, não o logotipo completo com um nome comprido.</li>
        <li><strong>Quadrado ou redondo:</strong> formas muito largas cobrem mais módulos com a mesma altura.</li>
        <li><strong>Com um fundo sólido</strong> (branco ou da cor da marca) e um pouco de margem em volta: ele se destaca melhor do desenho.</li>
        <li><strong>Um arquivo de boa qualidade:</strong> PNG com fundo transparente ou SVG, não uma foto pixelada.</li>
      </ul>

      <h2>Regras para não estragar o código</h2>
      <ul>
        <li><strong>Não cubra os “olhos”:</strong> os três quadrados dos cantos servem para o celular encontrar o código.</li>
        <li><strong>Não aumente o logotipo:</strong> na DenQr o tamanho já está definido; se você retocar o código em um programa de design, não o deixe maior, porque essa é a principal causa de um código parar de ser lido.</li>
        <li>
          <strong>Prefira um código dinâmico:</strong> ele contém um endereço curto, então o desenho tem menos
          módulos e aguenta melhor o logotipo. Um código estático com um endereço longo é mais denso e mais
          frágil. Veja <Link href="/risorse/qr-code-statico-o-dinamico">estático ou dinâmico</Link>.
        </li>
        <li><strong>Imprima em tamanho suficiente:</strong> o logotipo tira um pouco da margem de leitura, então não fique abaixo de 2,5-3 cm.</li>
        <li><strong>Contraste em primeiro lugar:</strong> nem o logotipo mais bonito salva um código cinza-claro sobre branco.</li>
      </ul>

      <h2>Como saber se passou do ponto</h2>
      <p>
        Se o celular demora mais de um segundo para reconhecer o código, ou só alguns celulares conseguem ler,
        o código está no limite: simplifique o logotipo, aumente o contraste ou o tamanho de impressão. Ao
        salvar, a DenQr descarta os designs que deixariam o código ilegível; mesmo assim, o teste com celulares
        diferentes é o controle que vale.
      </p>
      <p>
        Para as outras regras de impressão, veja o guia{' '}
        <Link href="/risorse/stampare-qr-code">Como imprimir um QR Code que sempre seja lido</Link>.
      </p>
    </>
  );
}
