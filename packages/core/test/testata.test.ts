import { describe, expect, it } from 'vitest';
import { cssTestata, idealabDocument, parsePayload, quizDocument, testataPulita, type QuizData } from '../src/index.js';

const quiz: QuizData = { title: 'Q', lang: 'it', pubblicato: true, domande: [{ id: 'q1', tipo: 'vf', testo: 'Vero?', opzioni: [], corretta: 0 }] };
const opts = { inizioUrl: '#', fineUrl: '#' };

describe('Intestazione personalizzata', () => {
  it('pulisce i valori: fuori misura tornano nei limiti, URL e colori pericolosi si scartano', () => {
    const t = testataPulita({ sfondo: 'foto', foto: 'https://x.it/a.png") } body{display:none', x: 500, y: -3, titolo: 99, altezza: 5, testo: 'red;}' });
    expect(t).toMatchObject({ sfondo: 'tema', x: 100, y: 0, titolo: 44, altezza: 160 });
    expect(t?.foto).toBeUndefined();
    expect(t?.testo).toBeUndefined();
    expect(testataPulita('ciao')).toBeUndefined();
    expect(testataPulita({ sfondo: 'colore', colore: '#AABBCC' })?.sfondo).toBe('colore');
  });

  it('va negli schemi di Quiz e IdeaLab e nelle pagine', () => {
    const testata = { sfondo: 'foto', foto: 'https://api.denqr.com/f/1.jpg', velo: 40, x: 0, y: 100, allinea: 'left', titolo: 34, altezza: 300, icona: false };
    expect(parsePayload('denqrquiz', { ...quiz, testata }).testata).toMatchObject({ x: 0, foto: 'https://api.denqr.com/f/1.jpg' });
    expect(parsePayload('idealab', { title: 'L', testata }).testata).toMatchObject({ y: 100 });
    const q = quizDocument({ ...quiz, testata } as QuizData, opts);
    expect(q).toContain('class="qz-testa tt"');
    expect(q).toContain('url("https://api.denqr.com/f/1.jpg")');
    expect(idealabDocument({ title: 'L', testata } as never, { actionUrl: '#' })).toContain('class="df-testa tt"');
    expect(quizDocument(quiz, opts)).not.toContain('qz-testa tt');
    expect(cssTestata(undefined, '.x', '')).toBe('');
  });
});
