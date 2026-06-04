import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";
import { Request } from "express";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const { method, url } = request;
    const now = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const response = ctx.getResponse();
          const ms = Date.now() - now;
          this.logger.log(`${method} ${url} ${response.statusCode} +${ms}ms`);
        },
        error: (err) => {
          const ms = Date.now() - now;
          this.logger.error(`${method} ${url} ERROR +${ms}ms → ${err.message}`);
        },
      }),
    );
  }
}
