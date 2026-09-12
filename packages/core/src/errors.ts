/**
 * Codici d'errore condivisi fra API, redirect e frontend.
 * Il client mappa il codice sul messaggio localizzato: il testo inglese qui
 * è solo un fallback per i log.
 */
export const ErrorCode = {
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  CONFLICT: 'CONFLICT',
  RATE_LIMITED: 'RATE_LIMITED',
  INTERNAL: 'INTERNAL',

  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  EMAIL_TAKEN: 'EMAIL_TAKEN',
  TOKEN_INVALID: 'TOKEN_INVALID',

  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  FEATURE_NOT_AVAILABLE: 'FEATURE_NOT_AVAILABLE',

  QR_NOT_FOUND: 'QR_NOT_FOUND',
  QR_INACTIVE: 'QR_INACTIVE',
  QR_EXPIRED: 'QR_EXPIRED',
  QR_NOT_STARTED: 'QR_NOT_STARTED',
  QR_PASSWORD_REQUIRED: 'QR_PASSWORD_REQUIRED',
  QR_PASSWORD_INVALID: 'QR_PASSWORD_INVALID',
  QR_SCAN_LIMIT_REACHED: 'QR_SCAN_LIMIT_REACHED',
  QR_STATIC_NOT_EDITABLE: 'QR_STATIC_NOT_EDITABLE',
  QR_PAYLOAD_INVALID: 'QR_PAYLOAD_INVALID',
  QR_UNREADABLE_DESIGN: 'QR_UNREADABLE_DESIGN',

  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  FILE_TYPE_NOT_ALLOWED: 'FILE_TYPE_NOT_ALLOWED',
  STORAGE_FAILED: 'STORAGE_FAILED',

  PAYMENT_FAILED: 'PAYMENT_FAILED',
  BILLING_NOT_CONFIGURED: 'BILLING_NOT_CONFIGURED',

  INVALID_CSV: 'INVALID_CSV',
  BULK_FAILED: 'BULK_FAILED',

  MAINTENANCE: 'MAINTENANCE',
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface AppErrorOptions {
  status?: number;
  details?: unknown;
  cause?: unknown;
}

/** Errore applicativo con codice stabile: l'API lo serializza così com'è. */
export class AppError extends Error {
  readonly code: ErrorCodeValue;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCodeValue, message: string, options: AppErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = 'AppError';
    this.code = code;
    this.status = options.status ?? defaultStatus(code);
    this.details = options.details;
  }

  toJSON() {
    return { error: { code: this.code, message: this.message, details: this.details } };
  }
}

function defaultStatus(code: ErrorCodeValue): number {
  switch (code) {
    case ErrorCode.UNAUTHENTICATED:
    case ErrorCode.INVALID_CREDENTIALS:
    case ErrorCode.TOKEN_INVALID:
      return 401;
    case ErrorCode.FORBIDDEN:
    case ErrorCode.EMAIL_NOT_VERIFIED:
    case ErrorCode.QUOTA_EXCEEDED:
    case ErrorCode.FEATURE_NOT_AVAILABLE:
      return 403;
    case ErrorCode.NOT_FOUND:
    case ErrorCode.QR_NOT_FOUND:
      return 404;
    case ErrorCode.CONFLICT:
    case ErrorCode.EMAIL_TAKEN:
      return 409;
    case ErrorCode.VALIDATION_FAILED:
    case ErrorCode.QR_PAYLOAD_INVALID:
    case ErrorCode.INVALID_CSV:
    case ErrorCode.FILE_TOO_LARGE:
    case ErrorCode.FILE_TYPE_NOT_ALLOWED:
      return 422;
    case ErrorCode.RATE_LIMITED:
      return 429;
    case ErrorCode.MAINTENANCE:
      return 503;
    default:
      return 500;
  }
}
