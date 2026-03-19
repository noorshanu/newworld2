import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const timestamp = new Date().toISOString();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const res = exception.getResponse();
      const message =
        typeof res === 'string'
          ? res
          : (res as Record<string, unknown>)?.message ?? exception.message;

      this.logger.warn(
        `HTTP ${status} ${request.method} ${request.url} - ${JSON.stringify(message)}`,
      );

      response.status(status).json({
        statusCode: status,
        timestamp,
        path: request.url,
        message,
      });
      return;
    }

    this.logger.error(
      `Unhandled exception for ${request.method} ${request.url}: ${String(
        (exception as any)?.message ?? exception,
      )}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      timestamp,
      path: request.url,
      message: 'Internal server error',
    });
  }
}

