import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SecurityEvent, SecurityEventDocument } from '@database/schemas/security-event.schema';
import { Model } from 'mongoose';
import { SecurityEventInput } from '@modules/security/interfaces/security.interfaces';

@Injectable()
export class SecurityRepository {
  constructor(
    @InjectModel(SecurityEvent.name)
    private readonly securityEventModel: Model<SecurityEventDocument>,
  ) {}

  async create(input: SecurityEventInput): Promise<void> {
    await this.securityEventModel.create({
      type: input.type,
      userId: input.userId,
      ip: input.ip,
      userAgent: input.userAgent,
      metadata: input.metadata ?? {},
    });
  }
}

