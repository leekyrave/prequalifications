import { BadRequestException } from "@nestjs/common";
import { ValidationService } from "./validation.service";
import { fileTypeFromBuffer } from "file-type";
import { FILE_SIZE_LIMIT } from "../../../shared/constants";

const mockFileType = fileTypeFromBuffer as jest.MockedFunction<typeof fileTypeFromBuffer>;

describe("ValidationService", () => {
    let service: ValidationService;

    beforeEach(() => {
        service = new ValidationService();
        mockFileType.mockReset();
    });

    describe("size validation", () => {
        it("throws when file exceeds 25MB", async () => {
            const oversized = FILE_SIZE_LIMIT + 1;
            await expect(service.validate(Buffer.alloc(0), "file.txt", oversized)).rejects.toThrow(BadRequestException);
        });

        it("accepts file exactly at 25MB", async () => {
            const maxSize = FILE_SIZE_LIMIT;
            const result = await service.validate(Buffer.from("x"), "file.txt", maxSize);
            expect(result.valid).toBe(true);
        });
    });

    describe("extension validation", () => {
        it("throws for unsupported extension", async () => {
            await expect(service.validate(Buffer.from("x"), "malware.exe", 10)).rejects.toThrow(BadRequestException);
        });

        it("throws for file without extension", async () => {
            await expect(service.validate(Buffer.from("x"), "noext", 10)).rejects.toThrow(BadRequestException);
        });
    });

    describe("text types (skip magic check)", () => {
        it.each([
            ["file.txt", "text/plain"],
            ["file.md", "text/markdown"],
            ["file.csv", "text/csv"],
            ["file.svg", "image/svg+xml"],
        ])("%s returns mimeType without reading magic bytes", async (filename, expectedMime) => {
            const result = await service.validate(Buffer.from("data"), filename, 10);
            expect(result.valid).toBe(true);
            expect(result.mimeType).toBe(expectedMime);
            expect(mockFileType).not.toHaveBeenCalled();
        });
    });

    describe("binary types (magic byte check)", () => {
        it("accepts valid jpeg", async () => {
            mockFileType.mockResolvedValue({ ext: "jpg", mime: "image/jpeg" });
            const result = await service.validate(Buffer.from("data"), "photo.jpg", 10);
            expect(result.valid).toBe(true);
            expect(result.mimeType).toBe("image/jpeg");
        });

        it("accepts valid pdf", async () => {
            mockFileType.mockResolvedValue({ ext: "pdf", mime: "application/pdf" });
            const result = await service.validate(Buffer.from("data"), "doc.pdf", 10);
            expect(result.valid).toBe(true);
            expect(result.mimeType).toBe("application/pdf");
        });

        it("throws when magic bytes do not match extension", async () => {
            mockFileType.mockResolvedValue({
                ext: "exe",
                mime: "application/x-msdownload",
            });
            await expect(service.validate(Buffer.from("MZ"), "photo.jpg", 10)).rejects.toThrow(BadRequestException);
        });

        it("throws when fileType cannot detect format", async () => {
            mockFileType.mockResolvedValue(undefined);
            await expect(service.validate(Buffer.from("???"), "photo.png", 10)).rejects.toThrow(BadRequestException);
        });
    });
});
