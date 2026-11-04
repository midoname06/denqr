import { PreferenzeCookieLink } from '@/components/site/CookieBanner';

/** Política de privacidade, versão em português do Brasil (mesmo conteúdo da italiana). */
export function PrivacyPt() {
  return (
    <>
      <p>
        Este aviso explica como a <strong>DenQr</strong> («nós») coleta e trata os dados pessoais de
        quem visita <a href="https://denqr.com">denqr.com</a>, cria uma conta, escaneia um QR Code
        gerado com o serviço ou preenche uma página ligada a um QR Code (formulários, quizzes,
        votações, ideias, objetos perdidos). É fornecido nos termos dos artigos 13 e 14 do
        Regulamento (UE) 2016/679 («GDPR»), do Código italiano de proteção de dados pessoais
        (Decreto Legislativo 196/2003) e, para quem está no Brasil, da Lei Geral de Proteção de
        Dados (LGPD, Lei 13.709/2018).
      </p>

      <h2>1. Controlador dos dados</h2>
      <p>
        O controlador é <strong>[DADOS DO CONTROLADOR: nome ou razão social, endereço, número de
        IVA ou código fiscal]</strong>, que administra o serviço DenQr. Para qualquer solicitação
        sobre seus dados, você pode escrever para{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a> ou{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>, que também é o canal do
        encarregado de dados. Não nomeamos um encarregado de proteção de dados (DPO) formal, porque
        não é obrigatório para a nossa atividade na União Europeia.
      </p>

      <h2>2. Quais dados coletamos</h2>
      <h3>Se você cria uma conta</h3>
      <ul>
        <li>Nome, endereço de email e senha (guardada apenas de forma criptografada, nunca em texto puro).</li>
        <li>
          Se você entra com o Google: nome, email, foto do perfil e um identificador técnico
          fornecido pelo Google. Não recebemos sua senha do Google e não podemos acessar seus dados
          do Google além desses.
        </li>
        <li>
          Endereço IP e tipo de navegador no login e nas tentativas de login, para a segurança da
          conta; o IP também aparece no registro de atividades do seu espaço de trabalho.
        </li>
        <li>Conteúdos que você coloca nos QR Codes (links, textos, arquivos enviados, contatos de um vCard).</li>
        <li>Email das pessoas que você convida para o seu espaço de trabalho.</li>
        <li>Dados de faturamento, se você assina um plano pago.</li>
      </ul>
      <h3>Se você escaneia um QR Code dinâmico</h3>
      <ul>
        <li>
          Data e hora do escaneamento, país e cidade aproximados (obtidos a partir do IP), tipo de
          dispositivo, sistema operacional, navegador, idioma e site de origem. O endereço IP
          completo <strong>não é guardado</strong>: para contar os visitantes únicos guardamos
          apenas uma impressão criptografada (um hash com uma chave secreta que muda todo dia), da
          qual não é possível recuperar o IP. A geolocalização aproximada usa o banco de dados{' '}
          <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer">
            IP Geolocation by DB-IP
          </a>{' '}
          (licença CC BY 4.0), consultado localmente: o IP não é enviado ao DB-IP.
        </li>
      </ul>
      <h3>Se você preenche uma página ligada a um QR Code</h3>
      <p>
        Nossos clientes podem criar com a DenQr formulários (DenQr Form), quizzes, votações, espaços
        para coletar ideias (IdeaLab), páginas com vários links (DenQr Page) e QR Codes para objetos
        perdidos (DenQr Lost). Se você os usa, tratamos os dados que você insere (por exemplo
        respostas, nome, email, telefone, voto, ideia ou mensagem), além de uma impressão
        criptografada do IP e de um cookie técnico que servem para evitar votos ou envios
        duplicados. Para esses dados, o controlador é o cliente que criou a página: nós os tratamos
        em nome dele, como operador (art. 28 do GDPR; art. 39 da LGPD), e somente para fazer o
        serviço funcionar. Para exercer seus direitos, procure quem ofereceu o QR Code a você; se
        não souber quem é, escreva para nós e vamos ajudar. Com o DenQr Lost, encaminhamos sua
        mensagem, com os contatos que você escolher deixar, ao dono do objeto, sem mostrar os dados
        dele a você.
      </p>
      <h3>Se você nos escreve ou assina a newsletter</h3>
      <ul>
        <li>Nome, email, telefone (se informado) e o conteúdo da mensagem.</li>
        <li>Para a newsletter: endereço de email, data da inscrição e IP como prova do consentimento.</li>
      </ul>
      <h3>Quais dados são obrigatórios</h3>
      <p>
        Nome, email e senha (ou o login com o Google) são necessários para criar a conta: sem eles
        não podemos prestar o serviço. Os dados de faturamento só são necessários para os planos
        pagos. Todo o resto (telefone, inscrição na newsletter, cookies de estatística e de
        marketing) é opcional e o serviço funciona sem eles.
      </p>

      <h2>3. Por que os tratamos</h2>
      <ul>
        <li>
          <strong>Para prestar o serviço</strong> (base legal: execução do contrato, art. 6.1.b do
          GDPR; art. 7, V da LGPD): criar e gerenciar sua conta, gerar e fazer funcionar os QR Codes
          e as páginas ligadas, mostrar as estatísticas.
        </li>
        <li>
          <strong>Para a segurança</strong> (legítimo interesse, art. 6.1.f do GDPR; art. 7, IX da
          LGPD): prevenir abusos, acessos não autorizados e fraudes.
        </li>
        <li>
          <strong>Para comunicações do serviço</strong> (execução do contrato): confirmação do email,
          redefinição de senha, avisos sobre a conta, os planos e os vencimentos.
        </li>
        <li>
          <strong>Para a newsletter e dicas por email</strong> (consentimento, art. 6.1.a do GDPR;
          art. 7, I da LGPD): somente se você marcar a caixa no cadastro ou ativar «Novidades» nas
          configurações. Você pode revogar o consentimento a qualquer momento nas configurações ou
          pelo link presente em cada email.
        </li>
        <li>
          <strong>Para estatísticas do site e medição de anúncios</strong> (consentimento): somente
          se você aceitar no banner de cookies (veja o item 8).
        </li>
        <li>
          <strong>Para obrigações legais</strong> (art. 6.1.c do GDPR; art. 7, II da LGPD):
          guarda de documentos fiscais e resposta a solicitações de autoridades.
        </li>
      </ul>
      <p>
        Não tomamos decisões baseadas unicamente em tratamento automatizado que produzam efeitos
        jurídicos sobre você, e não fazemos perfilamento para fins publicitários.
      </p>

      <h2>4. Quem trata os dados em nosso nome</h2>
      <p>
        Contamos com fornecedores que atuam como operadores, vinculados por um acordo de tratamento
        de dados:
      </p>
      <ul>
        <li><strong>Railway</strong> (EUA) — hospedagem da aplicação e do banco de dados.</li>
        <li><strong>Cloudflare</strong> (EUA) — rede de distribuição, proteção do site, armazenamento dos arquivos enviados e dos backups, encaminhamento de email.</li>
        <li><strong>Resend</strong> (EUA) — envio dos emails do serviço e, somente com seu consentimento, da newsletter.</li>
        <li><strong>Stripe</strong> (Irlanda/EUA) — processamento dos pagamentos; os dados do cartão são tratados exclusivamente pela Stripe e nunca passam pelos nossos servidores.</li>
        <li><strong>Anthropic</strong> (EUA) — inteligência artificial para ler um cardápio fotografado, traduzir um cardápio e sugerir as perguntas de um formulário; recebe apenas o arquivo ou o texto que você envia para essa função, que não é usado para treinar os modelos dela.</li>
        <li><strong>Google</strong> (Irlanda/EUA) — somente se você entra com o Google, usa o mapa do Google no QR Localização ou aceita os cookies de estatística ou de marketing.</li>
      </ul>
      <p>
        O banco de dados e a aplicação ficam nos <strong>Estados Unidos</strong>: por isso seus
        dados são transferidos para fora do Espaço Econômico Europeu e do Brasil. A transferência é
        feita para fornecedores aderentes ao EU-U.S. Data Privacy Framework, quando disponível, e em
        todo caso com base nas cláusulas contratuais padrão aprovadas pela Comissão Europeia (art.
        46 do GDPR; art. 33 da LGPD). Você pode pedir uma cópia dessas garantias escrevendo para{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>.
      </p>
      <p>Não vendemos seus dados nem os compartilhamos com terceiros para o marketing deles.</p>

      <h2>5. Por quanto tempo os guardamos</h2>
      <ul>
        <li>Dados da conta: enquanto a conta existir; depois, apagados em até 30 dias após a exclusão.</li>
        <li>Contas do plano Free: excluídas 365 dias após o cadastro, com QR Codes, estatísticas e arquivos, depois de um aviso por email (a menos que você passe para um plano pago).</li>
        <li>Arquivos enviados no plano Free: 30 dias, depois excluídos com aviso.</li>
        <li>QR Codes na lixeira: excluídos definitivamente após 30 dias.</li>
        <li>Estatísticas de escaneamento, respostas a formulários e quizzes, votos e ideias: enquanto existir o QR Code a que se referem ou até o cliente excluí-los.</li>
        <li>Mensagens do DenQr Lost: 12 meses.</li>
        <li>Tentativas de login (email, IP, navegador): 90 dias. Sessões expiradas: 30 dias. Endereços IP no registro de atividades: 12 meses.</li>
        <li>Pedidos de suporte e mensagens do formulário de contato: 24 meses após o encerramento.</li>
        <li>Inscrição na newsletter: até a revogação do consentimento.</li>
        <li>Documentos fiscais: 10 anos, como exige a lei.</li>
        <li>Backups de segurança: os dados excluídos permanecem nos backups automáticos por no máximo 14 dias.</li>
      </ul>

      <h2>6. Seus direitos</h2>
      <p>
        Você pode, a qualquer momento, pedir confirmação da existência de tratamento, acesso aos
        seus dados, correção, anonimização, bloqueio ou eliminação de dados desnecessários ou
        tratados em desconformidade, portabilidade, eliminação dos dados tratados com
        consentimento, informações sobre com quem os compartilhamos, limitação do tratamento, ou se
        opor ao tratamento baseado no legítimo interesse. Você pode revogar a qualquer momento os
        consentimentos dados (newsletter, cookies de estatística e de marketing) sem afetar os
        tratamentos já realizados. Escreva para{' '}
        <a href="mailto:privacy@denqr.com">privacy@denqr.com</a>: respondemos em até 15 dias. Algumas
        operações você mesmo pode fazer no painel (editar o perfil, exportar em CSV estatísticas e
        respostas); para excluir a conta, escreva para nós.
      </p>
      <p>
        Você também tem o direito de apresentar reclamação à Autoridade Nacional de Proteção de
        Dados (ANPD), no Brasil, à autoridade italiana de proteção de dados (
        <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">garanteprivacy.it</a>)
        ou à autoridade de controle do país da União Europeia em que você mora ou trabalha.
      </p>

      <h2>7. Idade mínima</h2>
      <p>
        O serviço é destinado a pessoas com pelo menos 16 anos. Não coletamos conscientemente dados
        de menores de 16 anos: se você acha que um menor nos forneceu dados pessoais, escreva para
        nós e vamos apagá-los.
      </p>

      <h2 id="cookie">8. Cookies e serviços de terceiros</h2>
      <p>
        <strong>Cookies técnicos (sempre ativos).</strong> No site: o cookie de sessão{' '}
        <code>qrv_session</code>, que mantém você conectado (expira após 8 horas ou ao sair) e,
        durante o login com o Google, os cookies temporários <code>qrv_oauth_state</code>,{' '}
        <code>qrv_oauth_next</code>, <code>qrv_oauth_lingua</code> e{' '}
        <code>qrv_oauth_newsletter</code> (10 minutos), que protegem o login e lembram a página, o
        idioma e a escolha sobre a newsletter. Nas páginas dos QR Codes (<code>qr.denqr.com</code>):{' '}
        <code>dq_vote</code>, <code>dq_votante</code> e <code>dq_quiz</code>, que impedem votar ou
        responder duas vezes. No navegador também guardamos algumas preferências locais (escolha
        sobre cookies, filtros, última página visitada) que nunca saem do seu dispositivo.
      </p>
      <p>
        <strong>Estatísticas (somente com seu consentimento).</strong> Se você ativar a categoria
        “Estatísticas”, usamos o Google Analytics (Google Ireland Ltd.) para entender quais páginas
        são visitadas e de onde vêm os visitantes, de forma agregada. Desativamos os sinais de
        publicidade personalizada e o Google não associa os dados a um perfil publicitário seu; o
        Analytics 4 não registra o endereço IP. Sem consentimento a ferramenta não é carregada. Você
        pode mudar sua escolha em{' '}
        <PreferenzeCookieLink>Preferências de cookies</PreferenzeCookieLink>{' '}
        no rodapé.
      </p>
      <p>
        <strong>Marketing (somente com seu consentimento).</strong> Se você ativar a categoria
        “Marketing”, carregamos a tag do Google Ads (Google Ireland Ltd.) para medir quais anúncios
        trazem novos cadastros e compras de um plano, e para mostrar nossos anúncios no Google. O
        Google pode salvar cookies de publicidade (por exemplo <code>_gcl_au</code>) e receber seu
        endereço IP e os dados do navegador; na compra enviamos apenas o valor, nunca os dados do
        cartão. Sem consentimento a tag não é carregada. Você pode mudar sua escolha a qualquer
        momento em{' '}
        <PreferenzeCookieLink>Preferências de cookies</PreferenzeCookieLink>{' '}
        no rodapé. Aviso do Google:{' '}
        <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/ads
        </a>
        .
      </p>
      <p>
        <strong>Serviços de terceiros carregados somente quando você os usa.</strong> O mapa do QR
        Localização e do geo-fencing (Google Maps, ou OpenStreetMap com a busca de endereços
        Nominatim: o endereço buscado e o IP são enviados ao fornecedor do mapa); a Stripe na
        página de pagamento (dados do cartão digitados diretamente na Stripe, nós não os vemos); o
        Unsplash para as fotos de banco de imagens do cardápio digital (miniaturas carregadas do CDN
        deles); os vídeos do YouTube incorporados em uma DenQr Page (no modo de privacidade
        aprimorada, youtube-nocookie.com). A fonte do denqr.com é servida pelos nossos servidores;
        as páginas dos QR Codes em qr.denqr.com e alguns emails a carregam do Google Fonts, que
        recebe o endereço IP.
      </p>

      <h2>9. Usuários no Brasil e em outros países</h2>
      <p>
        Se você mora no Brasil, tratamos seus dados também conforme a LGPD, com as bases legais
        indicadas acima, e os direitos do art. 18 da LGPD estão descritos no item 6. Os usuários do
        Reino Unido e da Suíça têm os mesmos direitos previstos no GDPR, com reclamação ao ICO e ao
        PFPDT, respectivamente.
      </p>

      <h2>10. Segurança</h2>
      <p>
        Protegemos os dados com conexões criptografadas (HTTPS), senhas guardadas com algoritmos de
        hash, verificação em duas etapas opcional, acessos limitados à equipe autorizada e backups
        diários. Se ocorrer um incidente de segurança que possa colocar seus direitos em risco,
        vamos comunicá-lo à autoridade competente (a autoridade italiana e, para titulares no
        Brasil, a ANPD) e, quando previsto, também a você.
      </p>

      <h2>11. Alterações</h2>
      <p>
        Podemos atualizar este aviso. A data no topo indica a última revisão; em caso de alterações
        importantes, avisaremos você por email ou com um aviso no serviço.
      </p>
    </>
  );
}
