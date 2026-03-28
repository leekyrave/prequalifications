import {Body, Controller, Delete, Param, Patch} from '@nestjs/common';
import {ResultService} from "./result.service";
import {ProcessedFile} from "../processing/processing.service";

@Controller('result')
export class ResultController {
    constructor(
        protected readonly resultService: ResultService,
    ) {
    }

    @Patch('approve/:id')
    approve(
        @Param('id') id: string,
        @Body() body: { approvedAt: string },
    ) {
        return this.resultService.approve(id);
    }

    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() dto: Partial<ProcessedFile>
    ) {
        return this.resultService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.resultService.remove(id);
    }
}
