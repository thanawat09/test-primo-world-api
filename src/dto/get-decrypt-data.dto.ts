import { ApiProperty } from "@nestjs/swagger";

export class GetDecryptDataDto {
    @ApiProperty({ type: String, required: true })
    data1: string;

    @ApiProperty({ type: String, required: true })
    data2: string;
}

export interface GetDecryptDataResponse {
    payload: string;
}