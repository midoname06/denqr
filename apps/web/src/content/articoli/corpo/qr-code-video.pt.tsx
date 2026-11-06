import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Um QR Code para vídeo faz um filme começar assim que alguém o escaneia com o celular: a
        apresentação de um produto na embalagem, um tutorial de montagem no manual, o recado dos noivos no
        cartão de mesa, o tour virtual de uma casa na placa de “vende-se”. Nada de link para copiar nem
        título para procurar no YouTube.
      </p>
      <p>
        Este guia explica os dois caminhos (vídeo no YouTube ou no Vimeo, ou um arquivo MP4 que já está
        online), como criar o código passo a passo e como evitar que quem escaneia fique diante de uma tela
        em branco.
      </p>

      <h2>Duas formas de ligar um vídeo</h2>
      <ul>
        <li>
          <strong>Link do YouTube ou do Vimeo.</strong> O vídeo fica onde você o publicou e a página do QR
          o mostra pronto para tocar. É a escolha certa para vídeos longos ou em alta qualidade: não há
          limite de tamanho e a reprodução é rápida em qualquer rede.
        </li>
        <li>
          <strong>Link direto para um arquivo (MP4 ou WebM).</strong> Se o vídeo já está online no seu site
          ou em um serviço de armazenamento, cole o link do arquivo: a página do QR o reproduz sem passar
          por outros sites, sem anúncios e sem vídeos recomendados no final. O vídeo fica onde está, então
          não ocupa espaço na DenQr.
        </li>
      </ul>

      <h2>Como criar o QR Code do vídeo, passo a passo</h2>
      <ol>
        <li>
          Abra o <Link href="/genera/video">gerador de QR Code para vídeo</Link>.
        </li>
        <li>
          Cole o <strong>link do vídeo</strong>: YouTube, Vimeo ou o link direto para um arquivo .mp4 ou
          .webm.
        </li>
        <li>
          Adicione um <strong>título</strong> e, se quiser, duas linhas de descrição: elas aparecem embaixo
          do vídeo e explicam a quem abre o que está assistindo.
        </li>
        <li>
          Se precisar de um próximo passo, adicione um <strong>botão</strong> com o link: “Compre o
          produto”, “Agende uma visita”, “Fale com a gente no WhatsApp”.
        </li>
        <li>
          Escolha se o vídeo deve <strong>começar sozinho</strong>. Nesse caso ele começa sem som: os
          celulares bloqueiam o áudio automático, e quem assiste o ativa com um toque.
        </li>
        <li>
          Personalize o código (cores, formato, logo, moldura com texto) e baixe em PNG ou SVG.
        </li>
        <li>
          <strong>Teste</strong> com um iPhone e com um Android, também com os dados móveis e não só com o
          Wi-Fi de casa.
        </li>
      </ol>

      <h2>Por que o QR Code do vídeo é dinâmico</h2>
      <p>
        Um vídeo não pode ser “escrito” dentro de um QR Code: o código contém apenas um endereço curto que
        leva à página do vídeo. Por isso, na DenQr o QR Vídeo é sempre{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">dinâmico</Link>, e a vantagem é concreta: se
        amanhã você gravar uma versão melhor, troca o vídeo pelo painel e o código já impresso mostra a nova
        na hora. Nas <Link href="/risorse/statistiche-qr-code">estatísticas</Link> você também vê quantas
        pessoas o escaneiam, quando e de qual dispositivo.
      </p>

      <h2>Onde usar: algumas ideias concretas</h2>
      <ul>
        <li><strong>Embalagens e rótulos:</strong> como usar o produto, em 30 segundos.</li>
        <li><strong>Manuais e instruções:</strong> a montagem mostrada em vez de descrita.</li>
        <li><strong>Imóveis:</strong> o tour da casa na placa da vitrine ou do portão.</li>
        <li><strong>Eventos e casamentos:</strong> um recado, o trailer ou o vídeo de lembrança.</li>
        <li><strong>Lojas e feiras:</strong> a demonstração de um produto ao lado da prateleira ou no estande.</li>
        <li><strong>Currículos e portfólios:</strong> uma breve apresentação em vídeo impressa na folha.</li>
      </ul>

      <h2>Como preparar o vídeo para ficar bom no celular</h2>
      <ul>
        <li>
          <strong>Curto:</strong> quem escaneia um código na rua ou na loja assiste poucos segundos. Coloque
          a informação importante no começo.
        </li>
        <li>
          <strong>Leve:</strong> se você usa um arquivo MP4, 720p e uma compressão normal bastam (H.264
          funciona em todo lugar). Um arquivo enorme carrega devagar com os dados móveis.
        </li>
        <li>
          <strong>Compreensível sem som:</strong> muita gente assiste com o volume zerado. Adicione legendas
          ou textos no vídeo.
        </li>
        <li>
          <strong>Vertical ou quadrado</strong> se for visto só no celular: ocupa a tela inteira.
        </li>
      </ul>

      <h2>Os erros mais comuns</h2>
      <ul>
        <li>Vídeo do YouTube configurado como “privado”: quem escaneia o código não consegue ver. Use “público” ou “não listado”.</li>
        <li>Código que leva direto a um arquivo para baixar em vez de uma página que o reproduz.</li>
        <li>Nenhum texto ao lado do código: escreva “Assista ao vídeo” ou “Escaneie para ver como montar”.</li>
        <li>Código pequeno demais ou com pouco contraste. Para os tamanhos certos, veja o guia sobre <Link href="/risorse/stampare-qr-code">como imprimir um QR Code</Link>.</li>
        <li>Não ter testado fora do Wi-Fi de casa.</li>
      </ul>
    </>
  );
}
