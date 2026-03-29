import { BadRequestException, Injectable } from "@nestjs/common";
import { fileTypeFromBuffer } from "file-type";
import { ALLOWED_EXTENSIONS, FILE_SIZE_LIMIT, TEXT_MIME_TYPES } from "../../../shared/constants";

interface ValidationResult {
    valid: boolean;
    detectedType: string;
    mimeType: string;
}

const MAX_SIZE_BYTES = FILE_SIZE_LIMIT;

@Injectable()
export class ValidationService {
    async validate(buffer: Buffer, originalFilename: string, size: number): Promise<ValidationResult> {
        if (size > MAX_SIZE_BYTES) {
            throw new BadRequestException("File is too large");
        }

        const ext = originalFilename.split(".").pop()?.toLowerCase() ?? "";
        const expectedMimeType = ALLOWED_EXTENSIONS.get(ext);

        if (!expectedMimeType) {
            throw new BadRequestException("Unsupported file type");
        }

        if (TEXT_MIME_TYPES.has(expectedMimeType)) {
            return {
                valid: true,
                detectedType: "text",
                mimeType: expectedMimeType,
            };
        }

        const detected = await fileTypeFromBuffer(buffer);
        if (!detected) throw new BadRequestException("Unsupported file type");

        if (detected.mime !== expectedMimeType) {
            throw new BadRequestException(`File Type mismatch. Expected: ${expectedMimeType}, Detected: ${detected.mime}`);
        }

        return {
            valid: true,
            detectedType: detected.ext,
            mimeType: detected.mime,
        };
    }
}
