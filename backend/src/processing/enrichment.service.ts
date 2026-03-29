import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GenerateContentResponse, GoogleGenAI } from "@google/genai";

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
    private readonly logger: Logger = new Logger(EnrichmentService.name);

    constructor(private readonly configService: ConfigService) {
        this.client = new GoogleGenAI({
            apiKey: configService.get<string>("GEMINI_API_KEY"),
        });
    }

    async enrichText(content: string, filename: string): Promise<EnrichmentResult> {
        try {
            const response = await this.client.models.generateContent({
                model: "gemini-2.5-flash-lite",
                config: {
                    maxOutputTokens: 500,
                },
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                text: `Analyze this document and respond ONLY with valid JSON, no markdown, no backticks.
                                       If the documents looks like CSV or XLSX, DON'T create key entities for CSV/XLSX commands.
                                       Examples of the commands: CMD, HYPERLINK, SUM, etc. 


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
${content.slice(0, 3000)}`,
                            },
                        ],
                    },
                ],
            });
            return this.parseResponse(response);
        } catch (error) {
            // eslint-disable-next-line
            this.logger.error(`Error enriching text: ${error}`, error.message, error.stack);
        }
        return this.fallback();
    }

    async enrichImage(imageBuffer: Buffer, filename: string): Promise<EnrichmentResult> {
        const base64 = imageBuffer.toString("base64");
        try {
            const response = await this.client.models.generateContent({
                model: "gemini-2.5-flash-lite",
                config: {
                    maxOutputTokens: 500,
                },
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                inlineData: {
                                    mimeType: "image/jpeg",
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
        } catch (error) {
            // eslint-disable-next-line
            this.logger.error(`Error enriching image: ${error}`, error.message, error.stack);
        }
        return this.fallback();
    }

    private parseResponse(response: GenerateContentResponse): EnrichmentResult {
        const text = response.text;
        if (!text) return this.fallback();
        try {
            const clean = text
                .replace(/```json/g, "")
                .replace(/```/g, "")
                .trim();

            return JSON.parse(clean) as EnrichmentResult;
        } catch {
            return this.fallback();
        }
    }

    private fallback(): EnrichmentResult {
        return {
            summary: "An error occurred while analyzing the document. Please try again later.",
            documentType: "other",
            language: "other",
            topics: [],
            keyEntities: [],
        };
    }
}
