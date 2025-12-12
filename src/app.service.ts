import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { GetDecryptDataResponse } from 'src/dto/get-decrypt-data.dto';
import { GetEncryptDataResponse } from 'src/dto/get-encrypt-data.dto';

@Injectable()
export class AppService {
  private readonly AES_ALGORITHM = 'aes-256-cbc';
  private readonly RSA_PADDING = crypto.constants.RSA_PKCS1_PADDING;
  private readonly bufferEncodingBase64: BufferEncoding = 'base64';
  private readonly bufferEncodingUTF8: BufferEncoding = 'utf8';

  private readonly publicKey: string;
  private readonly privateKey: string;

  constructor() {
    try {
      this.publicKey = fs.readFileSync(path.resolve('keys/public.pem'), 'utf8');
      this.privateKey = fs.readFileSync(path.resolve('keys/private.pem'), 'utf8');
    } catch (e) {
      throw new InternalServerErrorException('RSA keys are not configured correctly.');
    }
  }

  getEncryptData(payload: string): GetEncryptDataResponse {
    // สร้าง AES Key และ IV แบบสุ่ม
    // สร้าง key 32 bytes (256 bits) สำหรับ AES-256
    // สร้าง iv 16 bytes (128 bits) สำหรับโหมด CBC
    const key = crypto.randomBytes(32);
    const iv = crypto.randomBytes(16);

    // เข้ารหัส payload ด้วย AES
    // ใช้ AES-256-CBC เข้ารหัสข้อความต้นฉบับ (payload)
    // แปลง payload จาก UTF-8 → encrypt → แปลงเป็น Base64 เพื่อส่งผ่าน API
    const cipher = crypto.createCipheriv(this.AES_ALGORITHM, key, iv);
    let encrypted = cipher.update(payload, this.bufferEncodingUTF8, this.bufferEncodingBase64);
    encrypted += cipher.final(this.bufferEncodingBase64); // จบการเข้ารหัส + เพิ่ม padding
    const dataEncrypted = encrypted;

    // เตรียม AES Key + IV เพื่อเข้ารหัสด้วย RSA
    // แปลง key และ iv เป็น Base64 แล้วรวมเป็น string เดียว (คั่นด้วย ":")
    // ต้องใช้ Base64 เพราะ key/iv เป็น binary data ไม่ใช่ text
    const symmetricKeyIV = `${key.toString(this.bufferEncodingBase64)}:${iv.toString(this.bufferEncodingBase64)}`;

    // เข้ารหัส AES Key + IV ด้วย RSA Public Key
    // ใช้ RSA Public Key เข้ารหัส เพื่อให้เฉพาะผู้ที่มี Private Key เท่านั้นถอดรหัสได้
    const encryptedSymmetricKeyIV = crypto.publicEncrypt(
      {
        key: this.publicKey,
        padding: this.RSA_PADDING,
      },
      Buffer.from(symmetricKeyIV, 'utf8'),
    );
    // แปลงผลลัพธ์เป็น Base64 เพื่อส่งผ่าน API
    const publicKeyEncrypted = encryptedSymmetricKeyIV.toString(this.bufferEncodingBase64);

    return { data1: publicKeyEncrypted, data2: dataEncrypted };
  }


  getDecryptData(payload: { data1: string, data2: string }): GetDecryptDataResponse {
    const { data1: publicKeyEncrypted, data2: encryptedData } = payload;
    // ถอดรหัส data1 ด้วย RSA Private Key
    // data1 เก็บ AES Key + IV ที่ถูกเข้ารหัสไว้
    // ใช้ RSA Private Key ถอดรหัสเพื่อได้ AES Key + IV กลับมา
    const decryptedSymmetricKeyIVBuffer = crypto.privateDecrypt(
      {
        key: this.privateKey,
        padding: this.RSA_PADDING,
      },
      Buffer.from(publicKeyEncrypted, this.bufferEncodingBase64),
    );

    // แยก AES Key และ IV ออกจากกัน
    // แปลง buffer เป็น string (UTF-8) แล้วแยกด้วย ":"
    const [encryptedKey, encryptedIv] = decryptedSymmetricKeyIVBuffer.toString(this.bufferEncodingUTF8).split(':');

    // แปลง Base64 string กลับเป็น Buffer เพื่อใช้กับ AES
    const key = Buffer.from(encryptedKey, this.bufferEncodingBase64);
    const iv = Buffer.from(encryptedIv, this.bufferEncodingBase64);

    // ถอดรหัส data2 ด้วย AES
    // ใช้ AES Key + IV ที่ได้มาถอดรหัส payload ต้นฉบับ
    // แปลง Base64 → decrypt → แปลงเป็น UTF-8 text
    const decipher = crypto.createDecipheriv(this.AES_ALGORITHM, key, iv);
    let decrypted = decipher.update(encryptedData, this.bufferEncodingBase64, this.bufferEncodingUTF8);
    decrypted += decipher.final(this.bufferEncodingUTF8);

    return { payload: decrypted };
  }
}
