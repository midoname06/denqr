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


# ---------------------------------------------------------------- lingue --
# Versioni tradotte dei template: su Resend si chiamano `<slug>-<lingua>`
# (es. `benvenuto-en`). Le automazioni scelgono il template in base alla
# proprietà `lingua` del contatto; `piano-regalato-<lingua>` lo chiede l'API.
B = '<strong style="color:#0e0f0c;font-weight:600;">'
BE = "</strong>"

FOOTER = {
    "it": {"domanda": "Hai una domanda?", "motto": "QR Code che puoi modificare, anche dopo la stampa.",
           "trans": "Hai ricevuto questa email perché esiste un account DenQr collegato a questo indirizzo.",
           "life": "Ricevi questa email perché hai un account DenQr collegato a questo indirizzo. Se non vuoi più ricevere consigli e novità, ",
           "unsub": "annulla l'iscrizione"},
    "en": {"domanda": "Got a question?", "motto": "QR Codes you can edit, even after printing.",
           "trans": "You’re receiving this email because a DenQr account is linked to this address.",
           "life": "You’re receiving this email because you have a DenQr account linked to this address. If you no longer want tips and news, ",
           "unsub": "unsubscribe"},
    "es": {"domanda": "¿Tienes alguna pregunta?", "motto": "Códigos QR que puedes editar, incluso después de imprimir.",
           "trans": "Recibes este email porque hay una cuenta DenQr vinculada a esta dirección.",
           "life": "Recibes este email porque tienes una cuenta DenQr vinculada a esta dirección. Si ya no quieres recibir consejos y novedades, ",
           "unsub": "date de baja"},
    "fr": {"domanda": "Une question ?", "motto": "Des QR Codes modifiables, même après impression.",
           "trans": "Vous recevez cet e-mail car un compte DenQr est associé à cette adresse.",
           "life": "Vous recevez cet e-mail car vous avez un compte DenQr associé à cette adresse. Si vous ne voulez plus recevoir de conseils et de nouveautés, ",
           "unsub": "désabonnez-vous"},
    "de": {"domanda": "Hast du eine Frage?", "motto": "QR-Codes, die du auch nach dem Druck ändern kannst.",
           "trans": "Du erhältst diese E-Mail, weil ein DenQr-Konto mit dieser Adresse verknüpft ist.",
           "life": "Du erhältst diese E-Mail, weil du ein DenQr-Konto mit dieser Adresse hast. Wenn du keine Tipps und Neuigkeiten mehr möchtest, ",
           "unsub": "melde dich ab"},
    "pt": {"domanda": "Tem uma dúvida?", "motto": "QR Codes que você pode editar, mesmo depois da impressão.",
           "trans": "Você recebeu este e-mail porque existe uma conta DenQr ligada a este endereço.",
           "life": "Você recebe este e-mail porque tem uma conta DenQr ligada a este endereço. Se não quiser mais receber dicas e novidades, ",
           "unsub": "cancele a inscrição"},
}

