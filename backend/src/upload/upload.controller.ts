import {Controller, Post, UploadedFile, UseInterceptors} from "@nestjs/common";
import {ApiBody, ApiConsumes, ApiOperation, ApiResponse} from "@nestjs/swagger";
import {FileInterceptor} from "@nestjs/platform-express";
import {memoryStorage} from "multer";
import {UploadService} from "./upload.service";
import {UploadFileDto} from "./dto/input/upload.dto";
import {StoredResultDto} from "../result/dto/output/stored-result.dto";

@Controller("upload")
export class UploadController {
    constructor(private readonly uploadService: UploadService) {
    }

    @Post()
    @ApiOperation({summary: "Upload and process a file", description: "Accepts PDF, TXT, MD, CSV, SVG, JPG, PNG. Validates, cleans, redacts PII and enriches with AI metadata."})
    @ApiConsumes("multipart/form-data")
    @ApiBody({type: UploadFileDto})
    @ApiResponse({status: 201, description: "File processed successfully", type: StoredResultDto})
    @ApiResponse({status: 400, description: "No file uploaded / file too large (>25MB)"})
    @ApiResponse({status: 422, description: "Unsupported file type or extension/content mismatch"})
    @UseInterceptors(
        FileInterceptor("file", {
            storage: memoryStorage(),
            limits: {
                fileSize: 20 * 1024 * 1024,
            },
        })
    )
    async uploadFile(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new Error("No file uploaded");
        }

        return this.uploadService.handleUpload(file);
    }
}
