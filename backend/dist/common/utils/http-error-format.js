"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.httpStatusLabel = httpStatusLabel;
exports.parseHttpException = parseHttpException;
exports.requestPath = requestPath;
exports.shortRequestId = shortRequestId;
const common_1 = require("@nestjs/common");
/** Human-readable label for status (e.g. "Bad Request", "Unauthorized"). */
function httpStatusLabel(status) {
    const name = common_1.HttpStatus[status];
    return typeof name === 'string' ? name.replace(/_/g, ' ') : 'Error';
}
function parseHttpException(exception) {
    const res = exception.getResponse();
    if (typeof res === 'string') {
        return { message: res };
    }
    const obj = res;
    const msg = obj.message;
    if (Array.isArray(msg)) {
        const details = msg.map((m) => String(m).trim()).filter(Boolean);
        return {
            message: details.length ? details.join('; ') : exception.message || httpStatusLabel(exception.getStatus()),
            details: details.length ? details : undefined,
        };
    }
    if (typeof msg === 'string' && msg.trim()) {
        return { message: msg.trim() };
    }
    return { message: exception.message || httpStatusLabel(exception.getStatus()) };
}
function requestPath(request) {
    if (request.path)
        return request.path;
    const u = request.url ?? '';
    const q = u.indexOf('?');
    return q === -1 ? u : u.slice(0, q);
}
function shortRequestId(request) {
    const id = request.requestId;
    if (!id || typeof id !== 'string')
        return undefined;
    return id.length > 8 ? id.slice(0, 8) : id;
}
//# sourceMappingURL=http-error-format.js.map