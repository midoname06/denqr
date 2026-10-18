import type { MenuItemData, MenuPageData, MenuSectionData, MenuStyle } from '@qrv/core';

/**
 * Modelli "pro" del menu digitale: uno per stile, con copertina e foto dei
 * piatti generate con Higgsfield (`public/menu/modelli/<stile>`). Nei dati le
 * foto sono percorsi del sito; diventano indirizzi completi quando il modello
 * si applica (`conFotoAssolute`), perché la pagina pubblica sta su un altro dominio.
 */
export interface MenuModelloPro {
  id: MenuStyle;
  nome: string;
  dati: MenuPageData;
}

const foto = (stile: MenuStyle, n: string) => `/menu/modelli/${stile}/${n}.webp`;

type Piatto = [nome: string, prezzo: string, descrizione: string, tags?: MenuItemData['tags']];

function sezioni(stile: MenuStyle, gruppi: [string, Piatto[]][]): MenuSectionData[] {
  let n = 0;
  return gruppi.map(([nome, piatti], i) => ({
    id: `${stile}-s${i + 1}`,
    name: nome,
    items: piatti.map(([name, price, description, tags]) => {
      n += 1;
      return { id: `${stile}-i${n}`, name, price, description, photo: foto(stile, `i${n}`), tags: tags ?? [] };
    }),
  }));
}

const CONTATTI = { phone: '+39 02 1234 5678', maps: 'https://maps.google.com' };

