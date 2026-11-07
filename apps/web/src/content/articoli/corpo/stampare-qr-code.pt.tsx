import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Um QR Code que não é lido é pior do que nenhum: quem escaneia tenta duas vezes e desiste. Quase nunca o
        problema é o código, e sim a impressão: pequeno demais, pouco contraste, um reflexo, uma margem comida
        pelo corte. Este guia reúne as regras que importam antes de mandar cem cópias para a gráfica.
      </p>
      <h2>Imprimir um QR Code em 3 passos</h2>
      <ol>
        <li>
          <strong>Crie o código</strong> no <Link href="/genera">gerador de QR Code</Link>: escolha o tipo (site,
          cardápio, Wi-Fi, cartão de visita…), escreva o conteúdo e personalize cores e logo.
        </li>
        <li>
          <strong>Baixe para imprimir</strong>: em <strong>SVG</strong>, grátis e nítido em qualquer tamanho, ou em
          <strong> PDF</strong> já posicionado em uma folha A4 pronta para a impressora (nos planos pagos). Para uma
          impressão pequena, um PNG grande também serve.
        </li>
        <li>
          <strong>Imprima uma prova</strong> no tamanho real e escaneie com dois celulares antes de imprimir todas
          as cópias.
        </li>
      </ol>


      <h2>1. O tamanho certo depende da distância</h2>
      <p>
        A regra prática: o lado do QR Code deve ter pelo menos <strong>um décimo da distância</strong> de onde
        ele é escaneado. Algumas referências:
      </p>
      <ul>
        <li><strong>Cartão de visita, etiqueta, embalagem:</strong> pelo menos 2 × 2 cm (lido a 20 cm).</li>
        <li><strong>Mesa, folheto, cardápio:</strong> 3-4 cm (lido a 30-40 cm).</li>
        <li><strong>Cartaz A4 ou A3 em uma vitrine:</strong> 8-10 cm (lido a 1 m).</li>
        <li><strong>Pôster ou outdoor:</strong> 20 cm ou mais (lido a vários metros).</li>
      </ul>
      <p>
        Quanto mais longo o conteúdo, mais denso é o desenho e mais espaço ele precisa. Um{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR Code dinâmico</Link> contém apenas um endereço
        curto, então continua simples e é bem lido mesmo pequeno.
      </p>

      <h2>2. Contraste: escuro sobre claro</h2>
      <ul>
        <li>Código escuro sobre fundo claro. Ao contrário (claro sobre escuro), nem todos os celulares conseguem ler.</li>
        <li>Se usar as cores da sua marca, escolha o tom mais escuro para o código e um bem claro para o fundo.</li>
        <li>Nada de imagens, fotos ou texturas atrás do código.</li>
        <li>Cuidado com os degradês: valem se o código inteiro continuar escuro, não se uma parte ficar clara demais.</li>
      </ul>

      <h2>3. A margem branca em volta</h2>
      <p>
        O padrão pede um espaço vazio em volta do código, a “zona de silêncio”, de pelo menos 4 módulos (os
        quadradinhos que o formam). Não deixe textos, linhas ou bordas encostarem no código, e deixe margem
        também até a borda de corte da folha: a guilhotina desvia alguns milímetros.
      </p>

      <h2>4. O formato do arquivo</h2>
      <ul>
        <li><strong>SVG ou PDF</strong> (vetoriais) para a gráfica: continuam nítidos em qualquer tamanho.</li>
        <li><strong>PNG</strong> para a web, o e-mail ou uma impressão de escritório; baixe em tamanho grande e não amplie depois.</li>
        <li>Não use uma captura de tela do código nem o comprima em JPG: as bordas ficam borradas.</li>
      </ul>
      <p>
        Um <strong>QR Code vetorial</strong> não é feito de pixels, mas de formas: você pode ampliá-lo de uma
        etiqueta até um outdoor e as bordas continuam perfeitas. Por isso é o formato que as gráficas pedem. Na
        DenQr o SVG é baixado grátis, inclusive para os códigos estáticos; o PDF pronto para imprimir vem com o
        plano Starter e o EPS com o Pro. A 300 dpi, a resolução padrão de impressão, um PNG de 1024 pixels mede
        cerca de 8,7 cm e um de 2048 pixels cerca de 17 cm: acima disso as bordas começam a ficar borradas.
      </p>

      <h2>5. Materiais e acabamentos</h2>
      <ul>
        <li>Papel ou plastificação <strong>fosca</strong>: os reflexos do papel brilhante são a principal causa de leituras que falham.</li>
        <li>Evite laminação, hot stamping, relevo e verniz bem em cima do código.</li>
        <li>Em superfícies curvas (garrafas, canecas), mantenha o código pequeno em relação à curva, senão ele se deforma.</li>
        <li>Em áreas externas, use materiais resistentes ao sol: um código desbotado perde contraste.</li>
      </ul>
      <h2>Imprimir QR Code em adesivos e etiquetas</h2>
      <p>
        Os adesivos são uma das formas mais práticas de levar um QR Code para o mundo real: na vitrine, no caixa,
        em um produto ou em um equipamento. Algumas dicas específicas:
      </p>
      <ul>
        <li><strong>Tamanho:</strong> o código deve ter pelo menos 2 × 2 cm, sem contar a margem branca. Em um adesivo redondo, o quadrado do código precisa ficar inteiro dentro do círculo.</li>
        <li><strong>Material:</strong> vinil fosco ou papel adesivo fosco; o vinil brilhante reflete a luz e atrapalha a leitura.</li>
        <li><strong>No vidro:</strong> se o adesivo for para a vitrine, imprima com fundo branco opaco: um código em película transparente não é lido com o interior escuro atrás.</li>
        <li><strong>Folhas de etiquetas:</strong> baixe o código em SVG ou PDF e coloque no modelo da sua folha de etiquetas para imprimir várias de uma vez.</li>
        <li><strong>Área externa:</strong> use vinil laminado resistente a raios UV para o código não perder contraste no sol.</li>
      </ul>
      <p>
        Se os adesivos vão ficar colados por muito tempo, use um{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR Code dinâmico</Link>: se o site ou a oferta mudar, você
        atualiza o destino sem descolar nem reimprimir nada.
      </p>


      <h2>6. Uma frase que diga o que fazer</h2>
      <p>
        Ao lado do código, escreva o que acontece: “Escaneie para ver o cardápio”, “Escaneie para salvar o
        contato”, “Conecte-se ao Wi-Fi”. Muita gente não sabe que basta a câmera, e uma frase clara aumenta as
        leituras. Uma moldura com o convite, que você pode adicionar no gerador, faz o mesmo trabalho.
      </p>

      <h2>7. O teste antes da tiragem</h2>
      <ol>
        <li>Imprima um exemplar no tamanho real, no material real.</li>
        <li>Leia com pelo menos dois celulares diferentes, um iPhone e um Android, um recente e um antigo.</li>
        <li>Teste na distância real e com a luz do lugar onde ele vai ficar, inclusive à noite.</li>
        <li>Confira se leva à página certa. Só então encomende as cópias.</li>
      </ol>

      <h2>Resumo rápido</h2>
      <ul>
        <li>Lado do código ≥ um décimo da distância de leitura.</li>
        <li>Escuro sobre claro, sem fundos complicados.</li>
        <li>Margem branca em volta, longe do corte.</li>
        <li>SVG ou PDF para imprimir, acabamento fosco.</li>
        <li>Uma frase com o convite e um teste antes de imprimir.</li>
      </ul>
      <p>
        Você pode criar o seu código com o <Link href="/genera">gerador de QR Code</Link>: ao salvar, a DenQr
        confere o design e não aceita os que deixariam o código ilegível, por exemplo com pouquíssimo
        contraste.
      </p>
    </>
  );
}
