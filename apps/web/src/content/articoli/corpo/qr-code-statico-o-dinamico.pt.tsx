import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoPt() {
  return (
    <>
      <p>
        Quando você cria um QR Code on-line, mais cedo ou mais tarde aparece a pergunta: você quer{' '}
        <strong>estático</strong> ou <strong>dinâmico</strong>? O desenho é o mesmo: o que muda é o que acontece
        depois da impressão. Este guia explica a diferença em dois minutos e ajuda você a escolher sem precisar
        reimprimir nada meses depois.
      </p>

      <h2>O que é um QR Code estático</h2>
      <p>
        Em um QR Code estático a informação está <strong>escrita dentro do desenho</strong>: um endereço
        de site, um texto, a senha do Wi-Fi. Quem escaneia lê diretamente esse conteúdo.
      </p>
      <ul>
        <li>Funciona para sempre: não depende de nenhum serviço, nem mesmo do site que o criou.</li>
        <li>Não pode ser alterado. Se o endereço mudar, o código impresso não serve mais.</li>
        <li>Não dá para contar as leituras, porque ninguém vê quem escaneia.</li>
        <li>Quanto mais longo o conteúdo, mais denso e difícil de ler fica o desenho.</li>
      </ul>

      <h2>O que é um QR Code dinâmico</h2>
      <p>
        Um QR Code dinâmico contém um <strong>endereço curto</strong> gerenciado pelo serviço que o cria.
        Quando alguém escaneia, passa por esse endereço e é enviado ao destino que você escolheu. O destino
        pode ser trocado quando você quiser: o código impresso continua o mesmo.
      </p>
      <ul>
        <li>Você troca o link, o cardápio ou o arquivo sem reimprimir.</li>
        <li>Vê quantas leituras recebe, em que dias e horários, de quais países e com quais aparelhos.</li>
        <li>O desenho continua simples, porque dentro há apenas um endereço curto.</li>
        <li>Você pode pausá-lo ou definir uma data de validade.</li>
        <li>
          Depende do serviço que o gerencia: se a conta for encerrada, o código para de funcionar. Por isso
          importa quem você escolhe.
        </li>
      </ul>

      <h2>As diferenças, em resumo</h2>
      <ul>
        <li><strong>Alterar depois de imprimir:</strong> estático não, dinâmico sim.</li>
        <li><strong>Estatísticas de leitura:</strong> estático não, dinâmico sim.</li>
        <li><strong>Funciona mesmo se o serviço fechar:</strong> estático sim, dinâmico não.</li>
        <li><strong>Legibilidade:</strong> o desenho dinâmico é mais simples, sobretudo com conteúdos longos.</li>
        <li><strong>Custo:</strong> o estático é grátis em todo lugar, o dinâmico costuma ter limites ou assinatura.</li>
      </ul>

      <h2>Qual escolher</h2>
      <p>Faça uma única pergunta: <strong>este código pode precisar mudar depois de impresso?</strong></p>
      <ul>
        <li>
          <strong>Dinâmico</strong> para tudo o que é atualizado ou que você quer medir: o cardápio de um
          restaurante, folhetos e cartazes, cartões de visita, embalagens, campanhas, eventos, o link para um
          site que pode mudar.
        </li>
        <li>
          <strong>Estático</strong> para conteúdos que nunca vão mudar e que você não precisa medir: a senha do
          Wi-Fi de casa, um texto curto, um contato pessoal, uma etiqueta interna.
        </li>
      </ul>
      <p>
        A dúvida clássica: “vou imprimir em mil folhetos”. Se houver mil cópias circulando, escolha dinâmico.
        Um erro no link, descoberto depois da impressão, com um código estático custa mil folhetos.
      </p>

      <h2>Como saber se um QR Code é dinâmico</h2>
      <p>
        Escaneie e olhe o endereço antes de a página abrir. Se for um endereço curto do serviço (algo como{' '}
        <code>qr.denqr.com/abc123</code>), é dinâmico. Se for diretamente o site de destino, é estático.
      </p>

      <h2>Como funciona com a DenQr</h2>
      <p>
        Com a DenQr você cria QR Codes estáticos sem limites e sem assinatura, e QR Codes dinâmicos no plano{' '}
        <strong>Free</strong> (até 3, 500 leituras cada, ativos por 6 meses) ou nos planos <strong>Starter</strong> (a partir de {euro(PREZZI_SEO.starter.mese)} por
        mês) e <strong>Pro</strong> (a partir de {euro(PREZZI_SEO.pro.mese)} por mês), que incluem mais códigos e tiram o limite de
        leituras. Se um plano vencer, os QR Codes dinâmicos que passarem do limite do plano gratuito ficam
        pausados, não são apagados, e voltam a funcionar quando você reativa o plano. Os detalhes estão na
        página de <Link href="/prezzi">Preços</Link>.
      </p>
      <p>
        Você pode testar agora mesmo com um <Link href="/genera/sito-web">QR Code para um site</Link>: cria,
        imprime e depois troca o destino pelo painel quando precisar.
      </p>
    </>
  );
}
