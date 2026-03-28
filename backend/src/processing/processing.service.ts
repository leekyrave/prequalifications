import {Injectable, Logger} from '@nestjs/common';

@Injectable()
export class ProcessingService {
    private readonly logger = new Logger(ProcessingService.name);

    constructor() {}
}