export const MENU_MODELLI_PRO: MenuModelloPro[] = [
  {
    id: 'premium',
    nome: 'Premium',
    dati: {
      style: 'premium', venue: 'Lumière', description: 'Fine dining',
      heroTitle: 'Menù', heroSubtitle: 'Un’esperienza sensoriale', banner: foto('premium', 'hero'),
      ...CONTATTI,
      sections: sezioni('premium', [
        ['Antipasti', [['Scampi marinati', '16', 'Agrumi, caviale e crema di piselli'], ['Capesante scottate', '18', 'Purea di piselli e menta']]],
        ['Primi', [['Raviolo di astice', '22', 'Raviolo ripieno, bisque ed erbe aromatiche'], ['Risotto allo zafferano', '20', 'Mantecato al burro, foglia d’oro']]],
        ['Secondi', [['Filetto di branzino', '20', 'Su crema di topinambur e verdure croccanti'], ['Piccione arrosto', '28', 'Jus ai frutti di bosco']]],
        ['Dessert', [['Sfera al cioccolato', '9', 'Cuore morbido e gelato alla vaniglia'], ['Millefoglie', '9', 'Crema alla vaniglia e foglia d’oro']]],
      ]),
    },
  },
  {
    id: 'classico',
    nome: 'Classico elegante',
    dati: {
      style: 'classico', venue: 'La Terrazza', description: 'Ristorante italiano',
      heroTitle: 'Il nostro menù', heroSubtitle: 'Tradizione italiana', banner: foto('classico', 'hero'),
      ...CONTATTI,
      sections: sezioni('classico', [
        ['Antipasti', [['Bruschetta classica', '7', 'Pane tostato, pomodoro fresco, basilico e olio EVO', ['veg']], ['Burrata pugliese', '12', 'Burrata fresca con pomodorini e basilico']]],
        ['Primi', [['Tagliolini al tartufo', '18', 'Pasta fresca con tartufo nero'], ['Lasagna della casa', '14', 'Ragù di manzo e besciamella']]],
        ['Secondi', [['Tagliata di manzo', '22', 'Rucola, grana e aceto balsamico'], ['Branzino al forno', '20', 'Limone, erbe aromatiche e patate']]],
        ['Dessert', [['Tiramisù', '7', 'Mascarpone, savoiardi e caffè'], ['Panna cotta', '6', 'Con coulis ai frutti rossi']]],
      ]),
    },
  },
  {
    id: 'scuro',
    nome: 'Moderno scuro',
    dati: {
      style: 'scuro', venue: 'Nero', description: 'Cucina contemporanea',
      heroTitle: 'Menù', heroSubtitle: 'Sapori senza confini', banner: foto('scuro', 'hero'),
      ...CONTATTI,
      sections: sezioni('scuro', [
        ['Antipasti', [['Tartare di tonno', '14', 'Tonno fresco, avocado, sesamo e salsa ponzu'], ['Polpo alla griglia', '16', 'Polpo croccante su crema di patate']]],
        ['Primi', [['Spaghetti al nero', '17', 'Nero di seppia e frutti di mare'], ['Ravioli burro e salvia', '15', 'Ripieno di ricotta e spinaci', ['veg']]]],
        ['Secondi', [['Filetto di manzo', '26', 'Con riduzione al vino rosso'], ['Costolette d’agnello', '24', 'Rosmarino e aglio']]],
        ['Dessert', [['Fondente al cioccolato', '8', 'Cuore caldo e cacao amaro'], ['Cheesecake', '7', 'Con frutti rossi']]],
      ]),
    },
  },
  {
    id: 'minimal',
    nome: 'Minimal',
    dati: {
      style: 'minimal', venue: 'Olivo', description: 'Ristorante',
      heroTitle: 'Il nostro menù', heroSubtitle: 'Ingredienti, passione, territorio', banner: foto('minimal', 'hero'),
      ...CONTATTI,
      sections: sezioni('minimal', [
        ['Antipasti', [['Insalata di mare', '14', 'Calamari, gamberi, polpo e verdure fresche'], ['Hummus e verdure', '9', 'Ceci, tahina e verdure croccanti', ['vegano']]]],
        ['Primi', [['Spaghetti alle vongole', '13', 'Vongole veraci, aglio, prezzemolo e olio EVO'], ['Risotto ai funghi', '12', 'Riso Carnaroli e funghi porcini', ['senza-glutine']]]],
        ['Secondi', [['Orata al forno', '18', 'Con patate, pomodorini e olive taggiasche'], ['Pollo al limone', '15', 'Erbe aromatiche e limone di Amalfi']]],
        ['Dessert', [['Sorbetto al limone', '5', 'Limoni di Sorrento e menta', ['vegano']], ['Crostata di frutta', '6', 'Frolla, crema e frutta fresca']]],
      ]),
    },
  },
  {
    id: 'rustico',
    nome: 'Rustico',
    dati: {
      style: 'rustico', venue: 'Il Borgo', description: 'Trattoria',
      heroTitle: 'Menù', heroSubtitle: 'Cucina della tradizione', banner: foto('rustico', 'hero'),
      ...CONTATTI,
      sections: sezioni('rustico', [
        ['Antipasti', [['Tagliere del borgo', '16', 'Salumi e formaggi locali con miele e marmellate'], ['Crostini toscani', '8', 'Fegatini e pane casereccio']]],
        ['Primi', [['Pappardelle al cinghiale', '14', 'Pasta fresca con ragù di cinghiale'], ['Ribollita', '10', 'Pane, cavolo nero e fagioli', ['veg']]]],
        ['Secondi', [['Bistecca alla fiorentina', '24', 'Carne selezionata alla griglia'], ['Salsiccia e fagioli', '13', 'Fagioli all’uccelletto']]],
        ['Dessert', [['Cantucci e vin santo', '6', 'Dolci tipici toscani'], ['Torta della nonna', '6', 'Crema e pinoli']]],
      ]),
    },
  },
];

/** Percorsi del sito → indirizzi completi, prima di salvare il modello nel QR. */
export function conFotoAssolute(d: MenuPageData, origine: string): MenuPageData {
  const abs = (v?: string) => (v && v.startsWith('/') ? `${origine}${v}` : v);
  return {
    ...d,
    banner: abs(d.banner),
    sections: d.sections.map((s) => ({ ...s, photo: abs(s.photo), items: s.items.map((it) => ({ ...it, photo: abs(it.photo) })) })),
  };
}
