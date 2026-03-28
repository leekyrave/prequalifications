import {Module} from '@nestjs/common';
import {ConfigModule} from "@nestjs/config";
import {UploadModule} from "./upload/upload.module";
import {ResultModule} from "./result/result.module";
import {ProcessingModule} from "./processing/processing.module";

@Module({
    imports: [ConfigModule.forRoot({
        envFilePath: '.env'
    }), UploadModule, ResultModule, ProcessingModule],
    controllers: [],
    providers: [],
})
export class AppModule {
}
