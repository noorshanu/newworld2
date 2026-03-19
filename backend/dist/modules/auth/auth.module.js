"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const security_module_1 = require("../security/security.module");
const auth_controller_1 = require("./controller/auth.controller");
const auth_repository_1 = require("./repository/auth.repository");
const auth_service_1 = require("./service/auth.service");
const email_service_1 = require("./service/email.service");
const user_schema_1 = require("../../database/schemas/user.schema");
const email_verification_token_schema_1 = require("../../database/schemas/email-verification-token.schema");
const password_reset_token_schema_1 = require("../../database/schemas/password-reset-token.schema");
const auth_device_session_schema_1 = require("../../database/schemas/auth-device-session.schema");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            security_module_1.SecurityModule,
            mongoose_1.MongooseModule.forFeature([
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
                {
                    name: email_verification_token_schema_1.EmailVerificationToken.name,
                    schema: email_verification_token_schema_1.EmailVerificationTokenSchema,
                },
                {
                    name: password_reset_token_schema_1.PasswordResetToken.name,
                    schema: password_reset_token_schema_1.PasswordResetTokenSchema,
                },
                { name: auth_device_session_schema_1.AuthDeviceSession.name, schema: auth_device_session_schema_1.AuthDeviceSessionSchema },
            ]),
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [auth_repository_1.AuthRepository, auth_service_1.AuthService, email_service_1.EmailService],
        exports: [auth_service_1.AuthService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map