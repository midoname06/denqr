import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Um QR Code de Wi-Fi permite que os convidados se conectem à sua rede escaneando com o celular: sem senha
        para ditar, ler em um papelzinho ou digitar errando uma letra. É útil em um bar, uma pousada, um
        escritório, uma loja ou em casa quando chegam amigos.
      </p>
      <p>
        Este guia explica como criá-lo, como escolher as configurações certas, o que escrever no cartaz que você
        imprime e como evitar os problemas mais comuns.
      </p>

      <h2>Do que você precisa</h2>
      <ul>
        <li>O <strong>nome exato da rede</strong> (SSID), com maiúsculas e minúsculas.</li>
        <li>A <strong>senha</strong>, escrita exatamente como você a digitaria no celular.</li>
        <li>O tipo de proteção: quase sempre <strong>WPA</strong> (inclui WPA2 e WPA3). Você encontra nas configurações do roteador.</li>
        <li>Se a rede é <strong>oculta</strong> (não aparece na lista de redes disponíveis).</li>
      </ul>

      <h2>Como criar o QR Code de Wi-Fi, passo a passo</h2>
      <ol>
        <li>
          Abra o <Link href="/genera/wifi">gerador de QR Code para Wi-Fi</Link>.
        </li>
        <li>
          Digite o <strong>nome da rede</strong> e a <strong>senha</strong>. Confira cada caractere: um erro aqui
          significa um código que não conecta ninguém.
        </li>
        <li>
          Escolha a <strong>proteção</strong> (WPA para quase todas as redes; “nenhuma” só se a rede for aberta)
          e, se necessário, marque a opção de rede oculta.
        </li>
        <li>
          Personalize as cores ou adicione o logotipo se quiser, mantendo o código escuro sobre fundo claro: com
          pouco contraste os celulares têm dificuldade para ler.
        </li>
        <li>
          Baixe o arquivo. Para imprimir, escolha SVG ou um PNG de alta resolução.
        </li>
        <li>
          <strong>Teste</strong> antes de imprimir: escaneie com um iPhone e com um Android e confira se conecta
          de verdade.
        </li>
      </ol>

      <h2>Como os convidados usam</h2>
      <p>
        Os convidados abrem a <strong>câmera</strong> e apontam para o código: aparece a sugestão “Conectar-se à
        rede…” e com um toque estão conectados. No iPhone funciona com a câmera nativa; na maioria dos Android
        recentes também. Não é preciso nenhum aplicativo. No computador não funciona: ali é preciso digitar a
        senha.
      </p>

      <h2>O cartaz para imprimir</h2>
      <p>
        Só o código não basta: um bom cartaz diz o que fazer e tem uma alternativa para quem não conseguir
        escanear. Uma versão que funciona, para adaptar ao seu espaço:
      </p>
      <ul>
        <li><strong>Título:</strong> “Wi-Fi para convidados”.</li>
        <li><strong>Instrução:</strong> “Abra a câmera e escaneie o código para se conectar”.</li>
        <li><strong>Alternativa, em letra pequena:</strong> “Rede: NomeDaRede · Senha: …”.</li>
        <li><strong>O código</strong>, grande, no centro, com uma margem branca em volta.</li>
      </ul>
      <p>
        Tamanho e posição: pelo menos 4 × 4 cm nas mesas, maior (8 cm ou mais) em um cartaz ou placa pendurada.
        Coloque onde as pessoas param: na recepção, no balcão, na mesa, no criado-mudo do quarto. Plastifique a
        folha com acabamento fosco, porque os reflexos do papel brilhante atrapalham a leitura.
      </p>

      <h2>Segurança: duas coisas que você precisa saber</h2>
      <ul>
        <li>
          <strong>A senha está dentro do código.</strong> O convidado não a vê nem a digita, mas quem decodificar
          o QR Code consegue lê-la. Por isso vale a pena criar uma <strong>rede para convidados</strong> separada
          da rede principal: quase todos os roteadores oferecem essa opção.
        </li>
        <li>
          <strong>Se você trocar a senha, o código impresso para de funcionar.</strong> O QR Code de Wi-Fi é por
          natureza <Link href="/risorse/qr-code-statico-o-dinamico">estático</Link>: tudo o que é necessário está
          escrito no desenho. Depois de trocar a senha você precisa criar um novo e substituir as folhas. Leve
          isso em conta antes de imprimir cem cartazes.
        </li>
      </ul>

      <h2>Os erros mais comuns</h2>
      <ul>
        <li>Nome da rede escrito diferente do real (maiúsculas, espaços no final, “l” e “I”).</li>
        <li>Proteção errada: se a rede é WPA e você escolhe “nenhuma”, o celular não se conecta.</li>
        <li>Rede oculta sem marcar a opção correspondente.</li>
        <li>Código pequeno demais, com pouco contraste ou coberto por um reflexo.</li>
        <li>Não ter testado com um celular diferente do seu.</li>
      </ul>

      <h2>E se você quiser adicionar o cardápio?</h2>
      <p>
        Em bares e restaurantes, o Wi-Fi e o cardápio costumam estar na mesma mesa. O QR Code do cardápio, ao
        contrário do Wi-Fi, é dinâmico: você pode trocar pratos e preços sem reimprimir. Se quiser saber como
        fazer, veja o guia{' '}
        <Link href="/risorse/menu-qr-code-ristorante">Como criar um cardápio com QR Code para o seu restaurante</Link>.
      </p>
    </>
  );
}
