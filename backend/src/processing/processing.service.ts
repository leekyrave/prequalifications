import {Injectable, Logger} from '@nestjs/common';
import {PiiService} from "./pii.service";
import {TextService} from "./text.service";
import {ImageService} from "./image.service";
import {EnrichmentService} from "./enrichment.service";
import {ValidationService} from "./validation.service";

interface RedactionResult {
    text: string;
    found: string[];
}

export interface ProcessedFile {
    source: {
        filename: string;
        originalType: string;
        detectedType: string;
        size: number;
    };
    processing: {
        piiRedacted: string[];
        noiseRemoved: boolean;
        exifStripped: boolean;
        svgSanitized: boolean;
    };
    content: string;
    enrichment: {
        summary: string;
        documentType: string;
        language: string;
        topics: string[];
        keyEntities: string[];
    };
}

const TEXT_MIME_TYPES = new Set([
    'application/pdf',
    'text/plain',
    'text/markdown',
    'text/csv',
]);

const IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/svg+xml',
]);

@Injectable()
export class ProcessingService {
    private readonly logger = new Logger(ProcessingService.name);

    constructor(
        private readonly piiService: PiiService,
        private readonly textService: TextService,
        private readonly imageService: ImageService,
        private readonly enrichmentService: EnrichmentService,
        private readonly validationService: ValidationService,
    ) {
    }

    async processFile(buffer: Buffer, originalName: string, size: number): Promise<ProcessedFile> {
        const validated = await this.validationService.validate(buffer, originalName, size);

        if (TEXT_MIME_TYPES.has(validated.mimeType)) {
            return this.processText(buffer, originalName, validated, size);
        }

        if (IMAGE_MIME_TYPES.has(validated.mimeType)) {
            return this.processImage(buffer, originalName, validated, size);
        }

        throw new Error(`Unhandled mime type: ${validated.mimeType}`);
    }

    private async processText(
        buffer: Buffer,
        originalName: string,
        validation: { detectedType: string; mimeType: string },
        size: number,
    ): Promise<ProcessedFile> {
        const extracted = await this.textService.extract(buffer, validation.mimeType);
        const redacted = this.piiService.redact(extracted.content);

        const enriched = await this.enrichmentService.enrichText(redacted.text, originalName);

        return {
            source: {
                filename: originalName,
                originalType: validation.mimeType,
                detectedType: validation.detectedType,
                size,
            },
            processing: {
                piiRedacted: redacted.found,
                noiseRemoved: true,
                exifStripped: false,
                svgSanitized: false,
            },
            content: redacted.text,
            enrichment: enriched,
        };
    }

    private async processImage(buffer: Buffer, originalName: string, validation: {
        detectedType: string;
        mimeType: string
    }, size: number) {
        const processed = await this.imageService.process(buffer, validation.mimeType);

        const enrichment = await this.enrichmentService.enrichImage(processed.buffer, originalName);

        const content = processed.buffer.toString('base64');

        return {
            source: {
                filename: originalName,
                originalType: validation.mimeType,
                detectedType: validation.detectedType,
                size,
            },
            processing: {
                piiRedacted: [],
                noiseRemoved: false,
                exifStripped: processed.meta.hadExif,
                svgSanitized: processed.meta.svgSanitized,
            },
            content,
            enrichment,
        };
    }
}
