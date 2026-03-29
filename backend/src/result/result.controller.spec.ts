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
        it("returns approved result", async () => {
            const approved = {
                ...mockStoredResult,
                approvedAt: new Date().toISOString(),
            };
            mockResultService.approve.mockReturnValue(approved);

            const result = await controller.approve("uuid-1");
            expect(mockResultService.approve).toHaveBeenCalledWith("uuid-1");
            expect(result.approvedAt).not.toBeNull();
        });

        it("propagates NotFoundException from service", async () => {
            mockResultService.approve.mockImplementation(() => {
                throw new NotFoundException();
            });
            await expect(controller.approve("bad-id")).rejects.toThrow(NotFoundException);
        });
    });

    describe("update", () => {
        it("returns updated result", async () => {
            const updated = { ...mockStoredResult, content: "updated" };
            mockResultService.update.mockReturnValue(updated);

            const result = await controller.update("uuid-1", { content: "updated" });
            expect(mockResultService.update).toHaveBeenCalledWith("uuid-1", {
                content: "updated",
            });
            expect(result.content).toBe("updated");
        });
    });

    describe("remove", () => {
        it("returns success response", async () => {
            mockResultService.remove.mockReturnValue({ success: true });
            const result = await controller.remove("uuid-1");
            expect(result.success).toBe(true);
        });

        it("propagates NotFoundException from service", async () => {
            mockResultService.remove.mockImplementation(() => {
                throw new NotFoundException();
            });
            await expect(controller.remove("bad-id")).rejects.toThrow(NotFoundException);
        });
    });
});
