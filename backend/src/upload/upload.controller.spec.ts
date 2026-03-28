import { Test, TestingModule } from "@nestjs/testing";
import { UploadController } from "./upload.controller";
import { UploadService } from "./upload.service";

const mockUploadService = { handleUpload: jest.fn() };

describe("UploadController", () => {
    let controller: UploadController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [UploadController],
            providers: [{ provide: UploadService, useValue: mockUploadService }],
        }).compile();

        controller = module.get<UploadController>(UploadController);
        jest.clearAllMocks();
    });

    it("should be defined", () => {
        expect(controller).toBeDefined();
    });

    it("calls uploadService.handleUpload with the file", async () => {
        const file = {
            buffer: Buffer.from("x"),
            originalname: "doc.txt",
            size: 1,
        } as Express.Multer.File;
        const expected = { id: "uuid-1", content: "hello" };
        mockUploadService.handleUpload.mockResolvedValue(expected);

        const result = await controller.uploadFile(file);

        expect(mockUploadService.handleUpload).toHaveBeenCalledWith(file);
        expect(result).toEqual(expected);
    });

    it("throws when no file provided", async () => {
        await expect(controller.uploadFile(undefined as any)).rejects.toThrow("No file uploaded");
    });
});
