import { describe, expect, it } from 'vitest';
import { embedVideo, getPlugin } from '../src/index.js';

describe('embedVideo', () => {
  it('riconosce YouTube nelle varie forme e usa il dominio senza cookie', () => {
    for (const url of [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/dQw4w9WgXcQ',
      'https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=10',
      'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    ]) {
      expect(embedVideo(url)).toEqual({ provider: 'youtube', embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ' });
    }
  });

  it('riconosce Vimeo con dnt', () => {
    expect(embedVideo('https://vimeo.com/123456789')).toEqual({ provider: 'vimeo', embedUrl: 'https://player.vimeo.com/video/123456789?dnt=1' });
  });

  it('per tutto il resto restituisce null (si usa <video>)', () => {
    expect(embedVideo('https://cdn.esempio.it/clip.mp4')).toBeNull();
    expect(embedVideo('non è un url')).toBeNull();
    expect(embedVideo('https://www.youtube.com/')).toBeNull();
  });
});

describe('tipo Video', () => {
  const schema = getPlugin('video').schema;

  it('richiede un link o un file', () => {
    expect(schema.safeParse({ title: 'x' }).success).toBe(false);
    expect(schema.safeParse({ url: 'https://youtu.be/abc123' }).success).toBe(true);
    expect(schema.safeParse({ fileId: 'f1' }).success).toBe(true);
  });

  it('rifiuta link senza http(s)', () => {
    expect(schema.safeParse({ url: 'javascript:alert(1)' }).success).toBe(false);
    expect(schema.safeParse({ url: 'https://ok.it/v.mp4', buttonUrl: 'ftp://x' }).success).toBe(false);
  });

  it('è solo dinamico con pagina ospitata', () => {
    const p = getPlugin('video');
    expect(p.supportsStatic).toBe(false);
    expect(p.hostedPage).toBe(true);
  });
});
