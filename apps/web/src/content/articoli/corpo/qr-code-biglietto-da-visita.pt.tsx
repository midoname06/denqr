import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Um QR Code no cartão de visita faz o que um cartão de papel não consegue: quem escaneia recebe os seus
        dados de contato prontos no celular, sem precisar copiar números e endereços. O tipo de QR Code de que
        você precisa se chama <strong>vCard</strong>, o nome do formato padrão de contatos que iPhone e Android
        entendem sozinhos.
      </p>
      <p>
        Neste guia você vê como criá-lo, quais dados colocar, como escolher entre a versão fixa e a
        atualizável e como imprimir para que seja sempre lido.
      </p>

      <h2>Duas formas de fazer um QR Code para o cartão de visita</h2>
      <h3>vCard estático: o contato está dentro do código</h3>
      <p>
        Os seus dados estão escritos no desenho. Quem escaneia vê a ficha do contato e a salva na agenda com
        um toque.
      </p>
      <ul>
        <li>Funciona para sempre e não depende de nenhum serviço.</li>
        <li>Não pode ser alterado: se você mudar de número ou de cargo, o código impresso continua com os dados antigos.</li>
        <li>Quanto mais campos você adiciona, mais denso e difícil de ler fica o desenho em um cartão pequeno.</li>
      </ul>
      <h3>vCard dinâmico: uma página de perfil que você pode atualizar</h3>
      <p>
        O código contém um endereço curto que abre uma página com os seus dados e os seus links. Você pode
        alterar a página quando quiser, mesmo depois de imprimir os cartões.
      </p>
      <ul>
        <li>Você atualiza telefone, cargo, site e redes sociais sem reimprimir.</li>
        <li>O desenho continua simples, por isso é lido com mais facilidade.</li>
        <li>Você vê quantas vezes o código é escaneado.</li>
        <li>Depende do serviço: o código funciona enquanto a conta estiver ativa.</li>
      </ul>
      <p>
        Se você imprime muitos cartões, ou se o seu cargo e os seus dados podem mudar, escolha a versão{' '}
        <strong>dinâmica</strong>. Se forem poucos cartões e os dados forem sempre os mesmos, a estática basta.
        Para entender melhor a diferença, veja o guia{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR Code estático ou dinâmico</Link>.
      </p>

      <h2>Quais dados colocar</h2>
      <p>
        O cartão é pequeno e a atenção é pouca: inclua o necessário para que liguem de volta para você.
      </p>
      <ul>
        <li><strong>Nome e sobrenome</strong> e, se for o caso, o cargo e a empresa.</li>
        <li><strong>Um telefone</strong> (aquele em que você quer mesmo ser chamado) e <strong>um e-mail</strong>.</li>
        <li><strong>O site</strong>, se você tiver um.</li>
        <li><strong>As redes sociais profissionais</strong> (por exemplo o LinkedIn), se você as usa para trabalhar.</li>
        <li>O endereço só se os clientes forem até você.</li>
      </ul>
      <p>
        Atenção à privacidade: os dados de um vCard estático podem ser lidos por <strong>qualquer pessoa</strong>{' '}
        que escaneie o código, até por um desconhecido que o fotografe em cima de uma mesa. Use dados de
        contato profissionais, não o seu celular pessoal nem o endereço da sua casa.
      </p>

      <h2>Como criar o QR Code vCard, passo a passo</h2>
      <ol>
        <li>
          Abra o <Link href="/genera/vcard">gerador de QR Code vCard</Link>.
        </li>
        <li>Preencha os campos: nome, cargo, empresa, telefone, e-mail, site e redes sociais.</li>
        <li>
          Escolha o estilo: as cores da sua marca ou preto sobre branco. O contraste importa mais que a
          estética.
        </li>
        <li>Baixe o código em SVG ou em PNG de alta resolução, adequados para impressão.</li>
        <li>
          <strong>Teste</strong> com um iPhone e com um Android antes de mandar os cartões para a gráfica: ele
          deve oferecer salvar o contato com os dados corretos.
        </li>
      </ol>

      <h2>Como imprimir no cartão</h2>
      <ul>
        <li>
          <strong>Tamanho:</strong> pelo menos 2 × 2 cm. No verso de um cartão padrão cabe bem um código de
          2,5 cm.
        </li>
        <li>
          <strong>Contraste e margem:</strong> código escuro sobre fundo claro, com um espaço branco em volta e
          sem texto encostando nele.
        </li>
        <li>
          <strong>Materiais e acabamentos:</strong> papel fosco. Evite laminação brilhante, hot stamping ou
          relevo sobre o código: os reflexos o deixam ilegível.
        </li>
        <li>
          <strong>Uma frase ao lado:</strong> “Salve meu contato” ou “Escaneie para me salvar na agenda”. Muita
          gente não sabe que basta a câmera.
        </li>
        <li>
          <strong>Prova de impressão:</strong> imprima um exemplar e leia com dois celulares diferentes antes de
          encomendar as cópias.
        </li>
      </ul>

      <h2>Onde usar o mesmo QR Code, além do cartão</h2>
      <ul>
        <li>Na assinatura do e-mail e nas apresentações.</li>
        <li>Em um banner roll-up ou no estande de uma feira.</li>
        <li>Na vitrine ou no veículo da empresa, para quem quer o número sem precisar copiá-lo.</li>
      </ul>

      <h2>Os erros mais comuns</h2>
      <ul>
        <li>Colocar campos demais em um vCard estático: o código fica ilegível com 2 cm.</li>
        <li>Imprimir o código pequeno demais ou sobre um acabamento brilhante.</li>
        <li>Colocar o celular pessoal e depois trocá-lo sem poder atualizar o código.</li>
        <li>Não testar o cartão impresso com um celular diferente do seu.</li>
      </ul>

      <h2>E se você quiser mais do que um contato?</h2>
      <p>
        Se você precisa de uma página com vários links, o botão “Salvar contato” e as suas redes sociais, existe
        a <Link href="/denqr-page">DenQr Page</Link>: uma página que você conecta ao seu QR Code, pronta em
        poucos minutos.
      </p>
    </>
  );
}
