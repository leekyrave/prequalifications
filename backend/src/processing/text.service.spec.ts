import { TextService } from './text.service';

describe('TextService', () => {
    let service: TextService;

    beforeEach(() => {
        service = new TextService();
    });

    it('extracts plain text', async () => {
        const buffer = Buffer.from('  Hello   World  \n\n\n');
        const result = await service.extract(buffer, 'text/plain');
        expect(result.content).toBe('Hello World');
        expect(result.format).toBe('txt');
    });

    it('parses csv and sanitizing formulas', async () => {
        const buffer = Buffer.from('name,salary\n=CMD|calc,50000');
        const result = await service.extract(buffer, 'text/csv');
        expect(result.content).toContain("'=CMD|calc");
        expect(result.format).toBe('csv');
    });

    it('deletes unnecessary spaces, tabs', async () => {
        const buffer = Buffer.from('line1\n\n\n\n\nline2');
        const result = await service.extract(buffer, 'text/plain');
        expect(result.content).toBe('line1\n\nline2');
    });

    it('throws error when undefined type', async () => {
        const buffer = Buffer.from('data');
        await expect(
            service.extract(buffer, 'application/zip')
        ).rejects.toThrow('Unsupported text type');
    });
});