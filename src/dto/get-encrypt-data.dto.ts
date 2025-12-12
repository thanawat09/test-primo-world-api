import { ApiProperty } from "@nestjs/swagger";

export class GetEncryptDataDto {
    @ApiProperty({ type: String, required: true, maxLength: 2000 })
    payload: string;

}

export interface GetEncryptDataResponse {
    data1: string;
    data2: string;
}