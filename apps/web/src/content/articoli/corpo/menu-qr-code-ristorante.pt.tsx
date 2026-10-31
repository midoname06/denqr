import Link from '@/components/i18n/Link';
import { PREZZI_SEO } from '@/lib/jsonLd';

const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

export function CorpoPt() {
  return (
    <>
      <p>
        Um cardápio com QR Code é um código impresso na mesa, no balcão ou na vitrine que os clientes
        escaneiam com a câmera do celular: abre o cardápio do seu estabelecimento, sem baixar nenhum
        aplicativo. Para um restaurante, um bar ou uma pizzaria, significa parar de imprimir um cardápio novo
        toda vez que muda um preço ou um prato.
      </p>
      <p>
        Este guia leva você do cardápio de papel ao QR Code pronto para imprimir. São cerca de 20 minutos.
      </p>

      <h2>Do que você precisa antes de começar</h2>
      <ul>
        <li>O cardápio atual: vale uma foto ou um PDF, ou simplesmente a lista de pratos com os preços.</li>
        <li>O nome do estabelecimento e, se quiser, o logotipo e algumas fotos dos pratos.</li>
        <li>Para cada prato, os alergênicos que precisam ser informados.</li>
      </ul>

      <h2>Como criar o cardápio com QR Code, passo a passo</h2>
      <ol>
        <li>
          <strong>Escolha o tipo “Cardápio”.</strong> No{' '}
          <Link href="/genera/menu">gerador de QR Code para cardápios</Link> comece pelo modelo pronto: ele já
          vem configurado como cardápio digital, com seções (entradas, pratos principais, bebidas…) e pratos.
        </li>
        <li>
          <strong>Envie o cardápio que você já tem.</strong> Você pode fotografar ou enviar o PDF do cardápio
          de papel: a DenQr lê seções, pratos e preços e os insere para você. Se preferir, digite os pratos à
          mão.
        </li>
        <li>
          <strong>Revise cada linha.</strong> Uma leitura automática pode errar um preço ou uma palavra:
          confira nomes, preços e descrições antes de publicar. Adicione os alergênicos a cada prato: é uma
          informação que o cliente precisa encontrar.
        </li>
        <li>
          <strong>Escolha o estilo.</strong> Disposição, cores, fontes e fotos do seu estabelecimento. O
          cardápio precisa ser fácil de ler no celular: poucas fotos bem escolhidas, texto claro e preços bem
          visíveis.
        </li>
        <li>
          <strong>Adicione os idiomas.</strong> Se você recebe clientes estrangeiros, pode traduzir o cardápio:
          quem abre escolhe o idioma que preferir, com o mesmo QR Code.
        </li>
        <li>
          <strong>Gere o QR Code e baixe o arquivo.</strong> Para imprimir, escolha o formato de alta
          qualidade (SVG ou PDF): ele continua nítido mesmo em um display grande.
        </li>
      </ol>

      <h2>Por que vale a pena um QR Code dinâmico</h2>
      <p>
        Um QR Code <strong>estático</strong> contém o endereço escrito dentro do desenho: se o endereço mudar,
        é preciso reimprimir tudo. Um QR Code <strong>dinâmico</strong> aponta para um endereço curto
        gerenciado pela DenQr: o desenho nunca muda e você altera o cardápio quando quiser, até pelo celular.
        Você troca um preço às 18h e às 18h01 os clientes já veem a versão atualizada, com o mesmo QR Code já
        impresso nas mesas. Para um cardápio, é quase sempre a escolha certa.
      </p>
      <p>
        Além disso, nas estatísticas você vê quantas vezes o cardápio é aberto, em que dias e horários: uma
        ideia concreta dos momentos de maior movimento do seu estabelecimento.
      </p>

      <h2>Como imprimir e onde colocar</h2>
      <ul>
        <li>
          <strong>Tamanho:</strong> pelo menos 4 × 4 cm nas mesas; em vitrines ou cartazes, maior, a partir de
          8 cm, para ser escaneado a um passo de distância.
        </li>
        <li>
          <strong>Contraste:</strong> código escuro sobre fundo claro. Evite cores parecidas entre o código e o
          fundo e não coloque o QR Code sobre imagens ou texturas.
        </li>
        <li>
          <strong>Margem:</strong> deixe um espaço em branco em volta do código, sem textos encostando nele.
        </li>
        <li>
          <strong>Uma frase ao lado:</strong> “Escaneie para ver o cardápio”. Muita gente não sabe que basta a
          câmera.
        </li>
        <li>
          <strong>Material:</strong> plastificação fosca ou um suporte rígido: os reflexos do papel brilhante
          atrapalham a leitura.
        </li>
        <li>
          <strong>Onde:</strong> em cada mesa, no balcão, na vitrine e na comanda ou no porta-copos.
        </li>
      </ul>
      <p>
        Antes de imprimir as cópias, teste o código com dois celulares diferentes, um recente e um antigo, e
        com pouca luz.
      </p>

      <h2>Os erros mais comuns</h2>
      <ul>
        <li>Imprimir um QR Code estático que aponta para um PDF: na primeira mudança de preço é preciso reimprimir tudo.</li>
        <li>Um cardápio em PDF enorme que demora para carregar: com sinal fraco o cliente desiste.</li>
        <li>Esquecer os alergênicos, ou não ter uma alternativa para quem não quer usar o celular.</li>
        <li>Não testar o código impresso antes de distribuí-lo.</li>
      </ul>

      <h2>Quanto custa</h2>
      <p>
        O cardápio digital está incluído nos planos <strong>Starter</strong> (a partir de {euro(PREZZI_SEO.starter.mese)} por
        mês) e <strong>Pro</strong> (a partir de {euro(PREZZI_SEO.pro.mese)} por mês). Você pode ver o que cada plano inclui
        na página de <Link href="/prezzi">Preços</Link>.
      </p>
    </>
  );
}
