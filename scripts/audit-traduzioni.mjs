/* Controllo delle traduzioni: confronta il testo di ogni pagina pubblica in italiano con quello della lingua scelta.
   Ciò che resta identico è non tradotto (o una parola uguale nelle due lingue, es. "Sempre" in portoghese).
   Uso:  node scripts/audit-traduzioni.mjs pt            (sul sito in produzione)
         BASE=http://localhost:3100 node scripts/audit-traduzioni.mjs en   (su `pnpm start` locale)
   Scrive identici-<lingua>[-locale].json nella cartella corrente. Non vede l'area riservata. */
import fs from 'node:fs';
const lingua = process.argv[2] || 'pt';
const base = process.env.BASE || 'https://denqr.com';
const sitemap = await (await fetch('https://denqr.com/sitemap.xml')).text();
const urls = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])
  .filter(u => !/denqr\.com\/(en|es|fr|de|pt)(\/|$)/.test(u)).map(u => u.replace('https://denqr.com','') || '/');
for (const extra of ['/login','/registrati','/password-dimenticata']) urls.push(extra);
const dec = s => s.replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n)).replace(/&[a-z]+;/g,' ');
function estrai(html){
  html = html.replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<style[\s\S]*?<\/style>/g,' ').replace(/<!--[\s\S]*?-->/g,' ');
  const out = new Set();
  for (const m of html.matchAll(/>([^<>]+)</g)) { const t = dec(m[1]).replace(/\s+/g,' ').trim(); if (t) out.add(t); }
  for (const m of html.matchAll(/\b(?:placeholder|alt|aria-label|title)="([^"]*)"/g)) { const t = dec(m[1]).replace(/\s+/g,' ').trim(); if (t) out.add(t); }
  return out;
}
const get = async u => { const r = await fetch(base+u, {redirect:'follow'}); return r.ok ? await r.text() : null; };
const ok = /^[\p{L}\s.,'’:;!?()\-–—·/&+%€$0-9@#"“”«»…*_]+$/u;
const risultati = {};
let n=0;
for (const u of urls) {
  const [it, tr] = await Promise.all([get(u), get((u==='/'?'':u)? `/${lingua}${u==='/'?'':u}` : `/${lingua}`)]);
  if (!it || !tr) { console.error('salto', u, !!it, !!tr); continue; }
  const a = estrai(it), b = estrai(tr);
  for (const t of b) if (a.has(t) && /\p{L}{3}/u.test(t) && ok.test(t)) (risultati[t] ??= []).push(u);
  n++;
}
const righe = Object.entries(risultati).sort((x,y)=>y[1].length-x[1].length);
fs.writeFileSync(`identici-${lingua}${process.env.BASE?'-locale':''}.json`, JSON.stringify(righe,null,1));
console.log('pagine', n, 'testi identici', righe.length);
for (const [t,p] of righe) console.log(String(p.length).padStart(3), JSON.stringify(t).slice(0,110), p.length<3?p.join(' '):'');
