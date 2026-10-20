#!/usr/bin/env python3
"""
Genera l'HTML dei template lifecycle di Resend (benvenuto, primo-qr-creato,
nessun-qr-creato, riattivazione) nello stile del sito impaginato alla Zapier:
fondo bianco, logo in alto a sinistra, colonna da 600px, titolo display
maiuscolo, pulsante lime, footer grigio sotto una riga. Stesso layout delle
email transazionali (apps/api/src/lib/emails.ts).

Uso:  python3 scripts/email-templates/build.py
Esce in scripts/email-templates/out/<slug>.html, da incollare nell'editor HTML
di resend.com/templates (o da caricare con l'API Templates).

Regole:
- Solo tabelle e stili inline: Gmail e Outlook ignorano gran parte del CSS.
- Immagini su https://denqr.com/email/ (cartella apps/web/public/email), PNG
  perché Outlook non legge il WebP. Le illustrazioni sono generate con l'API
  Higgsfield (scripts/higgsfield-image.mjs), senza testo dentro.
- Variabili Resend a tre graffe: {{{NOME}}}, {{{RESEND_UNSUBSCRIBE_URL}}}.
- Niente link su logo e "denqr.com": l'editor di Resend impone ai link il
  colore del suo tema (blu) sopra lo stile inline. Restano link solo il
  pulsante e "annulla l'iscrizione".
"""
from pathlib import Path

ASSET = "https://denqr.com/email"
INK = "#0e0f0c"
INK_DEEP = "#163300"
BODY = "#454745"
SAGE = "#e8ebe6"
MUTED = "#6b6e69"
LINE = "#ebece8"
LIME = "#9fe870"
LIME_PALE = "#e2f6d5"
# Social del footer: per aggiungerne uno, un PNG tondo 72x72 in
# apps/web/public/email/ e qui ("Instagram", "https://instagram.com/…", "social-instagram.png").
# Vuoto = la riga delle icone non compare.
SOCIAL: list[tuple[str, str, str]] = [
    ("Facebook", "https://www.facebook.com/profile.php?id=61595676565463", "social-facebook.png"),
    ("Instagram", "https://www.instagram.com/denqr_official/", "social-instagram.png"),
    ("LinkedIn", "https://www.linkedin.com/company/denqr/", "social-linkedin.png"),
    ("YouTube", "https://www.youtube.com/@denqr_official", "social-youtube.png"),
    ("X", "https://x.com/denqr_official", "social-x.png"),
]
# Archivo 900 compresso (come sul sito). Dove il client non carica il font
# (Gmail, Outlook) resta Arial Narrow in grassetto, anch'esso stretto.
# Gmail non carica i font web: ripieghi stretti di sistema (iPhone/Mac, Windows, Android).
DISPLAY = "'Archivo','Avenir Next Condensed','Arial Narrow','Roboto Condensed','sans-serif-condensed','Helvetica Neue',Arial,sans-serif"
TEXT = "'Inter','Helvetica Neue',Arial,sans-serif"

