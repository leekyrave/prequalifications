import {ApiProperty, ApiPropertyOptional} from "@nestjs/swagger";
import {IsOptional, IsString, ValidateNested} from "class-validator";
import {Type} from "class-transformer"

export class EnrichmentResultDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    summary?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    documentType?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    language?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString({each: true})
    topics?: string[];

    @ApiPropertyOptional()
    @IsOptional()
    @IsString({each: true})
    keyEntities?: string[];
}

export class UpdateResultDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    content?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @ValidateNested()
    @Type(() => EnrichmentResultDto)
    enrichment?: EnrichmentResultDto;
}