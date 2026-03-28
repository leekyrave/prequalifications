import { Injectable } from '@nestjs/common';
import { ProcessingService } from '../processing/processing.service';
import { ResultService } from '../result/result.service';

@Injectable()
export class UploadService {
  constructor(
    protected readonly processingService: ProcessingService,
    private readonly resultService: ResultService,
  ) {}

  async handleUpload(file: Express.Multer.File) {
    const processed = await this.processingService.processFile(
      file.buffer,
      file.originalname,
      file.size,
    );

    return this.resultService.create(processed);
  }
}
