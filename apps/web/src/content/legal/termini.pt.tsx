import Link from '@/components/i18n/Link';

/** Termos de serviço, versão em português (mesmo conteúdo da italiana). */
export function TerminiPt() {
  return (
    <>
      <p>
        Estes termos regulam o uso da <strong>DenQr</strong>, o serviço disponível em{' '}
        <a href="https://denqr.com">denqr.com</a> para criar, personalizar e acompanhar QR Codes. Ao
        criar uma conta ou usar o serviço, você aceita o que segue.
      </p>

      <h2>1. O serviço</h2>
      <p>
        A DenQr permite gerar QR Codes <strong>estáticos</strong> (o conteúdo está dentro do código) e{' '}
        <strong>dinâmicos</strong> (o código aponta para um endereço curto gerenciado por nós, que você
        pode alterar e do qual pode ver as estatísticas). Alguns recursos são reservados aos planos pagos,
        conforme indicado na página de preços.
      </p>

      <h2>2. Conta</h2>
      <ul>
        <li>Você precisa ter pelo menos 16 anos e fornecer informações verdadeiras.</li>
        <li>Você é responsável pela confidencialidade das suas credenciais e por tudo o que acontecer com a sua conta.</li>
        <li>Você também pode entrar com uma conta Google: nesse caso, aplicam-se também os termos do Google.</li>
        <li>Você pode excluir a sua conta a qualquer momento nas configurações ou escrevendo para nós.</li>
      </ul>

      <h2>3. Uso permitido</h2>
      <p>Você não pode usar a DenQr para criar QR Codes que levem a conteúdos:</p>
      <ul>
        <li>ilegais, difamatórios, violentos ou que incitem o ódio;</li>
        <li>de phishing, malware ou golpes, ou que se façam passar por outras pessoas ou entidades;</li>
        <li>que violem direitos autorais, marcas ou a privacidade de terceiros;</li>
        <li>pornográficos ou, em geral, inadequados para o público geral sem o aviso apropriado.</li>
      </ul>
      <p>
        Reservamo-nos o direito de suspender ou desativar os QR Codes e as contas que violem estas regras,
        com ou sem aviso prévio, conforme a gravidade.
      </p>

      <h2>4. Conteúdos</h2>
      <p>
        Os conteúdos que você insere nos QR Codes (links, textos, arquivos) continuam sendo seus. Você nos
        concede apenas a licença técnica necessária para armazená-los, exibi-los e entregá-los a quem
        escanear o código. Você é responsável pela legalidade deles.
      </p>

      <h2>5. Planos, pagamentos e renovações</h2>
      <ul>
        <li>Os planos pagos são renovados automaticamente ao fim do período escolhido, a menos que você cancele antes da renovação.</li>
        <li>Os pagamentos são processados pela Stripe; não armazenamos os dados do seu cartão.</li>
        <li>Você pode trocar de plano ou cancelar a qualquer momento na seção Faturamento: o cancelamento vale a partir do fim do período já pago.</li>
        <li>Salvo disposição legal em contrário, os valores já pagos não são reembolsáveis.</li>
      </ul>

      <h2>6. QR Codes dinâmicos e continuidade</h2>
      <p>
        Os QR Codes dinâmicos funcionam enquanto a sua conta e o plano que os inclui estiverem ativos. Se um
        plano vencer, os QR Codes dinâmicos que ultrapassarem os limites do plano gratuito ficam{' '}
        <strong>pausados</strong>, não são apagados: voltam a funcionar quando você reativa o plano.
      </p>

      <p>
        No <strong>plano Free</strong> cada QR Code dinâmico fica ativo por 6 meses; avisamos você por e-mail
        uma semana antes do vencimento. Depois disso, quem escanear verá a página “QR vencido”: o QR continua
        no seu painel e volta a funcionar quando você passa para o Starter ou o Pro. Uma conta Free é{' '}
        <strong>excluída definitivamente</strong> 365 dias após o cadastro, com todos os seus QR Codes,
        estatísticas e arquivos, depois de um aviso por e-mail; para mantê-la, basta passar para um plano pago
        antes dessa data.
      </p>

      <h2>7. Disponibilidade e limitação de responsabilidade</h2>
      <p>
        Fazemos o possível para manter o serviço sempre disponível, mas não podemos garantir que não haja
        interrupções. Nos limites permitidos pela lei, não respondemos por danos indiretos, lucros cessantes
        ou perda de dados decorrentes do uso ou da impossibilidade de uso do serviço. Em qualquer caso, a
        nossa responsabilidade total não ultrapassa o valor que você pagou à DenQr nos 12 meses anteriores.
      </p>

      <h2>8. Mudanças no serviço e nos termos</h2>
      <p>
        Podemos alterar o serviço e estes termos. As mudanças relevantes serão comunicadas a você por e-mail
        com pelo menos 15 dias de antecedência; se continuar usando o serviço depois dessa data, você as
        aceita.
      </p>

      <h2>9. Lei aplicável e foro</h2>
      <p>
        Estes termos são regidos pela lei italiana. Para os consumidores, fica mantido o foro do seu local de
        residência; nos demais casos, é competente o foro de Milão.
      </p>

      <h2>10. Contato</h2>
      <p>
        Para dúvidas sobre estes termos:{' '}
        <a href="mailto:supporto@denqr.com">supporto@denqr.com</a>. Para os dados pessoais, consulte a{' '}
        <Link href="/privacy">Política de privacidade</Link>.
      </p>
    </>
  );
}
