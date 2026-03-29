import { Body, Controller, Delete, Get, Param, Patch } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { ResultService, StoredResult } from "./result.service";
import { UpdateResultDto } from "./dto/input/create.result.dto";
import { StoredResultDto } from "./dto/output/stored-result.dto";
import { DeleteResultDto } from "./dto/output/delete-result.dto";

@ApiTags("result")
@Controller("result")
export class ResultController {
    constructor(protected readonly resultService: ResultService) {}

    @Get(":id/export")
    @ApiOperation({ summary: "Export approved result as final JSON" })
    @ApiResponse({ status: 200, description: "Final processed JSON", type: StoredResultDto })
    @ApiResponse({ status: 404, description: "Result not found" })
    async export(@Param("id") id: string): Promise<StoredResult> {
        return this.resultService.findById(id);
    }

    @Get()
    @ApiOperation({ summary: "List all processed results" })
    @ApiResponse({ status: 200, description: "Array of all stored results", type: [StoredResultDto] })
    async getAll(): Promise<StoredResult[]> {
        return this.resultService.findAll();
    }

    @Get(":id")
    @ApiOperation({ summary: "Get a single result by ID" })
    @ApiResponse({ status: 200, description: "Stored result", type: StoredResultDto })
    @ApiResponse({ status: 404, description: "Result not found" })
    async getById(@Param("id") id: string): Promise<StoredResult> {
        return this.resultService.findById(id);
    }

    @Patch("approve/:id")
    @ApiOperation({ summary: "Approve a result for export" })
    @ApiResponse({ status: 200, description: "Result approved, approvedAt timestamp set", type: StoredResultDto })
    @ApiResponse({ status: 404, description: "Result not found" })
    async approve(@Param("id") id: string): Promise<StoredResult> {
        return this.resultService.approve(id);
    }

    @Patch(":id")
    @ApiOperation({ summary: "Edit content or enrichment of a result" })
    @ApiResponse({ status: 200, description: "Updated result", type: StoredResultDto })
    @ApiResponse({ status: 404, description: "Result not found" })
    async update(@Param("id") id: string, @Body() dto: UpdateResultDto): Promise<StoredResult> {
        return this.resultService.update(id, dto);
    }

    @Delete(":id")
    @ApiOperation({ summary: "Delete a result" })
    @ApiResponse({ status: 200, description: "Deletion confirmed", type: DeleteResultDto })
    @ApiResponse({ status: 404, description: "Result not found" })
    async remove(@Param("id") id: string): Promise<{ success: boolean }> {
        return this.resultService.remove(id);
    }
}
