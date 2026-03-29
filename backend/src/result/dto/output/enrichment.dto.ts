import { ApiProperty } from "@nestjs/swagger";

export class EnrichmentDto {
    @ApiProperty({ example: "Quarterly financial report for Q1 2026." })
    summary: string;

    @ApiProperty({ example: "report" })
    documentType: string;

    @ApiProperty({ example: "en" })
    language: string;

    @ApiProperty({ example: ["finance", "Q1"], type: [String] })
    topics: string[];

    @ApiProperty({ example: ["Acme Corp", "John Doe"], type: [String] })
    keyEntities: string[];
}
