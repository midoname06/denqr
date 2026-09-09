import Redis from 'ioredis';

/**
 * Cache con due implementazioni: Redis quando REDIS_URL è configurata,
 * altrimenti una versione in memoria adatta allo sviluppo su singolo processo.
 * Il resto del codice non sa quale delle due sta usando.
 */
export interface Cache {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string | string[]): Promise<void>;
  /** Incrementa un contatore e restituisce il nuovo valore. */
  incr(key: string, ttlSeconds?: number): Promise<number>;
  /** Notifica gli altri processi (usata per invalidare la cache dei redirect). */
  publish(channel: string, message: string): Promise<void>;
  subscribe(channel: string, handler: (message: string) => void): Promise<void>;
  readonly driver: 'redis' | 'memory';
  close(): Promise<void>;
}

class MemoryCache implements Cache {
  readonly driver = 'memory' as const;
  private store = new Map<string, { value: unknown; expiresAt: number | null }>();
  private handlers = new Map<string, ((message: string) => void)[]>();

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    this.store.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
    });
  }

  async del(key: string | string[]): Promise<void> {
    for (const k of Array.isArray(key) ? key : [key]) this.store.delete(k);
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    const current = (await this.get<number>(key)) ?? 0;
    const next = current + 1;
    await this.set(key, next, ttlSeconds);
    return next;
  }

  async publish(channel: string, message: string): Promise<void> {
    for (const handler of this.handlers.get(channel) ?? []) handler(message);
  }

  async subscribe(channel: string, handler: (message: string) => void): Promise<void> {
    this.handlers.set(channel, [...(this.handlers.get(channel) ?? []), handler]);
  }

  async close(): Promise<void> {
    this.store.clear();
    this.handlers.clear();
  }
}

class RedisCache implements Cache {
  readonly driver = 'redis' as const;
  private subscriber?: Redis;

  constructor(private readonly client: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.client.get(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const raw = JSON.stringify(value);
    if (ttlSeconds) await this.client.set(key, raw, 'EX', ttlSeconds);
    else await this.client.set(key, raw);
  }

  async del(key: string | string[]): Promise<void> {
    const keys = Array.isArray(key) ? key : [key];
    if (keys.length > 0) await this.client.del(...keys);
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    const value = await this.client.incr(key);
    if (value === 1 && ttlSeconds) await this.client.expire(key, ttlSeconds);
    return value;
  }

  async publish(channel: string, message: string): Promise<void> {
    await this.client.publish(channel, message);
  }

  async subscribe(channel: string, handler: (message: string) => void): Promise<void> {
    this.subscriber ??= this.client.duplicate();
    await this.subscriber.subscribe(channel);
    this.subscriber.on('message', (ch, message) => {
      if (ch === channel) handler(message);
    });
  }

  async close(): Promise<void> {
    await this.subscriber?.quit();
    await this.client.quit();
  }
}

export function createCache(redisUrl?: string): Cache {
  if (!redisUrl) return new MemoryCache();
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 2,
    lazyConnect: false,
  });
  client.on('error', (error) => {
    console.warn('[cache] Redis non raggiungibile:', error.message);
  });
  return new RedisCache(client);
}

/** Canale di invalidazione della configurazione dei QR sui nodi redirect. */
export const QR_INVALIDATE_CHANNEL = 'qr:invalidate';
export const qrCacheKey = (shortCode: string) => `qr:${shortCode}`;
