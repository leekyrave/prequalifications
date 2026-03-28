import {Injectable} from "@nestjs/common";

const sharp = require('sharp');
const sanitizeHtml = require('sanitize-html');

interface ImageProcessingResult {
    buffer: Buffer;
    format: 'jpeg' | 'svg';
    meta: {
        originalFormat: string;
        originalWidth: number | undefined;
        originalHeight: number | undefined;
        hadExif: boolean;
        svgSanitized: boolean;
    }
}

@Injectable()
export class ImageService {
    async process(buffer: Buffer, mimeType: string): Promise<ImageProcessingResult> {
        if (mimeType === 'image/svg+xml') {
            return this.processSvg(buffer);
        }

        return this.processRaster(buffer);
    }

    private async processRaster(buffer: Buffer): Promise<ImageProcessingResult> {
        const sharped = await sharp(buffer);
        const meta = await sharped.metadata();

        const processed = await sharped.resize(1920, 1080, {
            fit: 'inside',
            withoutEnlargement: true,
        })
            .toFormat('jpeg', {quality: 80})
            .withMetadata(false)
            .toBuffer();
        return {
            buffer: processed,
            format: 'jpeg',
            meta: {
                originalFormat: meta.format ?? "unknown",
                originalWidth: meta.width,
                originalHeight: meta.height,
                hadExif: !!meta.exif,
                svgSanitized: false,
            }
        }
    }

    private async processSvg(buffer: Buffer): Promise<ImageProcessingResult> {
        const original = buffer.toString('utf-8');

        const sanitized = sanitizeHtml(original, {
            allowedTags: [
                'svg', 'g', 'path', 'rect', 'circle', 'ellipse',
                'line', 'polyline', 'polygon', 'text', 'tspan',
                'defs', 'clipPath', 'use', 'symbol',
            ],
            allowedAttributes: {
                svg: ['xmlns', 'viewBox', 'width', 'height'],
                '*': [
                    'fill', 'stroke', 'stroke-width', 'cx', 'cy',
                    'r', 'd', 'x', 'y', 'transform', 'class', 'id',
                ],
            },
        });

        return {
            buffer: Buffer.from(sanitized, 'utf-8'),
            format: 'svg',
            meta: {
                originalFormat: 'svg',
                originalWidth: undefined,
                originalHeight: undefined,
                hadExif: false,
                svgSanitized: original !== sanitized,
            },
        };
    }
}