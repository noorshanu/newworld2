import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import nodemailer, { Transporter } from 'nodemailer';
import { env } from '@common/config/env';

const APP_NAME = 'NEWWORLDCHAT V3';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter?: Transporter;
  private readonly mailFrom: string;

  constructor() {
    const hasSmtp =
      Boolean(env.EMAIL_SMTP_HOST) &&
      env.EMAIL_SMTP_PORT != null &&
      Boolean(env.EMAIL_SMTP_USER) &&
      Boolean(env.EMAIL_SMTP_PASS);

    this.mailFrom = env.EMAIL_FROM?.trim() || env.EMAIL_SMTP_USER || 'noreply@localhost';

    if (!hasSmtp) {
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

  private async sendRichMail(params: {
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<void> {
    if (!this.transporter) {
      this.logger.error(
        `SMTP is not configured. Would send to=${params.to} subject="${params.subject}"`,
      );
      throw new ServiceUnavailableException(
        'Email is not configured. Add SMTP settings to .env — see backend/.env.example and README.',
      );
    }

    try {
      await this.transporter.sendMail({
        from: this.mailFrom,
        to: params.to,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const code = (err as NodeJS.ErrnoException)?.code;
      this.logger.error(
        `SMTP send failed [${code ?? '—'}]: ${msg}`,
        err instanceof Error ? err.stack : undefined,
      );

      const host = env.EMAIL_SMTP_HOST ?? '(unset)';
      let hint =
        'Check EMAIL_SMTP_HOST, EMAIL_SMTP_PORT (587 for Gmail), EMAIL_SMTP_USER, and EMAIL_SMTP_PASS.';

      if (code === 'ENOTFOUND' || /\bENOTFOUND\b/i.test(msg)) {
        hint = `DNS could not resolve SMTP host "${host}". Fix the spelling or your network.`;
      } else if (
        code === 'EAUTH' ||
        /535|Invalid login|authentication failed|bad credentials/i.test(msg)
      ) {
        hint =
          'SMTP login failed. For Gmail: use an App Password (Google Account → Security → App passwords) as EMAIL_SMTP_PASS, not your normal password. User must be the full email.';
      } else if (code === 'ETIMEDOUT' || code === 'ECONNREFUSED') {
        hint = `Could not reach ${host}:${env.EMAIL_SMTP_PORT}. Try port 587, disable VPN/firewall blocking outbound SMTP, or confirm the host is correct.`;
      }

      throw new BadGatewayException(`Could not send email. ${hint}`);
    }
  }

  async sendSignupVerification(params: {
    to: string;
    token: string;
    otp: string;
    displayName?: string;
  }): Promise<void> {
    const baseUrl = env.BASE_URL?.replace(/\/$/, '') ?? '';
    const link = baseUrl
      ? `${baseUrl}/auth/verify-email?token=${encodeURIComponent(params.token)}`
      : '';
    const namePlain = params.displayName?.trim() ?? '';
    const greetingText = namePlain ? `Hi ${namePlain},` : 'Hi,';
    const greetingHtml = namePlain ? `Hi ${escapeHtml(namePlain)},` : 'Hi,';

    const text = [
      greetingText,
      '',
      `Welcome to ${APP_NAME}. Use the code below or the link to verify your email.`,
      '',
      `Your verification code: ${params.otp}`,
      '',
      link ? `Verify link: ${link}` : `Or paste this token in the app: ${params.token}`,
      '',
      'This code expires in 24 hours.',
      '',
      `— ${APP_NAME}`,
    ].join('\n');

    const html = `
<!DOCTYPE html>
<html>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #18181b; max-width: 560px;">
  <p>${greetingHtml}</p>
  <p>Welcome to <strong>${escapeHtml(APP_NAME)}</strong>. Confirm your email with the code below or the button.</p>
  <p style="font-size: 28px; font-weight: 700; letter-spacing: 0.25em; margin: 24px 0;">${escapeHtml(params.otp)}</p>
  ${link ? `<p><a href="${escapeHtml(link)}" style="display: inline-block; padding: 12px 20px; background: #2563eb; color: #fff; text-decoration: none; border-radius: 8px;">Verify email</a></p>
  <p style="font-size: 12px; color: #71717a;">If the button does not work, copy this URL:<br/><span style="word-break: break-all;">${escapeHtml(link)}</span></p>` : `<p style="font-size: 12px; color: #71717a;">Set BASE_URL in server env for a one-click link.</p>`}
  <p style="font-size: 13px; color: #71717a;">This code expires in 24 hours. If you did not sign up, you can ignore this message.</p>
  <p>— ${escapeHtml(APP_NAME)}</p>
</body>
</html>`;

    await this.sendRichMail({
      to: params.to,
      subject: `Verify your email — ${APP_NAME}`,
      text,
      html,
    });
  }

  async sendWelcome(params: { to: string; displayName?: string }): Promise<void> {
    const baseUrl = env.BASE_URL?.replace(/\/$/, '') ?? '';
    const loginUrl = baseUrl ? `${baseUrl}/login` : '';
    const name = params.displayName?.trim() || 'there';
    const text = [
      `Hi ${name},`,
      '',
      `Your email is verified. You're all set to use ${APP_NAME}.`,
      '',
      loginUrl ? `Sign in: ${loginUrl}` : 'Sign in with the app using your email and password.',
      '',
      `— ${APP_NAME}`,
    ].join('\n');

    const html = `
<!DOCTYPE html>
<html>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #18181b; max-width: 560px;">
  <p>Hi ${escapeHtml(name)},</p>
  <p>Your email is verified. Welcome to <strong>${escapeHtml(APP_NAME)}</strong> — you're ready to go.</p>
  ${loginUrl ? `<p><a href="${escapeHtml(loginUrl)}" style="display: inline-block; padding: 12px 20px; background: #2563eb; color: #fff; text-decoration: none; border-radius: 8px;">Sign in</a></p>` : ''}
  <p style="font-size: 13px; color: #71717a;">If you need help, reply to this email if your provider allows it.</p>
  <p>— ${escapeHtml(APP_NAME)}</p>
</body>
</html>`;

    await this.sendRichMail({
      to: params.to,
      subject: `Welcome to ${APP_NAME}`,
      text,
      html,
    });
  }

  async sendPasswordReset(params: { to: string; token: string; otp: string }): Promise<void> {
    const baseUrl = env.BASE_URL?.replace(/\/$/, '') ?? '';
    const link = baseUrl
      ? `${baseUrl}/reset-password?token=${encodeURIComponent(params.token)}`
      : '';

    const text = [
      'Hi,',
      '',
      `We received a request to reset your ${APP_NAME} password.`,
      '',
      `Your reset code: ${params.otp}`,
      '',
      link ? `Reset link: ${link}` : `Use this token in the app: ${params.token}`,
      '',
      'This code expires in 30 minutes. If you did not request a reset, ignore this email.',
      '',
      `— ${APP_NAME}`,
    ].join('\n');

    const html = `
<!DOCTYPE html>
<html>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #18181b; max-width: 560px;">
  <p>Hi,</p>
  <p>We received a request to reset your <strong>${escapeHtml(APP_NAME)}</strong> password.</p>
  <p style="font-size: 28px; font-weight: 700; letter-spacing: 0.25em; margin: 24px 0;">${escapeHtml(params.otp)}</p>
  ${link ? `<p><a href="${escapeHtml(link)}" style="display: inline-block; padding: 12px 20px; background: #2563eb; color: #fff; text-decoration: none; border-radius: 8px;">Reset password</a></p>
  <p style="font-size: 12px; color: #71717a; word-break: break-all;">${escapeHtml(link)}</p>` : ''}
  <p style="font-size: 13px; color: #71717a;">Expires in 30 minutes. If this wasn't you, you can ignore this message.</p>
  <p>— ${escapeHtml(APP_NAME)}</p>
</body>
</html>`;

    await this.sendRichMail({
      to: params.to,
      subject: `Reset your password — ${APP_NAME}`,
      text,
      html,
    });
  }

  async sendPasswordChangedNotice(params: { to: string }): Promise<void> {
    const text = [
      'Hi,',
      '',
      `Your ${APP_NAME} password was just changed.`,
      '',
      'If this was you, no action is needed.',
      'If you did not change it, reset your password immediately and contact support if you suspect unauthorized access.',
      '',
      `— ${APP_NAME}`,
    ].join('\n');

    const html = `
<!DOCTYPE html>
<html>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #18181b; max-width: 560px;">
  <p>Hi,</p>
  <p>Your <strong>${escapeHtml(APP_NAME)}</strong> password was just changed.</p>
  <p>If this was you, no action is needed. If not, secure your account right away.</p>
  <p>— ${escapeHtml(APP_NAME)}</p>
</body>
</html>`;

    await this.sendRichMail({
      to: params.to,
      subject: `Your password was changed — ${APP_NAME}`,
      text,
      html,
    });
  }
}
