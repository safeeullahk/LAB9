import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class ResponseTimeInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ResponseTimeInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const response = context.switchToHttp().getResponse();
    const startedAt = Date.now();
    return next.handle().pipe(tap(() => {
      const elapsed = Date.now() - startedAt;
      response.setHeader('X-Response-Time', `${elapsed}ms`);
      this.logger.debug(`Handler completed in ${elapsed}ms`);
    }));
  }
}