TRADUZIONI = {
  "en": {
    "benvenuto": {"preheader": "Your account is ready: your first QR takes under a minute.", "hero_alt": "A smartphone with a QR Code and a paper plane",
      "title": "Welcome to DenQr, {{{NOME}}}",
      "intro": ["Your account is ready. With DenQr you create QR Codes for links, vCards, menus, Wi-Fi, PDF files and much more, and you see how many times they’re scanned.", "To get off to a good start, three things to know:"],
      "items": [("Static QR", "free, unlimited, never changes."), ("Dynamic QR", "you can change the destination even after printing and see the analytics."), ("Customise", "colours, shape and logo before downloading as PNG, SVG or PDF.")],
      "outro": "Your first QR takes under a minute.", "cta": "Create your first QR"},
    "primo-qr-creato": {"preheader": "Three ideas to make the most of it.", "hero_alt": "A lime trophy above a QR Code",
      "title": "Your first QR Code is ready",
      "intro": ["Nice work, {{{NOME}}}: you’ve just created your first QR Code on DenQr.", "Here are a few ideas to make the most of it:"],
      "items": [("Print in high quality", "download it as SVG or PDF, it stays sharp at any size."), ("Add your logo", "a QR with your brand gets scanned more willingly."), ("If it’s dynamic, check the analytics", "how many scans, from where, on which phone.")],
      "outro": "You’ll find everything in your dashboard.", "cta": "Go to dashboard"},
    "nessun-qr-creato": {"preheader": "It takes under a minute: here’s where to start.", "hero_alt": "A lime pencil drawing a QR Code and a light bulb",
      "title": "Need a hand with your first QR?",
      "intro": ["Hi {{{NOME}}}, you signed up to DenQr but haven’t created a QR Code yet. No problem: it takes under a minute.", "What people use them for most:"],
      "items": [("Restaurant menu", "a QR on the table, the PDF menu always up to date."), ("Business card", "a vCard that saves the contact straight to the address book."), ("Wi-Fi", "guests connect without typing the password."), ("Social links", "one page with all your profiles in a single QR.")],
      "outro": "Choose a type, enter the details, download. Done.", "cta": "Create a QR now"},
    "riattivazione": {"preheader": "Your QR Codes are still where you left them, and there’s something new.", "hero_alt": "A laptop with QR analytics and a bell",
      "title": "It’s been a while, {{{NOME}}}",
      "intro": ["You haven’t logged in to DenQr for a month. Your QR Codes are all still in place, and in the meantime we’ve added something new:"],
      "items": [("Hosted pages", "vCard, Multi-link, files, events and apps open straight from the QR, no website needed."), ("Google Maps", "in location QRs you search the address and the pin is already there."), ("Rules by country", "with Smart URL, people scanning from Italy go one way and from abroad another.")],
      "outro": "If you have a dynamic QR, remember you can change its destination at any time without reprinting it.", "cta": "Back to dashboard"},
    "qr-dinamico": {"preheader": "Change the destination even after printing and see the analytics.", "hero_alt": "A QR Code on a green base with two arrows chasing each other",
      "title": "Did you know you can create dynamic QR Codes too?",
      "intro": ["A week ago you created your first static QR Code. It works perfectly, but there’s one thing it can’t do: change. What’s inside stays the same forever.", "A dynamic QR, on the other hand, is a QR you can steer even after printing it:"],
      "items": [("Change the destination whenever you like", "the printed code stays the same, you update the link or content without reprinting."), ("See the scans", "how many times it’s read, from where, on which phone and at what time."), ("It does much more than a link", "pages with your contacts, menus, forms to fill in, WhatsApp and more.")],
      "outro": "Trying it costs nothing: the free plan already includes 3 dynamic QRs.", "cta": "Create a dynamic QR"},
    "piano-regalato": {"preheader": "The {{{PIANO}}} plan is already active on your account, no credit card needed.", "hero_alt": "A lime gift box with a star",
      "title": "A gift for you: the {{{PIANO}}} plan",
      "intro": [f"Hi {{{{{{NOME}}}}}}, {B}{{{{{{DA_CHI}}}}}}{BE} from the DenQr team has given you the {B}{{{{{{PIANO}}}}}}{BE} plan for {B}{{{{{{DURATA}}}}}}{BE}. It’s already active on your account, no credit card needed.", f"The gift lasts until {B}{{{{{{SCADENZA}}}}}}{BE}. Until then you get:"],
      "items": [("Dynamic QRs", "change the destination even after printing."), ("Full analytics", "scans, places and devices."), ("More storage", "for PDFs, menus, photos and files.")],
      "outro": "After that date, to continue just choose a subscription. If you don’t, the account goes back to the free plan: your QR Codes stay where they are.", "cta": "Go to dashboard"},
  },
  "es": {
    "benvenuto": {"preheader": "Tu cuenta está lista: el primer QR se crea en menos de un minuto.", "hero_alt": "Un smartphone con un código QR y un avión de papel",
      "title": "Te damos la bienvenida a DenQr, {{{NOME}}}",
      "intro": ["Tu cuenta está lista. Con DenQr creas códigos QR para enlaces, vCards, menús, Wi-Fi, archivos PDF y mucho más, y ves cuántas veces se escanean.", "Para empezar bien, tres cosas que debes saber:"],
      "items": [("QR estático", "gratis, ilimitado, nunca cambia."), ("QR dinámico", "puedes cambiar el destino incluso después de imprimirlo y ver las estadísticas."), ("Personaliza", "colores, forma y logo antes de descargarlo en PNG, SVG o PDF.")],
      "outro": "El primer QR se crea en menos de un minuto.", "cta": "Crea tu primer QR"},
    "primo-qr-creato": {"preheader": "Tres ideas para sacarle el máximo partido.", "hero_alt": "Una copa lima sobre un código QR",
      "title": "Tu primer código QR está listo",
      "intro": ["Buen trabajo, {{{NOME}}}: acabas de crear tu primer código QR en DenQr.", "Ahora, algunas ideas para sacarle el máximo partido:"],
      "items": [("Imprime en alta calidad", "descárgalo en SVG o PDF, no pierde nitidez a ningún tamaño."), ("Añade el logo", "un QR con tu marca se escanea con más ganas."), ("Si es dinámico, mira las estadísticas", "cuántos escaneos, desde dónde, con qué móvil.")],
      "outro": "Lo tienes todo en tu panel.", "cta": "Ir al panel"},
    "nessun-qr-creato": {"preheader": "Lleva menos de un minuto: aquí tienes por dónde empezar.", "hero_alt": "Un lápiz lima que dibuja un código QR y una bombilla",
      "title": "¿Te echamos una mano con tu primer QR?",
      "intro": ["Hola {{{NOME}}}, te registraste en DenQr pero aún no has creado ningún código QR. No pasa nada: lleva menos de un minuto.", "Para lo que más se usan:"],
      "items": [("Menú del restaurante", "un QR en la mesa, el menú PDF siempre actualizado."), ("Tarjeta de visita", "una vCard que guarda el contacto directamente en la agenda."), ("Wi-Fi", "los invitados se conectan sin escribir la contraseña."), ("Enlaces sociales", "una página con todos tus perfiles en un solo QR.")],
      "outro": "Elige un tipo, introduce los datos, descarga. Listo.", "cta": "Crea un QR ahora"},
    "riattivazione": {"preheader": "Tus códigos QR siguen en su sitio, y hay algo nuevo.", "hero_alt": "Un portátil con las estadísticas de los QR y una campana",
      "title": "Ha pasado un tiempo, {{{NOME}}}",
      "intro": ["Hace un mes que no entras en DenQr. Tus códigos QR siguen todos en su sitio y, mientras tanto, hemos añadido algo nuevo:"],
      "items": [("Páginas alojadas", "vCard, Multienlace, archivos, eventos y apps se abren directamente desde el QR, sin web."), ("Google Maps", "en los QR de ubicación buscas la dirección y el punto ya está ahí."), ("Reglas por país", "con Smart URL, quien escanea desde Italia va a un sitio y desde el extranjero a otro.")],
      "outro": "Si tienes un QR dinámico, recuerda que puedes cambiar su destino en cualquier momento sin reimprimirlo.", "cta": "Volver al panel"},
    "qr-dinamico": {"preheader": "Cambia el destino incluso después de imprimir y ve las estadísticas.", "hero_alt": "Un código QR sobre una base verde con dos flechas que se persiguen",
      "title": "¿Sabías que también puedes crear códigos QR dinámicos?",
      "intro": ["Hace una semana creaste tu primer código QR estático. Funciona de maravilla, pero hay algo que no puede hacer: cambiar. Lo que lleva dentro se queda igual para siempre.", "El QR dinámico, en cambio, es un QR que puedes dirigir incluso después de imprimirlo:"],
      "items": [("Cambias el destino cuando quieras", "el código impreso sigue igual y tú actualizas el enlace o el contenido sin reimprimir."), ("Ves los escaneos", "cuántas veces se lee, desde dónde, con qué móvil y a qué hora."), ("Hace mucho más que un enlace", "páginas con tus contactos, menús, formularios, WhatsApp y más.")],
      "outro": "Probarlo no cuesta nada: el plan gratuito ya incluye 3 QR dinámicos.", "cta": "Crea un QR dinámico"},
    "piano-regalato": {"preheader": "El plan {{{PIANO}}} ya está activo en tu cuenta, sin tarjeta de crédito.", "hero_alt": "Una caja de regalo lima con una estrella",
      "title": "Un regalo para ti: el plan {{{PIANO}}}",
      "intro": [f"Hola {{{{{{NOME}}}}}}, {B}{{{{{{DA_CHI}}}}}}{BE} del equipo de DenQr te ha regalado el plan {B}{{{{{{PIANO}}}}}}{BE} durante {B}{{{{{{DURATA}}}}}}{BE}. Ya está activo en tu cuenta, sin tarjeta de crédito.", f"El regalo es válido hasta el {B}{{{{{{SCADENZA}}}}}}{BE}. Mientras tanto tienes:"],
      "items": [("QR dinámicos", "cambias el destino incluso después de imprimir."), ("Estadísticas completas", "escaneos, lugares y dispositivos."), ("Más espacio", "para PDF, menús, fotos y archivos.")],
      "outro": "Después de esa fecha, para continuar basta con elegir una suscripción. Si no lo haces, la cuenta vuelve al plan gratuito: tus códigos QR se quedan donde están.", "cta": "Ir al panel"},
  },
  "fr": {
    "benvenuto": {"preheader": "Votre compte est prêt : le premier QR se crée en moins d’une minute.", "hero_alt": "Un smartphone avec un QR Code et un avion en papier",
      "title": "Bienvenue sur DenQr, {{{NOME}}}",
      "intro": ["Votre compte est prêt. Avec DenQr, vous créez des QR Codes pour liens, vCards, menus, Wi-Fi, fichiers PDF et bien plus, et vous voyez combien de fois ils sont scannés.", "Pour bien démarrer, trois choses à savoir :"],
      "items": [("QR statique", "gratuit, illimité, ne change jamais."), ("QR dynamique", "vous pouvez changer la destination même après l’impression et voir les statistiques."), ("Personnalisez", "couleurs, forme et logo avant de le télécharger en PNG, SVG ou PDF.")],
      "outro": "Le premier QR se crée en moins d’une minute.", "cta": "Créer mon premier QR"},
    "primo-qr-creato": {"preheader": "Trois idées pour en tirer le meilleur.", "hero_alt": "Une coupe vert citron au-dessus d’un QR Code",
      "title": "Votre premier QR Code est prêt",
      "intro": ["Bravo, {{{NOME}}} : vous venez de créer votre premier QR Code sur DenQr.", "Quelques idées pour en tirer le meilleur :"],
      "items": [("Imprimez en haute qualité", "téléchargez-le en SVG ou PDF, il reste net à toutes les tailles."), ("Ajoutez votre logo", "un QR à vos couleurs est scanné plus volontiers."), ("S’il est dynamique, regardez les statistiques", "combien de scans, d’où, avec quel téléphone.")],
      "outro": "Vous retrouvez tout dans votre tableau de bord.", "cta": "Aller au tableau de bord"},
    "nessun-qr-creato": {"preheader": "Moins d’une minute suffit : voici par où commencer.", "hero_alt": "Un crayon vert citron qui dessine un QR Code et une ampoule",
      "title": "Un coup de main pour votre premier QR ?",
      "intro": ["Bonjour {{{NOME}}}, vous vous êtes inscrit sur DenQr mais n’avez pas encore créé de QR Code. Pas de souci : moins d’une minute suffit.", "Les usages les plus courants :"],
      "items": [("Menu du restaurant", "un QR sur la table, le menu PDF toujours à jour."), ("Carte de visite", "une vCard qui enregistre le contact directement dans le répertoire."), ("Wi-Fi", "les invités se connectent sans taper le mot de passe."), ("Liens sociaux", "une page avec tous vos profils dans un seul QR.")],
      "outro": "Choisissez un type, saisissez les infos, téléchargez. C’est fait.", "cta": "Créer un QR maintenant"},
    "riattivazione": {"preheader": "Vos QR Codes sont toujours là, et il y a du nouveau.", "hero_alt": "Un ordinateur portable avec les statistiques des QR et une cloche",
      "title": "Ça fait un moment, {{{NOME}}}",
      "intro": ["Vous ne vous êtes pas connecté à DenQr depuis un mois. Vos QR Codes sont toujours tous en place, et entre-temps nous avons ajouté du nouveau :"],
      "items": [("Pages hébergées", "vCard, Multi-liens, fichiers, événements et applis s’ouvrent directement depuis le QR, sans site."), ("Google Maps", "dans les QR de localisation, vous cherchez l’adresse et le point est déjà placé."), ("Règles par pays", "avec Smart URL, ceux qui scannent depuis l’Italie vont d’un côté, depuis l’étranger d’un autre.")],
      "outro": "Si vous avez un QR dynamique, n’oubliez pas que vous pouvez changer sa destination à tout moment sans le réimprimer.", "cta": "Retour au tableau de bord"},
    "qr-dinamico": {"preheader": "Changez la destination même après l’impression et voyez les statistiques.", "hero_alt": "Un QR Code sur un socle vert avec deux flèches qui se suivent",
      "title": "Saviez-vous que vous pouvez aussi créer des QR Codes dynamiques ?",
      "intro": ["Il y a une semaine, vous avez créé votre premier QR Code statique. Il fonctionne parfaitement, mais il y a une chose qu’il ne peut pas faire : changer. Ce qu’il contient reste le même pour toujours.", "Le QR dynamique, lui, est un QR que vous pouvez piloter même après l’avoir imprimé :"],
      "items": [("Changez la destination quand vous voulez", "le code imprimé reste le même, vous mettez à jour le lien ou le contenu sans réimprimer."), ("Voyez les scans", "combien de fois il est lu, d’où, avec quel téléphone et à quelle heure."), ("Bien plus qu’un lien", "pages avec vos contacts, menus, formulaires, WhatsApp et plus.")],
      "outro": "L’essayer ne coûte rien : l’offre gratuite inclut déjà 3 QR dynamiques.", "cta": "Créer un QR dynamique"},
    "piano-regalato": {"preheader": "L’offre {{{PIANO}}} est déjà active sur votre compte, sans carte bancaire.", "hero_alt": "Un paquet cadeau vert citron avec une étoile",
      "title": "Un cadeau pour vous : l’offre {{{PIANO}}}",
      "intro": [f"Bonjour {{{{{{NOME}}}}}}, {B}{{{{{{DA_CHI}}}}}}{BE} de l’équipe DenQr vous offre l’offre {B}{{{{{{PIANO}}}}}}{BE} pendant {B}{{{{{{DURATA}}}}}}{BE}. Elle est déjà active sur votre compte, sans carte bancaire.", f"Le cadeau est valable jusqu’au {B}{{{{{{SCADENZA}}}}}}{BE}. D’ici là, vous avez :"],
      "items": [("QR dynamiques", "changez la destination même après l’impression."), ("Statistiques complètes", "scans, lieux et appareils."), ("Plus d’espace", "pour PDF, menus, photos et fichiers.")],
      "outro": "Après cette date, pour continuer il suffit de choisir un abonnement. Sinon, le compte repasse à l’offre gratuite : vos QR Codes restent en place.", "cta": "Aller au tableau de bord"},
  },
  "de": {
    "benvenuto": {"preheader": "Dein Konto ist bereit: Der erste QR ist in unter einer Minute fertig.", "hero_alt": "Ein Smartphone mit einem QR-Code und einem Papierflieger",
      "title": "Willkommen bei DenQr, {{{NOME}}}",
      "intro": ["Dein Konto ist bereit. Mit DenQr erstellst du QR-Codes für Links, vCards, Menüs, WLAN, PDF-Dateien und vieles mehr und siehst, wie oft sie gescannt werden.", "Für einen guten Start drei Dinge, die du wissen solltest:"],
      "items": [("Statischer QR", "kostenlos, unbegrenzt, ändert sich nie."), ("Dynamischer QR", "du kannst das Ziel auch nach dem Druck ändern und die Statistiken sehen."), ("Gestalten", "Farben, Form und Logo, bevor du ihn als PNG, SVG oder PDF herunterlädst.")],
      "outro": "Der erste QR ist in unter einer Minute fertig.", "cta": "Ersten QR erstellen"},
    "primo-qr-creato": {"preheader": "Drei Ideen, um das Beste daraus zu machen.", "hero_alt": "Ein limettengrüner Pokal über einem QR-Code",
      "title": "Dein erster QR-Code ist fertig",
      "intro": ["Gut gemacht, {{{NOME}}}: Du hast gerade deinen ersten QR-Code bei DenQr erstellt.", "Jetzt ein paar Ideen, um das Beste daraus zu machen:"],
      "items": [("In hoher Qualität drucken", "lade ihn als SVG oder PDF herunter, er bleibt in jeder Größe scharf."), ("Logo hinzufügen", "ein QR mit deiner Marke wird lieber gescannt."), ("Wenn er dynamisch ist, schau in die Statistiken", "wie viele Scans, woher, mit welchem Handy.")],
      "outro": "Alles findest du in deinem Dashboard.", "cta": "Zum Dashboard"},
    "nessun-qr-creato": {"preheader": "Es dauert weniger als eine Minute: So fängst du an.", "hero_alt": "Ein limettengrüner Stift, der einen QR-Code und eine Glühbirne zeichnet",
      "title": "Brauchst du Hilfe beim ersten QR?",
      "intro": ["Hallo {{{NOME}}}, du hast dich bei DenQr registriert, aber noch keinen QR-Code erstellt. Kein Problem: Es dauert weniger als eine Minute.", "Wofür man sie am häufigsten nutzt:"],
      "items": [("Restaurantmenü", "ein QR auf dem Tisch, das PDF-Menü immer aktuell."), ("Visitenkarte", "eine vCard, die den Kontakt direkt im Adressbuch speichert."), ("WLAN", "Gäste verbinden sich, ohne das Passwort einzutippen."), ("Social-Links", "eine Seite mit all deinen Profilen in einem einzigen QR.")],
      "outro": "Typ wählen, Daten eingeben, herunterladen. Fertig.", "cta": "Jetzt QR erstellen"},
    "riattivazione": {"preheader": "Deine QR-Codes sind noch da, und es gibt etwas Neues.", "hero_alt": "Ein Laptop mit QR-Statistiken und einer Glocke",
      "title": "Lange nicht gesehen, {{{NOME}}}",
      "intro": ["Du warst seit einem Monat nicht bei DenQr. Deine QR-Codes sind alle noch da, und inzwischen haben wir etwas Neues hinzugefügt:"],
      "items": [("Gehostete Seiten", "vCard, Multi-Link, Dateien, Events und Apps öffnen sich direkt über den QR, ganz ohne Website."), ("Google Maps", "bei Standort-QRs suchst du die Adresse und der Punkt ist schon gesetzt."), ("Regeln nach Land", "mit Smart URL landen Scans aus Italien an einem Ort, aus dem Ausland an einem anderen.")],
      "outro": "Wenn du einen dynamischen QR hast: Du kannst sein Ziel jederzeit ändern, ohne ihn neu zu drucken.", "cta": "Zurück zum Dashboard"},
    "qr-dinamico": {"preheader": "Ändere das Ziel auch nach dem Druck und sieh die Statistiken.", "hero_alt": "Ein QR-Code auf grünem Sockel mit zwei Pfeilen im Kreis",
      "title": "Wusstest du, dass du auch dynamische QR-Codes erstellen kannst?",
      "intro": ["Vor einer Woche hast du deinen ersten statischen QR-Code erstellt. Er funktioniert bestens, aber eines kann er nicht: sich ändern. Sein Inhalt bleibt für immer gleich.", "Ein dynamischer QR dagegen lässt sich auch nach dem Druck steuern:"],
      "items": [("Ändere das Ziel, wann du willst", "der gedruckte Code bleibt gleich, du aktualisierst Link oder Inhalt ohne Neudruck."), ("Sieh die Scans", "wie oft er gelesen wird, woher, mit welchem Handy und um welche Uhrzeit."), ("Viel mehr als ein Link", "Seiten mit deinen Kontakten, Menüs, Formulare, WhatsApp und mehr.")],
      "outro": "Ausprobieren kostet nichts: Der kostenlose Tarif enthält schon 3 dynamische QRs.", "cta": "Dynamischen QR erstellen"},
    "piano-regalato": {"preheader": "Der Tarif {{{PIANO}}} ist schon in deinem Konto aktiv, ohne Kreditkarte.", "hero_alt": "Ein limettengrünes Geschenk mit einem Stern",
      "title": "Ein Geschenk für dich: der Tarif {{{PIANO}}}",
      "intro": [f"Hallo {{{{{{NOME}}}}}}, {B}{{{{{{DA_CHI}}}}}}{BE} vom DenQr-Team schenkt dir den Tarif {B}{{{{{{PIANO}}}}}}{BE} für {B}{{{{{{DURATA}}}}}}{BE}. Er ist schon in deinem Konto aktiv, ohne Kreditkarte.", f"Das Geschenk gilt bis {B}{{{{{{SCADENZA}}}}}}{BE}. Bis dahin hast du:"],
      "items": [("Dynamische QRs", "ändere das Ziel auch nach dem Druck."), ("Vollständige Statistiken", "Scans, Orte und Geräte."), ("Mehr Speicher", "für PDFs, Menüs, Fotos und Dateien.")],
      "outro": "Danach wählst du einfach ein Abo, um weiterzumachen. Wenn nicht, wechselt das Konto in den kostenlosen Tarif: Deine QR-Codes bleiben, wo sie sind.", "cta": "Zum Dashboard"},
  },
  "pt": {
    "benvenuto": {"preheader": "A sua conta está pronta: o primeiro QR fica pronto em menos de um minuto.", "hero_alt": "Um smartphone com um QR Code e um avião de papel",
      "title": "Boas-vindas à DenQr, {{{NOME}}}",
      "intro": ["A sua conta está pronta. Com a DenQr você cria QR Codes para links, vCards, cardápios, Wi-Fi, arquivos PDF e muito mais, e vê quantas vezes eles são escaneados.", "Para começar bem, três coisas que você precisa saber:"],
      "items": [("QR estático", "grátis, ilimitado, nunca muda."), ("QR dinâmico", "você pode trocar o destino mesmo depois de imprimir e ver as estatísticas."), ("Personalize", "cores, formato e logotipo antes de baixar em PNG, SVG ou PDF.")],
      "outro": "O primeiro QR fica pronto em menos de um minuto.", "cta": "Criar o meu primeiro QR"},
    "primo-qr-creato": {"preheader": "Três ideias para aproveitar ao máximo.", "hero_alt": "Uma taça verde-limão sobre um QR Code",
      "title": "O seu primeiro QR Code está pronto",
      "intro": ["Muito bem, {{{NOME}}}: você acabou de criar o seu primeiro QR Code na DenQr.", "Agora, algumas ideias para aproveitar ao máximo:"],
      "items": [("Imprima em alta qualidade", "baixe em SVG ou PDF, ele continua nítido em qualquer tamanho."), ("Adicione o logotipo", "um QR com a sua marca é escaneado com mais vontade."), ("Se for dinâmico, veja as estatísticas", "quantas leituras, de onde, com qual celular.")],
      "outro": "Está tudo no seu painel.", "cta": "Ir para o painel"},
    "nessun-qr-creato": {"preheader": "Leva menos de um minuto: veja por onde começar.", "hero_alt": "Um lápis verde-limão desenhando um QR Code e uma lâmpada",
      "title": "Quer uma ajuda com o seu primeiro QR?",
      "intro": ["Olá {{{NOME}}}, você se cadastrou na DenQr mas ainda não criou nenhum QR Code. Sem problema: leva menos de um minuto.", "Os usos mais comuns:"],
      "items": [("Cardápio do restaurante", "um QR na mesa, o cardápio em PDF sempre atualizado."), ("Cartão de visita", "um vCard que salva o contato direto na agenda."), ("Wi-Fi", "os convidados se conectam sem digitar a senha."), ("Links das redes sociais", "uma página com todos os seus perfis em um único QR.")],
      "outro": "Escolha um tipo, insira os dados, baixe. Pronto.", "cta": "Criar um QR agora"},
    "riattivazione": {"preheader": "Os seus QR Codes continuam no lugar, e tem novidade.", "hero_alt": "Um notebook com as estatísticas dos QR e um sino",
      "title": "Quanto tempo, {{{NOME}}}",
      "intro": ["Faz um mês que você não entra na DenQr. Os seus QR Codes continuam todos no lugar e, enquanto isso, adicionamos algumas novidades:"],
      "items": [("Páginas hospedadas", "vCard, Multilink, arquivos, eventos e apps abrem direto pelo QR, sem site."), ("Google Maps", "nos QR de localização você busca o endereço e o ponto já aparece."), ("Regras por país", "com o Smart URL, quem escaneia da Itália vai para um lugar e quem escaneia do exterior, para outro.")],
      "outro": "Se você tem um QR dinâmico, lembre que pode trocar o destino dele a qualquer momento sem reimprimir.", "cta": "Voltar ao painel"},
    "qr-dinamico": {"preheader": "Troque o destino mesmo depois de imprimir e veja as estatísticas.", "hero_alt": "Um QR Code sobre uma base verde com duas setas em círculo",
      "title": "Sabia que você também pode criar QR Codes dinâmicos?",
      "intro": ["Há uma semana você criou o seu primeiro QR Code estático. Ele funciona muito bem, mas tem uma coisa que não consegue fazer: mudar. O que está dentro dele fica igual para sempre.", "Já o QR dinâmico é um QR que você pode direcionar mesmo depois de imprimir:"],
      "items": [("Troque o destino quando quiser", "o código impresso continua o mesmo e você atualiza o link ou o conteúdo sem reimprimir."), ("Veja as leituras", "quantas vezes é lido, de onde, com qual celular e em que horário."), ("Faz muito mais que um link", "páginas com os seus contatos, cardápios, formulários, WhatsApp e mais.")],
      "outro": "Testar não custa nada: o plano gratuito já inclui 3 QR dinâmicos.", "cta": "Criar um QR dinâmico"},
    "piano-regalato": {"preheader": "O plano {{{PIANO}}} já está ativo na sua conta, sem cartão de crédito.", "hero_alt": "Uma caixa de presente verde-limão com uma estrela",
      "title": "Um presente para você: o plano {{{PIANO}}}",
      "intro": [f"Olá {{{{{{NOME}}}}}}, {B}{{{{{{DA_CHI}}}}}}{BE} da equipe DenQr deu de presente para você o plano {B}{{{{{{PIANO}}}}}}{BE} por {B}{{{{{{DURATA}}}}}}{BE}. Ele já está ativo na sua conta, sem cartão de crédito.", f"O presente vale até {B}{{{{{{SCADENZA}}}}}}{BE}. Até lá, você tem:"],
      "items": [("QR dinâmicos", "troque o destino mesmo depois de imprimir."), ("Estatísticas completas", "leituras, locais e aparelhos."), ("Mais espaço", "para PDFs, cardápios, fotos e arquivos.")],
      "outro": "Depois dessa data, para continuar basta escolher uma assinatura. Se não fizer isso, a conta volta ao plano gratuito: os seus QR Codes continuam onde estão.", "cta": "Ir para o painel"},
  },
}


