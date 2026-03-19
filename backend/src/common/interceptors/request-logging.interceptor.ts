import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { randomUUID } from 'crypto';
import type { Request, Response } from 'express';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request & { headers: any }>();
    const response = http.getResponse<Response>();

    const requestId =
      request.headers?.['x-request-id'] ??
      request.headers?.['X-Request-Id'] ??
      randomUUID();

    (request as any).requestId = requestId;
    response.setHeader('x-request-id', requestId);

    const { method, url } = request;
    const start = Date.now();

    return next.handle().pipe(
      tap(() => {
        const elapsedMs = Date.now() - start;
        this.logger.log(`${method} ${url} ${response.statusCode} - ${elapsedMs}ms`);
      }),
    );
  }
}

