import type { DatiGuida } from './tipi';

/**
 * Dati delle guide di Risorse (titoli, descrizioni, domande, invito finale)
 * in italiano, inglese e spagnolo. Solo dati semplici: li importa anche la
 * pagina Risorse (client). I testi degli articoli sono in `corpo/`.
 * Ogni guida deve esistere in italiano, inglese e spagnolo; `fr` e `de` sono
 * facoltativi (vanno aggiunti anche a GUIDE_FR_DE in `i18n/lingue.ts`).
 * Storico: ogni guida esisteva nelle tre lingue (`/risorse/*` è tra le
 * pagine tradotte di en ed es in `i18n/lingue.ts`).
 */
export const DATI_GUIDE: DatiGuida[] = [
  {
    "slug": "qr-code-con-logo",
    "pubblicato": "2026-10-23",
    "minuti": 4,
    "testi": {
      "it": {
        "titolo": "Come mettere un logo in un QR Code senza rovinarlo",
        "descrizione": "Come aggiungere il tuo logo a un QR Code senza renderlo illeggibile: correzione d’errore, logo adatto, contrasto, dimensioni e prova prima di stampare.",
        "domande": [
          {
            "question": "Il logo rende il QR Code meno leggibile?",
            "answer": "Un po’, perché copre alcuni moduli. Con la correzione d’errore alta, che DenQr imposta da sola quando aggiungi un logo, il codice resta leggibile se il logo non è troppo grande e il contrasto è buono."
          },
          {
            "question": "Posso mettere il logo in qualsiasi tipo di QR Code?",
            "answer": "Sì, il logo si aggiunge al disegno e funziona con tutti i tipi. Con un codice dinamico il disegno è più semplice e regge meglio il logo."
          },
          {
            "question": "Che formato deve avere il file del logo?",
            "answer": "Meglio un PNG con sfondo trasparente o un SVG, semplice e compatto, quadrato o rotondo."
          },
          {
            "question": "Posso coprire gli angoli del codice con il logo?",
            "answer": "No: i tre quadrati agli angoli servono al telefono per trovare il codice. Il logo va al centro."
          },
          {
            "question": "Come verifico che il codice con logo funzioni?",
            "answer": "Stampalo alla dimensione reale e prova a leggerlo con almeno due telefoni diversi, anche con poca luce."
          }
        ],
        "cta": {
          "titolo": "Crea il tuo",
          "accento": "QR Code con logo",
          "testo": "Carica il logo, scegli i colori e scarica il codice pronto da stampare.",
          "label": "Crea un QR Code con logo",
          "to": "/genera"
        }
      },
      "en": {
        "titolo": "How to add a logo to a QR Code without breaking it",
        "descrizione": "How to add your logo to a QR Code without making it unreadable: error correction, the right logo, contrast, sizes and testing before printing.",
        "domande": [
          {
            "question": "Does a logo make the QR Code harder to scan?",
            "answer": "A little, because it covers some modules. With high error correction, which DenQr sets automatically when you add a logo, the code stays readable as long as the logo is not too big and contrast is good."
          },
          {
            "question": "Can I add a logo to any type of QR Code?",
            "answer": "Yes, the logo is added to the pattern and works with every type. With a dynamic code the pattern is simpler and holds the logo better."
          },
          {
            "question": "What format should the logo file be?",
            "answer": "Ideally a PNG with a transparent background or an SVG, simple and compact, square or round."
          },
          {
            "question": "Can the logo cover the corners of the code?",
            "answer": "No: the three squares in the corners are what the phone uses to find the code. The logo goes in the middle."
          },
          {
            "question": "How do I check that the code with a logo works?",
            "answer": "Print it at the real size and try scanning it with at least two different phones, also in low light."
          }
        ],
        "cta": {
          "titolo": "Create your",
          "accento": "QR Code with a logo",
          "testo": "Upload your logo, pick the colors and download a code ready to print.",
          "label": "Create a QR Code with a logo",
          "to": "/genera"
        }
      },
      "es": {
        "titolo": "Cómo poner un logo en un código QR sin estropearlo",
        "descrizione": "Cómo añadir tu logotipo a un código QR sin hacerlo ilegible: corrección de errores, logotipo adecuado, contraste, tamaños y prueba antes de imprimir.",
        "domande": [
          {
            "question": "¿El logotipo hace que el código QR se lea peor?",
            "answer": "Un poco, porque tapa algunos módulos. Con la corrección de errores alta, que DenQr activa sola al añadir un logotipo, el código sigue leyéndose si el logotipo no es demasiado grande y el contraste es bueno."
          },
          {
            "question": "¿Puedo poner el logotipo en cualquier tipo de código QR?",
            "answer": "Sí, el logotipo se añade al dibujo y funciona con todos los tipos. Con un código dinámico el dibujo es más sencillo y aguanta mejor el logotipo."
          },
          {
            "question": "¿Qué formato debe tener el archivo del logotipo?",
            "answer": "Mejor un PNG con fondo transparente o un SVG, sencillo y compacto, cuadrado o redondo."
          },
          {
            "question": "¿Puede el logotipo tapar las esquinas del código?",
            "answer": "No: los tres cuadrados de las esquinas sirven al móvil para encontrar el código. El logotipo va en el centro."
          },
          {
            "question": "¿Cómo compruebo que el código con logotipo funciona?",
            "answer": "Imprímelo al tamaño real y prueba a leerlo con al menos dos móviles distintos, también con poca luz."
          }
        ],
        "cta": {
          "titolo": "Crea tu",
          "accento": "código QR con logo",
          "testo": "Sube tu logotipo, elige los colores y descarga el código listo para imprimir.",
          "label": "Crear un código QR con logo",
          "to": "/genera"
        }
      },
      "fr": {
        "titolo": "Comment ajouter un logo à un QR code sans l’abîmer",
        "descrizione": "Ajouter votre logo à un QR code sans le rendre illisible : correction d’erreur, bon logo, contraste, tailles et test avant impression.",
        "domande": [
          {
            "question": "Un logo rend-il le QR code moins lisible ?",
            "answer": "Un peu, car il recouvre quelques modules. Avec la correction d’erreur élevée, que DenQr active seul quand vous ajoutez un logo, le code reste lisible si le logo n’est pas trop grand et si le contraste est bon."
          },
          {
            "question": "Puis-je ajouter un logo à n’importe quel type de QR code ?",
            "answer": "Oui, le logo s’ajoute au motif et fonctionne avec tous les types. Avec un code dynamique, le motif est plus simple et supporte mieux le logo."
          },
          {
            "question": "Quel format doit avoir le fichier du logo ?",
            "answer": "Idéalement un PNG à fond transparent ou un SVG, simple et compact, carré ou rond."
          },
          {
            "question": "Le logo peut-il couvrir les coins du code ?",
            "answer": "Non : les trois carrés des coins permettent au téléphone de trouver le code. Le logo se place au centre."
          },
          {
            "question": "Comment vérifier que le code avec logo fonctionne ?",
            "answer": "Imprimez-le à sa taille réelle et scannez-le avec au moins deux téléphones différents, même avec peu de lumière."
          }
        ],
        "cta": {
          "titolo": "Créez votre",
          "accento": "QR code avec logo",
          "testo": "Importez votre logo, choisissez les couleurs et téléchargez un code prêt à imprimer.",
          "label": "Créer un QR code avec logo",
          "to": "/genera"
        }
      },
      "de": {
        "titolo": "Logo in einen QR-Code einfügen, ohne ihn kaputtzumachen",
        "descrizione": "So fügst du dein Logo in einen QR-Code ein, ohne ihn unlesbar zu machen: Fehlerkorrektur, passendes Logo, Kontrast, Größe und Test vor dem Druck.",
        "domande": [
          {
            "question": "Macht ein Logo den QR-Code schlechter lesbar?",
            "answer": "Ein wenig, weil es einige Module verdeckt. Mit hoher Fehlerkorrektur, die DenQr beim Hinzufügen eines Logos automatisch einstellt, bleibt der Code lesbar, solange das Logo nicht zu groß und der Kontrast gut ist."
          },
          {
            "question": "Kann ich jedem QR-Code-Typ ein Logo geben?",
            "answer": "Ja, das Logo kommt ins Muster und funktioniert mit allen Typen. Bei einem dynamischen Code ist das Muster einfacher und verträgt das Logo besser."
          },
          {
            "question": "Welches Format sollte die Logo-Datei haben?",
            "answer": "Am besten ein PNG mit transparentem Hintergrund oder ein SVG, einfach und kompakt, quadratisch oder rund."
          },
          {
            "question": "Darf das Logo die Ecken des Codes verdecken?",
            "answer": "Nein: An den drei Quadraten in den Ecken erkennt das Handy den Code. Das Logo gehört in die Mitte."
          },
          {
            "question": "Wie prüfe ich, ob der Code mit Logo funktioniert?",
            "answer": "Druck ihn in echter Größe und scanne ihn mit mindestens zwei verschiedenen Handys, auch bei wenig Licht."
          }
        ],
        "cta": {
          "titolo": "Erstelle deinen",
          "accento": "QR-Code mit Logo",
          "testo": "Lade dein Logo hoch, wähle die Farben und lade einen druckfertigen Code herunter.",
          "label": "QR-Code mit Logo erstellen",
          "to": "/genera"
        }
      }
    },
    "aggiornato": "2026-10-25"
  },
  {
    "slug": "qr-code-recensioni-google",
    "pubblicato": "2026-10-23",
    "minuti": 5,
    "testi": {
      "it": {
        "titolo": "QR Code per le recensioni Google: come ottenerne di più",
        "descrizione": "Come creare un QR Code che apre direttamente le recensioni Google della tua attività, dove metterlo e come chiederle senza infrangere le regole di Google.",
        "domande": [
          {
            "question": "Dove trovo il link per le recensioni Google?",
            "answer": "Nel tuo Profilo dell’attività su Google, con il pulsante “Chiedi recensioni”: copia il link che ti propone e incollalo nel generatore."
          },
          {
            "question": "Posso offrire uno sconto a chi lascia una recensione?",
            "answer": "No: le regole di Google vietano di offrire premi in cambio di recensioni e possono portare alla loro rimozione."
          },
          {
            "question": "Il cliente deve avere un account Google?",
            "answer": "Sì, per pubblicare una recensione serve un account Google. Quasi tutti gli utenti Android e molti utenti iPhone ce l’hanno già."
          },
          {
            "question": "Dove conviene mettere il QR Code?",
            "answer": "Dove il cliente è appena stato contento: al tavolo a fine pasto, alla cassa, sullo scontrino, nel pacco o nelle email di ringraziamento."
          },
          {
            "question": "Posso vedere quante persone scansionano il codice?",
            "answer": "Sì, se il QR Code è dinamico: vedi le scansioni nel tempo. Le recensioni effettive le vedi nel tuo profilo Google."
          }
        ],
        "cta": {
          "titolo": "Più recensioni",
          "accento": "con un QR Code",
          "testo": "Incolla il link delle recensioni Google e scarica il codice pronto da stampare.",
          "label": "Crea il QR Code recensioni",
          "to": "/genera/recensioni"
        }
      },
      "en": {
        "titolo": "Google review QR Code: how to get more reviews",
        "descrizione": "How to create a QR Code that opens your business’s Google reviews directly, where to place it and how to ask for reviews without breaking Google’s rules.",
        "domande": [
          {
            "question": "Where do I find the Google review link?",
            "answer": "In your Google Business Profile, with the “Ask for reviews” button: copy the link it gives you and paste it into the generator."
          },
          {
            "question": "Can I offer a discount to people who leave a review?",
            "answer": "No: Google’s rules forbid offering rewards in exchange for reviews and this can lead to them being removed."
          },
          {
            "question": "Does the customer need a Google account?",
            "answer": "Yes, posting a review requires a Google account. Almost all Android users and many iPhone users already have one."
          },
          {
            "question": "Where is the best place for the QR Code?",
            "answer": "Where the customer has just been pleased: at the table after the meal, at the till, on the receipt, in the parcel or in thank-you emails."
          },
          {
            "question": "Can I see how many people scan the code?",
            "answer": "Yes, if the QR Code is dynamic: you see scans over time. The actual reviews are shown in your Google profile."
          }
        ],
        "cta": {
          "titolo": "More reviews",
          "accento": "with a QR Code",
          "testo": "Paste your Google review link and download a code ready to print.",
          "label": "Create the review QR Code",
          "to": "/genera/recensioni"
        }
      },
      "es": {
        "titolo": "Código QR para reseñas de Google: cómo conseguir más",
        "descrizione": "Cómo crear un código QR que abre directamente las reseñas de Google de tu negocio, dónde colocarlo y cómo pedirlas sin saltarse las normas de Google.",
        "domande": [
          {
            "question": "¿Dónde encuentro el enlace para reseñas de Google?",
            "answer": "En tu Perfil de Empresa en Google, con el botón “Pedir reseñas”: copia el enlace que te ofrece y pégalo en el generador."
          },
          {
            "question": "¿Puedo ofrecer un descuento a quien deje una reseña?",
            "answer": "No: las normas de Google prohíben ofrecer premios a cambio de reseñas y puede llevar a que se eliminen."
          },
          {
            "question": "¿El cliente necesita una cuenta de Google?",
            "answer": "Sí, para publicar una reseña hace falta una cuenta de Google. Casi todos los usuarios de Android y muchos de iPhone ya la tienen."
          },
          {
            "question": "¿Dónde conviene colocar el código QR?",
            "answer": "Donde el cliente acaba de quedar contento: en la mesa al final de la comida, en caja, en el ticket, en el paquete o en los correos de agradecimiento."
          },
          {
            "question": "¿Puedo ver cuántas personas escanean el código?",
            "answer": "Sí, si el código QR es dinámico: ves los escaneos a lo largo del tiempo. Las reseñas en sí las ves en tu perfil de Google."
          }
        ],
        "cta": {
          "titolo": "Más reseñas",
          "accento": "con un código QR",
          "testo": "Pega el enlace de reseñas de Google y descarga el código listo para imprimir.",
          "label": "Crear el código QR de reseñas",
          "to": "/genera/recensioni"
        }
      }
    }
  },
  {
    "slug": "statistiche-qr-code",
    "pubblicato": "2026-10-23",
    "minuti": 5,
    "testi": {
      "it": {
        "titolo": "Come sapere quante persone scansionano il tuo QR Code",
        "descrizione": "Come misurare le scansioni di un QR Code: perché serve un codice dinamico, cosa vedi nelle statistiche, come confrontare due posizioni e leggere i dati.",
        "domande": [
          {
            "question": "Posso vedere le scansioni di un QR Code statico?",
            "answer": "No: un codice statico porta direttamente alla destinazione e nessuno può contarle. Serve un QR Code dinamico."
          },
          {
            "question": "So chi ha scansionato il mio QR Code?",
            "answer": "No. Le statistiche sono anonime: vedi quante scansioni, quando, da quali paesi e città approssimativi e con quali dispositivi, non chi le ha fatte."
          },
          {
            "question": "Cosa sono le scansioni uniche?",
            "answer": "Una stima di quante persone diverse hanno scansionato il codice: chi lo inquadra più volte conta una volta sola."
          },
          {
            "question": "Posso esportare i dati?",
            "answer": "Sì, dalla sezione Statistiche puoi scaricare un file CSV da aprire in un foglio di calcolo."
          },
          {
            "question": "Per quanto tempo restano le statistiche?",
            "answer": "30 giorni con il piano Free, 90 con Starter e un anno con Pro."
          }
        ],
        "cta": {
          "titolo": "Misura il tuo",
          "accento": "QR Code",
          "testo": "Crea un QR Code dinamico e guarda le scansioni già il primo giorno.",
          "label": "Crea un QR Code dinamico",
          "to": "/genera/sito-web"
        }
      },
      "en": {
        "titolo": "How to see how many people scan your QR Code",
        "descrizione": "How to measure QR Code scans: why you need a dynamic code, what the statistics show, how to compare two locations and how to read the data.",
        "domande": [
          {
            "question": "Can I see the scans of a static QR Code?",
            "answer": "No: a static code leads straight to the destination and nobody can count them. You need a dynamic QR Code."
          },
          {
            "question": "Do I know who scanned my QR Code?",
            "answer": "No. Statistics are anonymous: you see how many scans, when, from which approximate countries and cities and with which devices, not who made them."
          },
          {
            "question": "What are unique scans?",
            "answer": "An estimate of how many different people scanned the code: someone who scans it several times counts once."
          },
          {
            "question": "Can I export the data?",
            "answer": "Yes, from the Statistics section you can download a CSV file to open in a spreadsheet."
          },
          {
            "question": "How long are statistics kept?",
            "answer": "30 days on the Free plan, 90 on Starter and one year on Pro."
          }
        ],
        "cta": {
          "titolo": "Measure your",
          "accento": "QR Code",
          "testo": "Create a dynamic QR Code and see the scans from day one.",
          "label": "Create a dynamic QR Code",
          "to": "/genera/sito-web"
        }
      },
      "es": {
        "titolo": "Cómo saber cuántas personas escanean tu código QR",
        "descrizione": "Cómo medir los escaneos de un código QR: por qué hace falta uno dinámico, qué muestran las estadísticas, cómo comparar dos ubicaciones y leer los datos.",
        "domande": [
          {
            "question": "¿Puedo ver los escaneos de un código QR estático?",
            "answer": "No: un código estático lleva directamente al destino y nadie puede contarlos. Hace falta un código QR dinámico."
          },
          {
            "question": "¿Sé quién ha escaneado mi código QR?",
            "answer": "No. Las estadísticas son anónimas: ves cuántos escaneos, cuándo, desde qué países y ciudades aproximados y con qué dispositivos, no quién los hizo."
          },
          {
            "question": "¿Qué son los escaneos únicos?",
            "answer": "Una estimación de cuántas personas distintas escanearon el código: quien lo escanea varias veces cuenta una sola."
          },
          {
            "question": "¿Puedo exportar los datos?",
            "answer": "Sí, desde la sección Estadísticas puedes descargar un archivo CSV para abrirlo en una hoja de cálculo."
          },
          {
            "question": "¿Cuánto tiempo se guardan las estadísticas?",
            "answer": "30 días con el plan Free, 90 con Starter y un año con Pro."
          }
        ],
        "cta": {
          "titolo": "Mide tu",
          "accento": "código QR",
          "testo": "Crea un código QR dinámico y mira los escaneos desde el primer día.",
          "label": "Crear un código QR dinámico",
          "to": "/genera/sito-web"
        }
      }
    }
  },
  {
    "slug": "stampare-qr-code",
    "pubblicato": "2026-10-23",
    "minuti": 5,
    "testi": {
      "it": {
        "titolo": "Come stampare un QR Code che si legge sempre",
        "descrizione": "Le regole per stampare un QR Code che si legge al primo colpo: dimensioni in base alla distanza, contrasto, margine, formato del file, materiali e prova.",
        "domande": [
          {
            "question": "Quanto deve essere grande un QR Code stampato?",
            "answer": "Almeno un decimo della distanza da cui si legge: 2 cm su un biglietto da visita, 3-4 cm su un tavolo, 8-10 cm su una locandina."
          },
          {
            "question": "Posso stampare un QR Code colorato?",
            "answer": "Sì, purché il codice sia scuro e lo sfondo chiaro, con un contrasto forte. Evita i codici chiari su fondo scuro."
          },
          {
            "question": "Che formato uso per la tipografia?",
            "answer": "SVG o PDF, che sono vettoriali e restano nitidi a qualsiasi dimensione. Il PNG va bene per il web e per stampe piccole."
          },
          {
            "question": "Perché il mio QR Code stampato non si legge?",
            "answer": "Le cause più comuni sono: troppo piccolo, poco contrasto, riflessi sulla carta lucida, margine bianco mancante o codice tagliato."
          },
          {
            "question": "Come provo il QR Code prima di stampare?",
            "answer": "Stampa un esemplare alla dimensione reale e leggilo con due telefoni diversi, alla distanza e con la luce del posto in cui starà."
          }
        ],
        "cta": {
          "titolo": "Crea un QR Code",
          "accento": "pronto da stampare",
          "testo": "Scarica il tuo codice in SVG o PDF e stampalo senza sorprese.",
          "label": "Crea il tuo QR Code",
          "to": "/genera"
        }
      },
      "en": {
        "titolo": "How to print a QR Code that always scans",
        "descrizione": "The rules for printing a QR Code that scans first time: size by distance, contrast, margin, file format, materials and a test before printing.",
        "domande": [
          {
            "question": "How big should a printed QR Code be?",
            "answer": "At least one tenth of the scanning distance: 2 cm on a business card, 3-4 cm on a table, 8-10 cm on a poster."
          },
          {
            "question": "Can I print a colored QR Code?",
            "answer": "Yes, as long as the code is dark and the background light, with strong contrast. Avoid light codes on dark backgrounds."
          },
          {
            "question": "Which format should I use for professional printing?",
            "answer": "SVG or PDF, which are vector formats and stay sharp at any size. PNG is fine for the web and small prints."
          },
          {
            "question": "Why does my printed QR Code not scan?",
            "answer": "The most common causes are: too small, low contrast, glare on glossy paper, a missing white margin or a code that was trimmed."
          },
          {
            "question": "How do I test the QR Code before printing?",
            "answer": "Print one sample at the real size and scan it with two different phones, at the distance and in the light of the place where it will be."
          }
        ],
        "cta": {
          "titolo": "Create a QR Code",
          "accento": "ready to print",
          "testo": "Download your code as SVG or PDF and print it without surprises.",
          "label": "Create your QR Code",
          "to": "/genera"
        }
      },
      "es": {
        "titolo": "Cómo imprimir un código QR que siempre se lea",
        "descrizione": "Las reglas para imprimir un código QR que se lea a la primera: tamaño según la distancia, contraste, margen, formato del archivo, materiales y prueba.",
        "domande": [
          {
            "question": "¿De qué tamaño debe ser un código QR impreso?",
            "answer": "Al menos una décima parte de la distancia de lectura: 2 cm en una tarjeta de visita, 3-4 cm en una mesa, 8-10 cm en un cartel."
          },
          {
            "question": "¿Puedo imprimir un código QR de colores?",
            "answer": "Sí, siempre que el código sea oscuro y el fondo claro, con un contraste fuerte. Evita códigos claros sobre fondo oscuro."
          },
          {
            "question": "¿Qué formato uso para la imprenta?",
            "answer": "SVG o PDF, que son vectoriales y se mantienen nítidos a cualquier tamaño. El PNG vale para la web y para impresiones pequeñas."
          },
          {
            "question": "¿Por qué no se lee mi código QR impreso?",
            "answer": "Las causas más comunes son: demasiado pequeño, poco contraste, reflejos en papel brillante, falta de margen blanco o un código cortado."
          },
          {
            "question": "¿Cómo pruebo el código QR antes de imprimir?",
            "answer": "Imprime un ejemplar al tamaño real y léelo con dos móviles distintos, a la distancia y con la luz del sitio donde estará."
          }
        ],
        "cta": {
          "titolo": "Crea un código QR",
          "accento": "listo para imprimir",
          "testo": "Descarga tu código en SVG o PDF e imprímelo sin sorpresas.",
          "label": "Crear tu código QR",
          "to": "/genera"
        }
      }
    }
  },
  {
    "slug": "qr-code-biglietto-da-visita",
    "pubblicato": "2026-10-23",
    "minuti": 5,
    "testi": {
      "it": {
        "titolo": "QR Code sul biglietto da visita: come creare una vCard",
        "descrizione": "Come creare un QR Code vCard per il biglietto da visita: statico o dinamico, quali dati inserire, dimensioni di stampa ed errori da evitare.",
        "domande": [
          {
            "question": "Serve un’app per salvare il contatto da un QR Code vCard?",
            "answer": "No. Gli iPhone e gli Android lo leggono con la fotocamera e propongono di salvare il contatto in rubrica."
          },
          {
            "question": "Posso cambiare il numero di telefono dopo aver stampato i biglietti?",
            "answer": "Solo con una vCard dinamica, che apre una pagina profilo aggiornabile. In una vCard statica i dati sono scritti nel disegno e non si cambiano."
          },
          {
            "question": "Quanto deve essere grande il QR Code su un biglietto da visita?",
            "answer": "Almeno 2 × 2 cm, con un margine bianco attorno, un buon contrasto e una carta opaca. Prova sempre una stampa prima dell’ordine."
          },
          {
            "question": "Chi può leggere i dati che metto nella vCard?",
            "answer": "In una vCard statica, chiunque scansioni il codice. Usa quindi recapiti professionali e non dati personali come l’indirizzo di casa."
          },
          {
            "question": "Posso vedere quante persone scansionano il mio biglietto?",
            "answer": "Con la vCard dinamica sì, dalla dashboard vedi le scansioni nel tempo. Con quella statica non è possibile contare nulla."
          }
        ],
        "cta": {
          "titolo": "Crea il tuo",
          "accento": "biglietto con QR Code",
          "testo": "Compila i tuoi dati, scarica il codice e mandalo in stampa insieme al biglietto.",
          "label": "Crea la tua vCard",
          "to": "/genera/vcard"
        }
      },
      "en": {
        "titolo": "QR Code on a business card: how to create a vCard",
        "descrizione": "How to create a vCard QR Code for your business card: static or dynamic, what data to include, print sizes and mistakes to avoid.",
        "domande": [
          {
            "question": "Do I need an app to save the contact from a vCard QR Code?",
            "answer": "No. iPhones and Android phones read it with the camera and offer to save the contact to the address book."
          },
          {
            "question": "Can I change my phone number after printing the cards?",
            "answer": "Only with a dynamic vCard, which opens a profile page you can update. In a static vCard the data is written inside the pattern and cannot be changed."
          },
          {
            "question": "How big should the QR Code be on a business card?",
            "answer": "At least 2 × 2 cm, with a white margin around it, good contrast and matte paper. Always test a printed sample before ordering."
          },
          {
            "question": "Who can read the data I put in the vCard?",
            "answer": "In a static vCard, anyone who scans the code. So use professional contact details and not personal data such as your home address."
          },
          {
            "question": "Can I see how many people scan my card?",
            "answer": "With the dynamic vCard, yes: from the dashboard you see scans over time. With the static one nothing can be counted."
          }
        ],
        "cta": {
          "titolo": "Create your",
          "accento": "business card QR Code",
          "testo": "Fill in your details, download the code and send it to print with your card.",
          "label": "Create your vCard",
          "to": "/genera/vcard"
        }
      },
      "es": {
        "titolo": "Código QR en la tarjeta de visita: cómo crear una vCard",
        "descrizione": "Cómo crear un código QR vCard para la tarjeta de visita: estático o dinámico, qué datos incluir, tamaños de impresión y errores que evitar.",
        "domande": [
          {
            "question": "¿Hace falta una app para guardar el contacto desde un código QR vCard?",
            "answer": "No. Los iPhone y los Android lo leen con la cámara y proponen guardar el contacto en la agenda."
          },
          {
            "question": "¿Puedo cambiar el número de teléfono después de imprimir las tarjetas?",
            "answer": "Solo con una vCard dinámica, que abre una página de perfil actualizable. En una vCard estática los datos están escritos en el dibujo y no se pueden cambiar."
          },
          {
            "question": "¿De qué tamaño debe ser el código QR en una tarjeta de visita?",
            "answer": "Al menos 2 × 2 cm, con un margen blanco alrededor, buen contraste y papel mate. Prueba siempre una impresión antes de hacer el pedido."
          },
          {
            "question": "¿Quién puede leer los datos que pongo en la vCard?",
            "answer": "En una vCard estática, cualquiera que escanee el código. Usa por tanto datos de contacto profesionales y no datos personales como la dirección de casa."
          },
          {
            "question": "¿Puedo ver cuántas personas escanean mi tarjeta?",
            "answer": "Con la vCard dinámica sí: desde el panel ves los escaneos a lo largo del tiempo. Con la estática no se puede contar nada."
          }
        ],
        "cta": {
          "titolo": "Crea tu",
          "accento": "tarjeta con código QR",
          "testo": "Rellena tus datos, descarga el código y mándalo a imprimir con la tarjeta.",
          "label": "Crear tu vCard",
          "to": "/genera/vcard"
        }
      }
    }
  },
  {
    "slug": "qr-code-wifi",
    "pubblicato": "2026-10-23",
    "minuti": 5,
    "testi": {
      "it": {
        "titolo": "Come creare un QR Code per il Wi-Fi, con il cartello da stampare",
        "descrizione": "Come creare un QR Code per il Wi-Fi che collega gli ospiti con un’inquadratura: impostazioni giuste, cartello da stampare, sicurezza ed errori da evitare.",
        "domande": [
          {
            "question": "Serve un’app per collegarsi con il QR Code del Wi-Fi?",
            "answer": "No. Gli iPhone e la maggior parte degli Android recenti lo leggono con la fotocamera: compare la proposta di collegarsi alla rete e basta un tocco. Sui computer non funziona."
          },
          {
            "question": "Posso cambiare la password senza stampare un nuovo QR Code?",
            "answer": "No: il QR Code del Wi-Fi è statico, la password è scritta dentro il disegno. Se la cambi devi creare un nuovo codice e sostituire quelli stampati."
          },
          {
            "question": "Chi inquadra il QR Code può vedere la password?",
            "answer": "Il telefono si collega senza mostrarla, ma la password è contenuta nel codice e chi lo decodifica può leggerla. Usa una rete ospiti separata da quella principale."
          },
          {
            "question": "Funziona con le reti nascoste?",
            "answer": "Sì, basta indicare nel generatore che la rete è nascosta. Se non lo fai, il telefono non riesce a trovarla."
          },
          {
            "question": "Che dimensione deve avere sul tavolo?",
            "answer": "Almeno 4 × 4 cm, con un margine bianco attorno e un buon contrasto tra codice e sfondo. Su locandine e cartelli appesi usa 8 cm o più."
          }
        ],
        "cta": {
          "titolo": "Crea il tuo",
          "accento": "QR Code Wi-Fi",
          "testo": "Inserisci rete e password, scaricalo e stampalo: ci vogliono pochi minuti.",
          "label": "Crea il QR Code Wi-Fi",
          "to": "/genera/wifi"
        }
      },
      "en": {
        "titolo": "How to create a Wi-Fi QR Code, with a printable sign",
        "descrizione": "How to create a Wi-Fi QR Code that connects guests with one scan: the right settings, a printable sign, security tips and mistakes to avoid.",
        "domande": [
          {
            "question": "Do I need an app to connect with a Wi-Fi QR Code?",
            "answer": "No. iPhones and most recent Android phones read it with the camera: a prompt to join the network appears and one tap is enough. It does not work on computers."
          },
          {
            "question": "Can I change the password without printing a new QR Code?",
            "answer": "No: the Wi-Fi QR Code is static, the password is written inside the pattern. If you change it you need to create a new code and replace the printed ones."
          },
          {
            "question": "Can whoever scans the QR Code see the password?",
            "answer": "The phone connects without showing it, but the password is contained in the code and anyone who decodes it can read it. Use a guest network separate from your main one."
          },
          {
            "question": "Does it work with hidden networks?",
            "answer": "Yes, just tell the generator that the network is hidden. If you do not, the phone cannot find it."
          },
          {
            "question": "How big should it be on a table?",
            "answer": "At least 4 × 4 cm, with a white margin around it and good contrast between code and background. On posters and hanging signs use 8 cm or more."
          }
        ],
        "cta": {
          "titolo": "Create your",
          "accento": "Wi-Fi QR Code",
          "testo": "Enter network and password, download it and print it: it takes a few minutes.",
          "label": "Create the Wi-Fi QR Code",
          "to": "/genera/wifi"
        }
      },
      "es": {
        "titolo": "Cómo crear un código QR de Wi-Fi y el cartel para imprimir",
        "descrizione": "Cómo crear un código QR de Wi-Fi que conecta a tus invitados con un escaneo: ajustes correctos, cartel para imprimir, seguridad y errores que evitar.",
        "domande": [
          {
            "question": "¿Hace falta una app para conectarse con el código QR del Wi-Fi?",
            "answer": "No. Los iPhone y la mayoría de los Android recientes lo leen con la cámara: aparece la propuesta de conectarse a la red y basta un toque. En ordenadores no funciona."
          },
          {
            "question": "¿Puedo cambiar la contraseña sin imprimir un código QR nuevo?",
            "answer": "No: el código QR del Wi-Fi es estático, la contraseña está escrita dentro del dibujo. Si la cambias, tienes que crear un código nuevo y sustituir los impresos."
          },
          {
            "question": "¿Quien escanea el código QR puede ver la contraseña?",
            "answer": "El móvil se conecta sin mostrarla, pero la contraseña está contenida en el código y quien lo decodifique puede leerla. Usa una red de invitados separada de la principal."
          },
          {
            "question": "¿Funciona con redes ocultas?",
            "answer": "Sí, basta indicar en el generador que la red está oculta. Si no lo haces, el móvil no la encuentra."
          },
          {
            "question": "¿De qué tamaño debe ser en una mesa?",
            "answer": "Al menos 4 × 4 cm, con un margen blanco alrededor y buen contraste entre el código y el fondo. En carteles y rótulos colgados, usa 8 cm o más."
          }
        ],
        "cta": {
          "titolo": "Crea tu",
          "accento": "código QR de Wi-Fi",
          "testo": "Introduce red y contraseña, descárgalo e imprímelo: lleva pocos minutos.",
          "label": "Crear el código QR de Wi-Fi",
          "to": "/genera/wifi"
        }
      }
    }
  },
  {
    "slug": "qr-code-statico-o-dinamico",
    "pubblicato": "2026-10-23",
    "minuti": 5,
    "testi": {
      "it": {
        "titolo": "QR Code statico o dinamico: cosa cambia e quale scegliere",
        "descrizione": "Differenza tra QR Code statico e dinamico, in modo semplice: cosa si modifica dopo la stampa, come si contano le scansioni e quale scegliere.",
        "domande": [
          {
            "question": "Posso trasformare un QR Code statico in dinamico?",
            "answer": "No: il contenuto di uno statico è scritto dentro il disegno e non si cambia. Devi creare un nuovo QR Code dinamico e sostituire quello stampato."
          },
          {
            "question": "Un QR Code dinamico smette di funzionare?",
            "answer": "Funziona finché l’account e il piano che lo include sono attivi. Sul piano Free un QR dinamico resta attivo 6 mesi; con Starter e Pro non scade. Se un piano a pagamento scade, il codice va in pausa, non viene cancellato, e torna attivo quando riattivi il piano."
          },
          {
            "question": "Come faccio a vedere quante persone scansionano il mio QR Code?",
            "answer": "Solo con un QR Code dinamico: dalla dashboard vedi le scansioni nel tempo, i paesi, i dispositivi e gli orari. Uno statico non permette di contare nulla."
          },
          {
            "question": "Quale scelgo per il Wi-Fi di casa?",
            "answer": "Uno statico va benissimo: la password non cambia spesso e non serve contare le scansioni. Se la cambi, ristampi il foglio."
          },
          {
            "question": "Il QR Code dinamico si legge peggio?",
            "answer": "Al contrario: contiene solo un indirizzo breve, quindi il disegno è più semplice e si legge meglio di uno statico con un indirizzo lungo."
          }
        ],
        "cta": {
          "titolo": "Crea il tuo QR Code",
          "accento": "dinamico",
          "testo": "Cambi la destinazione quando vuoi e vedi le scansioni, senza ristampare.",
          "label": "Crea un QR Code dinamico",
          "to": "/genera/sito-web"
        }
      },
      "en": {
        "titolo": "Static vs dynamic QR Codes: what’s the difference?",
        "descrizione": "The difference between static and dynamic QR Codes, simply explained: what you can edit after printing, how scans are counted and which one to choose.",
        "domande": [
          {
            "question": "Can I turn a static QR Code into a dynamic one?",
            "answer": "No: the content of a static code is written inside the pattern and cannot be changed. You need to create a new dynamic QR Code and replace the printed one."
          },
          {
            "question": "Does a dynamic QR Code stop working?",
            "answer": "It works as long as the account and the plan that includes it are active. On the Free plan a dynamic QR stays active for 6 months; on Starter and Pro it does not expire. If a paid plan expires, the code is paused, not deleted, and comes back when you reactivate the plan."
          },
          {
            "question": "How can I see how many people scan my QR Code?",
            "answer": "Only with a dynamic QR Code: from the dashboard you see scans over time, countries, devices and times of day. A static one cannot count anything."
          },
          {
            "question": "Which one should I choose for my home Wi-Fi?",
            "answer": "A static one is perfect: the password rarely changes and you do not need to count scans. If you change it, you reprint the sheet."
          },
          {
            "question": "Is a dynamic QR Code harder to scan?",
            "answer": "The opposite: it only contains a short address, so the pattern is simpler and easier to read than a static code with a long address."
          }
        ],
        "cta": {
          "titolo": "Create your",
          "accento": "dynamic QR Code",
          "testo": "Change the destination whenever you want and see the scans, without reprinting.",
          "label": "Create a dynamic QR Code",
          "to": "/genera/sito-web"
        }
      },
      "es": {
        "titolo": "Código QR estático o dinámico: diferencias y cuál elegir",
        "descrizione": "La diferencia entre código QR estático y dinámico, explicada fácil: qué se puede cambiar tras imprimir, cómo se cuentan los escaneos y cuál elegir.",
        "domande": [
          {
            "question": "¿Puedo convertir un código QR estático en dinámico?",
            "answer": "No: el contenido de uno estático está escrito dentro del dibujo y no se puede cambiar. Tienes que crear un código QR dinámico nuevo y sustituir el impreso."
          },
          {
            "question": "¿Un código QR dinámico deja de funcionar?",
            "answer": "Funciona mientras la cuenta y el plan que lo incluye estén activos. En el plan Free un QR dinámico está activo 6 meses; con Starter y Pro no caduca. Si un plan de pago caduca, el código se pone en pausa, no se borra, y vuelve cuando reactivas el plan."
          },
          {
            "question": "¿Cómo veo cuántas personas escanean mi código QR?",
            "answer": "Solo con un código QR dinámico: desde el panel ves los escaneos a lo largo del tiempo, los países, los dispositivos y las horas. Uno estático no puede contar nada."
          },
          {
            "question": "¿Cuál elijo para el Wi-Fi de casa?",
            "answer": "Uno estático va perfecto: la contraseña cambia poco y no hace falta contar escaneos. Si la cambias, vuelves a imprimir la hoja."
          },
          {
            "question": "¿El código QR dinámico se lee peor?",
            "answer": "Al contrario: solo contiene una dirección corta, así que el dibujo es más sencillo y se lee mejor que un estático con una dirección larga."
          }
        ],
        "cta": {
          "titolo": "Crea tu código QR",
          "accento": "dinámico",
          "testo": "Cambia el destino cuando quieras y mira los escaneos, sin volver a imprimir.",
          "label": "Crear un código QR dinámico",
          "to": "/genera/sito-web"
        }
      },
      "fr": {
        "titolo": "QR code statique ou dynamique : la différence",
        "descrizione": "QR code statique ou dynamique, expliqué simplement : ce que l’on peut modifier après impression, comment les scans sont comptés et lequel choisir.",
        "domande": [
          {
            "question": "Puis-je transformer un QR code statique en dynamique ?",
            "answer": "Non : le contenu d’un code statique est écrit dans le motif et ne se modifie pas. Il faut créer un nouveau QR code dynamique et remplacer celui qui est imprimé."
          },
          {
            "question": "Un QR code dynamique cesse-t-il de fonctionner ?",
            "answer": "Il fonctionne tant que le compte et l’offre qui l’inclut sont actifs. Avec l’offre Free, un QR dynamique reste actif 6 mois ; avec Starter et Pro, il n’expire pas. Si une offre payante expire, le code est mis en pause, pas supprimé, et revient quand vous réactivez l’offre."
          },
          {
            "question": "Comment savoir combien de personnes scannent mon QR code ?",
            "answer": "Uniquement avec un QR code dynamique : le tableau de bord montre les scans dans le temps, les pays, les appareils et les heures. Un code statique ne compte rien."
          },
          {
            "question": "Lequel choisir pour le WiFi de la maison ?",
            "answer": "Un statique convient parfaitement : le mot de passe change rarement et vous n’avez pas besoin de compter les scans. Si vous le changez, vous réimprimez la feuille."
          },
          {
            "question": "Un QR code dynamique est-il plus difficile à scanner ?",
            "answer": "C’est l’inverse : il ne contient qu’une adresse courte, le motif est donc plus simple et plus facile à lire qu’un code statique avec une longue adresse."
          }
        ],
        "cta": {
          "titolo": "Créez votre",
          "accento": "QR code dynamique",
          "testo": "Changez la destination quand vous voulez et suivez les scans, sans réimprimer.",
          "label": "Créer un QR code dynamique",
          "to": "/genera/sito-web"
        }
      },
      "de": {
        "titolo": "Statischer oder dynamischer QR-Code: der Unterschied",
        "descrizione": "Der Unterschied zwischen statischem und dynamischem QR-Code, einfach erklärt: was du nach dem Druck ändern kannst, wie Scans gezählt werden, was passt.",
        "domande": [
          {
            "question": "Kann ich einen statischen QR-Code in einen dynamischen umwandeln?",
            "answer": "Nein: Der Inhalt eines statischen Codes steht im Muster und lässt sich nicht ändern. Du musst einen neuen dynamischen QR-Code erstellen und den gedruckten ersetzen."
          },
          {
            "question": "Hört ein dynamischer QR-Code auf zu funktionieren?",
            "answer": "Er funktioniert, solange das Konto und der Tarif, der ihn enthält, aktiv sind. Im Free-Tarif bleibt ein dynamischer QR 6 Monate aktiv, mit Starter und Pro läuft er nicht ab. Läuft ein bezahlter Tarif aus, wird der Code pausiert, nicht gelöscht, und kommt zurück, sobald du den Tarif reaktivierst."
          },
          {
            "question": "Wie sehe ich, wie viele Leute meinen QR-Code scannen?",
            "answer": "Nur mit einem dynamischen QR-Code: Im Dashboard siehst du Scans im Zeitverlauf, Länder, Geräte und Uhrzeiten. Ein statischer zählt nichts."
          },
          {
            "question": "Welchen nehme ich für das WLAN zu Hause?",
            "answer": "Ein statischer passt perfekt: Das Passwort ändert sich selten und du musst keine Scans zählen. Änderst du es, druckst du das Blatt neu."
          },
          {
            "question": "Ist ein dynamischer QR-Code schwerer zu scannen?",
            "answer": "Im Gegenteil: Er enthält nur eine kurze Adresse, das Muster ist also einfacher und leichter lesbar als ein statischer Code mit langer Adresse."
          }
        ],
        "cta": {
          "titolo": "Erstelle deinen",
          "accento": "dynamischen QR-Code",
          "testo": "Ändere das Ziel, wann du willst, und sieh dir die Scans an, ohne neu zu drucken.",
          "label": "Dynamischen QR-Code erstellen",
          "to": "/genera/sito-web"
        }
      }
    },
    "aggiornato": "2026-10-25"
  },
  {
    "slug": "menu-qr-code-ristorante",
    "pubblicato": "2026-10-21",
    "minuti": 6,
    "testi": {
      "it": {
        "titolo": "Come creare un menu con QR Code per il tuo ristorante",
        "descrizione": "Guida passo passo per creare il menu digitale del tuo locale con un QR Code: dal menu cartaceo al codice pronto da stampare, in circa 20 minuti.",
        "domande": [
          {
            "question": "I clienti devono scaricare un’app per vedere il menu?",
            "answer": "No. Basta aprire la fotocamera del telefono e inquadrare il QR Code: il menu si apre nel browser, senza installare nulla."
          },
          {
            "question": "Posso cambiare piatti e prezzi senza ristampare il QR Code?",
            "answer": "Sì, se il QR Code è dinamico, come quello del menu di DenQr. Modifichi il menu dal telefono o dal computer e il codice già stampato mostra subito la versione aggiornata."
          },
          {
            "question": "Posso avere il menu in più lingue?",
            "answer": "Sì. Puoi aggiungere le traduzioni e chi apre il menu sceglie la lingua che preferisce, con lo stesso QR Code. Controlla sempre il risultato prima di pubblicare."
          },
          {
            "question": "Quanto deve essere grande il QR Code sul tavolo?",
            "answer": "Almeno 4 × 4 cm, con un margine bianco attorno e un buon contrasto tra codice e sfondo. Su vetrine e locandine usa almeno 8 cm."
          },
          {
            "question": "Che cosa succede al QR Code se il piano scade?",
            "answer": "Il QR Code dinamico viene messo in pausa, non cancellato, e torna attivo quando riattivi il piano."
          }
        ],
        "cta": {
          "titolo": "Crea il tuo menu",
          "accento": "con QR Code",
          "testo": "Parti dal modello pronto e hai il codice da stampare in pochi minuti.",
          "label": "Crea il menu digitale",
          "to": "/genera/menu"
        }
      },
      "en": {
        "titolo": "How to create a QR Code menu for your restaurant",
        "descrizione": "Step-by-step guide to creating your venue’s digital menu with a QR Code: from the paper menu to a code ready to print, in about 20 minutes.",
        "domande": [
          {
            "question": "Do customers need to download an app to see the menu?",
            "answer": "No. They just open the phone camera and point it at the QR Code: the menu opens in the browser, with nothing to install."
          },
          {
            "question": "Can I change dishes and prices without reprinting the QR Code?",
            "answer": "Yes, if the QR Code is dynamic, like the DenQr menu one. You edit the menu from your phone or computer and the code already printed shows the updated version straight away."
          },
          {
            "question": "Can I offer the menu in more than one language?",
            "answer": "Yes. You can add translations and whoever opens the menu picks the language they prefer, with the same QR Code. Always check the result before publishing."
          },
          {
            "question": "How big should the QR Code be on the table?",
            "answer": "At least 4 × 4 cm, with a white margin around it and good contrast between code and background. On windows and posters use at least 8 cm."
          },
          {
            "question": "What happens to the QR Code if the plan expires?",
            "answer": "The dynamic QR Code is paused, not deleted, and becomes active again when you reactivate the plan."
          }
        ],
        "cta": {
          "titolo": "Create your menu",
          "accento": "with a QR Code",
          "testo": "Start from the ready-made template and have your code ready to print in a few minutes.",
          "label": "Create the digital menu",
          "to": "/genera/menu"
        }
      },
      "es": {
        "titolo": "Cómo crear un menú con código QR para tu restaurante",
        "descrizione": "Guía paso a paso para crear el menú digital de tu local con un código QR: del menú en papel al código listo para imprimir, en unos 20 minutos.",
        "domande": [
          {
            "question": "¿Los clientes tienen que descargar una app para ver el menú?",
            "answer": "No. Basta con abrir la cámara del móvil y apuntar al código QR: el menú se abre en el navegador, sin instalar nada."
          },
          {
            "question": "¿Puedo cambiar platos y precios sin volver a imprimir el código QR?",
            "answer": "Sí, si el código QR es dinámico, como el del menú de DenQr. Editas el menú desde el móvil o el ordenador y el código ya impreso muestra enseguida la versión actualizada."
          },
          {
            "question": "¿Puedo tener el menú en varios idiomas?",
            "answer": "Sí. Puedes añadir traducciones y quien abre el menú elige el idioma que prefiera, con el mismo código QR. Revisa siempre el resultado antes de publicar."
          },
          {
            "question": "¿De qué tamaño debe ser el código QR en la mesa?",
            "answer": "Al menos 4 × 4 cm, con un margen blanco alrededor y buen contraste entre el código y el fondo. En escaparates y carteles, usa 8 cm o más."
          },
          {
            "question": "¿Qué pasa con el código QR si el plan caduca?",
            "answer": "El código QR dinámico se pone en pausa, no se borra, y vuelve a estar activo cuando reactivas el plan."
          }
        ],
        "cta": {
          "titolo": "Crea tu menú",
          "accento": "con código QR",
          "testo": "Parte de la plantilla lista y tendrás el código para imprimir en pocos minutos.",
          "label": "Crear el menú digital",
          "to": "/genera/menu"
        }
      }
    }
  }
];
