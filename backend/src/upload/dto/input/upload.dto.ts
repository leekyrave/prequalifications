import { ApiProperty } from "@nestjs/swagger";

export class UploadFileDto {
    @ApiProperty({ type: "string", format: "binary" })
    file: Express.Multer.File;
}

export class UploadBulkFileDto {
    @ApiProperty({ type: "array", items: { format: "binary", type: "string" } })
    files: Express.Multer.File[];
}
