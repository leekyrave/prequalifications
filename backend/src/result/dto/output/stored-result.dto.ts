import { ApiProperty } from "@nestjs/swagger";
import { SourceDto } from "./source.dto";
import { ProcessingDto } from "./processing.dto";
import { EnrichmentDto } from "./enrichment.dto";

export class StoredResultDto {
    @ApiProperty({ example: "550e8400-e29b-41d4-a716-446655440000" })
    id: string;

    @ApiProperty({ nullable: true, example: "2026-03-29T10:00:00.000Z" })
    approvedAt: string | null;

    @ApiProperty({ type: SourceDto })
    source: SourceDto;

    @ApiProperty({ type: ProcessingDto })
    processing: ProcessingDto;

    @ApiProperty({
        example: "Extracted and cleaned text content...",
        description: "For text/PDF files: cleaned text. For images: base64 encoded processed image.",
    })
    content: string;

    @ApiProperty({ type: EnrichmentDto })
    enrichment: EnrichmentDto;
}
