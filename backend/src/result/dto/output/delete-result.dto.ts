import { ApiProperty } from "@nestjs/swagger";

export class DeleteResultDto {
    @ApiProperty({ example: true })
    success: boolean;
}
