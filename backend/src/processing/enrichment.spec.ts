import {EnrichmentService} from './enrichment.service';
import {ConfigService} from "@nestjs/config";

describe('EnrichmentService', () => {
    let service: EnrichmentService;
    let configService: ConfigService;
    beforeEach(() => {
        configService = new ConfigService({
            ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
        });
        service = new EnrichmentService(configService);
    });

    it('returns fallback if api dropped', async () => {
        jest.spyOn(service['client'].messages, 'create').mockRejectedValue(
            new Error('Network error'),
        );

        await expect(
            service.enrichText('test content', 'test.txt'),
        ).rejects.toThrow();
    });

    it('parse valid json', () => {
        const raw = `{
      "summary": "Test document",
      "documentType": "report",
      "language": "en",
      "topics": ["testing"],
      "keyEntities": ["Jest"]
    }`;

        const result = (service as any).parseResponse({
            content: [{type: 'text', text: raw}],
        });

        expect(result.summary).toBe('Test document');
        expect(result.topics).toContain('testing');
    });

    it('fallback when unvalid json', () => {
        const result = (service as any).parseResponse({
            content: [{type: 'text', text: 'не JSON вообще'}],
        });

        expect(result.summary).toBe('Unable to analyze content');
        expect(result.documentType).toBe('other');
    });
});