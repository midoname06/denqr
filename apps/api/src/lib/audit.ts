import { prisma, type Prisma } from '@qrv/db';

/**
 * Registro delle azioni sensibili (punto 34 del brief).
 * Non deve mai far fallire l'operazione principale: in caso di errore
 * logghiamo e proseguiamo.
 */
export const AuditAction = {
  QR_CREATED: 'qr.created',
  QR_UPDATED: 'qr.updated',
  QR_DESTINATION_CHANGED: 'qr.destination_changed',
  QR_DESIGN_CHANGED: 'qr.design_changed',
  QR_ARCHIVED: 'qr.archived',
  QR_DELETED: 'qr.deleted',
  QR_DUPLICATED: 'qr.duplicated',
  FOLDER_CREATED: 'folder.created',
  FOLDER_DELETED: 'folder.deleted',
  FILE_UPLOADED: 'file.uploaded',
  FILE_DELETED: 'file.deleted',
  SUBSCRIPTION_CHANGED: 'subscription.changed',
  /** Acquisto di un piano a pagamento (non i rinnovi): fa scattare la notifica allo staff. */
  SUBSCRIPTION_STARTED: 'subscription.started',
  SUBSCRIPTION_GIFTED: 'subscription.gifted',
  SUBSCRIPTION_GIFT_REVOKED: 'subscription.gift_revoked',
  MEMBER_INVITED: 'member.invited',
  MEMBER_ROLE_CHANGED: 'member.role_changed',
  MEMBER_REMOVED: 'member.removed',
  API_KEY_CREATED: 'api_key.created',
  API_KEY_REVOKED: 'api_key.revoked',
  WEBHOOK_CREATED: 'webhook.created',
  WEBHOOK_DELETED: 'webhook.deleted',
  OAUTH_APP_CREATED: 'oauth.app_created',
  OAUTH_APP_DELETED: 'oauth.app_deleted',
  OAUTH_GRANTED: 'oauth.granted',
  OAUTH_REVOKED: 'oauth.revoked',
  DOMAIN_ADDED: 'domain.added',
  LOGIN: 'auth.login',
  LOGOUT: 'auth.logout',
  PASSWORD_CHANGED: 'auth.password_changed',
  TOTP_ENABLED: 'auth.totp_enabled',
  TOTP_DISABLED: 'auth.totp_disabled',
  MAINTENANCE_CHANGED: 'platform.maintenance_changed',
  BACKUP_CREATED: 'platform.backup_created',
  BACKUP_DELETED: 'platform.backup_deleted',
  PLAN_UPDATED: 'platform.plan_updated',
  COUPON_CREATED: 'platform.coupon_created',
  COUPON_UPDATED: 'platform.coupon_updated',
  COUPON_SENT: 'platform.coupon_sent',
  STAFF_ROLE_CHANGED: 'platform.staff_role_changed',
  STAFF_SESSION_REVOKED: 'platform.staff_session_revoked',
  USER_UPDATED: 'platform.user_updated',
  USER_DELETED: 'platform.user_deleted',
  SETTINGS_CHANGED: 'platform.settings_changed',
  TICKET_UPDATED: 'support.ticket_updated',
  TICKET_REPLIED: 'support.ticket_replied',
} as const;

export type AuditActionValue = (typeof AuditAction)[keyof typeof AuditAction];

export async function audit(input: {
  orgId: string;
  userId?: string | null;
  action: AuditActionValue;
  targetType?: string;
  targetId?: string;
  metadata?: Prisma.InputJsonValue;
  ip?: string;
}): Promise<void> {
  // In background: la risposta all'utente non aspetta il registro.
  void prisma.auditLog
    .create({
      data: {
        orgId: input.orgId,
        userId: input.userId ?? null,
        action: input.action,
        targetType: input.targetType ?? null,
        targetId: input.targetId ?? null,
        metadata: input.metadata,
        ip: input.ip ?? null,
      },
    })
    .catch((error: unknown) => {
      console.warn('[audit] scrittura non riuscita:', (error as Error).message);
    });
}

const GIORNI_RETENTION = 180;

/** Cancella le righe più vecchie di 180 giorni: la tabella non cresce all'infinito. */
export async function pulisciAuditVecchi(): Promise<number> {
  const limite = new Date(Date.now() - GIORNI_RETENTION * 86_400_000);
  const r = await prisma.auditLog.deleteMany({ where: { createdAt: { lt: limite } } });
  // Tentativi di login ed eventi Stripe: 90 giorni bastano.
  const limite90 = new Date(Date.now() - 90 * 86_400_000);
  await prisma.loginAttempt.deleteMany({ where: { createdAt: { lt: limite90 } } });
  await prisma.stripeEvent.deleteMany({ where: { createdAt: { lt: limite90 } } });
  return r.count;
}
