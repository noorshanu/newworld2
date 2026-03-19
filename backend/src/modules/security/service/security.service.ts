import { Injectable } from '@nestjs/common';
import { SecurityEventType } from '@database/schemas/security-event.schema';
import { SecurityEventInput } from '@modules/security/interfaces/security.interfaces';
import { SecurityRepository } from '@modules/security/repository/security.repository';

@Injectable()
export class SecurityService {
  constructor(private readonly securityRepository: SecurityRepository) {}

  async logEvent(input: SecurityEventInput): Promise<void> {
    // Defensive: ensure we always have required fields.
    const type = input.type ?? SecurityEventType.SUSPICIOUS_ACTIVITY;
    await this.securityRepository.create({
      ...input,
      type,
    });
  }
}

