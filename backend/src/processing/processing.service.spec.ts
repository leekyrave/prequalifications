import { ProcessingService } from "./processing.service";
import { PiiService } from "./pii.service";
import { TextService } from "./text.service";
import { ImageService } from "./image.service";
import { EnrichmentService } from "./enrichment.service";
import { ValidationService } from "./validation.service";

const mockEnrichment = {
    summary: "test summary",
    documentType: "report",
    language: "en",
    topics: ["topic"],
    keyEntities: ["entity"],
};

describe("ProcessingService", () => {
    let service: ProcessingService;
    let piiService: jest.Mocked<PiiService>;
    let textService: jest.Mocked<TextService>;
    let imageService: jest.Mocked<ImageService>;
    let enrichmentService: jest.Mocked<EnrichmentService>;
    let validationService: jest.Mocked<ValidationService>;

    beforeEach(() => {
        piiService = { redact: jest.fn() } as any;
        textService = { extract: jest.fn() } as any;
        imageService = { process: jest.fn() } as any;
        enrichmentService = {
            enrichText: jest.fn(),
            enrichImage: jest.fn(),
        } as any;
        validationService = { validate: jest.fn() } as any;

        service = new ProcessingService(piiService, textService, imageService, enrichmentService, validationService);
    });

    describe("processFile — text", () => {
        beforeEach(() => {
            validationService.validate.mockResolvedValue({
                valid: true,
                detectedType: "text",
                mimeType: "text/plain",
            });
            textService.extract.mockResolvedValue({
                content: "clean text",
                format: "txt",
            });
            piiService.redact.mockReturnValue({ text: "clean text", found: [] });
            enrichmentService.enrichText.mockResolvedValue(mockEnrichment);
        });

        it("returns ProcessedFile with correct structure", async () => {
            const result = await service.processFile(Buffer.from("hello"), "test.txt", 5);
            expect(result.source.filename).toBe("test.txt");
            expect(result.source.mimeType).toBeUndefined();
            expect(result.content).toBe("clean text");
            expect(result.enrichment.summary).toBe("test summary");
            expect(result.processing.noiseRemoved).toBe(true);
            expect(result.processing.exifStripped).toBe(false);
        });

        it("passes redacted text to enrichment", async () => {
            piiService.redact.mockReturnValue({ text: "redacted", found: ["email"] });
            await service.processFile(Buffer.from("hello"), "doc.txt", 5);
            expect(enrichmentService.enrichText).toHaveBeenCalledWith("redacted", "doc.txt");
        });

        it("records pii types found", async () => {
            piiService.redact.mockReturnValue({
                text: "x",
                found: ["email", "phone"],
            });
            const result = await service.processFile(Buffer.from("x"), "doc.txt", 1);
            expect(result.processing.piiRedacted).toEqual(["email", "phone"]);
        });
    });

    describe("processFile — image", () => {
        beforeEach(() => {
            validationService.validate.mockResolvedValue({
                valid: true,
                detectedType: "jpeg",
                mimeType: "image/jpeg",
            });
            imageService.process.mockResolvedValue({
                buffer: Buffer.from("img"),
                format: "jpeg",
                meta: {
                    originalFormat: "jpeg",
                    originalWidth: 800,
                    originalHeight: 600,
                    hadExif: true,
                    svgSanitized: false,
                },
            });
            enrichmentService.enrichImage.mockResolvedValue(mockEnrichment);
        });

        it("returns ProcessedFile with image content as base64", async () => {
            const result = await service.processFile(Buffer.from("img"), "photo.jpg", 3);
            expect(result.content).toBe(Buffer.from("img").toString("base64"));
            expect(result.processing.exifStripped).toBe(true);
            expect(result.processing.svgSanitized).toBe(false);
        });

        it("calls enrichImage with processed buffer", async () => {
            await service.processFile(Buffer.from("img"), "photo.jpg", 3);
            expect(enrichmentService.enrichImage).toHaveBeenCalledWith(Buffer.from("img"), "photo.jpg");
        });
    });

    describe("processFile — unsupported", () => {
        it("throws when mime type is not handled", async () => {
            validationService.validate.mockResolvedValue({
                valid: true,
                detectedType: "zip",
                mimeType: "application/zip",
            });
            await expect(service.processFile(Buffer.from("x"), "file.zip", 1)).rejects.toThrow("Unhandled mime type");
        });
    });
});
