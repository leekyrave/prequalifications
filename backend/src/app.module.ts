import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import * as path from "path";
import { UploadModule } from "./upload/upload.module";
import { ResultModule } from "./result/result.module";
import { ProcessingModule } from "./processing/processing.module";

@Module({
    imports: [
        ConfigModule.forRoot({
            envFilePath: path.join(__dirname, "..", ".env"),
            isGlobal: true,
        }),
        UploadModule,
        ResultModule,
        ProcessingModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
