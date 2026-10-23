import type { DatiGuida } from './tipi';

/**
 * Dati delle guide di Risorse (titoli, descrizioni, domande, invito finale)
 * in italiano, inglese e spagnolo. Solo dati semplici: li importa anche la
 * pagina Risorse (client). I testi degli articoli sono in `corpo/`.
 * Ogni guida deve esistere in tutte e tre le lingue (`/risorse/*` è tra le
 * pagine tradotte di en ed es in `i18n/lingue.ts`).
 */
export const DATI_GUIDE: DatiGuida[] = [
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
            "answer": "Funziona finché l’account e il piano che lo include sono attivi. Su DenQr, se il piano scade, il codice viene messo in pausa, non cancellato, e torna attivo riattivando il piano."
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
            "answer": "It works as long as the account and the plan that includes it are active. On DenQr, if the plan expires the code is paused, not deleted, and comes back when you reactivate the plan."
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
            "answer": "Funciona mientras la cuenta y el plan que lo incluye estén activos. En DenQr, si el plan caduca, el código se pone en pausa, no se borra, y vuelve a estar activo al reactivar el plan."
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
      }
    }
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
  },
];
