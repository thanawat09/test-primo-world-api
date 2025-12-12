import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { GetDecryptDataDto, GetDecryptDataResponse } from 'src/dto/get-decrypt-data.dto';
import { AppService } from './app.service';
import { GetEncryptDataDto, GetEncryptDataResponse } from './dto/get-encrypt-data.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Post('/get-encrypt-data')
  @HttpCode(HttpStatus.CREATED)
  getEncryptData(@Body() body: GetEncryptDataDto): GetEncryptDataResponse {
    return this.appService.getEncryptData(body.payload);
  }

  @Post('/get-decrypt-data')
  @HttpCode(HttpStatus.OK)
  getDecryptData(@Body() body: GetDecryptDataDto): GetDecryptDataResponse {
    return this.appService.getDecryptData(body);
  }
}