TEMPLATES = [
    {
        "slug": "benvenuto",
        "preheader": "Il tuo account è pronto: il primo QR si crea in meno di un minuto.",
        "hero": "hero-benvenuto.png",
        "hero_alt": "Uno smartphone con un QR Code e un aeroplanino di carta",
        "title": "Benvenuto su DenQr, {{{NOME}}}",
        "intro": [
            "Il tuo account è pronto. Con DenQr crei QR Code per link, vCard, menu, Wi-Fi, file PDF e molto altro, e vedi quante volte vengono scansionati.",
            "Per iniziare bene, tre cose da sapere:",
        ],
        "items": [
            ("QR statico", "gratuito, illimitato, non cambia mai."),
            ("QR dinamico", "puoi cambiare la destinazione anche dopo la stampa e vedere le statistiche."),
            ("Personalizza", "colori, forma e logo prima di scaricarlo in PNG, SVG o PDF."),
        ],
        "outro": "Il primo QR si crea in meno di un minuto.",
        "cta": ("Crea il tuo primo QR", "https://denqr.com/genera"),
    },
    {
        "slug": "primo-qr-creato",
        "preheader": "Tre idee per sfruttarlo al meglio.",
        "hero": "hero-primo-qr.png",
        "hero_alt": "Una coppa lime sopra un QR Code",
        "title": "Il tuo primo QR Code è pronto",
        "intro": [
            "Bel lavoro, {{{NOME}}}: hai appena creato il tuo primo QR Code su DenQr.",
            "Adesso qualche idea per sfruttarlo al meglio:",
        ],
        "items": [
            ("Stampa in alta qualità", "scaricalo in SVG o PDF, non perde nitidezza a nessuna dimensione."),
            ("Aggiungi il logo", "un QR con il tuo marchio viene scansionato più volentieri."),
            ("Se è dinamico, controlla le statistiche", "quante scansioni, da dove, con quale telefono."),
        ],
        "outro": "Trovi tutto nella tua dashboard.",
        "cta": ("Vai alla dashboard", "https://denqr.com/dashboard"),
    },
    {
        "slug": "nessun-qr-creato",
        "preheader": "Ci vuole meno di un minuto: ecco da dove partire.",
        "hero": "hero-nessun-qr.png",
        "hero_alt": "Una matita lime che disegna un QR Code e una lampadina",
        "title": "Ti serve una mano per il primo QR?",
        "intro": [
            "Ciao {{{NOME}}}, ti sei registrato su DenQr ma non hai ancora creato nessun QR Code. Nessun problema: ci vuole meno di un minuto.",
            "Le cose per cui la gente li usa di più:",
        ],
        "items": [
            ("Menu del ristorante", "un QR sul tavolo, il menu PDF sempre aggiornato."),
            ("Biglietto da visita", "vCard che salva il contatto direttamente in rubrica."),
            ("Wi-Fi", "gli ospiti si collegano senza digitare la password."),
            ("Link social", "una pagina con tutti i tuoi profili in un solo QR."),
        ],
        "outro": "Scegli un tipo, inserisci i dati, scarica. Fatto.",
        "cta": ("Crea un QR ora", "https://denqr.com/genera"),
    },
    {
        "slug": "riattivazione",
        "preheader": "I tuoi QR Code sono ancora al loro posto, e c'è qualcosa di nuovo.",
        "hero": "hero-riattivazione.png",
        "hero_alt": "Un portatile con le statistiche dei QR e una campanella",
        "title": "È passato un po' di tempo, {{{NOME}}}",
        "intro": [
            "Non entri su DenQr da un mese. I tuoi QR Code sono ancora tutti al loro posto, e nel frattempo abbiamo aggiunto qualcosa di nuovo:",
        ],
        "items": [
            ("Pagine ospitate", "vCard, Più Links, file, eventi e app si aprono subito dal QR, senza sito."),
            ("Mappa di Google", "nei QR di posizione cerchi l'indirizzo e il punto è già lì."),
            ("Regole per paese", "nello Smart URL chi scansiona dall'Italia va da una parte, dall'estero da un'altra."),
        ],
        "outro": "Se hai un QR dinamico, ricorda che puoi cambiarne la destinazione in qualsiasi momento senza ristamparlo.",
        "cta": ("Torna alla dashboard", "https://denqr.com/dashboard"),
    },
    {
        # Parte 7 giorni dopo il PRIMO QR statico, una volta sola, solo per chi è
        # sul piano Free (lo decide l'API quando manda l'evento), e solo se
        # nel frattempo non ha creato un QR dinamico (automazione Resend:
        # trigger `qr.primo_statico` → attesa di `qr.dinamico_creato` 7 giorni).
        "slug": "qr-dinamico",
        "preheader": "Cambi la destinazione anche dopo la stampa e vedi le statistiche.",
        "hero": "hero-qr-dinamico.png",
        "hero_alt": "Un QR Code su una base verde con due frecce che si rincorrono",
        "title": "Lo sapevi che puoi creare anche QR Code dinamici?",
        "intro": [
            "Una settimana fa hai creato il tuo primo QR Code statico. Funziona benissimo, ma c'è una cosa che non può fare: cambiare. Quello che c'è dentro resta uguale per sempre.",
            "Il QR dinamico invece è un QR che puoi guidare anche dopo averlo stampato:",
        ],
        "items": [
            ("Cambi la destinazione quando vuoi", "il codice stampato resta lo stesso, tu aggiorni link o contenuto senza ristampare."),
            ("Vedi le scansioni", "quante volte viene letto, da dove, con quale telefono e a che ora."),
            ("Fa molto di più di un link", "pagine con i tuoi contatti, menu, moduli da compilare, WhatsApp e altro."),
        ],
        "outro": "Provarlo non costa niente: il piano gratuito include già 3 QR dinamici.",
        "cta": ("Crea un QR dinamico", "https://denqr.com/genera"),
    },
    {
        # Transazionale: parte dall'API (`emails.planGifted` in apps/api) con
        # `template: { id: 'piano-regalato', variables }`, non da
        # un'automazione. Per questo il footer non ha "annulla l'iscrizione".
        "slug": "piano-regalato",
        "transazionale": True,
        "preheader": "Il piano {{{PIANO}}} è già attivo sul tuo account, senza carta di credito.",
        "hero": "hero-regalo.png",
        "hero_alt": "Un pacco regalo lime con una stella",
        "title": "Un regalo per te: il piano {{{PIANO}}}",
        "intro": [
            "Ciao {{{NOME}}}, <strong style=\"color:#0e0f0c;font-weight:600;\">{{{DA_CHI}}}</strong> del team DenQr ti ha regalato il piano <strong style=\"color:#0e0f0c;font-weight:600;\">{{{PIANO}}}</strong> per <strong style=\"color:#0e0f0c;font-weight:600;\">{{{DURATA}}}</strong>. È già attivo sul tuo account, senza carta di credito.",
            "Il regalo vale fino al <strong style=\"color:#0e0f0c;font-weight:600;\">{{{SCADENZA}}}</strong>. Nel frattempo hai a disposizione:",
        ],
        "items": [
            ("QR dinamici", "cambi la destinazione anche dopo la stampa."),
            ("Statistiche complete", "scansioni, luoghi e dispositivi."),
            ("Più spazio", "per PDF, menu, foto e file."),
        ],
        "outro": "Dopo quella data, per continuare basta scegliere un abbonamento. Se non lo fai, l’account torna al piano gratuito: i tuoi QR Code restano dove sono.",
        "cta": ("Vai alla dashboard", "https://denqr.com/dashboard"),
    },
]


