import { Injectable, Logger } from "@nestjs/common";

interface RedactionResult {
    text: string;
    found: string[];
}

@Injectable()
export class PiiService {
    private readonly logger = new Logger(PiiService.name);
    private readonly patterns: { type: string; pattern: RegExp }[] = [
        {
            type: "email",
            pattern: /[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}/g,
        },
        {
            type: "phone",
            pattern: /(\+?\d{1,3}[\s-]?)?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}/g,
        },
        {
            type: "ip",
            pattern: /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g,
        },
        {
            type: "secret",
            pattern: /\b(sk|pk|api[-_]key|api|token|key)[-_][a-zA-Z0-9]{16,}\b/gi,
        },
        {
            type: "card",
            pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
        },
        {
            type: "pesel",
            pattern: /\b\d{11}\b/g,
        },
    ];

    public redact(input: string): RedactionResult {
        const found = new Set<string>();
        let text = input;
        for (const { type, pattern } of this.patterns) {
            const matches = text.match(pattern);
            if (matches) {
                found.add(type);
                text = text.replace(pattern, `[${type.toUpperCase()}]`);
            }
        }

        return {
            text,
            found: Array.from(found),
        };
    }
}
