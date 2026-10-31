import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Política de privacidade, versão em português (mesmo conteúdo da italiana). */
export function PrivacyPt() {
  return (
    <>
      <p>
        Este aviso explica como a <strong>DenQr</strong> (“nós”) coleta e trata os dados pessoais de quem
        visita <a href="https://denqr.com">denqr.com</a>, cria uma conta ou escaneia um QR Code gerado com o
        serviço. Ele é fornecido nos termos do Regulamento (UE) 2016/679 (“RGPD”).
      </p>

      <h2>1. Controlador dos dados</h2>
      <p>
        O controlador é a DenQr. Para qualquer solicitação sobre os seus dados, você pode escrever para{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> ou para{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>.
      </p>

      <h2>2. Quais dados coletamos</h2>
      <h3>Se você cria uma conta</h3>
      <ul>
        <li>Nome, endereço de e-mail e senha (guardada apenas criptografada, nunca em texto puro).</li>
        <li>
          Se você entra com o Google: nome, e-mail, foto de perfil e um identificador técnico fornecido pelo
          Google. Não recebemos a sua senha do Google e não podemos acessar os seus dados do Google além
          desses.
        </li>
        <li>Endereço IP e tipo de navegador no momento do acesso, para a segurança da conta.</li>
        <li>Conteúdos que você insere nos QR Codes (links, textos, arquivos enviados, dados de contato de um vCard).</li>
        <li>Dados de faturamento, se você contratar um plano pago.</li>
      </ul>
      <h3>Se você escaneia um QR Code dinâmico</h3>
      <ul>
        <li>
          Data e hora da leitura, país e cidade aproximados (obtidos a partir do IP), tipo de aparelho,
          sistema operacional e navegador. O endereço IP completo <strong>não é armazenado</strong>. A
          geolocalização aproximada usa o banco de dados{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licença CC BY 4.0), consultado localmente: o IP não é enviado à DB-IP.
        </li>
      </ul>
      <h3>Se você nos escreve ou assina a newsletter</h3>
      <ul>
        <li>Nome, e-mail, telefone (se você informar) e o conteúdo da mensagem.</li>
        <li>Para a newsletter: endereço de e-mail, data da inscrição e IP como prova do consentimento.</li>
      </ul>

      <h2>3. Por que os tratamos</h2>
      <ul>
        <li>
          <strong>Para prestar o serviço</strong> (base legal: execução do contrato): criar e gerenciar a sua
          conta, gerar e fazer funcionar os QR Codes, mostrar as estatísticas.
        </li>
        <li>
          <strong>Por segurança</strong> (interesse legítimo): prevenir abusos, acessos não autorizados e
          fraudes.
        </li>
        <li>
          <strong>Para comunicações do serviço</strong> (execução do contrato): confirmação do e-mail,
          redefinição de senha, avisos sobre a conta.
        </li>
        <li>
          <strong>Para a newsletter</strong> (consentimento): só se você se inscrever, e você pode cancelar a
          inscrição a qualquer momento pelo link presente em cada e-mail.
        </li>
        <li>
          <strong>Por obrigações legais</strong>: guarda dos documentos fiscais.
        </li>
      </ul>

      <h2>4. Quem trata os dados em nosso nome</h2>
      <p>
        Contamos com fornecedores que atuam como operadores do tratamento, todos vinculados por contrato e em
        conformidade com o RGPD:
      </p>
      <ul>
        <li><strong>Railway</strong> — hospedagem do aplicativo e do banco de dados.</li>
        <li><strong>Cloudflare</strong> — rede de distribuição, proteção do site, armazenamento dos arquivos enviados e encaminhamento de e-mails.</li>
        <li><strong>Resend</strong> — envio dos e-mails do serviço e da newsletter.</li>
        <li><strong>Google</strong> — só se você escolher entrar com a sua conta Google.</li>
        <li><strong>Stripe</strong> — processamento dos pagamentos; os dados do cartão são tratados exclusivamente pela Stripe e nunca passam pelos nossos servidores.</li>
      </ul>
      <p>
        Alguns desses fornecedores podem tratar dados fora da União Europeia, com base nas cláusulas
        contratuais-padrão aprovadas pela Comissão Europeia.
      </p>

      <h2>5. Por quanto tempo os guardamos</h2>
      <ul>
        <li>Dados da conta: enquanto a conta existir; são apagados em até 30 dias após a exclusão dela.</li>
        <li>Estatísticas de leitura: enquanto existir o QR Code a que se referem.</li>
        <li>Mensagens do formulário de contato: 24 meses.</li>
        <li>Inscrição na newsletter: até o cancelamento.</li>
        <li>Documentos fiscais: 10 anos, como exige a lei.</li>
      </ul>

      <h2>6. Os seus direitos</h2>
      <p>
        A qualquer momento você pode solicitar o acesso aos seus dados, a correção ou a exclusão deles, a
        limitação do tratamento, a portabilidade, ou se opor ao tratamento baseado no interesse legítimo.
        Você pode retirar o consentimento à newsletter sem que isso afete os tratamentos já realizados.
        Escreva para <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: respondemos em até 30 dias.
      </p>
      <p>
        Você também tem o direito de apresentar uma reclamação a uma autoridade de proteção de dados, por
        exemplo o Garante italiano (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>
        ) ou a autoridade do seu país de residência, como a ANPD no Brasil.
      </p>

      <h2 id="cookie">7. Cookies e serviços de terceiros</h2>
      <p>
        <strong>Cookies técnicos (sempre ativos).</strong> O cookie de sessão <code>qrv_session</code>, que
        mantém você conectado (expira após 8 horas ou ao sair), e o cookie temporário{' '}
        <code>qrv_oauth_state</code> (10 minutos), que protege o acesso com o Google. No navegador guardamos
        também algumas preferências locais (escolha sobre cookies, filtros, última página visitada) que nunca
        saem do seu aparelho.
      </p>
      <p>
        <strong>Estatísticas (só com o seu consentimento).</strong> Se você ativa a categoria “Estatísticas”,
        usamos o Google Analytics (Google Ireland Ltd.) para saber quais páginas são visitadas e de onde
        chegam os visitantes, de forma agregada. Desativamos os sinais para publicidade personalizada e o
        Google não associa os dados a um perfil publicitário seu; o Analytics 4 não registra o endereço IP.
        Sem consentimento, a ferramenta não é carregada. Você pode mudar a sua escolha em{' '}
        <PreferenzeCookieLink>Preferências de cookies</PreferenzeCookieLink> no rodapé.
      </p>
      <p>
        <strong>Marketing (só com o seu consentimento).</strong> Se você ativa a categoria “Marketing”,
        carregamos a tag do Google Ads (Google Ireland Ltd.) para medir quais anúncios geram novos cadastros e
        compras de um plano, e para mostrar os nossos anúncios no Google. O Google pode guardar cookies de
        publicidade (por exemplo <code>_gcl_au</code>) e receber o seu endereço IP e os dados do navegador;
        nas compras enviamos só o valor, nunca os dados do cartão. Sem consentimento, a tag não é carregada.
        Você pode mudar a sua escolha a qualquer momento em{' '}
        <PreferenzeCookieLink>Preferências de cookies</PreferenzeCookieLink> no rodapé. Informações do
        Google:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Serviços de terceiros carregados só quando você os usa.</strong> Google Maps no gerador do QR
        de localização e na geocerca (o endereço pesquisado e o IP são enviados ao Google); Stripe na página
        de pagamento (os dados do cartão são digitados diretamente na Stripe, nós não os vemos); Unsplash para
        as fotos de banco de imagens do cardápio digital (miniaturas carregadas da CDN deles). A fonte do site
        é servida pelos nossos servidores, não pelo Google Fonts.
      </p>

      <h2>8. Alterações</h2>
      <p>
        Podemos atualizar este aviso. A data no topo indica a última revisão; se houver mudanças substanciais,
        avisaremos você por e-mail ou com um aviso no serviço.
      </p>
    </>
  );
}
