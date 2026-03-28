import { Test, TestingModule } from "@nestjs/testing";
import { NotFoundException } from "@nestjs/common";
import { ResultController } from "./result.controller";
import { ResultService } from "./result.service";

const mockStoredResult = {
    id: "uuid-1",
    approvedAt: null,
    source: {
        filename: "doc.txt",
        originalType: "text/plain",
        detectedType: "text",
        size: 10,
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

const mockResultService = {
    approve: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
};

describe("ResultController", () => {
    let controller: ResultController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ResultController],
            providers: [{ provide: ResultService, useValue: mockResultService }],
        }).compile();

        controller = module.get<ResultController>(ResultController);
        jest.clearAllMocks();
    });

    it("should be defined", () => {
        expect(controller).toBeDefined();
    });

    describe("approve", () => {
        it("returns approved result", () => {
            const approved = {
                ...mockStoredResult,
                approvedAt: new Date().toISOString(),
            };
            mockResultService.approve.mockReturnValue(approved);

            const result = controller.approve("uuid-1", { approvedAt: "" });
            expect(mockResultService.approve).toHaveBeenCalledWith("uuid-1");
            expect(result.approvedAt).not.toBeNull();
        });

        it("propagates NotFoundException from service", () => {
            mockResultService.approve.mockImplementation(() => {
                throw new NotFoundException();
            });
            expect(() => controller.approve("bad-id", { approvedAt: "" })).toThrow(NotFoundException);
        });
    });

    describe("update", () => {
        it("returns updated result", () => {
            const updated = { ...mockStoredResult, content: "updated" };
            mockResultService.update.mockReturnValue(updated);

            const result = controller.update("uuid-1", { content: "updated" });
            expect(mockResultService.update).toHaveBeenCalledWith("uuid-1", {
                content: "updated",
            });
            expect(result.content).toBe("updated");
        });
    });

    describe("remove", () => {
        it("returns success response", () => {
            mockResultService.remove.mockReturnValue({ success: true });
            const result = controller.remove("uuid-1");
            expect(result.success).toBe(true);
        });

        it("propagates NotFoundException from service", () => {
            mockResultService.remove.mockImplementation(() => {
                throw new NotFoundException();
            });
            expect(() => controller.remove("bad-id")).toThrow(NotFoundException);
        });
    });
});
