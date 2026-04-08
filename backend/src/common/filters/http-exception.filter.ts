import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  httpStatusLabel,
  parseHttpException,
  requestPath,
  shortRequestId,
} from '@common/utils/http-error-format';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HTTP');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { requestId?: string }>();

    const timestamp = new Date().toISOString();
    const path = requestPath(request);
    const method = request.method;
    const rid = shortRequestId(request);
    const ridTag = rid ? `[${rid}] ` : '';

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const error = httpStatusLabel(status);
      const { message, details } = parseHttpException(exception);

      const logMsg = `${ridTag}${status} ${method} ${path} — ${error}: ${message}`;
      if (status === HttpStatus.UNAUTHORIZED) {
        this.logger.debug(logMsg);
      } else if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
        this.logger.error(logMsg);
      } else {
        this.logger.warn(logMsg);
      }

      const body: Record<string, unknown> = {
        statusCode: status,
        error,
        message,
        path,
        timestamp,
      };
      if (details?.length) body.details = details;
      if (request.requestId) body.requestId = request.requestId;

      response.status(status).json(body);
      return;
    }

    const err = exception instanceof Error ? exception : new Error(String(exception));
    this.logger.error(`${ridTag}500 ${method} ${path} — Unhandled: ${err.message}`, err.stack);

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: httpStatusLabel(HttpStatus.INTERNAL_SERVER_ERROR),
      message: 'An unexpected error occurred.',
      path,
      timestamp,
      ...(request.requestId ? { requestId: request.requestId } : {}),
    });
  }
}
