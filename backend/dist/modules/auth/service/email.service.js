"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../../../common/config/env");
let EmailService = EmailService_1 = class EmailService {
    constructor() {
        this.logger = new common_1.Logger(EmailService_1.name);
        const hasSmtp = env_1.env.EMAIL_SMTP_HOST && env_1.env.EMAIL_SMTP_PORT && env_1.env.EMAIL_SMTP_USER && env_1.env.EMAIL_SMTP_PASS;
        if (!hasSmtp) {
            // For dev/test you can wire a provider; production should set SMTP envs.
            this.transporter = undefined;
            return;
        }
        this.transporter = nodemailer_1.default.createTransport({
            host: env_1.env.EMAIL_SMTP_HOST,
            port: env_1.env.EMAIL_SMTP_PORT,
            secure: env_1.env.EMAIL_SMTP_PORT === 465,
            auth: {
                user: env_1.env.EMAIL_SMTP_USER,
                pass: env_1.env.EMAIL_SMTP_PASS,
            },
        });
    }
    async sendMail(params) {
        if (!this.transporter) {
            // No SMTP configured: log and fail so clients can detect misconfiguration.
            this.logger.error(`SMTP is not configured (EMAIL_SMTP_HOST/USER/PASS missing). Would send to=${params.to} subject="${params.subject}"`);
            throw new Error('EMAIL_SMTP_NOT_CONFIGURED');
        }
        await this.transporter.sendMail({
            from: env_1.env.EMAIL_FROM,
            to: params.to,
            subject: params.subject,
            text: params.text,
        });
    }
    async sendEmailVerification(params) {
        const baseUrl = env_1.env.BASE_URL ?? '';
        const link = baseUrl ? `${baseUrl}/verify-email?token=${encodeURIComponent(params.token)}` : '';
        await this.sendMail({
            to: params.to,
            subject: 'Verify your email - NEWWORLDCHAT V3',
            text: `Verify your email to activate your account.\n\nToken: ${params.token}\n${link ? `Verify link: ${link}` : ''}\n`,
        });
    }
    async sendPasswordReset(params) {
        const baseUrl = env_1.env.BASE_URL ?? '';
        const link = baseUrl ? `${baseUrl}/reset-password?token=${encodeURIComponent(params.token)}` : '';
        await this.sendMail({
            to: params.to,
            subject: 'Reset your password - NEWWORLDCHAT V3',
            text: `Use the token below to reset your password.\n\nToken: ${params.token}\n${link ? `Reset link: ${link}` : ''}\n`,
        });
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], EmailService);
//# sourceMappingURL=email.service.js.map