import {Injectable} from "@nestjs/common";
import {ConfigService} from "@nestjs/config";
import {GenerateContentResponse, GoogleGenAI} from "@google/genai";

export interface EnrichmentResult {
    summary: string;
    documentType: string;
    language: string;
    topics: string[];
    keyEntities: string[];
}

@Injectable()
export class EnrichmentService {
    private readonly client: GoogleGenAI;

    constructor(private readonly configService: ConfigService) {
        this.client = new GoogleGenAI({
            apiKey: configService.get<string>('ANTHROPIC_API_KEY'),
        });
    }

    async enrichText(
        content: string,
        filename: string,
    ): Promise<EnrichmentResult> {
        const response = await this.client.models.generateContent({
            model: 'gemini-2.5-flash-lite',
            config: {
                maxOutputTokens: 500,
            },
            contents: [
                {
                    role: 'user',
                    parts: [
                        {
                            text: `Analyze this document and respond ONLY with valid JSON, no markdown, no backticks.

Required format:
{
  "summary": "one sentence description of the document",
  "documentType": "contract|invoice|report|letter|table|other",
  "language": "pl|en|uk|de|other",
  "topics": ["topic1", "topic2"],
  "keyEntities": ["entity1", "entity2"]
}

Filename: ${filename}
Content:
${content.slice(0, 3000)}`
                        }
                    ]
                },
            ],
        });

        return this.parseResponse(response);
    }

    async enrichImage(
        imageBuffer: Buffer,
        filename: string,
    ): Promise<EnrichmentResult> {
        const base64 = imageBuffer.toString('base64');

        const response = await this.client.models.generateContent({
            model: 'gemini-2.5-flash-lite',
            config: {
                maxOutputTokens: 500,
            },
            contents: [
                {
                    role: 'user',
                    parts: [
                        {
                            inlineData: {
                                mimeType: 'image/jpeg',
                                data: base64,
                            },
                        },
                        {
                            text: `Analyze this image and respond ONLY with valid JSON, no markdown, no backticks.

Required format:
{
  "summary": "one sentence description of what is in the image",
  "documentType": "photo|diagram|screenshot|document|chart|other",
  "language": "pl|en|uk|other|none",
  "topics": ["topic1", "topic2"],
  "keyEntities": ["entity1", "entity2"]
}

Filename: ${filename}`,
                        },
                    ],
                },
            ],
        });
        return this.parseResponse(response);
    }

    private parseResponse(
        response: GenerateContentResponse,
    ): EnrichmentResult {
        const text = response.text;
        if (!text) return this.fallback();
        try {
            const clean = text
                .replace(/```json/g, '')
                .replace(/```/g, '')
                .trim();

            return JSON.parse(clean) as EnrichmentResult;
        } catch {
            return this.fallback();
        }
    }

    private fallback(): EnrichmentResult {
        return {
            summary: 'Unable to analyze content',
            documentType: 'other',
            language: 'other',
            topics: [],
            keyEntities: [],
        };
    }
}