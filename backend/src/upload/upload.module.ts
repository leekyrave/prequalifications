import { Module } from "@nestjs/common";
import { UploadController } from "./upload.controller";
import { UploadService } from "./upload.service";
import { ResultModule } from "../result/result.module";
import { ProcessingModule } from "../processing/processing.module";

@Module({
    imports: [ResultModule, ProcessingModule],
    providers: [UploadService],
    controllers: [UploadController],
})
export class UploadModule {}
1;
