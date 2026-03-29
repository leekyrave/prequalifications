import { ApiProperty } from "@nestjs/swagger";

export class ProcessingDto {
    @ApiProperty({ example: ["email", "phone"], type: [String] })
    piiRedacted: string[];

    @ApiProperty({ example: true })
    noiseRemoved: boolean;

    @ApiProperty({ example: true })
    exifStripped: boolean;

    @ApiProperty({ example: false })
    svgSanitized: boolean;
}
