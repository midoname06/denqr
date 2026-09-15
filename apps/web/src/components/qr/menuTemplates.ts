import type { MenuPageData } from '@qrv/core';

export interface MenuTemplate {
  id: string;
  nome: string;
  descrizione: string;
  colore: string;
  dati: MenuPageData;
}

const id = (p: string, i: number) => `${p}${i}`;

/**
 * Menu pronti: si applicano in un colpo e poi si modificano. Le foto restano
 * vuote (segnaposto) finché il locale non carica le sue.
 */
export const MENU_TEMPLATES: MenuTemplate[] = [
  {
    id: 'trattoria',
    nome: 'Trattoria',
    descrizione: 'Solo testo, serif classico',
    colore: '#8B1E2D',
    dati: {
      venue: 'Trattoria da Rina',
      description: 'Cucina di casa dal 1962',
      layout: 'testo-tab',
      font: 'classico',
      bgColor: '#FAF6EF',
      accentColor: '#8B1E2D',
      showItemPhotos: false,
      sections: [
        { id: id('s', 1), name: 'Antipasti', note: 'Pane e coperto € 2,50', items: [
          { id: id('i', 1), name: 'Tagliere di salumi e formaggi', price: '14', description: 'Prosciutto di Parma 24 mesi, salame felino, pecorino, giardiniera' },
          { id: id('i', 2), name: 'Bruschette miste', price: '8', description: 'Pomodoro e basilico, crema di ceci, lardo di Colonnata', tags: ['veg'] },
          { id: id('i', 3), name: 'Fiori di zucca ripieni', price: '9.5', description: 'Ricotta e alici, in pastella leggera' },
        ] },
        { id: id('s', 2), name: 'Primi', note: 'Pasta fresca fatta in casa ogni mattina', items: [
          { id: id('i', 4), name: 'Tagliatelle al ragù', price: '13', description: 'Ragù di manzo cotto 6 ore' },
          { id: id('i', 5), name: 'Tortelli di zucca', price: '14', description: 'Burro, salvia e amaretto' },
          { id: id('i', 6), name: 'Risotto ai funghi porcini', price: '15', tags: ['senza-glutine'] },
        ] },
        { id: id('s', 3), name: 'Secondi', items: [
          { id: id('i', 7), name: 'Cotoletta alla milanese', price: '19', description: 'Con patate al forno' },
          { id: id('i', 8), name: 'Tagliata di manzo', price: '22', description: 'Rucola, grana e aceto balsamico' },
        ] },
        { id: id('s', 4), name: 'Dolci', items: [
          { id: id('i', 9), name: 'Tiramisù della casa', price: '6' },
          { id: id('i', 10), name: 'Panna cotta ai frutti di bosco', price: '5.5' },
        ] },
      ],
    },
  },
  {
    id: 'caffe',
    nome: 'Caffè & colazioni',
    descrizione: 'Lista con foto di sezione',
    colore: '#0F6B3A',
    dati: {
      venue: 'Caffè Borgo',
      layout: 'lista-foto-sezione',
      font: 'classico',
      bgColor: '#F3F7F2',
      accentColor: '#0F6B3A',
      sections: [
        { id: id('s', 1), name: 'Colazione', note: 'Fino alle 11:30', items: [
          { id: id('i', 1), name: 'Cappuccino e cornetto', price: '2.8', description: 'Cornetto a scelta: vuoto, crema, marmellata' },
          { id: id('i', 2), name: 'Pancake allo sciroppo d’acero', price: '6.5', description: 'Con frutta fresca' },
          { id: id('i', 3), name: 'Uova strapazzate e toast', price: '7' },
        ] },
        { id: id('s', 2), name: 'Caffetteria', items: [
          { id: id('i', 4), name: 'Espresso', price: '1.2' },
          { id: id('i', 5), name: 'Cappuccino', price: '1.8' },
          { id: id('i', 6), name: 'Latte macchiato', price: '2.2' },
        ] },
        { id: id('s', 3), name: 'Pranzo', note: 'Dalle 12 alle 15', items: [
          { id: id('i', 7), name: 'Insalatona del giorno', price: '9', tags: ['veg'] },
          { id: id('i', 8), name: 'Club sandwich', price: '9.5', description: 'Pollo, bacon, uovo, maionese' },
        ] },
      ],
    },
  },
  {
    id: 'burger',
    nome: 'Burger & street food',
    descrizione: 'Card con foto a scorrimento, banner',
    colore: '#E63946',
    dati: {
      venue: 'Smash Bros Burger',
      layout: 'card-scorrimento',
      font: 'moderno',
      bgColor: '#FFF8F0',
      accentColor: '#E63946',
      logoShape: 'arrotondato',
      sections: [
        { id: id('s', 1), name: 'Burger', note: 'Tutti con patatine', items: [
          { id: id('i', 1), name: 'Classic Smash', price: '11', description: 'Doppio smash, cheddar, cipolla' },
          { id: id('i', 2), name: 'Diavola', price: '12.5', description: 'Jalapeño, salsa piccante', tags: ['piccante'] },
          { id: id('i', 3), name: 'Green', price: '11.5', description: 'Burger di ceci, avocado', tags: ['veg'] },
        ] },
        { id: id('s', 2), name: 'Contorni', items: [
          { id: id('i', 4), name: 'Patatine', price: '4', description: 'Classiche o al rosmarino' },
          { id: id('i', 5), name: 'Onion rings', price: '4.5' },
        ] },
        { id: id('s', 3), name: 'Bibite', items: [
          { id: id('i', 6), name: 'Limonata fresca', price: '3.5' },
          { id: id('i', 7), name: 'Milkshake', price: '5', description: 'Vaniglia, cioccolato, fragola' },
        ] },
      ],
    },
  },
  {
    id: 'sushi',
    nome: 'Sushi & ristorante',
    descrizione: 'Copertine di sezione, sfondo scuro',
    colore: '#E9C46A',
    dati: {
      venue: 'Sakura Sushi',
      layout: 'copertine',
      font: 'classico',
      bgColor: '#14100E',
      accentColor: '#E9C46A',
      pillColor: '#E9C46A',
      sections: [
        { id: id('s', 1), name: 'Nigiri & Sashimi', note: 'Prezzo per 2 pezzi', items: [
          { id: id('i', 1), name: 'Salmone', price: '4.5' },
          { id: id('i', 2), name: 'Tonno', price: '5.5' },
          { id: id('i', 3), name: 'Gambero', price: '4' },
        ] },
        { id: id('s', 2), name: 'Uramaki', note: '8 pezzi', items: [
          { id: id('i', 4), name: 'California', price: '8.5', description: 'Surimi, avocado, cetriolo' },
          { id: id('i', 5), name: 'Spicy tuna', price: '9.5', description: 'Tonno, salsa piccante', tags: ['piccante'] },
        ] },
        { id: id('s', 3), name: 'Piatti caldi', items: [
          { id: id('i', 6), name: 'Ramen tonkotsu', price: '13', description: 'Brodo di maiale, uovo, alga nori' },
          { id: id('i', 7), name: 'Tempura mista', price: '10' },
        ] },
      ],
    },
  },
  {
    id: 'pizzeria',
    nome: 'Pizzeria',
    descrizione: 'Tab con foto a sinistra (consigliato)',
    colore: '#D62828',
    dati: {
      venue: 'Pizzeria Vesuvio',
      layout: 'tab-foto-sinistra',
      font: 'morbido',
      bgColor: '#FFFDF7',
      accentColor: '#D62828',
      photoShape: 'cerchio',
      sections: [
        { id: id('s', 1), name: 'Classiche', note: 'Impasto a lunga lievitazione, 48 ore', items: [
          { id: id('i', 1), name: 'Margherita', price: '7', description: 'Pomodoro San Marzano, fior di latte, basilico' },
          { id: id('i', 2), name: 'Marinara', price: '5.5', description: 'Pomodoro, aglio, origano', tags: ['veg'] },
          { id: id('i', 3), name: 'Diavola', price: '8.5', description: 'Salame piccante, fior di latte', tags: ['piccante'] },
          { id: id('i', 4), name: 'Capricciosa', price: '9.5', description: 'Prosciutto, funghi, carciofi, olive' },
        ] },
        { id: id('s', 2), name: 'Speciali', items: [
          { id: id('i', 5), name: 'Quattro formaggi', price: '10', description: 'Gorgonzola, taleggio, grana, fior di latte' },
          { id: id('i', 6), name: 'Ortolana', price: '9', description: 'Verdure grigliate di stagione', tags: ['veg'] },
          { id: id('i', 7), name: 'Vesuvio', price: '11', description: 'Salsiccia, friarielli, provola', tags: ['consigliato'] },
        ] },
        { id: id('s', 3), name: 'Fritti', items: [
          { id: id('i', 8), name: 'Frittatina di pasta', price: '3' },
          { id: id('i', 9), name: 'Crocchè', price: '2.5' },
        ] },
        { id: id('s', 4), name: 'Bibite', items: [
          { id: id('i', 10), name: 'Birra artigianale 33cl', price: '5' },
          { id: id('i', 11), name: 'Acqua 75cl', price: '2' },
        ] },
      ],
    },
  },
  {
    id: 'gelateria',
    nome: 'Gelateria & pasticceria',
    descrizione: 'Tab con griglia a 2 colonne',
    colore: '#E91E63',
    dati: {
      venue: 'Gelateria Luna',
      layout: 'griglia',
      font: 'amichevole',
      bgColor: '#FFF6FA',
      accentColor: '#E91E63',
      logoShape: 'arrotondato',
      sections: [
        { id: id('s', 1), name: 'Coppe', note: 'Panna montata inclusa', items: [
          { id: id('i', 1), name: 'Coppa fragola', price: '6.5', description: 'Fragole fresche e gelato fior di latte' },
          { id: id('i', 2), name: 'Coppa brownie', price: '7', description: 'Brownie caldo e cioccolato' },
          { id: id('i', 3), name: 'Banana split', price: '7.5', description: 'Tre gusti, salsa caramello' },
          { id: id('i', 4), name: 'Coppa pistacchio', price: '7.5', description: 'Pistacchio di Bronte' },
        ] },
        { id: id('s', 2), name: 'Gusti', note: 'Cono o coppetta · 2 gusti € 3,00 · 3 gusti € 3,80', items: [
          { id: id('i', 5), name: 'Limone', price: 'sorbetto', tags: ['vegano'] },
          { id: id('i', 6), name: 'Cioccolato fondente', price: 'crema' },
          { id: id('i', 7), name: 'Pistacchio', price: 'crema' },
          { id: id('i', 8), name: 'Mango', price: 'sorbetto', tags: ['vegano'] },
        ] },
        { id: id('s', 3), name: 'Torte gelato', note: 'Su prenotazione, 24 ore prima', items: [
          { id: id('i', 9), name: 'Torta 6 persone', price: '22' },
          { id: id('i', 10), name: 'Torta 10 persone', price: '34' },
        ] },
      ],
    },
  },
];
