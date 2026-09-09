import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppError, ErrorCode } from '@qrv/core';
import { config } from '../config.js';

/**
 * Storage dei file caricati dagli utenti.
 * `local` scrive su disco (sviluppo senza Docker), `s3` parla con
 * MinIO / S3 / R2. L'interfaccia è identica.
 */
export interface StoredObject {
  key: string;
  size: number;
  checksum: string;
}

export interface Storage {
  readonly driver: 'local' | 's3';
  put(input: {
    body: Buffer;
    contentType: string;
    originalName: string;
    orgId: string;
  }): Promise<StoredObject>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  /** URL temporaneo per il download diretto da parte del browser. */
  signedUrl(key: string, expiresInSeconds?: number): Promise<string>;
}

function buildKey(orgId: string, originalName: string): string {
  const ext = extname(originalName).slice(0, 12).toLowerCase();
  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  return `orgs/${orgId}/${folder}/${randomUUID()}${ext}`;
}

class LocalStorage implements Storage {
  readonly driver = 'local' as const;
  private readonly root = resolve(process.cwd(), config.LOCAL_STORAGE_PATH);

  async put(input: {
    body: Buffer;
    contentType: string;
    originalName: string;
    orgId: string;
  }): Promise<StoredObject> {
    const key = buildKey(input.orgId, input.originalName);
    const path = join(this.root, key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, input.body);
    return {
      key,
      size: input.body.byteLength,
      checksum: createHash('sha256').update(input.body).digest('hex'),
    };
  }

  async get(key: string): Promise<Buffer> {
    try {
      return await readFile(join(this.root, key));
    } catch (cause) {
      throw new AppError(ErrorCode.NOT_FOUND, 'File non trovato', { cause });
    }
  }

  async delete(key: string): Promise<void> {
    await unlink(join(this.root, key)).catch(() => undefined);
  }

  /** In locale il file è servito dall'API stessa. */
  async signedUrl(key: string): Promise<string> {
    return `${config.API_URL}/api/v1/files/raw/${encodeURIComponent(key)}`;
  }
}

class S3Storage implements Storage {
  readonly driver = 's3' as const;
  private readonly client: S3Client;

  constructor() {
    this.client = new S3Client({
      region: config.S3_REGION,
      endpoint: config.S3_ENDPOINT,
      forcePathStyle: config.S3_FORCE_PATH_STYLE,
      credentials:
        config.S3_ACCESS_KEY_ID && config.S3_SECRET_ACCESS_KEY
          ? {
              accessKeyId: config.S3_ACCESS_KEY_ID,
              secretAccessKey: config.S3_SECRET_ACCESS_KEY,
            }
          : undefined,
    });
  }

  async put(input: {
    body: Buffer;
    contentType: string;
    originalName: string;
    orgId: string;
  }): Promise<StoredObject> {
    const key = buildKey(input.orgId, input.originalName);
    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: config.S3_BUCKET,
          Key: key,
          Body: input.body,
          ContentType: input.contentType,
        }),
      );
    } catch (cause) {
      throw new AppError(ErrorCode.STORAGE_FAILED, 'Caricamento del file non riuscito', { cause });
    }
    return {
      key,
      size: input.body.byteLength,
      checksum: createHash('sha256').update(input.body).digest('hex'),
    };
  }

  async get(key: string): Promise<Buffer> {
    const result = await this.client.send(
      new GetObjectCommand({ Bucket: config.S3_BUCKET, Key: key }),
    );
    const bytes = await result.Body?.transformToByteArray();
    if (!bytes) throw new AppError(ErrorCode.NOT_FOUND, 'File non trovato');
    return Buffer.from(bytes);
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: config.S3_BUCKET, Key: key }),
    );
  }

  async signedUrl(key: string, expiresInSeconds = 900): Promise<string> {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: config.S3_BUCKET, Key: key }),
      { expiresIn: expiresInSeconds },
    );
  }
}

export const storage: Storage =
  config.STORAGE_DRIVER === 's3' ? new S3Storage() : new LocalStorage();

/** Tipi MIME accettati, per categoria. Il resto viene rifiutato. */
export const ALLOWED_MIME: Record<string, string[]> = {
  pdf: ['application/pdf'],
  image: ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'],
  document: [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'text/csv',
  ],
  video: ['video/mp4', 'video/webm', 'video/quicktime'],
  audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'],
};

export function classifyMime(mime: string): string | null {
  for (const [kind, list] of Object.entries(ALLOWED_MIME)) {
    if (list.includes(mime)) return kind;
  }
  return null;
}
