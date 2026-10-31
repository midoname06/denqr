import Link from '@/components/i18n/Link';

export function CorpoPt() {
  return (
    <>
      <p>
        Você imprimiu um QR Code em um folheto, uma vitrine ou um cardápio: quantas pessoas o usaram? O cartaz
        do centro funciona melhor que o da estação? A resposta existe, com uma condição: o código precisa ser{' '}
        <strong>dinâmico</strong>. Este guia explica como funciona a medição, o que você pode ver e como usar os
        números para decidir.
      </p>

      <h2>Por que é preciso um QR Code dinâmico</h2>
      <p>
        Um QR Code estático leva direto ao destino: ninguém consegue contar quem o escaneia. Já um QR Code
        dinâmico passa por um endereço curto do serviço que o gerencia: cada leitura é registrada e a pessoa
        chega à sua página em uma fração de segundo. Se o seu código já é estático, a única forma de medi-lo é
        substituí-lo por um dinâmico. Mais detalhes no guia{' '}
        <Link href="/risorse/qr-code-statico-o-dinamico">QR Code estático ou dinâmico</Link>.
      </p>

      <h2>O que você pode ver</h2>
      <p>Na seção Estatísticas da DenQr, para todos os códigos ou para um só:</p>
      <ul>
        <li><strong>Leituras totais e únicas:</strong> quantas vezes o código foi escaneado e por quantas pessoas diferentes, aproximadamente.</li>
        <li><strong>Evolução no tempo:</strong> dia a dia, para ver o efeito de um evento, de uma campanha ou de uma nova tiragem.</li>
        <li><strong>Origem:</strong> principais países e cidades, calculados de forma aproximada.</li>
        <li><strong>Aparelhos e sistemas operacionais:</strong> celular ou tablet, iPhone ou Android.</li>
        <li><strong>Exportação CSV:</strong> para analisar os dados em uma planilha ou compartilhá-los.</li>
      </ul>
      <p>
        As estatísticas são anônimas: o endereço IP completo de quem escaneia não é guardado, e não se sabe{' '}
        <em>quem</em> escaneou, só quantas vezes, quando e de onde, de forma aproximada.
      </p>

      <h2>Como comparar dois locais</h2>
      <p>
        O truque é simples: <strong>um código diferente para cada local</strong>. Se você coloca o mesmo QR
        Code no folheto e na vitrine, vê só o total. Se cria dois, “Folheto outubro” e “Vitrine rua Augusta”,
        que levam à mesma página, descobre qual funciona melhor. Vale também para duas versões do mesmo folheto
        ou para mesas em salões diferentes.
      </p>

      <h2>Como ler os números</h2>
      <ul>
        <li><strong>Picos:</strong> um dia com muito mais leituras que o normal costuma ter uma causa concreta (um evento, uma publicação, uma distribuição). Descubra qual e repita.</li>
        <li><strong>Horários e dias:</strong> em um cardápio mostram quando o estabelecimento está mais cheio; em um cartaz, quando as pessoas passam de verdade.</li>
        <li><strong>Queda repentina:</strong> o suporte estragou, foi coberto ou mudou de lugar. Vale a pena conferir pessoalmente.</li>
        <li><strong>Poucos dados:</strong> com algumas dezenas de leituras não tire conclusões; espere os números crescerem.</li>
      </ul>

      <h2>Um passo além: as visitas no seu site</h2>
      <p>
        As leituras dizem quantas pessoas escanearam o código; o que elas fazem depois no seu site você vê com a
        sua ferramenta de análise (por exemplo o Google Analytics). Para distinguir quem chega pelo QR Code,
        adicione ao endereço de destino os parâmetros UTM, como{' '}
        <code>?utm_source=qr&amp;utm_medium=folheto</code>. Com um código dinâmico você pode alterá-los quando
        muda de campanha, sem reimprimir.
      </p>

      <h2>Por quanto tempo os dados ficam guardados</h2>
      <p>
        Depende do plano: 30 dias no Free, 90 no Starter, um ano no Pro. Se você precisa comparar temporadas ou
        anos, exporte o CSV regularmente ou escolha o plano com o histórico mais longo. Os detalhes estão na
        página de <Link href="/prezzi">Preços</Link>.
      </p>
      <p>
        Você pode começar com um <Link href="/genera/sito-web">QR Code dinâmico para o seu site</Link> e ver as
        primeiras leituras no mesmo dia.
      </p>
    </>
  );
}
