import Link from '@/components/i18n/Link';
import { RiquadroGuida } from '@/components/site/RiquadroGuida';

export function CorpoPt() {
  return (
    <>
      <p>
        Para usar o WhatsApp no computador, é preciso escanear com o celular o QR Code que aparece no WhatsApp
        Web ou no aplicativo para desktop. Leva poucos segundos, mas o menu que você precisa abrir não fica onde
        se imagina. Veja os passos para iPhone e Android, o que fazer se o código não for lido e como não cair
        no golpe do QR do WhatsApp.
      </p>

      <h2>Como escanear o QR Code do WhatsApp Web</h2>
      <ol>
        <li>No computador, abra <strong>web.whatsapp.com</strong> no navegador, ou o aplicativo do WhatsApp para Windows ou Mac: aparece um QR Code.</li>
        <li>
          No celular, abra o WhatsApp. No <strong>Android</strong> toque nos três pontinhos no canto superior
          direito; no <strong>iPhone</strong> vá em <strong>Configurações</strong>.
        </li>
        <li>Toque em <strong>Dispositivos conectados</strong> e depois em <strong>Conectar dispositivo</strong>. Se for pedido, desbloqueie com o rosto, a digital ou o código.</li>
        <li>A câmera abre: aponte para o QR Code na tela do computador. Em um instante as suas conversas aparecem também lá.</li>
      </ol>
      <p>
        Não se usa a câmera normal do celular: o QR do WhatsApp Web precisa ser escaneado de dentro do
        WhatsApp; caso contrário, nada acontece.
      </p>

      <RiquadroGuida
        slug="whatsapp"
        titolo="Tem um negócio? Receba mensagens dos clientes no WhatsApp"
        testo="Crie um QR Code que abre uma conversa com o seu número e uma mensagem pronta, para a vitrine, os cartões e os panfletos."
        label="Criar QR do WhatsApp"
      />

      <h2>WhatsApp no PC: navegador ou app?</h2>
      <p>
        No computador você pode usar o WhatsApp de dois jeitos: no navegador, abrindo <strong>web.whatsapp.com</strong>
        sem instalar nada, ou com o <strong>app do WhatsApp para Windows ou Mac</strong>. Nos dois casos o
        QR Code aparece assim que você abre a página ou o app, e a conexão pelo celular é igual. O app avisa
        das mensagens mesmo com o navegador fechado; num computador compartilhado é melhor o navegador,
        lembrando de sair no final. Se você já está conectado e quer ver o QR de novo, saia pelo menu do
        WhatsApp Web: o código aparece outra vez.
      </p>

      <h2>Se o QR Code não for lido</h2>
      <ul>
        <li><strong>O código expirou:</strong> ele se renova sozinho depois de um tempo; se ficar cinza, recarregue a página.</li>
        <li><strong>A tela reflete ou está muito escura:</strong> aumente o brilho, aproxime ou afaste o celular e limpe a câmera.</li>
        <li><strong>O código está pequeno demais:</strong> amplie a página do navegador (Ctrl ou Cmd e a tecla +).</li>
        <li><strong>Celular ou aplicativo desatualizado:</strong> atualize o WhatsApp e tente de novo.</li>
        <li><strong>Você já tem 4 dispositivos conectados:</strong> é o máximo; desconecte um em “Dispositivos conectados”.</li>
      </ul>
      <p>
        Se a câmera não funcionar de jeito nenhum, na tela do QR também existe a opção de conectar com o número
        de telefone: o WhatsApp mostra um código que você digita no celular.
      </p>

      <h2>Por quanto tempo fica conectado</h2>
      <p>
        O computador continua conectado mesmo com o celular desligado ou sem internet, até 4 dispositivos ao
        mesmo tempo. Mas é preciso abrir o WhatsApp no celular principal pelo menos a cada 14 dias; senão, os
        dispositivos conectados são desconectados e você precisa escanear o QR de novo. Em um computador que não
        é seu, quando terminar, saia pelo menu do WhatsApp Web ou desconecte o dispositivo pelo celular.
      </p>

      <h2>Cuidado com o golpe do QR do WhatsApp</h2>
      <p>
        Escanear o QR do WhatsApp Web dá acesso a <strong>todas as suas conversas</strong> a quem abriu aquela
        página. Por isso, nunca escaneie um QR do WhatsApp enviado por alguém, nem mesmo por um amigo ou por um
        suposto atendimento ao cliente: escaneie só o código que você vê no seu próprio computador. De vez em
        quando, confira “Dispositivos conectados” e desconecte os que você não reconhecer.
      </p>

      <h2>E o QR Code para receber mensagens no WhatsApp?</h2>
      <p>
        É outra coisa: um QR para imprimir em vitrines, cartões e folhetos que abre uma conversa com o seu
        número, até com uma mensagem já escrita. O cliente não precisa salvar o seu contato: escaneia e
        escreve. Você pode criá-lo com o{' '}
        <Link href="/genera/whatsapp">gerador de QR Code para WhatsApp</Link>.
      </p>
    </>
  );
}
