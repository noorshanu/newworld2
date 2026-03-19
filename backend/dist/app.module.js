"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const mongo_module_1 = require("./database/mongo/mongo.module");
const redis_module_1 = require("./database/redis/redis.module");
const auth_module_1 = require("./modules/auth/auth.module");
const user_module_1 = require("./modules/user/user.module");
const wallet_module_1 = require("./modules/wallet/wallet.module");
const ledger_module_1 = require("./modules/ledger/ledger.module");
const security_module_1 = require("./modules/security/security.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongo_module_1.MongoModule,
            redis_module_1.RedisModule,
            security_module_1.SecurityModule,
            auth_module_1.AuthModule,
            user_module_1.UserModule,
            wallet_module_1.WalletModule,
            ledger_module_1.LedgerModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map