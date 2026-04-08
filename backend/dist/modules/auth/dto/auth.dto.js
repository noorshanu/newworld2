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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthTokenResponseDto = exports.AuthResetPasswordDto = exports.AuthForgotPasswordDto = exports.AuthVerifyEmailDto = exports.AuthLogoutDto = exports.AuthRefreshDto = exports.AdminLoginDto = exports.AdminSignupDto = exports.AuthLoginDto = exports.AuthRegisterDto = void 0;
const class_validator_1 = require("class-validator");
const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{10,}$/; // at least 10 chars, 1 letter, 1 number
class AuthRegisterDto {
}
exports.AuthRegisterDto = AuthRegisterDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AuthRegisterDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(passwordRegex, {
        message: 'Password too weak. Use at least 10 characters including a letter and a number.',
    }),
    __metadata("design:type", String)
], AuthRegisterDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(80),
    __metadata("design:type", String)
], AuthRegisterDto.prototype, "displayName", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(64),
    __metadata("design:type", String)
], AuthRegisterDto.prototype, "referralCode", void 0);
class AuthLoginDto {
}
exports.AuthLoginDto = AuthLoginDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AuthLoginDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AuthLoginDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(/^\d{6}$/, { message: 'twoFactorCode must be a 6-digit string' }),
    __metadata("design:type", String)
], AuthLoginDto.prototype, "twoFactorCode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(128),
    __metadata("design:type", String)
], AuthLoginDto.prototype, "deviceId", void 0);
class AdminSignupDto {
}
exports.AdminSignupDto = AdminSignupDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AdminSignupDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(passwordRegex, {
        message: 'Password too weak. Use at least 10 characters including a letter and a number.',
    }),
    __metadata("design:type", String)
], AdminSignupDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(80),
    __metadata("design:type", String)
], AdminSignupDto.prototype, "displayName", void 0);
class AdminLoginDto {
}
exports.AdminLoginDto = AdminLoginDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AdminLoginDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AdminLoginDto.prototype, "password", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(128),
    __metadata("design:type", String)
], AdminLoginDto.prototype, "deviceId", void 0);
class AuthRefreshDto {
}
exports.AuthRefreshDto = AuthRefreshDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AuthRefreshDto.prototype, "refreshToken", void 0);
class AuthLogoutDto {
}
exports.AuthLogoutDto = AuthLogoutDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AuthLogoutDto.prototype, "refreshToken", void 0);
class AuthVerifyEmailDto {
}
exports.AuthVerifyEmailDto = AuthVerifyEmailDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AuthVerifyEmailDto.prototype, "token", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AuthVerifyEmailDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^\d{6}$/, { message: 'otp must be a 6-digit code' }),
    __metadata("design:type", String)
], AuthVerifyEmailDto.prototype, "otp", void 0);
class AuthForgotPasswordDto {
}
exports.AuthForgotPasswordDto = AuthForgotPasswordDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AuthForgotPasswordDto.prototype, "email", void 0);
class AuthResetPasswordDto {
}
exports.AuthResetPasswordDto = AuthResetPasswordDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AuthResetPasswordDto.prototype, "token", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AuthResetPasswordDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^\d{6}$/, { message: 'otp must be a 6-digit code' }),
    __metadata("design:type", String)
], AuthResetPasswordDto.prototype, "otp", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Matches)(passwordRegex),
    __metadata("design:type", String)
], AuthResetPasswordDto.prototype, "password", void 0);
class AuthTokenResponseDto {
}
exports.AuthTokenResponseDto = AuthTokenResponseDto;
//# sourceMappingURL=auth.dto.js.map