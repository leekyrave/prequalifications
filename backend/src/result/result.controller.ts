import {Body, Controller, Delete, Get, Param, Patch} from "@nestjs/common";
import {ResultService, StoredResult} from "./result.service";
import {ProcessedFile} from "../processing/processing.service";
import {EnrichmentResultDto, UpdateResultDto} from "./dto/input/create.result.dto";

@Controller("result")
export class ResultController {
    constructor(protected readonly resultService: ResultService) {
    }

    @Get(':id/export')
    async export(@Param('id') id: string): Promise<StoredResult> {
        return this.resultService.findById(id);
    }

    @Get()
    async getAll(): Promise<StoredResult[]> {
        return this.resultService.findAll();
    }

    @Get(':id')
    async getById(@Param('id') id: string): Promise<StoredResult> {
        return this.resultService.findById(id);
    }

    @Patch("approve/:id")
    async approve(@Param("id") id: string): Promise<StoredResult> {
        return this.resultService.approve(id);
    }

    @Patch(":id")
    async update(@Param("id") id: string, @Body() dto: UpdateResultDto): Promise<StoredResult> {
        return this.resultService.update(id, dto);
    }

    @Delete(":id")
    async remove(@Param("id") id: string): Promise<{ success: boolean }> {
        return this.resultService.remove(id);
    }
}
