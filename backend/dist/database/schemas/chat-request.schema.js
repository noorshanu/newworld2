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
exports.ChatRequestSchema = exports.ChatRequest = exports.ChatRequestStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var ChatRequestStatus;
(function (ChatRequestStatus) {
    ChatRequestStatus["PENDING"] = "PENDING";
    ChatRequestStatus["ACCEPTED"] = "ACCEPTED";
    ChatRequestStatus["REJECTED"] = "REJECTED";
})(ChatRequestStatus || (exports.ChatRequestStatus = ChatRequestStatus = {}));
let ChatRequest = class ChatRequest {
};
exports.ChatRequest = ChatRequest;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ChatRequest.prototype, "fromUserId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ChatRequest.prototype, "toUserId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: ChatRequestStatus,
        required: true,
        default: ChatRequestStatus.PENDING,
        index: true,
    }),
    __metadata("design:type", String)
], ChatRequest.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Conversation', required: false }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ChatRequest.prototype, "conversationId", void 0);
exports.ChatRequest = ChatRequest = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], ChatRequest);
exports.ChatRequestSchema = mongoose_1.SchemaFactory.createForClass(ChatRequest);
exports.ChatRequestSchema.index({ fromUserId: 1, toUserId: 1, status: 1 });
//# sourceMappingURL=chat-request.schema.js.map