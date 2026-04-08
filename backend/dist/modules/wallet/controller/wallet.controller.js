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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../../../common/auth/jwt-auth.guard");
const wallet_service_1 = require("../service/wallet.service");
const wallet_dto_1 = require("../dto/wallet.dto");
let WalletController = class WalletController {
    constructor(walletService) {
        this.walletService = walletService;
    }
    getBalance(_query) {
        return this.walletService.getBalance();
    }
    getAssets() {
        return this.walletService.getAssets();
    }
    /** Exchange-style custodial deposit addresses (unique per user). */
    async custodialOverview(req) {
        const wallets = await this.walletService.listCustodial(req.user.userId);
        const treasury = this.walletService.getTreasuryPublic();
        return {
            wallets,
            treasury,
            explanation: 'Your addresses are for deposits only. The platform treasury is where consolidated funds are settled—similar to an exchange hot wallet. Private keys stay encrypted on the server.',
        };
    }
    async createCustodial(dto, req) {
        const wallet = await this.walletService.createCustodial(req.user.userId, dto.chain);
        return {
            wallet,
            message: dto.chain === 'evm'
                ? 'Ethereum-compatible wallet created. Send only supported assets to this address.'
                : 'Solana wallet created. Send only SOL or supported SPL tokens to this address.',
        };
    }
};
exports.WalletController = WalletController;
__decorate([
    (0, common_1.Get)('balance'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [wallet_dto_1.GetWalletBalanceDto]),
    __metadata("design:returntype", void 0)
], WalletController.prototype, "getBalance", null);
__decorate([
    (0, common_1.Get)('assets'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WalletController.prototype, "getAssets", null);
__decorate([
    (0, common_1.Get)('custodial'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WalletController.prototype, "custodialOverview", null);
__decorate([
    (0, common_1.Post)('custodial'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [wallet_dto_1.CreateCustodialWalletDto, Object]),
    __metadata("design:returntype", Promise)
], WalletController.prototype, "createCustodial", null);
exports.WalletController = WalletController = __decorate([
    (0, common_1.Controller)('wallet'),
    __metadata("design:paramtypes", [wallet_service_1.WalletService])
], WalletController);
//# sourceMappingURL=wallet.controller.js.map