import {
  ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const raw = exception instanceof HttpException
      ? exception.getResponse()
      : 'Internal server error.';
    const message = typeof raw === 'string'
      ? raw
      : (raw as { message?: string | string[] }).message ?? 'Request failed.';

    if (status >= 500) this.logger.error(exception);
    response.status(status).json({
      statusCode: status,
      error: Array.isArray(message) ? message.join(', ') : message,
      message,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    });
  }
}
