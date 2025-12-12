import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpResponse } from 'src/common/interfaces/http-response.interface';

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, HttpResponse<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<HttpResponse<T>> {
    const response = context.switchToHttp().getResponse();
    return next.handle().pipe(
      map((data: T) => ({
        data: data,
        error_code: String(response?.statusCode || 200),
        successful: true,
      })),
    );
  }
}