def p(text: str, top: int = 16) -> str:
    return (
        f'<p style="margin:{top}px 0 0;font-family:{TEXT};font-size:16px;'
        f'line-height:26px;color:{BODY};">{text}</p>'
    )


def item(title: str, text: str) -> str:
    return f"""
              <tr>
                <td width="34" valign="top" style="padding:14px 0 0;">
                  <div style="width:24px;height:24px;border-radius:999px;background:{LIME_PALE};color:{INK_DEEP};font-family:{TEXT};font-size:14px;font-weight:700;line-height:24px;text-align:center;">&#10003;</div>
                </td>
                <td valign="top" style="padding:14px 0 0;font-family:{TEXT};font-size:16px;line-height:24px;color:{BODY};">
                  <strong style="color:{INK};font-weight:600;">{title}</strong>: {text}
                </td>
              </tr>"""


def footer_html(nota: str) -> str:
    """Fascia verde scuro (logo, domanda, copyright, social) e, su bianco, la nota legale.

    Le due parti sono separate perché l'editor di Resend impone ai link il
    colore del suo tema: sulla fascia scura sarebbe illeggibile, quindi lì
    non ci sono link; l'unico link (annulla l'iscrizione) sta sul bianco.
    """
    social = ""
    if SOCIAL:
        celle = "".join(
            f'<td style="padding-left:12px;"><a href="{url}" style="text-decoration:none;">'
            f'<img src="{ASSET}/{icona}" width="36" height="36" alt="{nome}" style="display:block;border:0;" /></a></td>'
            for nome, url, icona in SOCIAL
        )
        social = f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="right"><tr>{celle}</tr></table>'
    return f"""<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{INK_DEEP}" style="background:{INK_DEEP};">
    <tr>
      <td align="center" style="padding:44px 20px 40px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
          <tr>
            <td valign="middle"><img src="{ASSET}/logo-footer.png" width="135" height="40" alt="DenQr" style="display:block;border:0;" /></td>
            <td valign="middle" align="right" style="font-family:{TEXT};font-size:15px;line-height:22px;font-weight:600;color:#ffffff;">Hai una domanda?<br /><span style="color:{LIME};">supporto@denqr.com</span></td>
          </tr>
          <tr>
            <td valign="bottom" style="padding-top:36px;font-family:{TEXT};font-size:13px;line-height:21px;color:#c9d1c2;">&copy; 2026 DenQr.<br />Il generatore di QR Code italiano.</td>
            <td valign="bottom" align="right" style="padding-top:36px;">{social}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;">
    <tr>
      <td align="center" style="padding:26px 20px 36px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
          <tr><td style="font-family:{TEXT};font-size:12px;line-height:19px;color:{MUTED};">{nota}</td></tr>
        </table>
      </td>
    </tr>
  </table>"""


