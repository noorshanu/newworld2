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
exports.WalletService = void 0;
const common_1 = require("@nestjs/common");
const ethers_1 = require("ethers");
const web3_js_1 = require("@solana/web3.js");
const mongoose_1 = require("mongoose");
const env_1 = require("../../../common/config/env");
const wallet_repository_1 = require("../repository/wallet.repository");
const wallet_crypto_utils_1 = require("../utils/wallet-crypto.utils");
let WalletService = class WalletService {
    constructor(walletRepository) {
        this.walletRepository = walletRepository;
    }
    async getBalance() {
        return [];
    }
    async getAssets() {
        return [];
    }
    getTreasuryPublic() {
        return {
            evm: env_1.env.TREASURY_EVM_ADDRESS ?? null,
            solana: env_1.env.TREASURY_SOL_ADDRESS ?? null,
        };
    }
    async listCustodial(userId) {
        const rows = await this.walletRepository.findByUser(new mongoose_1.Types.ObjectId(userId));
        return rows.map((r) => ({
            chain: r.chain,
            address: r.address,
            createdAt: r.createdAt?.toISOString?.() ?? undefined,
        }));
    }
    async createCustodial(userId, chain) {
        const uid = new mongoose_1.Types.ObjectId(userId);
        const existing = await this.walletRepository.findByUserAndChain(uid, chain);
        if (existing) {
            throw new common_1.ConflictException(`You already have a ${chain.toUpperCase()} deposit wallet.`);
        }
        let address;
        let secretPlain;
        if (chain === 'evm') {
            const w = ethers_1.Wallet.createRandom();
            address = (0, ethers_1.getAddress)(w.address);
            secretPlain = w.privateKey;
        }
        else {
            const kp = web3_js_1.Keypair.generate();
            address = kp.publicKey.toBase58();
            secretPlain = Buffer.from(kp.secretKey).toString('base64');
        }
        const encryptedSecret = (0, wallet_crypto_utils_1.encryptWalletSecret)(secretPlain);
        const doc = await this.walletRepository.createCustodial({
            userId: uid,
            chain,
            address,
            encryptedSecret,
        });
        return {
            chain: doc.chain,
            address: doc.address,
            createdAt: doc.createdAt?.toISOString?.(),
        };
    }
};
exports.WalletService = WalletService;
exports.WalletService = WalletService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [wallet_repository_1.WalletRepository])
], WalletService);
//# sourceMappingURL=wallet.service.js.map