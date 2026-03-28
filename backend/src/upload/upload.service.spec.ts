import { UploadService } from "./upload.service";
import { ProcessingService } from "../processing/processing.service";
import { ResultService } from "../result/result.service";

const mockProcessedFile = {
    source: {
        filename: "doc.txt",
        originalType: "text/plain",
        detectedType: "text",
        size: 42,
    },
    processing: {
        piiRedacted: [],
        noiseRemoved: true,
        exifStripped: false,
        svgSanitized: false,
    },
    content: "hello",
    enrichment: {
        summary: "x",
        documentType: "other",
        language: "en",
        topics: [],
        keyEntities: [],
    },
};

const mockStoredResult = {
    ...mockProcessedFile,
    id: "uuid-123",
    approvedAt: null,
};

describe("UploadService", () => {
    let service: UploadService;
    let processingService: jest.Mocked<ProcessingService>;
    let resultService: jest.Mocked<ResultService>;

    beforeEach(() => {
        processingService = { processFile: jest.fn() } as any;
        resultService = { create: jest.fn() } as any;
        service = new UploadService(processingService, resultService);
    });

    it("calls processFile with file buffer, name and size", async () => {
        processingService.processFile.mockResolvedValue(mockProcessedFile);
        resultService.create.mockReturnValue(mockStoredResult);

        const file = {
            buffer: Buffer.from("data"),
            originalname: "doc.txt",
            size: 4,
        } as Express.Multer.File;
        await service.handleUpload(file);

        expect(processingService.processFile).toHaveBeenCalledWith(file.buffer, "doc.txt", 4);
    });

    it("stores processed result and returns it", async () => {
        processingService.processFile.mockResolvedValue(mockProcessedFile);
        resultService.create.mockReturnValue(mockStoredResult);

        const file = {
            buffer: Buffer.from("data"),
            originalname: "doc.txt",
            size: 4,
        } as Express.Multer.File;
        const result = await service.handleUpload(file);

        expect(resultService.create).toHaveBeenCalledWith(mockProcessedFile);
        expect(result.id).toBe("uuid-123");
    });

    it("propagates error from processFile", async () => {
        processingService.processFile.mockRejectedValue(new Error("invalid file"));

        const file = {
            buffer: Buffer.from("x"),
            originalname: "bad.exe",
            size: 1,
        } as Express.Multer.File;
        await expect(service.handleUpload(file)).rejects.toThrow("invalid file");
    });
});
