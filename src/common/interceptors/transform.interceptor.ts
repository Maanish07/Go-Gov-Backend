import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        // If data already has success field, pass through (our controllers return shaped objects)
        if (data && typeof data === "object" && "success" in data) {
          return data;
        }
        return { success: true, data };
      }),
    );
  }
}