def url_lingua(url: str, lingua: str) -> str:
    """Link al sito nella lingua del template: /genera → /en/genera, /dashboard → /dashboard?lingua=en
    (stessa regola di `linkNellaLingua` nell'API: anche il login, a sessione scaduta, si apre in quella lingua)."""
    base = "https://denqr.com"
    if lingua == "it" or not url.startswith(base):
        return url
    if url.startswith(base + "/dashboard"):
        return f"{url}{'&' if '?' in url else '?'}lingua={lingua}"
    return f"{base}/{lingua}{url[len(base):]}"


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


def footer_html(nota: str, lingua: str = "it") -> str:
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
            <td valign="middle" align="right" style="font-family:{TEXT};font-size:15px;line-height:22px;font-weight:600;color:#ffffff;">{FOOTER[lingua]["domanda"]}<br /><span style="color:{LIME};">supporto@denqr.com</span></td>
          </tr>
          <tr>
            <td valign="bottom" style="padding-top:36px;font-family:{TEXT};font-size:13px;line-height:21px;color:#c9d1c2;">&copy; 2026 DenQr.<br />{FOOTER[lingua]["motto"]}</td>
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


def build(t: dict, lingua: str = "it") -> str:
    if lingua != "it":
        t = {**t, **TRADUZIONI[lingua][t["slug"]], "cta": (TRADUZIONI[lingua][t["slug"]]["cta"], url_lingua(t["cta"][1], lingua))}
    f = FOOTER[lingua]
    intro = "".join(p(x, 16 if i else 20) for i, x in enumerate(t["intro"]))
    items = "".join(item(a, b) for a, b in t["items"])
    label, href = t["cta"]
    footer = (
        f["trans"]
        if t.get("transazionale")
        else f["life"]
        + f'<a href="{{{{{{RESEND_UNSUBSCRIBE_URL}}}}}}" style="color:{INK};text-decoration:underline;">{f["unsub"]}</a>.'
    )
    return f"""<!DOCTYPE html>
<html lang="{lingua}" dir="ltr">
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
  {footer_html(footer, lingua)}
</body>
</html>
"""


def main() -> None:
    out = Path(__file__).parent / "out"
    out.mkdir(exist_ok=True)
    for t in TEMPLATES:
        for lingua in ["it", *TRADUZIONI]:
            nome = t["slug"] if lingua == "it" else f"{t['slug']}-{lingua}"
            (out / f"{nome}.html").write_text(build(t, lingua), encoding="utf-8")
            print("scritto", out / f"{nome}.html")


if __name__ == "__main__":
    main()
