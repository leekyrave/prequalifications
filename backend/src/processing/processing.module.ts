import {Module} from '@nestjs/common';
import {ProcessingService} from './processing.service';
import {PiiService} from "./pii.service";
import {TextService} from "./text.service";
import {ImageService} from "./image.service";
import {EnrichmentService} from "./enrichment.service";

@Module({
    providers: [ProcessingService, PiiService, TextService, ImageService, EnrichmentService],
    exports: [ProcessingService],
})
export class ProcessingModule {
}