def build(t: dict) -> str:
    intro = "".join(p(x, 16 if i else 20) for i, x in enumerate(t["intro"]))
    items = "".join(item(a, b) for a, b in t["items"])
    label, href = t["cta"]
    footer = (
        "Hai ricevuto questa email perché esiste un account DenQr collegato a questo indirizzo."
        if t.get("transazionale")
        else "Ricevi questa email perché hai un account DenQr collegato a questo indirizzo. Se non vuoi più ricevere consigli e novità, "
        f'<a href="{{{{{{RESEND_UNSUBSCRIBE_URL}}}}}}" style="color:{INK};text-decoration:underline;">annulla l\'iscrizione</a>.'
    )
    return f"""<!DOCTYPE html>
<html lang="it" dir="ltr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light only" />
  <title>DenQr</title>
  <!-- Archivo dove il client carica i font web (Apple Mail, iOS); altrove Arial Narrow. -->
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,900&family=Inter:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    @media screen and (max-width: 600px) {{
            .title {{ font-size: 30px !important; line-height: 29px !important; }}
    }}
  </style>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">{t["preheader"]}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;">
    <tr>
      <td align="center" style="padding:28px 20px 36px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">

          <!-- logo su tessera bianca: resta leggibile quando il client scurisce lo sfondo -->
          <tr>
            <td style="padding:0 0 20px;">
              <img src="{ASSET}/logo-chip.png" width="125" height="48" alt="DenQr" style="display:block;border:0;" />
            </td>
          </tr>

          <!-- contenuto -->
          <tr>
            <td>
              <img src="{ASSET}/{t["hero"]}" width="600" alt="{t["hero_alt"]}" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:20px;" />
              <h1 class="title" style="margin:28px 0 0;font-family:{DISPLAY};font-size:36px;line-height:34px;font-weight:900;font-stretch:66%;letter-spacing:-0.3px;word-spacing:0.08em;text-transform:uppercase;color:{INK};">{t["title"]}</h1>
              {intro}
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:4px;">{items}
              </table>
              {p(t["outro"], 20)}
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
                <tr>
                  <td style="background:{LIME};border-radius:999px;">
                    <a href="{href}" style="display:inline-block;padding:15px 30px;font-family:{TEXT};font-size:16px;font-weight:600;line-height:20px;color:{INK};text-decoration:none;border-radius:999px;">{label} &rarr;</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
  {footer_html(footer)}
</body>
</html>
"""


def main() -> None:
    out = Path(__file__).parent / "out"
    out.mkdir(exist_ok=True)
    for t in TEMPLATES:
        (out / f"{t['slug']}.html").write_text(build(t), encoding="utf-8")
        print("scritto", out / f"{t['slug']}.html")


if __name__ == "__main__":
    main()
