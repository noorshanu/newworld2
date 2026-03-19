"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUPPORTED_ASSETS = void 0;
exports.isSupportedAsset = isSupportedAsset;
exports.SUPPORTED_ASSETS = ['USDT', 'BTC', 'ETH', 'LDP'];
function isSupportedAsset(asset) {
    return exports.SUPPORTED_ASSETS.includes(asset);
}
//# sourceMappingURL=ledger.validations.js.map