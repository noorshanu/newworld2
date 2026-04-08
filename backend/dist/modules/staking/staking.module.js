"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StakingModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const auth_module_1 = require("../auth/auth.module");
const staking_plan_schema_1 = require("../../database/schemas/staking-plan.schema");
const staking_position_schema_1 = require("../../database/schemas/staking-position.schema");
const user_schema_1 = require("../../database/schemas/user.schema");
const staking_controller_1 = require("./staking.controller");
const staking_service_1 = require("./staking.service");
let StakingModule = class StakingModule {
};
exports.StakingModule = StakingModule;
exports.StakingModule = StakingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            mongoose_1.MongooseModule.forFeature([
                { name: staking_plan_schema_1.StakingPlan.name, schema: staking_plan_schema_1.StakingPlanSchema },
                { name: staking_position_schema_1.StakingPosition.name, schema: staking_position_schema_1.StakingPositionSchema },
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
            ]),
        ],
        controllers: [staking_controller_1.StakingController],
        providers: [staking_service_1.StakingService],
        exports: [staking_service_1.StakingService],
    })
], StakingModule);
//# sourceMappingURL=staking.module.js.map