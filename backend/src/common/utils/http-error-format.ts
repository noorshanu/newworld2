import { HttpException, HttpStatus } from '@nestjs/common';

/** Human-readable label for status (e.g. "Bad Request", "Unauthorized"). */
export function httpStatusLabel(status: number): string {
  const name = HttpStatus[status];
  return typeof name === 'string' ? name.replace(/_/g, ' ') : 'Error';
}

export type ParsedHttpException = {
  /** Single-line summary for clients and logs */
  message: string;
  /** Present for validation / multi-field errors */
  details?: string[];
};

export function parseHttpException(exception: HttpException): ParsedHttpException {
  const res = exception.getResponse();
  if (typeof res === 'string') {
    return { message: res };
  }
  const obj = res as Record<string, unknown>;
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

export function requestPath(request: { path?: string; url?: string }): string {
  if (request.path) return request.path;
  const u = request.url ?? '';
  const q = u.indexOf('?');
  return q === -1 ? u : u.slice(0, q);
}

export function shortRequestId(request: { requestId?: string }): string | undefined {
  const id = request.requestId;
  if (!id || typeof id !== 'string') return undefined;
  return id.length > 8 ? id.slice(0, 8) : id;
}
