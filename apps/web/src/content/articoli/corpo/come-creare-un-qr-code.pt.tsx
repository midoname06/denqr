import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Criar um QR Code leva um minuto e não é preciso instalar nada: basta um gerador on-line, o conteúdo
        que você quer colocar (um link, a senha do Wi-Fi, um contato…) e um teste com o celular antes de
        imprimir. Veja como fazer, passo a passo, e quais erros evitar.
      </p>

      <h2>Do que você precisa</h2>
      <ul>
        <li><strong>O conteúdo:</strong> o endereço de um site, um texto, uma rede Wi-Fi, um número de telefone, um arquivo…</li>
        <li><strong>Um gerador de QR Code:</strong> por exemplo o <Link href="/genera">gerador gratuito da DenQr</Link>, que funciona no navegador, inclusive no celular.</li>
        <li><strong>Um celular</strong> para testar o código antes de usá-lo.</li>
      </ul>

      <h2>Como criar um QR Code em 6 passos</h2>
      <ol>
        <li>
          <strong>Escolha o tipo.</strong> “Site” para um link, “Wi-Fi” para a rede, “vCard” para os seus
          dados de contato, “Arquivo” para um PDF ou uma foto, “Texto” para uma mensagem. O tipo define o que
          acontece quando alguém escaneia.
        </li>
        <li><strong>Insira o conteúdo.</strong> Cole o link ou preencha os campos: a pré-visualização é atualizada enquanto você digita.</li>
        <li>
          <strong>Escolha estático ou dinâmico.</strong> O QR estático contém o próprio dado: é grátis para
          sempre, mas não pode ser alterado. O dinâmico contém um endereço curto: você pode trocar o destino
          depois de imprimir e ver as leituras. Se tiver dúvidas, leia{' '}
          <Link href="/risorse/qr-code-statico-o-dinamico">QR Code estático ou dinâmico</Link>.
        </li>
        <li><strong>Personalize.</strong> Cores da sua marca, formato dos módulos, logotipo no centro e uma moldura com “Escaneie”.</li>
        <li><strong>Baixe.</strong> PNG para telas e documentos, SVG (vetorial) para a gráfica.</li>
        <li><strong>Teste.</strong> Escaneie com dois celulares diferentes, no tamanho em que vai imprimir.</li>
      </ol>

      <h2>Criar um QR Code pelo celular ou pelo computador</h2>
      <p>
        O processo é o mesmo: o gerador abre no navegador, então funciona em iPhone, Android, PC e Mac. No
        computador é mais cômodo personalizar e baixar o SVG; no celular é mais rápido testar na hora com a
        câmera.
      </p>

      <h2>Criar um QR Code grátis: o que é grátis de verdade</h2>
      <p>
        Na DenQr os QR estáticos são gratuitos, não vencem e não têm limite de leituras; para baixá-los basta
        uma conta gratuita. Com a mesma conta você pode testar até 3 QR dinâmicos, ativos por 6 meses. Os
        planos pagos só são necessários se você precisar de muitos códigos dinâmicos, estatísticas mais longas
        ou recursos como o cardápio digital.
      </p>

      <h2>Os erros mais comuns</h2>
      <ul>
        <li><strong>Link errado ou provisório:</strong> confira o endereço antes de imprimir; com um QR estático não tem volta.</li>
        <li><strong>Pouco contraste:</strong> módulos escuros sobre fundo claro, sempre. Amarelo-claro ou cinza sobre branco não são lidos.</li>
        <li><strong>Pequeno demais:</strong> pelo menos 2 cm de lado em cartões e folhetos, mais se for escaneado de longe.</li>
        <li><strong>Sem margem:</strong> deixe uma borda livre em volta do código, sem textos ou imagens por cima.</li>
        <li><strong>Sem indicação:</strong> uma frase como “Escaneie para ver o cardápio” explica por que escanear.</li>
      </ul>
      <p>
        Para tamanhos, materiais e verificações de impressão, consulte o guia{' '}
        <Link href="/risorse/stampare-qr-code">Como imprimir um QR Code que sempre seja lido</Link>.
      </p>
    </>
  );
}
