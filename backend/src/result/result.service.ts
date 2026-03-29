import { Injectable, NotFoundException } from "@nestjs/common";
import { ProcessedFile } from "../processing/processing.service";
import { randomUUID } from "node:crypto";
import { UpdateResultDto } from "./dto/input/create.result.dto";

export interface StoredResult extends ProcessedFile {
    id: string;
    approvedAt: string | null;
}

/**
 * This is a simple in-memory store for results.
 * In a real application, you would likely use a database + S3/GCS/Azure Blob Storage.
 */
@Injectable()
export class ResultService {
    private readonly store = new Map<string, StoredResult>();

    findAll(): StoredResult[] {
        return Array.from(this.store.values());
    }

    create(data: ProcessedFile) {
        const id = randomUUID();
        const result: StoredResult = {
            id,
            ...data,
            approvedAt: null,
        };
        this.store.set(id, result);
        return result;
    }

    createBulk(data: ProcessedFile[]) {
        return data.map((item) => this.create(item));
    }

    findById(id: string): StoredResult {
        const result = this.store.get(id);
        if (!result) {
            throw new NotFoundException("Result not found");
        }
        return result;
    }

    update(id: string, data: UpdateResultDto): StoredResult {
        const cleanedData: UpdateResultDto = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
        const existing = this.findById(id);
        const updated = Object.assign(existing, cleanedData);
        this.store.set(id, updated);
        return updated;
    }

    approve(id: string): StoredResult {
        const result = this.findById(id);
        result.approvedAt = new Date().toISOString();
        return result;
    }

    remove(id: string): { success: boolean } {
        const existing = this.findById(id);
        return {
            success: this.store.delete(existing.id),
        };
    }
}
