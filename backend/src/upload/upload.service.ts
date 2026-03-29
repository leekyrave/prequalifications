import {Injectable} from "@nestjs/common";
import {ProcessedFile, ProcessingService} from "../processing/processing.service";
import {ResultService, StoredResult} from "../result/result.service";

@Injectable()
export class UploadService {
    constructor(
        protected readonly processingService: ProcessingService,
        private readonly resultService: ResultService
    ) {
    }

    async handleUpload(file: Express.Multer.File): Promise<StoredResult> {
        const processed = await this.processingService.processFile(file.buffer, file.originalname, file.size);

        return this.resultService.create(processed);
    }

    async handleBulkUpload(files: Express.Multer.File[]): Promise<StoredResult[]> {
        const processed = await Promise.allSettled(files.map(file => this.processingService.processFile(file.buffer, file.originalname, file.size)))
        const fulfilled = processed
            .filter((r): r is PromiseFulfilledResult<ProcessedFile> => r.status === 'fulfilled')
            .map(r => r.value);
        return this.resultService.createBulk(fulfilled);
    }
}
