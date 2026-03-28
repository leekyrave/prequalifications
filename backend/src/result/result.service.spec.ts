import { NotFoundException } from "@nestjs/common";
import { ResultService } from "./result.service";
import { ProcessedFile } from "../processing/processing.service";

const mockFile: ProcessedFile = {
    source: {
        filename: "test.txt",
        originalType: "text/plain",
        detectedType: "text",
        size: 100,
    },
    processing: {
        piiRedacted: [],
        noiseRemoved: true,
        exifStripped: false,
        svgSanitized: false,
    },
    content: "hello world",
    enrichment: {
        summary: "test",
        documentType: "other",
        language: "en",
        topics: [],
        keyEntities: [],
    },
};

describe("ResultService", () => {
    let service: ResultService;

    beforeEach(() => {
        service = new ResultService();
    });

    describe("create", () => {
        it("returns stored result with id and null approvedAt", () => {
            const result = service.create(mockFile);
            expect(result.id).toBeDefined();
            expect(result.approvedAt).toBeNull();
            expect(result.content).toBe("hello world");
        });

        it("each call generates unique id", () => {
            const a = service.create(mockFile);
            const b = service.create(mockFile);
            expect(a.id).not.toBe(b.id);
        });
    });

    describe("findById", () => {
        it("returns existing result", () => {
            const created = service.create(mockFile);
            const found = service.findById(created.id);
            expect(found.id).toBe(created.id);
        });

        it("throws NotFoundException for unknown id", () => {
            expect(() => service.findById("non-existent")).toThrow(NotFoundException);
        });
    });

    describe("update", () => {
        it("merges partial data into existing result", () => {
            const created = service.create(mockFile);
            const updated = service.update(created.id, {
                content: "updated content",
            });
            expect(updated.content).toBe("updated content");
            expect(updated.id).toBe(created.id);
        });

        it("throws NotFoundException for unknown id", () => {
            expect(() => service.update("non-existent", { content: "x" })).toThrow(NotFoundException);
        });
    });

    describe("approve", () => {
        it("sets approvedAt to ISO string", () => {
            const created = service.create(mockFile);
            const approved = service.approve(created.id);
            expect(approved.approvedAt).not.toBeNull();
            expect(new Date(approved.approvedAt!).toISOString()).toBe(approved.approvedAt);
        });

        it("throws NotFoundException for unknown id", () => {
            expect(() => service.approve("non-existent")).toThrow(NotFoundException);
        });
    });

    describe("remove", () => {
        it("removes existing result and returns success", () => {
            const created = service.create(mockFile);
            const result = service.remove(created.id);
            expect(result.success).toBe(true);
            expect(() => service.findById(created.id)).toThrow(NotFoundException);
        });

        it("throws NotFoundException for unknown id", () => {
            expect(() => service.remove("non-existent")).toThrow(NotFoundException);
        });
    });
});
