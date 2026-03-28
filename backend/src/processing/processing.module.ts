import {Module} from '@nestjs/common';
import {ProcessingService} from './processing.service';
import {PiiService} from "./pii.service";

@Module({
    providers: [ProcessingService, PiiService],
})
export class ProcessingModule {
}
