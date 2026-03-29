import { ApiProperty } from "@nestjs/swagger";

export class SourceDto {
    @ApiProperty({ example: "report.pdf" })
    filename: string;

    @ApiProperty({ example: "application/pdf" })
    originalType: string;

    @ApiProperty({ example: "pdf" })
    detectedType: string;

    @ApiProperty({ example: 204800 })
    size: number;
}
