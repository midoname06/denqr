import { createCache, QR_INVALIDATE_CHANNEL, qrCacheKey, type Cache } from '@qrv/cache';
import { config } from '../config.js';

export const cache: Cache = createCache(config.REDIS_URL);
export { QR_INVALIDATE_CHANNEL, qrCacheKey };
export type { Cache } from '@qrv/cache';
