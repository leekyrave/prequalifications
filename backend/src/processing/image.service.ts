import { Injectable } from "@nestjs/common";

import sharp from "sharp";
import { JSDOM } from "jsdom";
import DOMPurify from "dompurify";

const purify = DOMPurify(new JSDOM("").window as unknown as Parameters<typeof DOMPurify>[0]);

interface ImageProcessingResult {
    buffer: Buffer;
    format: "jpeg" | "svg";
    meta: {
        originalFormat: string;
        originalWidth: number | undefined;
        originalHeight: number | undefined;
        hadExif: boolean;
        svgSanitized: boolean;
    };
}

@Injectable()
export class ImageService {
    async process(buffer: Buffer, mimeType: string): Promise<ImageProcessingResult> {
        if (mimeType === "image/svg+xml") {
            return this.processSvg(buffer);
        }

        return this.processRaster(buffer);
    }

    private async processRaster(buffer: Buffer): Promise<ImageProcessingResult> {
        const image = sharp(buffer);
        const meta = await image.metadata();

        const processed = await image
            .resize(1920, 1080, {
                fit: "inside",
                withoutEnlargement: true,
            })
            .toFormat("jpeg", { quality: 80 })
            .toBuffer();
        return {
            buffer: processed,
            format: "jpeg",
            meta: {
                originalFormat: meta.format ?? "unknown",
                originalWidth: meta.width,
                originalHeight: meta.height,
                hadExif: !!meta.exif,
                svgSanitized: false,
            },
        };
    }

    private async processSvg(buffer: Buffer): Promise<ImageProcessingResult> {
        const original = buffer.toString("utf-8");

        const sanitized = purify.sanitize(original, {
            USE_PROFILES: { svg: true, svgFilters: true },
        });
        return {
            buffer: Buffer.from(sanitized, "utf-8"),
            format: "svg",
            meta: {
                originalFormat: "svg",
                originalWidth: undefined,
                originalHeight: undefined,
                hadExif: false,
                svgSanitized: original !== sanitized,
            },
        };
    }
}
