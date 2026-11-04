import { ApiError, api, friendlyError } from '@/lib/api';

/**
 * authService — chiama l'API reale (`apps/api`).
 *
 * La sessione vive in un cookie httpOnly impostato dal server: qui non si
 * legge né si scrive alcun token, il browser lo allega da solo a ogni
 * richiesta (`credentials: 'include'` nel client HTTP).
 */

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: true; totpRequired: true; token: string }
  | { ok: false; message: string };

export async function login(input: { email: string; password: string; lingua?: string }): Promise<AuthResult> {
  try {
    const res = await api<{ user: AuthUser } | { totpRequired: true; token: string }>('/api/v1/auth/login', {
      method: 'POST',
      /* `lingua`: la lingua del sito da cui si accede, la dashboard si apre in quella. */
      body: { email: input.email, password: input.password, ...(input.lingua ? { lingua: input.lingua } : {}) },
    });
    if ('totpRequired' in res) return { ok: true, totpRequired: true, token: res.token };
    return { ok: true, user: res.user };
  } catch (error) {
    return { ok: false, message: friendlyError(error, 'Accesso non riuscito. Riprova.') };
  }
}

/** Secondo passo del login: codice dell'app di autenticazione (o di recupero). */
export async function loginTotp(input: { token: string; code: string }): Promise<AuthResult> {
  try {
    const res = await api<{ user: AuthUser }>('/api/v1/auth/login/totp', { method: 'POST', body: input });
    return { ok: true, user: res.user };
  } catch (error) {
    return { ok: false, message: friendlyError(error, 'Codice non valido.') };
  }
}

/* ---------------------------------------------- due fattori (impostazioni) -- */

export function totpSetup(): Promise<{ secret: string; otpauthUrl: string; qrSvg: string }> {
  return api('/api/v1/auth/totp/setup', { method: 'POST' });
}

export function totpConfirm(code: string): Promise<{ ok: true; recoveryCodes: string[] }> {
  return api('/api/v1/auth/totp/confirm', { method: 'POST', body: { code } });
}

export function totpDisable(input: { password: string; code: string }): Promise<{ ok: true }> {
  return api('/api/v1/auth/totp/disable', { method: 'POST', body: input });
}

export function changePassword(input: { currentPassword: string; newPassword: string }): Promise<{ ok: true }> {
  return api('/api/v1/auth/change-password', { method: 'POST', body: input });
}

export async function register(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  /** Lingua del sito da cui ci si registra: email e dashboard in quella lingua. */
  lingua?: string;
  /** Consenso alle email promozionali (casella non spuntata di default). */
  newsletter?: boolean;
}): Promise<AuthResult> {
  const name = `${input.firstName} ${input.lastName}`.trim();
  try {
    const res = await api<{ user: AuthUser }>('/api/v1/auth/register', {
      method: 'POST',
      body: { name, email: input.email, password: input.password, lingua: input.lingua, newsletter: input.newsletter ?? false },
    });
    return { ok: true, user: res.user };
  } catch (error) {
    return { ok: false, message: friendlyError(error, 'Registrazione non riuscita. Riprova.') };
  }
}

export async function logout(): Promise<void> {
  await api('/api/v1/auth/logout', { method: 'POST' }).catch(() => undefined);
}

export async function forgotPassword(email: string): Promise<{ ok: true }> {
  await api('/api/v1/auth/forgot-password', { method: 'POST', body: { email } });
  return { ok: true };
}

export async function resendVerification(): Promise<{ ok: boolean; alreadyVerified?: boolean }> {
  try {
    return await api('/api/v1/auth/resend-verification', { method: 'POST' });
  } catch {
    return { ok: false };
  }
}

export async function verifyEmail(token: string): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await api('/api/v1/auth/verify-email', { method: 'POST', body: { token } });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: friendlyError(error, 'Il link di verifica non è valido o è scaduto.'),
    };
  }
}

export async function resetPassword(
  token: string,
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await api('/api/v1/auth/reset-password', { method: 'POST', body: { token, password } });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: friendlyError(error, 'Impossibile reimpostare la password. Riprova.'),
    };
  }
}

export { ApiError };
