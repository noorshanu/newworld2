import { SecurityEventType } from '@database/schemas/security-event.schema';

export interface SecurityEventInput {
  type: SecurityEventType;
  userId?: string;
  ip: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

