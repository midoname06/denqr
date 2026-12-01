import type { DatiGuida } from './tipi';

/**
 * Dati delle guide di Risorse (titoli, descrizioni, domande, invito finale)
 * in it, en, es, fr, de e pt: ogni guida deve esistere in tutte e sei.
 * Solo dati semplici: li importa anche la pagina Risorse (client). I testi
 * degli articoli sono in `corpo/`.
 */
export const DATI_GUIDE: DatiGuida[] = [
  {
    "slug": "qr-code-video",
    "pubblicato": "2026-11-06",
    "minuti": 4,
    "testi": {
      "it": {
        "titolo": "QR Code per video: come crearne uno che parte subito",
        "descrizione": "Come creare un QR Code che apre un video di YouTube, Vimeo o un file MP4: i passi, dove usarlo, come preparare il video e gli errori da evitare.",
        "domande": [
          {
            "question": "Si può mettere un video dentro un QR Code?",
            "answer": "No: il QR Code contiene solo un indirizzo breve che apre la pagina del video. Per questo il QR Video è dinamico e puoi cambiare il video anche dopo averlo stampato."
          },
          {
            "question": "Funziona con i video di YouTube?",
            "answer": "Sì: incolli il link del video e la pagina del QR lo mostra pronto da avviare. Il video deve essere pubblico o non in elenco, non privato."
          },
          {
            "question": "Il video può partire da solo?",
            "answer": "Sì, se attivi l’avvio automatico. Parte senza audio, perché i telefoni bloccano il suono automatico: chi guarda lo attiva con un tocco."
          },
          {
            "question": "Posso cambiare il video dopo aver stampato il QR?",
            "answer": "Sì: dalla dashboard sostituisci il link e il codice già stampato apre subito il video nuovo."
          }
        ],
        "cta": {
          "titolo": "Crea il tuo",
          "accento": "QR Code per video",
          "testo": "Incolla il link del video, scegli colori e logo e scarica il codice gratis.",
          "label": "Crea il QR del video",
          "to": "/genera/video"
        }
      },
      "en": {
        "titolo": "Video QR Code: how to make one that plays first time",
        "descrizione": "How to create a QR Code that opens a YouTube or Vimeo video or an MP4 file: the steps, where to use it, video tips and mistakes to avoid.",
        "domande": [
          {
            "question": "Can you put a video inside a QR Code?",
            "answer": "No: the QR Code only holds a short address that opens the video page. That’s why the Video QR is dynamic and you can change the video even after printing."
          },
          {
            "question": "Does it work with YouTube videos?",
            "answer": "Yes: paste the video link and the QR page shows it ready to play. The video must be public or unlisted, not private."
          },
          {
            "question": "Can the video play on its own?",
            "answer": "Yes, if you turn on autoplay. It starts muted, because phones block automatic sound: viewers turn it on with a tap."
          },
          {
            "question": "Can I change the video after printing the QR?",
            "answer": "Yes: replace the link from the dashboard and the printed code opens the new video straight away."
          }
        ],
        "cta": {
          "titolo": "Create your",
          "accento": "video QR Code",
          "testo": "Paste the video link, choose colours and logo and download the code for free.",
          "label": "Create the video QR",
          "to": "/genera/video"
        }
      },
      "es": {
        "titolo": "Código QR para vídeo: cómo crearlo paso a paso",
        "descrizione": "Cómo crear un código QR que abre un vídeo de YouTube, Vimeo o un MP4: los pasos, dónde usarlo, cómo preparar el vídeo y los errores que evitar.",
        "domande": [
          {
            "question": "¿Se puede meter un vídeo dentro de un código QR?",
            "answer": "No: el código QR solo contiene una dirección corta que abre la página del vídeo. Por eso el QR Vídeo es dinámico y puedes cambiar el vídeo incluso después de imprimirlo."
          },
          {
            "question": "¿Funciona con vídeos de YouTube?",
            "answer": "Sí: pegas el enlace del vídeo y la página del QR lo muestra listo para reproducir. El vídeo tiene que ser público u oculto, no privado."
          },
          {
            "question": "¿El vídeo puede empezar solo?",
            "answer": "Sí, si activas la reproducción automática. Empieza sin sonido, porque los móviles bloquean el audio automático: quien lo ve lo activa con un toque."
          },
          {
            "question": "¿Puedo cambiar el vídeo después de imprimir el QR?",
            "answer": "Sí: desde el panel sustituyes el enlace y el código ya impreso abre enseguida el vídeo nuevo."
          }
        ],
        "cta": {
          "titolo": "Crea tu",
          "accento": "código QR para vídeo",
          "testo": "Pega el enlace del vídeo, elige colores y logotipo y descarga el código gratis.",
          "label": "Crear el QR del vídeo",
          "to": "/genera/video"
        }
      },
      "fr": {
        "titolo": "QR code vidéo : comment le créer pas à pas",
        "descrizione": "Créer un QR code qui ouvre une vidéo YouTube, Vimeo ou un fichier MP4 : les étapes, où l’utiliser, préparer la vidéo et les erreurs à éviter.",
        "domande": [
          {
            "question": "Peut-on mettre une vidéo dans un QR code ?",
            "answer": "Non : le QR code ne contient qu’une adresse courte qui ouvre la page de la vidéo. C’est pour cela que le QR Vidéo est dynamique et que vous pouvez changer la vidéo même après l’impression."
          },
          {
            "question": "Est-ce que ça marche avec les vidéos YouTube ?",
            "answer": "Oui : vous collez le lien de la vidéo et la page du QR l’affiche prête à être lancée. La vidéo doit être publique ou non répertoriée, pas privée."
          },
          {
            "question": "La vidéo peut-elle démarrer toute seule ?",
            "answer": "Oui, si vous activez la lecture automatique. Elle démarre sans le son, car les téléphones bloquent l’audio automatique : on l’active d’un toucher."
          },
          {
            "question": "Puis-je changer la vidéo après avoir imprimé le QR ?",
            "answer": "Oui : vous remplacez le lien depuis le tableau de bord et le code déjà imprimé ouvre aussitôt la nouvelle vidéo."
          }
        ],
        "cta": {
          "titolo": "Créez votre",
          "accento": "QR code vidéo",
          "testo": "Collez le lien de la vidéo, choisissez couleurs et logo et téléchargez le code gratuitement.",
          "label": "Créer le QR de la vidéo",
          "to": "/genera/video"
        }
      },
      "de": {
        "titolo": "QR-Code für Videos: So startet er beim ersten Scan",
        "descrizione": "So erstellst du einen QR-Code, der ein Video von YouTube, Vimeo oder eine MP4-Datei öffnet: Schritte, Einsatzideen, Tipps und häufige Fehler.",
        "domande": [
          {
            "question": "Kann man ein Video in einen QR-Code packen?",
            "answer": "Nein: Der QR-Code enthält nur eine kurze Adresse, die die Seite des Videos öffnet. Deshalb ist der Video-QR dynamisch und du kannst das Video auch nach dem Druck austauschen."
          },
          {
            "question": "Funktioniert das mit YouTube-Videos?",
            "answer": "Ja: Du fügst den Link zum Video ein und die QR-Seite zeigt es abspielbereit an. Das Video muss öffentlich oder nicht gelistet sein, nicht privat."
          },
          {
            "question": "Kann das Video von selbst starten?",
            "answer": "Ja, wenn du die automatische Wiedergabe einschaltest. Es startet ohne Ton, weil Handys automatischen Ton blockieren: Man schaltet ihn mit einem Tippen ein."
          },
          {
            "question": "Kann ich das Video nach dem Druck des QR-Codes ändern?",
            "answer": "Ja: Du ersetzt den Link im Dashboard und der gedruckte Code öffnet sofort das neue Video."
          }
        ],
        "cta": {
          "titolo": "Erstelle deinen",
          "accento": "Video-QR-Code",
          "testo": "Füge den Link zum Video ein, wähle Farben und Logo und lade den Code kostenlos herunter.",
          "label": "Video-QR erstellen",
          "to": "/genera/video"
        }
      },
      "pt": {
        "titolo": "QR Code para vídeo: como criar passo a passo",
        "descrizione": "Como criar um QR Code que abre um vídeo do YouTube, do Vimeo ou um MP4: os passos, onde usar, como preparar o vídeo e os erros a evitar.",
        "domande": [
          {
            "question": "Dá para colocar um vídeo dentro de um QR Code?",
            "answer": "Não: o QR Code contém apenas um endereço curto que abre a página do vídeo. Por isso o QR Vídeo é dinâmico e você pode trocar o vídeo mesmo depois de imprimir."
          },
          {
            "question": "Funciona com vídeos do YouTube?",
            "answer": "Sim: você cola o link do vídeo e a página do QR o mostra pronto para tocar. O vídeo precisa ser público ou não listado, não privado."
          },
          {
            "question": "O vídeo pode começar sozinho?",
            "answer": "Sim, se você ativar a reprodução automática. Ele começa sem som, porque os celulares bloqueiam o áudio automático: quem assiste ativa com um toque."
          },
          {
            "question": "Posso trocar o vídeo depois de imprimir o QR?",
            "answer": "Sim: pelo painel você substitui o link e o código já impresso abre o vídeo novo na hora."
          }
        ],
        "cta": {
          "titolo": "Crie o seu",
          "accento": "QR Code para vídeo",
          "testo": "Cole o link do vídeo, escolha cores e logo e baixe o código grátis.",
          "label": "Criar o QR do vídeo",
          "to": "/genera/video"
        }
      }
    }
  },
  {
    "slug": "qr-code-rotondo",
    "pubblicato": "2026-10-31",
    "minuti": 3,
    "testi": {
      "it": {
        "titolo": "QR Code rotondo: come crearlo senza perdere leggibilità",
        "descrizione": "Come fare un QR Code tondo con moduli arrotondati, occhi circolari e cornice a cerchio, quali forme si leggono meglio e le regole per stamparlo.",
        "domande": [
          {
            "question": "Si può fare un QR Code completamente rotondo?",
            "answer": "No: il codice resta una griglia quadrata, che è ciò che il telefono legge. Si possono arrotondare moduli e angoli e mettere il codice dentro una cornice a cerchio."
          },
          {
            "question": "Un QR Code a puntini si legge?",
            "answer": "La fotocamera di molti telefoni lo legge, ma alcune app e lettori online fanno fatica con i moduli staccati. Se deve funzionare con chiunque, scegli moduli uniti come Standard o Floreale e occhi tondi."
          },
          {
            "question": "Posso ritagliare il QR Code a cerchio?",
            "answer": "No: tagliando gli angoli si perdono gli occhi e parte dei dati, e il codice smette di funzionare. Il cerchio va attorno al codice, con un margine libero."
          },
          {
            "question": "Quanto deve essere grande su un adesivo tondo?",
            "answer": "Il quadrato del codice deve misurare almeno 2 cm di lato, con spazio libero tra il codice e il bordo del cerchio."
          }
        ],
        "cta": {
          "titolo": "Crea il tuo",
          "accento": "QR Code rotondo",
          "testo": "Moduli morbidi, occhi a cerchio e cornice tonda: provalo e scaricalo gratis.",
          "label": "Crea un QR Code",
          "to": "/genera"
        }
      },
      "en": {
        "titolo": "Round QR Code: how to make one that still scans",
        "descrizione": "How to make a round QR Code with rounded modules, circular eyes and a circle frame, which shapes scan best and the rules for printing it.",
        "domande": [
          {
            "question": "Can a QR Code be completely round?",
            "answer": "No: the code stays a square grid, which is what the phone reads. You can round off the modules and corners and put the code inside a circle frame."
          },
          {
            "question": "Does a dotted QR Code scan?",
            "answer": "Many phone cameras read it, but some apps and online readers struggle with separated modules. If it has to work for everyone, choose connected modules like Standard or Floral and round eyes."
          },
          {
            "question": "Can I crop the QR Code into a circle?",
            "answer": "No: cutting the corners removes the eyes and part of the data, and the code stops working. The circle goes around the code, with a clear margin."
          },
          {
            "question": "How big should it be on a round sticker?",
            "answer": "The square of the code should be at least 2 cm (0.8 in) per side, with clear space between the code and the edge of the circle."
          }
        ],
        "cta": {
          "titolo": "Create your",
          "accento": "round QR Code",
          "testo": "Soft modules, circle eyes and a round frame: try it and download it for free.",
          "label": "Create a QR Code",
          "to": "/genera"
        }
      },
      "es": {
        "titolo": "Código QR redondo: cómo crearlo sin que deje de leerse",
        "descrizione": "Cómo hacer un código QR redondo con módulos redondeados, ojos circulares y marco en círculo, qué formas se leen mejor y las reglas para imprimirlo.",
        "domande": [
          {
            "question": "¿Se puede hacer un código QR completamente redondo?",
            "answer": "No: el código sigue siendo una cuadrícula, que es lo que lee el móvil. Se pueden redondear módulos y esquinas y poner el código dentro de un marco circular."
          },
          {
            "question": "¿Se lee un código QR de puntos?",
            "answer": "La cámara de muchos móviles lo lee, pero algunas apps y lectores online tienen problemas con los módulos separados. Si tiene que funcionar con cualquiera, elige módulos unidos como Estándar o Floral y ojos redondos."
          },
          {
            "question": "¿Puedo recortar el código QR en círculo?",
            "answer": "No: al cortar las esquinas se pierden los ojos y parte de los datos, y el código deja de funcionar. El círculo va alrededor del código, con un margen libre."
          },
          {
            "question": "¿Qué tamaño debe tener en una pegatina redonda?",
            "answer": "El cuadrado del código debe medir al menos 2 cm de lado, con espacio libre entre el código y el borde del círculo."
          }
        ],
        "cta": {
          "titolo": "Crea tu",
          "accento": "código QR redondo",
          "testo": "Módulos suaves, ojos en círculo y marco redondo: pruébalo y descárgalo gratis.",
          "label": "Crear un código QR",
          "to": "/genera"
        }
      },
      "fr": {
        "titolo": "QR code rond : comment le créer pour qu’il se scanne",
        "descrizione": "Créer un QR code rond avec modules arrondis, yeux circulaires et cadre en cercle : les formes qui se lisent le mieux et les règles d’impression.",
        "domande": [
          {
            "question": "Un QR code peut-il être entièrement rond ?",
            "answer": "Non : le code reste une grille carrée, c’est ce que lit le téléphone. Vous pouvez arrondir les modules et les coins et placer le code dans un cadre en cercle."
          },
          {
            "question": "Un QR code à points se scanne-t-il ?",
            "answer": "Beaucoup d’appareils photo de téléphone le lisent, mais certaines applications et certains lecteurs en ligne ont du mal avec les modules séparés. S’il doit fonctionner pour tous, choisissez des modules reliés comme Standard ou Floral et des yeux ronds."
          },
          {
            "question": "Puis-je découper le QR code en cercle ?",
            "answer": "Non : couper les coins supprime les yeux et une partie des données, et le code ne fonctionne plus. Le cercle va autour du code, avec une marge libre."
          },
          {
            "question": "Quelle taille sur un autocollant rond ?",
            "answer": "Le carré du code doit mesurer au moins 2 cm de côté, avec un espace libre entre le code et le bord du cercle."
          }
        ],
        "cta": {
          "titolo": "Créez votre",
          "accento": "QR code rond",
          "testo": "Modules doux, yeux en cercle et cadre rond : essayez et téléchargez-le gratuitement.",
          "label": "Créer un QR code",
          "to": "/genera"
        }
      },
      "de": {
        "titolo": "Runder QR-Code: so bleibt er gut scannbar",
        "descrizione": "Runder QR-Code mit abgerundeten Modulen, runden Augen und Kreisrahmen: welche Formen sich am besten lesen lassen und was beim Druck zählt.",
        "domande": [
          {
            "question": "Kann ein QR-Code ganz rund sein?",
            "answer": "Nein: Der Code bleibt ein quadratisches Raster, und das liest das Handy. Du kannst Module und Ecken abrunden und den Code in einen Kreisrahmen setzen."
          },
          {
            "question": "Lässt sich ein QR-Code aus Punkten scannen?",
            "answer": "Viele Handykameras lesen ihn, manche Apps und Online-Scanner haben aber Probleme mit getrennten Modulen. Muss er bei allen funktionieren, nimm verbundene Module wie Standard oder Floral und runde Augen."
          },
          {
            "question": "Darf ich den QR-Code kreisförmig zuschneiden?",
            "answer": "Nein: Wer die Ecken abschneidet, entfernt die Augen und einen Teil der Daten, und der Code funktioniert nicht mehr. Der Kreis gehört um den Code, mit freiem Rand."
          },
          {
            "question": "Wie groß sollte er auf einem runden Aufkleber sein?",
            "answer": "Das Quadrat des Codes sollte mindestens 2 cm Seitenlänge haben, mit freiem Platz zwischen Code und Kreisrand."
          }
        ],
        "cta": {
          "titolo": "Erstelle deinen",
          "accento": "runden QR-Code",
          "testo": "Weiche Module, runde Augen und ein Kreisrahmen: probier es aus und lade ihn kostenlos herunter.",
          "label": "QR-Code erstellen",
          "to": "/genera"
        }
      },
      "pt": {
        "titolo": "QR Code redondo: como criar sem perder a legibilidade",
        "descrizione": "Como fazer um QR Code redondo com módulos arredondados, olhos circulares e moldura em círculo, quais formas são lidas melhor e as regras para imprimir.",
        "domande": [
          {
            "question": "Dá para fazer um QR Code totalmente redondo?",
            "answer": "Não: o código continua sendo uma grade, que é o que o celular lê. Dá para arredondar módulos e cantos e colocar o código dentro de uma moldura circular."
          },
          {
            "question": "Um QR Code de pontos é lido?",
            "answer": "A câmera de muitos celulares lê, mas alguns aplicativos e leitores on-line têm dificuldade com módulos separados. Se precisa funcionar com qualquer um, escolha módulos unidos como Padrão ou Floral e olhos redondos."
          },
          {
            "question": "Posso recortar o QR Code em círculo?",
            "answer": "Não: ao cortar os cantos você perde os olhos e parte dos dados, e o código para de funcionar. O círculo fica em volta do código, com uma margem livre."
          },
          {
            "question": "Qual tamanho ele deve ter em um adesivo redondo?",
            "answer": "O quadrado do código deve medir pelo menos 2 cm de lado, com espaço livre entre o código e a borda do círculo."
          }
        ],
        "cta": {
          "titolo": "Crie o seu",
          "accento": "QR Code redondo",
          "testo": "Módulos suaves, olhos em círculo e moldura redonda: teste e baixe grátis.",
          "label": "Criar um QR Code",
          "to": "/genera"
        }
      }
    }
  },
  {
    "slug": "whatsapp-web-qr-code",
    "pubblicato": "2026-10-31",
    "minuti": 5,
    "testi": {
      "it": {
        "titolo": "QR Code di WhatsApp Web: come collegare il computer",
        "descrizione": "Come inquadrare il QR Code di WhatsApp Web da iPhone e Android, cosa fare se non si legge, quanto resta collegato e come evitare la truffa del QR.",
        "domande": [
          {
            "question": "Dove si trova il lettore QR di WhatsApp?",
            "answer": "In WhatsApp sul telefono: su Android tocca i tre puntini, su iPhone vai in Impostazioni; poi Dispositivi collegati e Collega un dispositivo. Si apre la fotocamera per inquadrare il codice."
          },
          {
            "question": "Come faccio a vedere il QR Code di WhatsApp sul PC?",
            "answer": "Apri web.whatsapp.com nel browser oppure l’app WhatsApp per Windows o Mac: il QR Code compare appena li apri. Se sei già collegato, esci dal menu di WhatsApp Web e il codice ricompare."
          },
          {
            "question": "Perché il QR Code di WhatsApp Web non si legge?",
            "answer": "Di solito il codice è scaduto (ricarica la pagina), lo schermo riflette o è troppo piccolo (ingrandisci la pagina), oppure l’app va aggiornata. Con 4 dispositivi già collegati bisogna scollegarne uno."
          },
          {
            "question": "Posso usare WhatsApp Web senza inquadrare il QR?",
            "answer": "Sì: nella schermata del QR c’è l’opzione per collegarsi con il numero di telefono; WhatsApp mostra un codice da inserire sul telefono."
          },
          {
            "question": "Quanto resta collegato WhatsApp Web?",
            "answer": "Resta collegato anche con il telefono spento, ma bisogna aprire WhatsApp sul telefono principale almeno ogni 14 giorni, altrimenti i dispositivi collegati vengono scollegati."
          },
          {
            "question": "È pericoloso inquadrare un QR di WhatsApp ricevuto da altri?",
            "answer": "Sì: chi ti manda il QR di WhatsApp Web può leggere tutte le tue chat se lo inquadri. Inquadra solo il codice che vedi sul tuo computer."
          },
          {
            "question": "Perché non compare il QR Code su WhatsApp Web?",
            "answer": "Di solito è colpa di un blocco pubblicità, di un’estensione, di un browser non aggiornato o di una rete che blocca WhatsApp (ufficio, scuola, VPN). Ricarica la pagina, prova in una finestra in incognito o con un altro browser."
          },
          {
            "question": "Come trovo il mio QR Code di WhatsApp per condividere il contatto?",
            "answer": "Su Android tocca i tre puntini → Impostazioni e l’icona del QR accanto al tuo nome; su iPhone vai in Impostazioni e tocca l’icona del QR. Chi lo inquadra può scriverti senza salvare il tuo numero."
          }
        ],
        "cta": {
          "titolo": "Vuoi che i clienti",
          "accento": "ti scrivano su WhatsApp?",
          "testo": "Crea un QR Code che apre una chat con il tuo numero e un messaggio già scritto.",
          "label": "Crea un QR WhatsApp",
          "to": "/genera/whatsapp"
        }
      },
      "en": {
        "titolo": "WhatsApp Web QR Code: how to link your computer",
        "descrizione": "How to scan the WhatsApp Web QR Code from iPhone and Android, what to do if it won’t scan, how long it stays linked and how to avoid the QR scam.",
        "domande": [
          {
            "question": "Where is the WhatsApp QR scanner?",
            "answer": "In WhatsApp on your phone: on Android tap the three dots, on iPhone go to Settings; then Linked devices and Link a device. The camera opens to scan the code."
          },
          {
            "question": "How do I get the WhatsApp QR Code on my PC?",
            "answer": "Open web.whatsapp.com in the browser or the WhatsApp app for Windows or Mac: the QR Code appears as soon as you open it. If you are already linked, log out from the WhatsApp Web menu and the code comes back."
          },
          {
            "question": "Why won’t the WhatsApp Web QR Code scan?",
            "answer": "Usually the code has expired (reload the page), the screen reflects or the code is too small (zoom in), or the app needs updating. With 4 devices already linked you need to unlink one."
          },
          {
            "question": "Can I use WhatsApp Web without scanning the QR?",
            "answer": "Yes: the QR screen also offers the option to link with your phone number; WhatsApp shows a code to enter on your phone."
          },
          {
            "question": "How long does WhatsApp Web stay linked?",
            "answer": "It stays linked even when the phone is off, but you need to open WhatsApp on your main phone at least every 14 days, otherwise linked devices are logged out."
          },
          {
            "question": "Is it dangerous to scan a WhatsApp QR someone sent me?",
            "answer": "Yes: whoever sends you a WhatsApp Web QR can read all your chats if you scan it. Only scan the code you see on your own computer."
          },
          {
            "question": "Why isn’t the QR Code showing on WhatsApp Web?",
            "answer": "It’s usually an ad blocker, a browser extension, an outdated browser or a network that blocks WhatsApp (office, school, VPN). Reload the page, try a private window or another browser."
          },
          {
            "question": "How do I find my own WhatsApp QR Code to share my contact?",
            "answer": "On Android tap the three dots → Settings and the QR icon next to your name; on iPhone go to Settings and tap the QR icon. Anyone who scans it can message you without saving your number."
          }
        ],
        "cta": {
          "titolo": "Want customers",
          "accento": "to message you on WhatsApp?",
          "testo": "Create a QR Code that opens a chat with your number and a pre-written message.",
          "label": "Create a WhatsApp QR",
          "to": "/genera/whatsapp"
        }
      },
      "es": {
        "titolo": "Abrir WhatsApp Web con código QR en la PC o computadora",
        "descrizione": "Cómo escanear el código QR de WhatsApp Web en la PC o computadora desde iPhone y Android, qué hacer si no se lee y cómo evitar la estafa del QR.",
        "domande": [
          {
            "question": "¿Dónde está el lector QR de WhatsApp?",
            "answer": "En WhatsApp en el móvil: en Android toca los tres puntos, en iPhone ve a Ajustes; luego Dispositivos vinculados y Vincular un dispositivo. Se abre la cámara para escanear el código."
          },
          {
            "question": "¿Cómo veo el código QR de WhatsApp en el PC?",
            "answer": "Abre web.whatsapp.com en el navegador o la app de WhatsApp para Windows o Mac: el código QR aparece nada más abrirlos. Si ya estás vinculado, cierra sesión desde el menú de WhatsApp Web y el código vuelve a aparecer."
          },
          {
            "question": "¿Por qué no se lee el código QR de WhatsApp Web?",
            "answer": "Normalmente el código ha caducado (recarga la página), la pantalla refleja o el código es muy pequeño (amplía la página), o hay que actualizar la app. Con 4 dispositivos ya vinculados hay que desvincular uno."
          },
          {
            "question": "¿Puedo usar WhatsApp Web sin escanear el QR?",
            "answer": "Sí: en la pantalla del QR está también la opción de vincular con el número de teléfono; WhatsApp muestra un código que se introduce en el móvil."
          },
          {
            "question": "¿Cuánto tiempo sigue vinculado WhatsApp Web?",
            "answer": "Sigue vinculado aunque el móvil esté apagado, pero hay que abrir WhatsApp en el móvil principal al menos cada 14 días; si no, los dispositivos vinculados se desconectan."
          },
          {
            "question": "¿Es peligroso escanear un QR de WhatsApp que me han enviado?",
            "answer": "Sí: quien te envía el QR de WhatsApp Web puede leer todos tus chats si lo escaneas. Escanea solo el código que ves en tu propio ordenador."
          },
          {
            "question": "¿Por qué no aparece el código QR en WhatsApp Web?",
            "answer": "Suele ser un bloqueador de anuncios, una extensión, un navegador sin actualizar o una red que bloquea WhatsApp (oficina, escuela, VPN). Recarga la página, prueba en una ventana de incógnito o con otro navegador."
          },
          {
            "question": "¿Cómo saco mi código QR de WhatsApp para compartir mi contacto?",
            "answer": "En Android toca los tres puntos → Ajustes y el icono del QR junto a tu nombre; en iPhone ve a Configuración y toca el icono del QR. Quien lo escanee podrá escribirte sin guardar tu número."
          }
        ],
        "cta": {
          "titolo": "¿Quieres que tus clientes",
          "accento": "te escriban por WhatsApp?",
          "testo": "Crea un código QR que abre un chat con tu número y un mensaje ya escrito.",
          "label": "Crear un QR de WhatsApp",
          "to": "/genera/whatsapp"
        }
      },
      "fr": {
        "titolo": "QR code WhatsApp Web : comment connecter l’ordinateur",
        "descrizione": "Scanner le QR code de WhatsApp Web sur iPhone et Android, que faire s’il ne se lit pas, combien de temps la connexion dure et comment éviter l’arnaque.",
        "domande": [
          {
            "question": "Où se trouve le lecteur de QR de WhatsApp ?",
            "answer": "Dans WhatsApp sur le téléphone : sur Android, touchez les trois points ; sur iPhone, allez dans Réglages ; puis Appareils connectés et Connecter un appareil. L’appareil photo s’ouvre pour scanner le code."
          },
          {
            "question": "Comment afficher le QR code de WhatsApp sur PC ?",
            "answer": "Ouvrez web.whatsapp.com dans le navigateur ou l’application WhatsApp pour Windows ou Mac : le QR code s’affiche dès l’ouverture. Si vous êtes déjà connecté, déconnectez-vous depuis le menu de WhatsApp Web et le code réapparaît."
          },
          {
            "question": "Pourquoi le QR code de WhatsApp Web ne se lit pas ?",
            "answer": "Le plus souvent, le code a expiré (rechargez la page), l’écran fait des reflets ou le code est trop petit (agrandissez), ou l’application doit être mise à jour. Avec déjà 4 appareils connectés, il faut en déconnecter un."
          },
          {
            "question": "Peut-on utiliser WhatsApp Web sans scanner le QR ?",
            "answer": "Oui : l’écran du QR propose aussi de se connecter avec le numéro de téléphone ; WhatsApp affiche un code à saisir sur le téléphone."
          },
          {
            "question": "Combien de temps WhatsApp Web reste connecté ?",
            "answer": "Il reste connecté même si le téléphone est éteint, mais il faut ouvrir WhatsApp sur le téléphone principal au moins tous les 14 jours, sinon les appareils connectés sont déconnectés."
          },
          {
            "question": "Est-il dangereux de scanner un QR WhatsApp reçu de quelqu’un ?",
            "answer": "Oui : la personne qui vous envoie un QR de WhatsApp Web peut lire toutes vos discussions si vous le scannez. Scannez seulement le code affiché sur votre propre ordinateur."
          },
          {
            "question": "Pourquoi le QR Code n’apparaît pas sur WhatsApp Web ?",
            "answer": "C’est souvent un bloqueur de publicités, une extension, un navigateur pas à jour ou un réseau qui bloque WhatsApp (bureau, école, VPN). Rechargez la page, essayez une fenêtre de navigation privée ou un autre navigateur."
          },
          {
            "question": "Comment trouver mon propre QR Code WhatsApp pour partager mon contact ?",
            "answer": "Sur Android, touchez les trois points → Paramètres puis l’icône QR à côté de votre nom ; sur iPhone, allez dans Réglages et touchez l’icône QR. Qui le scanne peut vous écrire sans enregistrer votre numéro."
          }
        ],
        "cta": {
          "titolo": "Vous voulez que vos clients",
          "accento": "vous écrivent sur WhatsApp ?",
          "testo": "Créez un QR code qui ouvre une discussion avec votre numéro et un message déjà écrit.",
          "label": "Créer un QR WhatsApp",
          "to": "/genera/whatsapp"
        }
      },
      "de": {
        "titolo": "QR-Code von WhatsApp Web: so verknüpfst du den Computer",
        "descrizione": "QR-Code von WhatsApp Web mit iPhone und Android scannen: was hilft, wenn er nicht gelesen wird, wie lange die Verknüpfung hält, wie du Betrug vermeidest.",
        "domande": [
          {
            "question": "Wo ist der QR-Scanner von WhatsApp?",
            "answer": "In WhatsApp auf dem Handy: unter Android auf die drei Punkte tippen, auf dem iPhone zu Einstellungen gehen; dann Verknüpfte Geräte und Gerät hinzufügen. Die Kamera öffnet sich zum Scannen."
          },
          {
            "question": "Wie bekomme ich den WhatsApp-QR-Code am PC?",
            "answer": "Öffne web.whatsapp.com im Browser oder die WhatsApp-App für Windows oder Mac: Der QR-Code erscheint sofort. Bist du schon verknüpft, melde dich im Menü von WhatsApp Web ab, dann erscheint der Code wieder."
          },
          {
            "question": "Warum wird der QR-Code von WhatsApp Web nicht gelesen?",
            "answer": "Meist ist der Code abgelaufen (Seite neu laden), der Bildschirm spiegelt oder der Code ist zu klein (vergrößern), oder die App braucht ein Update. Sind schon 4 Geräte verknüpft, musst du eines entfernen."
          },
          {
            "question": "Kann ich WhatsApp Web ohne QR-Code nutzen?",
            "answer": "Ja: Der QR-Bildschirm bietet auch die Verknüpfung mit der Telefonnummer an; WhatsApp zeigt einen Code, den du auf dem Handy eingibst."
          },
          {
            "question": "Wie lange bleibt WhatsApp Web verknüpft?",
            "answer": "Es bleibt verknüpft, auch wenn das Handy aus ist, aber du musst WhatsApp auf dem Haupthandy mindestens alle 14 Tage öffnen, sonst werden die verknüpften Geräte abgemeldet."
          },
          {
            "question": "Ist es gefährlich, einen zugeschickten WhatsApp-QR zu scannen?",
            "answer": "Ja: Wer dir einen QR von WhatsApp Web schickt, kann alle deine Chats lesen, wenn du ihn scannst. Scanne nur den Code auf deinem eigenen Computer."
          },
          {
            "question": "Warum wird bei WhatsApp Web kein QR-Code angezeigt?",
            "answer": "Meist liegt es an einem Werbeblocker, einer Browser-Erweiterung, einem veralteten Browser oder einem Netzwerk, das WhatsApp sperrt (Büro, Schule, VPN). Seite neu laden, ein privates Fenster oder einen anderen Browser ausprobieren."
          },
          {
            "question": "Wie finde ich meinen eigenen WhatsApp-QR-Code, um meinen Kontakt zu teilen?",
            "answer": "Unter Android auf die drei Punkte → Einstellungen und auf das QR-Symbol neben deinem Namen tippen; auf dem iPhone unter Einstellungen auf das QR-Symbol tippen. Wer ihn scannt, kann dir schreiben, ohne deine Nummer zu speichern."
          }
        ],
        "cta": {
          "titolo": "Sollen dir Kunden",
          "accento": "auf WhatsApp schreiben?",
          "testo": "Erstelle einen QR-Code, der einen Chat mit deiner Nummer und einer vorgeschriebenen Nachricht öffnet.",
          "label": "WhatsApp-QR erstellen",
          "to": "/genera/whatsapp"
        }
      },
      "pt": {
        "titolo": "QR Code do WhatsApp Web: como conectar o computador",
        "descrizione": "Como escanear o QR Code do WhatsApp Web no iPhone e no Android, o que fazer se não for lido, quanto tempo fica conectado e como evitar o golpe do QR.",
        "domande": [
          {
            "question": "Onde fica o leitor de QR do WhatsApp?",
            "answer": "No WhatsApp do celular: no Android toque nos três pontinhos, no iPhone vá em Configurações; depois Dispositivos conectados e Conectar dispositivo. A câmera abre para escanear o código."
          },
          {
            "question": "Como vejo o QR Code do WhatsApp no PC?",
            "answer": "Abra web.whatsapp.com no navegador ou o app do WhatsApp para Windows ou Mac: o QR Code aparece assim que você abre. Se já estiver conectado, saia pelo menu do WhatsApp Web e o código aparece de novo."
          },
          {
            "question": "Por que o QR Code do WhatsApp Web não é lido?",
            "answer": "Normalmente o código expirou (recarregue a página), a tela reflete ou o código está pequeno demais (amplie a página), ou é preciso atualizar o aplicativo. Com 4 dispositivos já conectados, é preciso desconectar um."
          },
          {
            "question": "Posso usar o WhatsApp Web sem escanear o QR?",
            "answer": "Sim: na tela do QR também existe a opção de conectar com o número de telefone; o WhatsApp mostra um código que você digita no celular."
          },
          {
            "question": "Por quanto tempo o WhatsApp Web fica conectado?",
            "answer": "Continua conectado mesmo com o celular desligado, mas é preciso abrir o WhatsApp no celular principal pelo menos a cada 14 dias; senão, os dispositivos conectados são desconectados."
          },
          {
            "question": "É perigoso escanear um QR do WhatsApp que me enviaram?",
            "answer": "Sim: quem envia o QR do WhatsApp Web pode ler todas as suas conversas se você o escanear. Escaneie só o código que você vê no seu próprio computador."
          },
          {
            "question": "Por que o QR Code não aparece no WhatsApp Web?",
            "answer": "Geralmente é um bloqueador de anúncios, uma extensão, um navegador desatualizado ou uma rede que bloqueia o WhatsApp (escritório, escola, VPN). Recarregue a página, tente uma janela anônima ou outro navegador."
          },
          {
            "question": "Como encontro meu próprio QR Code do WhatsApp para compartilhar o contato?",
            "answer": "No Android toque nos três pontos → Configurações e no ícone de QR ao lado do seu nome; no iPhone vá em Configurações e toque no ícone de QR. Quem escanear pode te mandar mensagem sem salvar seu número."
          }
        ],
        "cta": {
          "titolo": "Quer que os seus clientes",
          "accento": "falem com você no WhatsApp?",
          "testo": "Crie um QR Code que abre uma conversa com o seu número e uma mensagem já escrita.",
          "label": "Criar um QR do WhatsApp",
          "to": "/genera/whatsapp"
        }
      }
    },
    "aggiornato": "2026-11-14"
  },
  {
    "slug": "come-creare-un-qr-code",
    "pubblicato": "2026-10-31",
    "minuti": 4,
    "testi": {
      "it": {
        "titolo": "Come creare un QR Code: guida passo passo, gratis",
        "descrizione": "Come creare un QR Code gratis in 6 passi, dal telefono o dal computer: scegliere il tipo, statico o dinamico, personalizzarlo, scaricarlo e provarlo.",
        "domande": [
          {
            "question": "Come si crea un QR Code gratis?",
            "answer": "Apri un generatore online come quello di DenQr, scegli il tipo, inserisci il link o i dati, personalizza colori e logo e scarica il codice. Il QR statico è gratis e non scade."
          },
          {
            "question": "Posso creare un QR Code dal telefono?",
            "answer": "Sì: il generatore funziona nel browser di iPhone e Android. Dal computer è più comodo scaricare il file SVG per la stampa."
          },
          {
            "question": "Un QR Code scade?",
            "answer": "Il QR statico non scade mai, perché contiene il dato stesso. Un QR dinamico resta attivo finché è attivo il servizio che lo gestisce: su DenQr con l’account gratuito per 6 mesi, con Starter e Pro senza scadenza."
          },
          {
            "question": "Che differenza c’è tra QR statico e dinamico?",
            "answer": "Lo statico contiene il link o il testo e non si può cambiare. Il dinamico contiene un indirizzo breve: puoi cambiare la destinazione dopo la stampa e vedere quante volte viene inquadrato."
          },
          {
            "question": "Quanto grande devo stampare un QR Code?",
            "answer": "Almeno 2 cm di lato su biglietti e volantini, di più per cartelli letti da lontano, sempre con un bordo libero attorno e scuro su chiaro."
          }
        ],
        "cta": {
          "titolo": "Crea ora il tuo",
          "accento": "QR Code gratis",
          "testo": "Scegli il tipo, personalizzalo con logo e colori e scaricalo in pochi secondi.",
          "label": "Crea un QR Code",
          "to": "/genera"
        }
      },
      "en": {
        "titolo": "How to create a QR Code: free step-by-step guide",
        "descrizione": "How to create a QR Code for free in 6 steps, on your phone or computer: choose the type, static or dynamic, customise it, download it and test it.",
        "domande": [
          {
            "question": "How do I create a QR Code for free?",
            "answer": "Open an online generator like DenQr’s, choose the type, enter the link or data, customise colours and logo and download the code. A static QR is free and never expires."
          },
          {
            "question": "Can I create a QR Code on my phone?",
            "answer": "Yes: the generator works in the browser on iPhone and Android. On a computer it is easier to download the SVG file for printing."
          },
          {
            "question": "Do QR Codes expire?",
            "answer": "A static QR never expires, because it contains the data itself. A dynamic QR stays active as long as the service managing it does: on DenQr for 6 months with the free account, with no expiry on Starter and Pro."
          },
          {
            "question": "What is the difference between a static and a dynamic QR?",
            "answer": "A static one contains the link or text and can’t be changed. A dynamic one contains a short address: you can change the destination after printing and see how often it is scanned."
          },
          {
            "question": "How big should I print a QR Code?",
            "answer": "At least 2 cm (0.8 in) per side on business cards and flyers, bigger for signs read from a distance, always with a clear border and dark on light."
          }
        ],
        "cta": {
          "titolo": "Create your",
          "accento": "free QR Code now",
          "testo": "Choose the type, customise it with logo and colours and download it in seconds.",
          "label": "Create a QR Code",
          "to": "/genera"
        }
      },
      "es": {
        "titolo": "Cómo crear un código QR: guía paso a paso, gratis",
        "descrizione": "Cómo crear un código QR gratis en 6 pasos, desde el móvil o el ordenador: elegir el tipo, estático o dinámico, personalizarlo, descargarlo y probarlo.",
        "domande": [
          {
            "question": "¿Cómo se crea un código QR gratis?",
            "answer": "Abre un generador online como el de DenQr, elige el tipo, introduce el enlace o los datos, personaliza colores y logo y descarga el código. El QR estático es gratis y no caduca."
          },
          {
            "question": "¿Puedo crear un código QR desde el móvil?",
            "answer": "Sí: el generador funciona en el navegador de iPhone y Android. Desde el ordenador es más cómodo descargar el archivo SVG para imprimir."
          },
          {
            "question": "¿Los códigos QR caducan?",
            "answer": "El QR estático no caduca nunca, porque contiene el dato en sí. Un QR dinámico sigue activo mientras lo esté el servicio que lo gestiona: en DenQr 6 meses con la cuenta gratuita, sin caducidad con Starter y Pro."
          },
          {
            "question": "¿Qué diferencia hay entre QR estático y dinámico?",
            "answer": "El estático contiene el enlace o el texto y no se puede cambiar. El dinámico contiene una dirección corta: puedes cambiar el destino después de imprimirlo y ver cuántas veces se escanea."
          },
          {
            "question": "¿De qué tamaño debo imprimir un código QR?",
            "answer": "Al menos 2 cm de lado en tarjetas y folletos, más grande en carteles que se leen de lejos, siempre con un borde libre y oscuro sobre claro."
          }
        ],
        "cta": {
          "titolo": "Crea ahora tu",
          "accento": "código QR gratis",
          "testo": "Elige el tipo, personalízalo con logo y colores y descárgalo en segundos.",
          "label": "Crear un código QR",
          "to": "/genera"
        }
      },
      "fr": {
        "titolo": "Comment créer un QR code : guide gratuit étape par étape",
        "descrizione": "Créer un QR code gratuit en 6 étapes, sur téléphone ou ordinateur : choisir le type, statique ou dynamique, le personnaliser, le télécharger, le tester.",
        "domande": [
          {
            "question": "Comment créer un QR code gratuitement ?",
            "answer": "Ouvrez un générateur en ligne comme celui de DenQr, choisissez le type, saisissez le lien ou les données, personnalisez couleurs et logo, puis téléchargez le code. Le QR statique est gratuit et n’expire pas."
          },
          {
            "question": "Puis-je créer un QR code sur mon téléphone ?",
            "answer": "Oui : le générateur fonctionne dans le navigateur sur iPhone et Android. Sur ordinateur, il est plus simple de télécharger le fichier SVG pour l’impression."
          },
          {
            "question": "Un QR code expire-t-il ?",
            "answer": "Le QR statique n’expire jamais, car il contient la donnée elle-même. Un QR dynamique reste actif tant que le service qui le gère l’est : sur DenQr, 6 mois avec le compte gratuit, sans expiration avec Starter et Pro."
          },
          {
            "question": "Quelle différence entre QR statique et dynamique ?",
            "answer": "Le statique contient le lien ou le texte et ne se modifie pas. Le dynamique contient une adresse courte : vous pouvez changer la destination après l’impression et voir combien de fois il est scanné."
          },
          {
            "question": "À quelle taille imprimer un QR code ?",
            "answer": "Au moins 2 cm de côté sur les cartes de visite et les flyers, plus grand pour les panneaux lus de loin, toujours avec un bord libre autour et foncé sur clair."
          }
        ],
        "cta": {
          "titolo": "Créez maintenant votre",
          "accento": "QR code gratuit",
          "testo": "Choisissez le type, personnalisez-le avec logo et couleurs et téléchargez-le en quelques secondes.",
          "label": "Créer un QR code",
          "to": "/genera"
        }
      },
      "de": {
        "titolo": "QR-Code kostenlos erstellen: die Anleitung",
        "descrizione": "So erstellst du einen QR-Code kostenlos in 6 Schritten, am Handy oder Computer: Typ wählen, statisch oder dynamisch, gestalten, herunterladen und testen.",
        "domande": [
          {
            "question": "Wie erstelle ich kostenlos einen QR-Code?",
            "answer": "Öffne einen Online-Generator wie den von DenQr, wähle den Typ, gib Link oder Daten ein, passe Farben und Logo an und lade den Code herunter. Der statische QR ist kostenlos und läuft nicht ab."
          },
          {
            "question": "Kann ich einen QR-Code am Handy erstellen?",
            "answer": "Ja: Der Generator läuft im Browser auf iPhone und Android. Am Computer lässt sich die SVG-Datei für den Druck bequemer herunterladen."
          },
          {
            "question": "Läuft ein QR-Code ab?",
            "answer": "Der statische QR läuft nie ab, weil er die Daten selbst enthält. Ein dynamischer QR bleibt aktiv, solange der Dienst dahinter aktiv ist: bei DenQr mit dem kostenlosen Konto 6 Monate, mit Starter und Pro ohne Ablauf."
          },
          {
            "question": "Was ist der Unterschied zwischen statischem und dynamischem QR?",
            "answer": "Der statische enthält den Link oder Text und lässt sich nicht ändern. Der dynamische enthält eine kurze Adresse: Du kannst das Ziel nach dem Druck ändern und sehen, wie oft er gescannt wird."
          },
          {
            "question": "Wie groß sollte ich einen QR-Code drucken?",
            "answer": "Mindestens 2 cm Seitenlänge auf Visitenkarten und Flyern, größer für Schilder, die aus der Ferne gelesen werden, immer mit freiem Rand und dunkel auf hell."
          }
        ],
        "cta": {
          "titolo": "Erstelle jetzt deinen",
          "accento": "kostenlosen QR-Code",
          "testo": "Wähle den Typ, gestalte ihn mit Logo und Farben und lade ihn in Sekunden herunter.",
          "label": "QR-Code erstellen",
          "to": "/genera"
        }
      },
      "pt": {
        "titolo": "Como criar um QR Code: guia passo a passo, grátis",
        "descrizione": "Como criar um QR Code grátis em 6 passos, pelo celular ou pelo computador: escolher o tipo, estático ou dinâmico, personalizar, baixar e testar.",
        "domande": [
          {
            "question": "Como criar um QR Code grátis?",
            "answer": "Abra um gerador on-line como o da DenQr, escolha o tipo, insira o link ou os dados, personalize cores e logotipo e baixe o código. O QR estático é grátis e não vence."
          },
          {
            "question": "Posso criar um QR Code pelo celular?",
            "answer": "Sim: o gerador funciona no navegador do iPhone e do Android. Pelo computador é mais cômodo baixar o arquivo SVG para imprimir."
          },
          {
            "question": "QR Codes vencem?",
            "answer": "O QR estático nunca vence, porque contém o próprio dado. Um QR dinâmico continua ativo enquanto o serviço que o gerencia estiver ativo: na DenQr, 6 meses com a conta gratuita, sem vencimento com Starter e Pro."
          },
          {
            "question": "Qual a diferença entre QR estático e dinâmico?",
            "answer": "O estático contém o link ou o texto e não pode ser alterado. O dinâmico contém um endereço curto: você pode trocar o destino depois de imprimir e ver quantas vezes ele é escaneado."
          },
          {
            "question": "Em que tamanho devo imprimir um QR Code?",
            "answer": "Pelo menos 2 cm de lado em cartões e folhetos, maior em cartazes lidos de longe, sempre com uma borda livre e escuro sobre claro."
          }
        ],
        "cta": {
          "titolo": "Crie agora o seu",
          "accento": "QR Code grátis",
          "testo": "Escolha o tipo, personalize com logotipo e cores e baixe em segundos.",
          "label": "Criar um QR Code",
          "to": "/genera"
        }
      }
    }
  },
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
      },
      "pt": {
        "titolo": "Como colocar um logotipo em um QR Code sem estragá-lo",
        "descrizione": "Como adicionar o seu logotipo a um QR Code sem deixá-lo ilegível: correção de erros, logotipo adequado, contraste, tamanhos e teste antes de imprimir.",
        "domande": [
          {
            "question": "O logotipo faz o QR Code ser lido pior?",
            "answer": "Um pouco, porque cobre alguns módulos. Com a correção de erros alta, que a DenQr ativa sozinha ao adicionar um logotipo, o código continua sendo lido se o logotipo não for grande demais e o contraste for bom."
          },
          {
            "question": "Posso colocar o logotipo em qualquer tipo de QR Code?",
            "answer": "Sim, o logotipo é adicionado ao desenho e funciona com todos os tipos. Com um código dinâmico o desenho é mais simples e aguenta melhor o logotipo."
          },
          {
            "question": "Qual formato deve ter o arquivo do logotipo?",
            "answer": "De preferência um PNG com fundo transparente ou um SVG, simples e compacto, quadrado ou redondo."
          },
          {
            "question": "O logotipo pode cobrir os cantos do código?",
            "answer": "Não: os três quadrados dos cantos servem para o celular encontrar o código. O logotipo fica no centro."
          },
          {
            "question": "Como confiro se o código com logotipo funciona?",
            "answer": "Imprima no tamanho real e tente ler com pelo menos dois celulares diferentes, também com pouca luz."
          }
        ],
        "cta": {
          "titolo": "Crie o seu",
          "accento": "QR Code com logotipo",
          "testo": "Envie o seu logotipo, escolha as cores e baixe o código pronto para imprimir.",
          "label": "Criar um QR Code com logotipo",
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
      },
      "fr": {
        "titolo": "QR code pour avis Google : comment obtenir plus d’avis",
        "descrizione": "Créer un QR code qui ouvre directement les avis Google de votre établissement, où le placer et comment demander des avis sans enfreindre les règles.",
        "domande": [
          {
            "question": "Où trouver le lien d’avis Google ?",
            "answer": "Dans votre fiche d’établissement Google, avec le bouton « Demander des avis » : copiez le lien proposé et collez-le dans le générateur."
          },
          {
            "question": "Puis-je offrir une réduction à qui laisse un avis ?",
            "answer": "Non : les règles de Google interdisent d’offrir des récompenses en échange d’avis, et cela peut entraîner leur suppression."
          },
          {
            "question": "Le client a-t-il besoin d’un compte Google ?",
            "answer": "Oui, publier un avis demande un compte Google. Presque tous les utilisateurs Android et beaucoup d’utilisateurs iPhone en ont déjà un."
          },
          {
            "question": "Où placer le QR code ?",
            "answer": "Là où le client vient d’être satisfait : à table après le repas, à la caisse, sur le ticket, dans le colis ou dans les e-mails de remerciement."
          },
          {
            "question": "Puis-je voir combien de personnes scannent le code ?",
            "answer": "Oui, si le QR code est dynamique : vous voyez les scans dans le temps. Les avis eux-mêmes apparaissent dans votre fiche Google."
          }
        ],
        "cta": {
          "titolo": "Plus d’avis",
          "accento": "avec un QR code",
          "testo": "Collez votre lien d’avis Google et téléchargez un code prêt à imprimer.",
          "label": "Créer le QR code d’avis",
          "to": "/genera/recensioni"
        }
      },
      "de": {
        "titolo": "QR-Code für Google-Bewertungen: so bekommst du mehr",
        "descrizione": "So erstellst du einen QR-Code, der direkt die Google-Bewertungen deines Geschäfts öffnet, wo du ihn platzierst und wie du regelkonform fragst.",
        "domande": [
          {
            "question": "Wo finde ich den Link für Google-Bewertungen?",
            "answer": "In deinem Google-Unternehmensprofil, über die Schaltfläche „Nach Rezensionen fragen“: Kopiere den angebotenen Link und füge ihn in den Generator ein."
          },
          {
            "question": "Darf ich einen Rabatt für eine Bewertung anbieten?",
            "answer": "Nein: Googles Regeln verbieten Gegenleistungen für Bewertungen, und solche Bewertungen können gelöscht werden."
          },
          {
            "question": "Braucht der Kunde ein Google-Konto?",
            "answer": "Ja, für eine Bewertung ist ein Google-Konto nötig. Fast alle Android-Nutzer und viele iPhone-Nutzer haben bereits eines."
          },
          {
            "question": "Wo platziere ich den QR-Code am besten?",
            "answer": "Dort, wo der Kunde gerade zufrieden ist: am Tisch nach dem Essen, an der Kasse, auf dem Kassenbon, im Paket oder in Dankes-E-Mails."
          },
          {
            "question": "Sehe ich, wie viele den Code scannen?",
            "answer": "Ja, wenn der QR-Code dynamisch ist: Du siehst die Scans im Zeitverlauf. Die Bewertungen selbst stehen in deinem Google-Profil."
          }
        ],
        "cta": {
          "titolo": "Mehr Bewertungen",
          "accento": "mit einem QR-Code",
          "testo": "Füge deinen Google-Bewertungslink ein und lade einen druckfertigen Code herunter.",
          "label": "Bewertungs-QR erstellen",
          "to": "/genera/recensioni"
        }
      },
      "pt": {
        "titolo": "QR Code para avaliações do Google: como conseguir mais",
        "descrizione": "Como criar um QR Code que abre direto as avaliações do Google do seu negócio, onde colocá-lo e como pedir avaliações sem desrespeitar as regras do Google.",
        "domande": [
          {
            "question": "Onde encontro o link de avaliações do Google?",
            "answer": "No seu Perfil da Empresa no Google, com o botão “Pedir avaliações”: copie o link que ele oferece e cole no gerador."
          },
          {
            "question": "Posso oferecer um desconto a quem deixar uma avaliação?",
            "answer": "Não: as regras do Google proíbem oferecer prêmios em troca de avaliações, e isso pode levar à remoção delas."
          },
          {
            "question": "O cliente precisa de uma conta Google?",
            "answer": "Sim, para publicar uma avaliação é preciso uma conta Google. Quase todos os usuários de Android e muitos de iPhone já têm uma."
          },
          {
            "question": "Onde vale a pena colocar o QR Code?",
            "answer": "Onde o cliente acabou de ficar satisfeito: na mesa no fim da refeição, no caixa, no cupom fiscal, na encomenda ou nos e-mails de agradecimento."
          },
          {
            "question": "Posso ver quantas pessoas escaneiam o código?",
            "answer": "Sim, se o QR Code for dinâmico: você vê as leituras ao longo do tempo. As avaliações em si você vê no seu perfil do Google."
          }
        ],
        "cta": {
          "titolo": "Mais avaliações",
          "accento": "com um QR Code",
          "testo": "Cole o link de avaliações do Google e baixe o código pronto para imprimir.",
          "label": "Criar o QR Code de avaliações",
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
      },
      "fr": {
        "titolo": "Comment voir combien de personnes scannent votre QR code",
        "descrizione": "Mesurer les scans d’un QR code : pourquoi il faut un code dynamique, ce que montrent les statistiques, comment comparer deux emplacements.",
        "domande": [
          {
            "question": "Puis-je voir les scans d’un QR code statique ?",
            "answer": "Non : un code statique mène directement à la destination et personne ne peut les compter. Il faut un QR code dynamique."
          },
          {
            "question": "Est-ce que je sais qui a scanné mon QR code ?",
            "answer": "Non. Les statistiques sont anonymes : vous voyez combien de scans, quand, depuis quels pays et villes approximatifs et avec quels appareils, pas qui les a faits."
          },
          {
            "question": "Que sont les scans uniques ?",
            "answer": "Une estimation du nombre de personnes différentes qui ont scanné le code : quelqu’un qui le scanne plusieurs fois compte une seule fois."
          },
          {
            "question": "Puis-je exporter les données ?",
            "answer": "Oui, depuis la section Statistiques vous pouvez télécharger un fichier CSV à ouvrir dans un tableur."
          },
          {
            "question": "Combien de temps les statistiques sont-elles conservées ?",
            "answer": "30 jours avec l’offre Free, 90 avec Starter et un an avec Pro."
          }
        ],
        "cta": {
          "titolo": "Mesurez votre",
          "accento": "QR code",
          "testo": "Créez un QR code dynamique et voyez les scans dès le premier jour.",
          "label": "Créer un QR code dynamique",
          "to": "/genera/sito-web"
        }
      },
      "de": {
        "titolo": "So siehst du, wie viele deinen QR-Code scannen",
        "descrizione": "QR-Code-Scans messen: warum du einen dynamischen Code brauchst, was die Statistiken zeigen, wie du zwei Standorte vergleichst und die Daten liest.",
        "domande": [
          {
            "question": "Kann ich die Scans eines statischen QR-Codes sehen?",
            "answer": "Nein: Ein statischer Code führt direkt zum Ziel, niemand kann die Scans zählen. Du brauchst einen dynamischen QR-Code."
          },
          {
            "question": "Erfahre ich, wer meinen QR-Code gescannt hat?",
            "answer": "Nein. Die Statistiken sind anonym: Du siehst, wie viele Scans, wann, aus welchen ungefähren Ländern und Städten und mit welchen Geräten, nicht wer gescannt hat."
          },
          {
            "question": "Was sind eindeutige Scans?",
            "answer": "Eine Schätzung, wie viele verschiedene Personen den Code gescannt haben: Wer mehrmals scannt, zählt einmal."
          },
          {
            "question": "Kann ich die Daten exportieren?",
            "answer": "Ja, im Bereich Statistiken lädst du eine CSV-Datei herunter, die du in einer Tabellenkalkulation öffnest."
          },
          {
            "question": "Wie lange werden die Statistiken gespeichert?",
            "answer": "30 Tage im Tarif Free, 90 bei Starter und ein Jahr bei Pro."
          }
        ],
        "cta": {
          "titolo": "Miss deinen",
          "accento": "QR-Code",
          "testo": "Erstelle einen dynamischen QR-Code und sieh die Scans ab dem ersten Tag.",
          "label": "Dynamischen QR-Code erstellen",
          "to": "/genera/sito-web"
        }
      },
      "pt": {
        "titolo": "Como saber quantas pessoas escaneiam o seu QR Code",
        "descrizione": "Como medir as leituras de um QR Code: por que é preciso um dinâmico, o que as estatísticas mostram, como comparar dois locais e como ler os dados.",
        "domande": [
          {
            "question": "Posso ver as leituras de um QR Code estático?",
            "answer": "Não: um código estático leva direto ao destino e ninguém consegue contá-las. É preciso um QR Code dinâmico."
          },
          {
            "question": "Consigo saber quem escaneou o meu QR Code?",
            "answer": "Não. As estatísticas são anônimas: você vê quantas leituras, quando, de quais países e cidades aproximados e com quais aparelhos, não quem as fez."
          },
          {
            "question": "O que são leituras únicas?",
            "answer": "Uma estimativa de quantas pessoas diferentes escanearam o código: quem escaneia várias vezes conta uma só."
          },
          {
            "question": "Posso exportar os dados?",
            "answer": "Sim, na seção Estatísticas você pode baixar um arquivo CSV para abrir em uma planilha."
          },
          {
            "question": "Por quanto tempo as estatísticas ficam guardadas?",
            "answer": "30 dias no plano Free, 90 no Starter e um ano no Pro."
          }
        ],
        "cta": {
          "titolo": "Meça o seu",
          "accento": "QR Code",
          "testo": "Crie um QR Code dinâmico e acompanhe as leituras desde o primeiro dia.",
          "label": "Criar um QR Code dinâmico",
          "to": "/genera/sito-web"
        }
      }
    }
  },
  {
    "slug": "stampare-qr-code",
    "pubblicato": "2026-10-23",
    "aggiornato": "2026-11-07",
    "minuti": 6,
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
            "answer": "SVG o PDF, che sono vettoriali e restano nitidi a qualsiasi dimensione. Su DenQr l’SVG è gratis, il PDF arriva con il piano Starter. Il PNG va bene per il web e per stampe piccole."
          },
          {
            "question": "Perché il mio QR Code stampato non si legge?",
            "answer": "Le cause più comuni sono: troppo piccolo, poco contrasto, riflessi sulla carta lucida, margine bianco mancante o codice tagliato."
          },
          {
            "question": "Come provo il QR Code prima di stampare?",
            "answer": "Stampa un esemplare alla dimensione reale e leggilo con due telefoni diversi, alla distanza e con la luce del posto in cui starà."
          },
          {
            "question": "Come stampo un QR Code su adesivi?",
            "answer": "Almeno 2 × 2 cm, su vinile o carta adesiva opaca, con fondo bianco se va su vetro. Scarica il codice in SVG o PDF e mettilo nel modello del foglio di etichette."
          }
        ],
        "cta": {
          "titolo": "Crea un QR Code",
          "accento": "pronto da stampare",
          "testo": "Scarica il tuo codice in SVG, gratis, e stampalo senza sorprese.",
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
            "answer": "SVG or PDF, which are vector formats and stay sharp at any size. On DenQr SVG is free and PDF comes with the Starter plan. PNG is fine for the web and small prints."
          },
          {
            "question": "Why does my printed QR Code not scan?",
            "answer": "The most common causes are: too small, low contrast, glare on glossy paper, a missing white margin or a code that was trimmed."
          },
          {
            "question": "How do I test the QR Code before printing?",
            "answer": "Print one sample at the real size and scan it with two different phones, at the distance and in the light of the place where it will be."
          },
          {
            "question": "How do I print a QR Code on stickers?",
            "answer": "At least 2 × 2 cm, on matte vinyl or matte adhesive paper, with a white background if it goes on glass. Download the code as SVG or PDF and place it in your label sheet template."
          }
        ],
        "cta": {
          "titolo": "Create a QR Code",
          "accento": "ready to print",
          "testo": "Download your code as SVG for free and print it without surprises.",
          "label": "Create your QR Code",
          "to": "/genera"
        }
      },
      "es": {
        "titolo": "Imprimir QR: cómo hacerlo para que se lea siempre",
        "descrizione": "Cómo imprimir un QR que se lea a la primera: los pasos, el tamaño según la distancia, SVG o PDF, pegatinas, materiales y la prueba antes de imprimir.",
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
            "answer": "SVG o PDF, que son vectoriales y se mantienen nítidos a cualquier tamaño. En DenQr el SVG es gratis y el PDF llega con el plan Starter. El PNG vale para la web y para impresiones pequeñas."
          },
          {
            "question": "¿Por qué no se lee mi código QR impreso?",
            "answer": "Las causas más comunes son: demasiado pequeño, poco contraste, reflejos en papel brillante, falta de margen blanco o un código cortado."
          },
          {
            "question": "¿Cómo pruebo el código QR antes de imprimir?",
            "answer": "Imprime un ejemplar al tamaño real y léelo con dos móviles distintos, a la distancia y con la luz del sitio donde estará."
          },
          {
            "question": "¿Cómo imprimo un QR en pegatinas?",
            "answer": "Al menos 2 × 2 cm, en vinilo o papel adhesivo mate, con fondo blanco si va en un cristal. Descarga el código en SVG o PDF y colócalo en la plantilla de tu hoja de etiquetas."
          }
        ],
        "cta": {
          "titolo": "Crea un código QR",
          "accento": "listo para imprimir",
          "testo": "Descarga tu código en SVG, gratis, e imprímelo sin sorpresas.",
          "label": "Crear tu código QR",
          "to": "/genera"
        }
      },
      "fr": {
        "titolo": "Comment imprimer un QR code qui se scanne toujours",
        "descrizione": "Les règles pour imprimer un QR code lisible du premier coup : taille selon la distance, contraste, marge, format, matériaux et test avant impression.",
        "domande": [
          {
            "question": "Quelle taille pour un QR code imprimé ?",
            "answer": "Au moins un dixième de la distance de lecture : 2 cm sur une carte de visite, 3-4 cm sur une table, 8-10 cm sur une affiche."
          },
          {
            "question": "Puis-je imprimer un QR code en couleur ?",
            "answer": "Oui, à condition que le code soit foncé et le fond clair, avec un fort contraste. Évitez les codes clairs sur fond foncé."
          },
          {
            "question": "Quel format pour l’impression professionnelle ?",
            "answer": "SVG ou PDF, des formats vectoriels qui restent nets à toutes les tailles. Sur DenQr, le SVG est gratuit et le PDF arrive avec le forfait Starter. Le PNG convient au web et aux petites impressions."
          },
          {
            "question": "Pourquoi mon QR code imprimé ne se scanne pas ?",
            "answer": "Les causes les plus fréquentes : trop petit, contraste faible, reflets sur papier brillant, marge blanche absente ou code rogné à la coupe."
          },
          {
            "question": "Comment tester le QR code avant d’imprimer ?",
            "answer": "Imprimez un exemplaire à la taille réelle et scannez-le avec deux téléphones différents, à la distance et dans la lumière du lieu où il sera."
          },
          {
            "question": "Comment imprimer un QR code sur des autocollants ?",
            "answer": "Au moins 2 × 2 cm, sur vinyle ou papier adhésif mat, avec un fond blanc s’il va sur une vitre. Téléchargez le code en SVG ou PDF et placez-le dans le modèle de votre planche d’étiquettes."
          }
        ],
        "cta": {
          "titolo": "Créez un QR code",
          "accento": "prêt à imprimer",
          "testo": "Téléchargez votre code en SVG, gratuitement, et imprimez-le sans mauvaise surprise.",
          "label": "Créer votre QR code",
          "to": "/genera"
        }
      },
      "de": {
        "titolo": "QR-Code drucken, der sich immer scannen lässt",
        "descrizione": "Die Regeln für einen QR-Code, der beim ersten Mal funktioniert: Größe nach Abstand, Kontrast, Rand, Dateiformat, Material und Test vor dem Druck.",
        "domande": [
          {
            "question": "Wie groß sollte ein gedruckter QR-Code sein?",
            "answer": "Mindestens ein Zehntel des Scan-Abstands: 2 cm auf einer Visitenkarte, 3-4 cm auf einem Tisch, 8-10 cm auf einem Plakat."
          },
          {
            "question": "Kann ich einen farbigen QR-Code drucken?",
            "answer": "Ja, solange der Code dunkel und der Hintergrund hell ist, mit starkem Kontrast. Vermeide helle Codes auf dunklem Grund."
          },
          {
            "question": "Welches Format brauche ich für den Profidruck?",
            "answer": "SVG oder PDF, also Vektorformate, die in jeder Größe scharf bleiben. Bei DenQr ist SVG kostenlos, PDF gibt es ab dem Starter-Tarif. PNG reicht für Web und kleine Drucke."
          },
          {
            "question": "Warum lässt sich mein gedruckter QR-Code nicht scannen?",
            "answer": "Die häufigsten Ursachen: zu klein, zu wenig Kontrast, Spiegelungen auf glänzendem Papier, fehlender weißer Rand oder ein angeschnittener Code."
          },
          {
            "question": "Wie teste ich den QR-Code vor dem Druck?",
            "answer": "Druck ein Exemplar in echter Größe und scanne es mit zwei verschiedenen Handys, aus dem Abstand und im Licht des Ortes, an dem es hängen wird."
          },
          {
            "question": "Wie drucke ich einen QR-Code auf Aufkleber?",
            "answer": "Mindestens 2 × 2 cm, auf mattem Vinyl oder mattem Klebepapier, mit weißem Hintergrund, wenn er auf Glas kommt. Lade den Code als SVG oder PDF herunter und setze ihn in die Vorlage deines Etikettenbogens."
          }
        ],
        "cta": {
          "titolo": "Erstelle einen QR-Code,",
          "accento": "bereit für den Druck",
          "testo": "Lade deinen Code kostenlos als SVG herunter und drucke ihn ohne Überraschungen.",
          "label": "QR-Code erstellen",
          "to": "/genera"
        }
      },
      "pt": {
        "titolo": "Como imprimir um QR Code que sempre seja lido",
        "descrizione": "As regras para imprimir um QR Code que seja lido de primeira: tamanho conforme a distância, contraste, margem, formato do arquivo, materiais e teste.",
        "domande": [
          {
            "question": "Qual tamanho deve ter um QR Code impresso?",
            "answer": "Pelo menos um décimo da distância de leitura: 2 cm em um cartão de visita, 3-4 cm em uma mesa, 8-10 cm em um cartaz."
          },
          {
            "question": "Posso imprimir um QR Code colorido?",
            "answer": "Sim, desde que o código seja escuro e o fundo claro, com um contraste forte. Evite códigos claros sobre fundo escuro."
          },
          {
            "question": "Qual formato uso para a gráfica?",
            "answer": "SVG ou PDF, que são vetoriais e continuam nítidos em qualquer tamanho. Na DenQr o SVG é grátis e o PDF vem com o plano Starter. O PNG serve para a web e para impressões pequenas."
          },
          {
            "question": "Por que o meu QR Code impresso não é lido?",
            "answer": "As causas mais comuns são: pequeno demais, pouco contraste, reflexos em papel brilhante, falta de margem branca ou um código cortado."
          },
          {
            "question": "Como testo o QR Code antes de imprimir?",
            "answer": "Imprima um exemplar no tamanho real e leia com dois celulares diferentes, na distância e com a luz do lugar onde ele vai ficar."
          },
          {
            "question": "Como imprimir um QR Code em adesivos?",
            "answer": "Pelo menos 2 × 2 cm, em vinil ou papel adesivo fosco, com fundo branco se for no vidro. Baixe o código em SVG ou PDF e coloque no modelo da sua folha de etiquetas."
          }
        ],
        "cta": {
          "titolo": "Crie um QR Code",
          "accento": "pronto para imprimir",
          "testo": "Baixe o seu código em SVG, grátis, e imprima sem surpresas.",
          "label": "Criar o seu QR Code",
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
      },
      "fr": {
        "titolo": "QR code sur carte de visite : comment créer une vCard",
        "descrizione": "Créer un QR code vCard pour votre carte de visite : statique ou dynamique, quelles données y mettre, tailles d’impression et erreurs à éviter.",
        "domande": [
          {
            "question": "Faut-il une application pour enregistrer le contact d’un QR code vCard ?",
            "answer": "Non. L’iPhone et les téléphones Android le lisent avec l’appareil photo et proposent d’enregistrer le contact dans le carnet d’adresses."
          },
          {
            "question": "Puis-je changer de numéro après avoir imprimé les cartes ?",
            "answer": "Seulement avec une vCard dynamique, qui ouvre une page profil modifiable. Dans une vCard statique, les données sont écrites dans le motif et ne changent pas."
          },
          {
            "question": "Quelle taille pour le QR code sur une carte de visite ?",
            "answer": "Au moins 2 × 2 cm, avec une marge blanche autour, un bon contraste et du papier mat. Testez toujours un exemplaire imprimé avant de commander."
          },
          {
            "question": "Qui peut lire les données de la vCard ?",
            "answer": "Dans une vCard statique, toute personne qui scanne le code. Utilisez donc des coordonnées professionnelles, pas des données personnelles comme votre adresse."
          },
          {
            "question": "Puis-je voir combien de personnes scannent ma carte ?",
            "answer": "Avec la vCard dynamique, oui : vous voyez les scans dans le temps depuis le tableau de bord. Avec la statique, rien ne peut être compté."
          }
        ],
        "cta": {
          "titolo": "Créez le",
          "accento": "QR code de votre carte",
          "testo": "Remplissez vos coordonnées, téléchargez le code et envoyez-le à l’impression avec votre carte.",
          "label": "Créer votre vCard",
          "to": "/genera/vcard"
        }
      },
      "de": {
        "titolo": "QR-Code auf der Visitenkarte: so erstellst du eine vCard",
        "descrizione": "So erstellst du einen vCard-QR-Code für deine Visitenkarte: statisch oder dynamisch, welche Daten hinein, Druckgrößen und Fehler, die du vermeidest.",
        "domande": [
          {
            "question": "Brauche ich eine App, um den Kontakt aus einem vCard-QR-Code zu speichern?",
            "answer": "Nein. iPhones und Android-Handys lesen ihn mit der Kamera und bieten an, den Kontakt im Adressbuch zu speichern."
          },
          {
            "question": "Kann ich meine Nummer nach dem Druck der Karten ändern?",
            "answer": "Nur mit einer dynamischen vCard, die eine änderbare Profilseite öffnet. Bei einer statischen vCard stehen die Daten im Muster und lassen sich nicht ändern."
          },
          {
            "question": "Wie groß sollte der QR-Code auf der Visitenkarte sein?",
            "answer": "Mindestens 2 × 2 cm, mit weißem Rand, gutem Kontrast und mattem Papier. Teste vor der Bestellung immer ein gedrucktes Exemplar."
          },
          {
            "question": "Wer kann die Daten in der vCard lesen?",
            "answer": "Bei einer statischen vCard jeder, der den Code scannt. Verwende daher geschäftliche Kontaktdaten und keine privaten wie deine Wohnadresse."
          },
          {
            "question": "Sehe ich, wie viele meine Karte scannen?",
            "answer": "Mit der dynamischen vCard ja: Im Dashboard siehst du die Scans im Zeitverlauf. Bei der statischen lässt sich nichts zählen."
          }
        ],
        "cta": {
          "titolo": "Erstelle den",
          "accento": "QR-Code für deine Visitenkarte",
          "testo": "Trag deine Daten ein, lade den Code herunter und schick ihn mit deiner Karte in den Druck.",
          "label": "vCard erstellen",
          "to": "/genera/vcard"
        }
      },
      "pt": {
        "titolo": "QR Code no cartão de visita: como criar um vCard",
        "descrizione": "Como criar um QR Code vCard para o cartão de visita: estático ou dinâmico, quais dados incluir, tamanhos de impressão e erros a evitar.",
        "domande": [
          {
            "question": "É preciso um aplicativo para salvar o contato de um QR Code vCard?",
            "answer": "Não. iPhone e Android leem com a câmera e oferecem salvar o contato na agenda."
          },
          {
            "question": "Posso trocar o número de telefone depois de imprimir os cartões?",
            "answer": "Só com um vCard dinâmico, que abre uma página de perfil atualizável. Em um vCard estático os dados estão escritos no desenho e não podem ser alterados."
          },
          {
            "question": "Qual tamanho deve ter o QR Code em um cartão de visita?",
            "answer": "Pelo menos 2 × 2 cm, com uma margem branca em volta, bom contraste e papel fosco. Sempre teste uma impressão antes de fazer o pedido."
          },
          {
            "question": "Quem pode ler os dados que coloco no vCard?",
            "answer": "Em um vCard estático, qualquer pessoa que escaneie o código. Por isso use dados de contato profissionais e não dados pessoais como o endereço de casa."
          },
          {
            "question": "Posso ver quantas pessoas escaneiam o meu cartão?",
            "answer": "Com o vCard dinâmico, sim: no painel você vê as leituras ao longo do tempo. Com o estático não dá para contar nada."
          }
        ],
        "cta": {
          "titolo": "Crie o seu",
          "accento": "cartão com QR Code",
          "testo": "Preencha os seus dados, baixe o código e mande imprimir junto com o cartão.",
          "label": "Criar o seu vCard",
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
        "titolo": "QR Code Wi-Fi: come crearlo e stampare il cartello",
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
        "titolo": "Código QR Wi-Fi: cómo crearlo y el cartel para imprimir",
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
      },
      "fr": {
        "titolo": "QR code Wi-Fi : le créer et imprimer l’affichette",
        "descrizione": "Créer un QR code Wi-Fi qui connecte vos invités d’un scan : les bons réglages, une affichette à imprimer, la sécurité et les erreurs à éviter.",
        "domande": [
          {
            "question": "Faut-il une application pour se connecter avec un QR code Wi-Fi ?",
            "answer": "Non. L’iPhone et la plupart des Android récents le lisent avec l’appareil photo : un message pour rejoindre le réseau apparaît et un geste suffit. Cela ne fonctionne pas sur ordinateur."
          },
          {
            "question": "Puis-je changer le mot de passe sans réimprimer le QR code ?",
            "answer": "Non : le QR code Wi-Fi est statique, le mot de passe est écrit dans le motif. Si vous le changez, il faut créer un nouveau code et remplacer ceux imprimés."
          },
          {
            "question": "La personne qui scanne voit-elle le mot de passe ?",
            "answer": "Le téléphone se connecte sans l’afficher, mais le mot de passe est dans le code et quiconque le décode peut le lire. Utilisez un réseau invités séparé du principal."
          },
          {
            "question": "Est-ce que ça marche avec les réseaux masqués ?",
            "answer": "Oui, il suffit d’indiquer au générateur que le réseau est masqué. Sinon, le téléphone ne le trouve pas."
          },
          {
            "question": "Quelle taille sur une table ?",
            "answer": "Au moins 4 × 4 cm, avec une marge blanche autour et un bon contraste entre code et fond. Sur les affiches et panneaux suspendus, 8 cm ou plus."
          }
        ],
        "cta": {
          "titolo": "Créez votre",
          "accento": "QR code Wi-Fi",
          "testo": "Saisissez réseau et mot de passe, téléchargez-le et imprimez-le : quelques minutes suffisent.",
          "label": "Créer le QR code Wi-Fi",
          "to": "/genera/wifi"
        }
      },
      "de": {
        "titolo": "WLAN-QR-Code erstellen, mit Schild zum Ausdrucken",
        "descrizione": "So erstellst du einen WLAN-QR-Code, der Gäste mit einem Scan verbindet: richtige Einstellungen, Schild zum Ausdrucken, Sicherheit und häufige Fehler.",
        "domande": [
          {
            "question": "Brauche ich eine App, um mich per WLAN-QR-Code zu verbinden?",
            "answer": "Nein. iPhones und die meisten neueren Android-Handys lesen ihn mit der Kamera: Ein Hinweis zum Verbinden erscheint, ein Tipp genügt. Am Computer funktioniert es nicht."
          },
          {
            "question": "Kann ich das Passwort ändern, ohne den QR-Code neu zu drucken?",
            "answer": "Nein: Der WLAN-QR-Code ist statisch, das Passwort steht im Muster. Änderst du es, musst du einen neuen Code erstellen und die gedruckten ersetzen."
          },
          {
            "question": "Sieht, wer scannt, das Passwort?",
            "answer": "Das Handy verbindet sich, ohne es anzuzeigen, aber das Passwort steckt im Code und wer ihn dekodiert, kann es lesen. Nutze ein Gästenetz getrennt vom Hauptnetz."
          },
          {
            "question": "Funktioniert es mit versteckten Netzen?",
            "answer": "Ja, gib im Generator einfach an, dass das Netz versteckt ist. Sonst findet das Handy es nicht."
          },
          {
            "question": "Wie groß sollte er auf einem Tisch sein?",
            "answer": "Mindestens 4 × 4 cm, mit weißem Rand und gutem Kontrast zwischen Code und Hintergrund. Auf Plakaten und Hängeschildern 8 cm oder mehr."
          }
        ],
        "cta": {
          "titolo": "Erstelle deinen",
          "accento": "WLAN-QR-Code",
          "testo": "Netz und Passwort eingeben, herunterladen und drucken: Das dauert ein paar Minuten.",
          "label": "WLAN-QR-Code erstellen",
          "to": "/genera/wifi"
        }
      },
      "pt": {
        "titolo": "Como criar um QR Code de Wi-Fi e o cartaz para imprimir",
        "descrizione": "Como criar um QR Code de Wi-Fi que conecta os seus convidados com uma leitura: configurações certas, cartaz para imprimir, segurança e erros a evitar.",
        "domande": [
          {
            "question": "É preciso um aplicativo para se conectar com o QR Code do Wi-Fi?",
            "answer": "Não. iPhone e a maioria dos Android recentes leem com a câmera: aparece a sugestão de se conectar à rede e basta um toque. Em computadores não funciona."
          },
          {
            "question": "Posso trocar a senha sem imprimir um QR Code novo?",
            "answer": "Não: o QR Code do Wi-Fi é estático, a senha está escrita dentro do desenho. Se você trocar, precisa criar um código novo e substituir os impressos."
          },
          {
            "question": "Quem escaneia o QR Code consegue ver a senha?",
            "answer": "O celular se conecta sem mostrá-la, mas a senha está contida no código e quem o decodificar pode lê-la. Use uma rede para convidados separada da principal."
          },
          {
            "question": "Funciona com redes ocultas?",
            "answer": "Sim, basta indicar no gerador que a rede é oculta. Se você não fizer isso, o celular não a encontra."
          },
          {
            "question": "Qual tamanho deve ter em uma mesa?",
            "answer": "Pelo menos 4 × 4 cm, com uma margem branca em volta e bom contraste entre o código e o fundo. Em cartazes e placas penduradas, use 8 cm ou mais."
          }
        ],
        "cta": {
          "titolo": "Crie o seu",
          "accento": "QR Code de Wi-Fi",
          "testo": "Digite a rede e a senha, baixe e imprima: leva poucos minutos.",
          "label": "Criar o QR Code de Wi-Fi",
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
      },
      "pt": {
        "titolo": "QR Code estático ou dinâmico: diferenças e qual escolher",
        "descrizione": "A diferença entre QR Code estático e dinâmico, explicada de forma simples: o que dá para mudar depois de imprimir, como contar as leituras e qual escolher.",
        "domande": [
          {
            "question": "Posso transformar um QR Code estático em dinâmico?",
            "answer": "Não: o conteúdo de um estático está escrito dentro do desenho e não pode ser alterado. Você precisa criar um QR Code dinâmico novo e substituir o impresso."
          },
          {
            "question": "Um QR Code dinâmico para de funcionar?",
            "answer": "Funciona enquanto a conta e o plano que o inclui estiverem ativos. No plano Free um QR dinâmico fica ativo por 6 meses; com Starter e Pro não vence. Se um plano pago vencer, o código fica pausado, não é apagado, e volta quando você reativa o plano."
          },
          {
            "question": "Como vejo quantas pessoas escaneiam o meu QR Code?",
            "answer": "Só com um QR Code dinâmico: no painel você vê as leituras ao longo do tempo, os países, os aparelhos e os horários. Um estático não consegue contar nada."
          },
          {
            "question": "Qual escolho para o Wi-Fi de casa?",
            "answer": "Um estático é perfeito: a senha muda pouco e não é preciso contar leituras. Se você trocar a senha, imprime a folha de novo."
          },
          {
            "question": "O QR Code dinâmico é lido pior?",
            "answer": "Pelo contrário: ele contém apenas um endereço curto, então o desenho é mais simples e é lido melhor que um estático com um endereço longo."
          }
        ],
        "cta": {
          "titolo": "Crie o seu QR Code",
          "accento": "dinâmico",
          "testo": "Troque o destino quando quiser e acompanhe as leituras, sem reimprimir.",
          "label": "Criar um QR Code dinâmico",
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
      },
      "fr": {
        "titolo": "Comment créer un menu QR code pour votre restaurant",
        "descrizione": "Guide pas à pas pour créer le menu numérique de votre établissement avec un QR code : du menu papier au code prêt à imprimer, en 20 minutes environ.",
        "domande": [
          {
            "question": "Les clients doivent-ils télécharger une application pour voir le menu ?",
            "answer": "Non. Il suffit d’ouvrir l’appareil photo du téléphone et de viser le QR code : le menu s’ouvre dans le navigateur, sans rien installer."
          },
          {
            "question": "Puis-je changer plats et prix sans réimprimer le QR code ?",
            "answer": "Oui, si le QR code est dynamique, comme celui du menu DenQr. Vous modifiez le menu depuis votre téléphone ou ordinateur et le code déjà imprimé affiche aussitôt la nouvelle version."
          },
          {
            "question": "Puis-je proposer le menu en plusieurs langues ?",
            "answer": "Oui. Vous pouvez ajouter des traductions et chacun choisit sa langue, avec le même QR code. Vérifiez toujours le résultat avant de publier."
          },
          {
            "question": "Quelle taille pour le QR code sur la table ?",
            "answer": "Au moins 4 × 4 cm, avec une marge blanche autour et un bon contraste entre code et fond. Sur les vitrines et affiches, au moins 8 cm."
          },
          {
            "question": "Que devient le QR code si l’offre expire ?",
            "answer": "Le QR code dynamique est mis en pause, pas supprimé, et redevient actif quand vous réactivez l’offre."
          }
        ],
        "cta": {
          "titolo": "Créez votre menu",
          "accento": "avec un QR code",
          "testo": "Partez du modèle prêt à l’emploi et ayez votre code prêt à imprimer en quelques minutes.",
          "label": "Créer le menu numérique",
          "to": "/genera/menu"
        }
      },
      "de": {
        "titolo": "QR-Code-Speisekarte für dein Restaurant erstellen",
        "descrizione": "Schritt-für-Schritt-Anleitung zur digitalen Speisekarte mit QR-Code: von der Papierkarte zum druckfertigen Code in etwa 20 Minuten.",
        "domande": [
          {
            "question": "Müssen Gäste eine App laden, um die Karte zu sehen?",
            "answer": "Nein. Sie öffnen einfach die Handykamera und richten sie auf den QR-Code: Die Karte öffnet sich im Browser, ohne Installation."
          },
          {
            "question": "Kann ich Gerichte und Preise ändern, ohne den QR-Code neu zu drucken?",
            "answer": "Ja, wenn der QR-Code dynamisch ist, wie bei der Speisekarte von DenQr. Du änderst die Karte am Handy oder Computer, und der gedruckte Code zeigt sofort die neue Version."
          },
          {
            "question": "Kann ich die Karte in mehreren Sprachen anbieten?",
            "answer": "Ja. Du kannst Übersetzungen hinzufügen, und jeder wählt seine Sprache, mit demselben QR-Code. Prüfe das Ergebnis immer vor dem Veröffentlichen."
          },
          {
            "question": "Wie groß sollte der QR-Code auf dem Tisch sein?",
            "answer": "Mindestens 4 × 4 cm, mit weißem Rand und gutem Kontrast zwischen Code und Hintergrund. Im Schaufenster und auf Plakaten mindestens 8 cm."
          },
          {
            "question": "Was passiert mit dem QR-Code, wenn der Tarif abläuft?",
            "answer": "Der dynamische QR-Code wird pausiert, nicht gelöscht, und ist wieder aktiv, sobald du den Tarif reaktivierst."
          }
        ],
        "cta": {
          "titolo": "Erstelle deine Speisekarte",
          "accento": "mit QR-Code",
          "testo": "Starte mit der fertigen Vorlage und hab deinen Code in wenigen Minuten druckfertig.",
          "label": "Digitale Speisekarte erstellen",
          "to": "/genera/menu"
        }
      },
      "pt": {
        "titolo": "Como criar um cardápio com QR Code para o seu restaurante",
        "descrizione": "Guia passo a passo para criar o cardápio digital do seu estabelecimento com um QR Code: do cardápio de papel ao código pronto para imprimir, em 20 minutos.",
        "domande": [
          {
            "question": "Os clientes precisam baixar um aplicativo para ver o cardápio?",
            "answer": "Não. Basta abrir a câmera do celular e apontar para o QR Code: o cardápio abre no navegador, sem instalar nada."
          },
          {
            "question": "Posso trocar pratos e preços sem reimprimir o QR Code?",
            "answer": "Sim, se o QR Code for dinâmico, como o do cardápio da DenQr. Você edita o cardápio pelo celular ou pelo computador e o código já impresso mostra na hora a versão atualizada."
          },
          {
            "question": "Posso ter o cardápio em vários idiomas?",
            "answer": "Sim. Você pode adicionar traduções e quem abre o cardápio escolhe o idioma que preferir, com o mesmo QR Code. Sempre confira o resultado antes de publicar."
          },
          {
            "question": "Qual tamanho deve ter o QR Code na mesa?",
            "answer": "Pelo menos 4 × 4 cm, com uma margem branca em volta e bom contraste entre o código e o fundo. Em vitrines e cartazes, use 8 cm ou mais."
          },
          {
            "question": "O que acontece com o QR Code se o plano vencer?",
            "answer": "O QR Code dinâmico fica pausado, não é apagado, e volta a funcionar quando você reativa o plano."
          }
        ],
        "cta": {
          "titolo": "Crie o seu cardápio",
          "accento": "com QR Code",
          "testo": "Comece pelo modelo pronto e tenha o código para imprimir em poucos minutos.",
          "label": "Criar o cardápio digital",
          "to": "/genera/menu"
        }
      }
    }
  }
];
