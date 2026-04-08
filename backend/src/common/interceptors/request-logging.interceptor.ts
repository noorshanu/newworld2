import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Request, Response } from 'express';

/** Attaches `requestId` and `x-request-id` for errors; no per-request success logging. */
@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const http = context.switchToHttp();
    const request = http.getRequest<Request & { requestId?: string; headers: Record<string, unknown> }>();
    const response = http.getResponse<Response>();

    const requestId =
      (request.headers?.['x-request-id'] as string | undefined) ??
      (request.headers?.['X-Request-Id'] as string | undefined) ??
      randomUUID();

    request.requestId = requestId;
    response.setHeader('x-request-id', requestId);

    return next.handle();
  }
}
