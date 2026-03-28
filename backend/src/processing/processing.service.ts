import {Injectable, Logger} from '@nestjs/common';

interface RedactionResult {
    text: string;
    found: string[];
}

@Injectable()
export class ProcessingService {
    private readonly logger = new Logger(ProcessingService.name);

    constructor() {
    }

}
