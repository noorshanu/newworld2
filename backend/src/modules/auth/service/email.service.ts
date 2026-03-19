import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';
import { env } from '@common/config/env';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter?: Transporter;

  constructor() {
    const hasSmtp =
      env.EMAIL_SMTP_HOST && env.EMAIL_SMTP_PORT && env.EMAIL_SMTP_USER && env.EMAIL_SMTP_PASS;

    if (!hasSmtp) {
      // For dev/test you can wire a provider; production should set SMTP envs.
      this.transporter = undefined;
      return;
    }

    this.transporter = nodemailer.createTransport({
      host: env.EMAIL_SMTP_HOST,
      port: env.EMAIL_SMTP_PORT,
      secure: env.EMAIL_SMTP_PORT === 465,
      auth: {
        user: env.EMAIL_SMTP_USER,
        pass: env.EMAIL_SMTP_PASS,
      },
    });
  }

  async sendMail(params: {
    to: string;
    subject: string;
    text: string;
  }): Promise<void> {
    if (!this.transporter) {
      // No SMTP configured: log and fail so clients can detect misconfiguration.
      this.logger.error(
        `SMTP is not configured (EMAIL_SMTP_HOST/USER/PASS missing). Would send to=${params.to} subject="${params.subject}"`,
      );
      throw new Error('EMAIL_SMTP_NOT_CONFIGURED');
    }

    await this.transporter.sendMail({
      from: env.EMAIL_FROM,
      to: params.to,
      subject: params.subject,
      text: params.text,
    });
  }

  async sendEmailVerification(params: { to: string; token: string }): Promise<void> {
    const baseUrl = env.BASE_URL ?? '';
    const link = baseUrl ? `${baseUrl}/verify-email?token=${encodeURIComponent(params.token)}` : '';

    await this.sendMail({
      to: params.to,
      subject: 'Verify your email - NEWWORLDCHAT V3',
      text: `Verify your email to activate your account.\n\nToken: ${params.token}\n${link ? `Verify link: ${link}` : ''}\n`,
    });
  }

  async sendPasswordReset(params: { to: string; token: string }): Promise<void> {
    const baseUrl = env.BASE_URL ?? '';
    const link = baseUrl ? `${baseUrl}/reset-password?token=${encodeURIComponent(params.token)}` : '';

    await this.sendMail({
      to: params.to,
      subject: 'Reset your password - NEWWORLDCHAT V3',
      text: `Use the token below to reset your password.\n\nToken: ${params.token}\n${link ? `Reset link: ${link}` : ''}\n`,
    });
  }
}

