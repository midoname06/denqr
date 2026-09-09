/**
 * Pagine pubbliche servite dal redirect (password, scaduto, in pausa…).
 * HTML statico, senza framework: sono pagine leggerissime servite ad alta
 * frequenza, con la stessa identità visiva del resto della piattaforma
 * (`apps/web/src/styles/index.css`).
 */
export function pageLayout(input: { title: string; body: string }): string {
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(input.title)} — DenQr</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
    background: #0C1B29; color: #0C1B29; padding: 24px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  .card {
    width: 100%; max-width: 420px; background: #fff; border-radius: 16px;
    padding: 36px 28px; text-align: center; box-shadow: 0 24px 60px rgba(0,0,0,.35);
  }
  .icon {
    width: 56px; height: 56px; border-radius: 999px; margin: 0 auto 20px;
    display: flex; align-items: center; justify-content: center; font-size: 26px;
  }
  h1 { font-size: 19px; font-weight: 800; margin: 0 0 8px; }
  p { font-size: 13.5px; line-height: 1.6; color: #64748B; margin: 0 0 20px; }
  form { display: flex; flex-direction: column; gap: 12px; text-align: left; }
  label { font-size: 12.5px; font-weight: 600; color: #0C1B29; }
  input[type="password"] {
    height: 44px; border-radius: 8px; border: 1px solid #E5E7EB; padding: 0 14px;
    font-size: 14px; outline: none;
  }
  input[type="password"]:focus { border-color: #3D5DF9; box-shadow: 0 0 0 3px rgba(61,93,249,.15); }
  button {
    height: 46px; border: none; border-radius: 999px; background: #FDB312; color: #0C1B29;
    font-weight: 800; font-size: 13px; letter-spacing: .04em; text-transform: uppercase;
    cursor: pointer; margin-top: 4px;
  }
  button:hover { background: #FEB714; }
  .error { color: #FD292C; font-size: 12.5px; margin: -8px 0 4px; }
  .brand { position: fixed; top: 24px; left: 24px; color: #fff; font-weight: 800; font-size: 15px; }
  .brand b { color: #FDB312; }
</style>
</head>
<body>
  <div class="brand">QR<b>·</b>VERIFY</div>
  <div class="card">${input.body}</div>
</body>
</html>`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
