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
exports.UserSchema = exports.User = exports.UserStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "ACTIVE";
    UserStatus["PENDING_VERIFICATION"] = "PENDING_VERIFICATION";
    UserStatus["SUSPENDED"] = "SUSPENDED";
    UserStatus["BLOCKED"] = "BLOCKED";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
let User = class User {
};
exports.User = User;
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        index: true,
    }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], User.prototype, "password", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        required: false,
        unique: true,
        sparse: true,
        trim: true,
        index: true,
    }),
    __metadata("design:type", String)
], User.prototype, "username", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        required: true,
        enum: UserStatus,
        default: UserStatus.PENDING_VERIFICATION,
        index: true,
    }),
    __metadata("design:type", String)
], User.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], User.prototype, "referralCode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], User.prototype, "avatarUrl", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false, trim: true }),
    __metadata("design:type", String)
], User.prototype, "displayName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, required: true, default: false, index: true }),
    __metadata("design:type", Boolean)
], User.prototype, "isAdmin", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, required: false }),
    __metadata("design:type", Date)
], User.prototype, "emailVerifiedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, required: true, default: false }),
    __metadata("design:type", Boolean)
], User.prototype, "twoFAEnabled", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], User.prototype, "twoFASecretEncrypted", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: {
            balance: { type: Number, required: true, default: 0 },
            tokenBalances: {
                type: {
                    NWC: { type: Number, required: true, default: 0 },
                    USDC: { type: Number, required: true, default: 0 },
                    BTC: { type: Number, required: true, default: 0 },
                },
                required: true,
                default: () => ({ NWC: 0, USDC: 0, BTC: 0 }),
            },
            ldpBalance: { type: Number, required: true, default: 0 },
            tapCount: { type: Number, required: true, default: 0 },
            ownedTier: { type: Number, required: true, default: 0 },
            purchasedBoosterIds: { type: [String], required: true, default: [] },
            activeBoosterId: { type: String, required: false },
            activeBoosterExpiresAt: { type: Date, required: false },
            updatedAt: { type: Date, required: true, default: () => new Date() },
        },
        required: true,
        default: () => ({
            balance: 0,
            tokenBalances: { NWC: 0, USDC: 0, BTC: 0 },
            ldpBalance: 0,
            tapCount: 0,
            ownedTier: 0,
            purchasedBoosterIds: [],
            updatedAt: new Date(),
        }),
    }),
    __metadata("design:type", Object)
], User.prototype, "mining", void 0);
exports.User = User = __decorate([
    (0, mongoose_1.Schema)({ timestamps: { createdAt: true, updatedAt: false } })
], User);
exports.UserSchema = mongoose_1.SchemaFactory.createForClass(User);
//# sourceMappingURL=user.schema.js.map