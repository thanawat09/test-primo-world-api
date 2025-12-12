import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { HttpResponse } from 'src/common/interfaces/http-response.interface';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  async catch(exception: unknown, host: ArgumentsHost) {

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    let statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
    }

    const httpResponse: HttpResponse<null> = {
      data: null,
      error_code: String(statusCode),
      successful: false,
    };

    response.status(statusCode).json(httpResponse);
  }
}
