"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MiningModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const auth_module_1 = require("../auth/auth.module");
const user_schema_1 = require("../../database/schemas/user.schema");
const mining_booster_schema_1 = require("../../database/schemas/mining-booster.schema");
const mining_rank_tier_schema_1 = require("../../database/schemas/mining-rank-tier.schema");
const mining_config_schema_1 = require("../../database/schemas/mining-config.schema");
const mining_controller_1 = require("./mining.controller");
const mining_repository_1 = require("./mining.repository");
const mining_service_1 = require("./mining.service");
let MiningModule = class MiningModule {
};
exports.MiningModule = MiningModule;
exports.MiningModule = MiningModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            mongoose_1.MongooseModule.forFeature([
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
                { name: mining_booster_schema_1.MiningBooster.name, schema: mining_booster_schema_1.MiningBoosterSchema },
                { name: mining_rank_tier_schema_1.MiningRankTier.name, schema: mining_rank_tier_schema_1.MiningRankTierSchema },
                { name: mining_config_schema_1.MiningConfig.name, schema: mining_config_schema_1.MiningConfigSchema },
            ]),
        ],
        controllers: [mining_controller_1.MiningController],
        providers: [mining_repository_1.MiningRepository, mining_service_1.MiningService],
        exports: [mining_service_1.MiningService],
    })
], MiningModule);
//# sourceMappingURL=mining.module.js.map