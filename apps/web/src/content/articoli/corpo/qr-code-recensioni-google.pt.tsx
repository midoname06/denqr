import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Clientes satisfeitos raramente deixam uma avaliação por iniciativa própria: não porque não queiram,
        mas porque procurar o seu perfil no Google, encontrá-lo e abrir o formulário exige passos demais. Um
        QR Code que abre direto a janela “Escrever uma avaliação” tira quase todo o esforço: escaneia, dá as
        estrelas, escreve duas linhas, pronto.
      </p>

      <h2>1. Pegue o link de avaliações do Google</h2>
      <ol>
        <li>Acesse o seu <strong>Perfil da Empresa no Google</strong> (a ficha que aparece no Google Maps e na pesquisa).</li>
        <li>Procure o botão <strong>“Pedir avaliações”</strong> (ou “Receber mais avaliações”).</li>
        <li>Copie o link que o Google oferece: é um endereço curto que abre direto o formulário da avaliação.</li>
      </ol>
      <p>
        Antes de continuar, abra o link no celular e confira se abre o perfil certo, com o nome do seu
        negócio.
      </p>

      <h2>2. Crie o QR Code</h2>
      <ol>
        <li>
          Abra o <Link href="/genera/recensioni">gerador de QR Code para avaliações do Google</Link> e cole o link.
        </li>
        <li>Personalize cores e logotipo se quiser, mantendo um bom contraste.</li>
        <li>Adicione uma moldura com o convite, por exemplo “Gostou? Deixe sua avaliação”.</li>
        <li>Baixe o arquivo em SVG ou PDF para imprimir e teste com o celular.</li>
      </ol>
      <p>
        Vale a pena um QR Code dinâmico: se um dia você mudar de perfil ou quiser mandar as pessoas para outra
        página, troca o destino sem reimprimir e, enquanto isso, vê quantas vezes ele é escaneado.
      </p>

      <h2>3. Onde colocar</h2>
      <ul>
        <li><strong>No momento certo:</strong> quando o cliente acabou de ficar satisfeito. Na mesa no fim da refeição, no caixa, na entrega.</li>
        <li><strong>No cupom fiscal ou no recibo</strong>, e no cartão de agradecimento dentro das encomendas.</li>
        <li><strong>No balcão ou na recepção</strong>, em um display de mesa bem visível.</li>
        <li><strong>Nos e-mails</strong> de confirmação ou de agradecimento, como imagem com link.</li>
      </ul>
      <p>
        Para imprimir valem as regras de sempre: pelo menos 3-4 cm em um display, escuro sobre claro,
        acabamento fosco. Estão todas no guia{' '}
        <Link href="/risorse/stampare-qr-code">Como imprimir um QR Code que sempre seja lido</Link>.
      </p>

      <h2>4. Como pedir (sem desrespeitar as regras do Google)</h2>
      <p>
        O Google tem regras precisas sobre avaliações, e desrespeitá-las pode levar à remoção de avaliações ou
        a restrições no perfil. Na prática:
      </p>
      <ul>
        <li><strong>Não ofereça prêmios</strong> em troca de uma avaliação: nada de descontos, brindes ou sorteios.</li>
        <li><strong>Peça a todos</strong>, não só aos clientes que você acha que estão satisfeitos.</li>
        <li><strong>Não escreva avaliações</strong> em nome dos clientes nem peça a funcionários ou amigos que as escrevam.</li>
        <li>Peça de forma simples e sincera: “Se você gostou, uma avaliação ajuda muito a gente”.</li>
      </ul>

      <h2>5. Depois: responda às avaliações</h2>
      <p>
        Responder a todas as avaliações, inclusive às críticas, mostra a quem lê que o negócio está presente e
        atento. Uma resposta curta e gentil a uma avaliação negativa muitas vezes vale mais do que dez
        positivas.
      </p>

      <h2>Os erros mais comuns</h2>
      <ul>
        <li>Usar o link do perfil em vez do link para escrever a avaliação: o cliente precisa procurar o botão.</li>
        <li>Colocar o código onde ninguém para, ou pequeno demais para ser visto.</li>
        <li>Não dizer o que acontece ao escanear.</li>
        <li>Oferecer um desconto em troca da avaliação.</li>
      </ul>
    </>
  );
}
