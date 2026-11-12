/* Pagina di riserva dei turni condivisi da Dshift (app iOS). Con l'app installata il link
   si apre direttamente in Dshift; altrimenti qui ci sono «Apri in Dshift» e il link all'App Store.
   I turni stanno dopo il # dell'indirizzo: il browser non li manda mai al server. */
export const dynamic = 'force-static';

const pagina = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Turni condivisi · Dshift</title>
<style>
  :root { --forest: #163300; --lime: #9FE870; --ink: #0E0F0C; --muted: #6A6C6A; --paper: #F4F6F2; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: var(--paper);
         font: 17px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: var(--ink); }
  main { width: min(420px, 100% - 32px); text-align: center; padding: 40px 0; }
  .mark { width: 96px; height: 96px; margin: 0 auto 24px; border-radius: 26px; background: var(--forest);
          display: grid; place-items: center; color: var(--lime); font-weight: 800; font-size: 30px; letter-spacing: -0.5px; }
  h1 { font-size: 28px; margin: 0 0 10px; }
  p { color: var(--muted); margin: 0 0 26px; }
  a.button { display: block; padding: 16px; border-radius: 999px; font-weight: 700; text-decoration: none; margin-bottom: 12px; }
  .primary { background: var(--lime); color: var(--forest); }
  .secondary { background: #fff; color: var(--forest); border: 1px solid #E8EBE6; }
  small { display: block; color: var(--muted); margin-top: 18px; font-size: 13px; }
  .hidden { display: none; }
</style>
</head>
<body>
<main>
  <div class="mark">Ds</div>
  <h1>Turni condivisi</h1>
  <p id="lead">Qualcuno ti ha mandato i suoi turni. Aprili in Dshift per aggiungerli al tuo calendario.</p>
  <a id="open" class="button primary" href="dshift://share">Apri in Dshift</a>
  <a class="button secondary" href="https://apps.apple.com/app/id6833674199">Scarica Dshift dall'App Store</a>
  <small>I turni sono dentro il link e restano sul tuo iPhone: questa pagina non li legge e non li salva.</small>
</main>
<script>
  // The shifts are in the part after "#", which the browser never sends to the server.
  var data = location.hash.slice(1);
  var open = document.getElementById("open");
  if (data) {
    open.href = "dshift://share#" + data;
  } else {
    open.classList.add("hidden");
    document.getElementById("lead").textContent = "Questo link non contiene turni. Chiedi a chi te l'ha mandato di condividerlo di nuovo.";
  }
</script>
</body>
</html>
`;

export function GET() {
  return new Response(pagina, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}
