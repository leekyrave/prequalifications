import { PiiService } from "./pii.service";

describe("PiiService", () => {
    let service: PiiService;

    beforeEach(() => {
        service = new PiiService();
    });

    it("edits email", () => {
        const { text, found } = service.redact("Kontakt: jan.kochanowski@gmail.com");
        expect(text).toBe("Kontakt: [EMAIL]");
        expect(found).toContain("email");
    });

    it("edits phone", () => {
        const { text, found } = service.redact("Tel: +48 123 456 789");
        expect(text).toContain("[PHONE]");
        expect(found).toContain("phone");
    });

    it("edits ip", () => {
        const { text, found } = service.redact("Server: 192.168.1.1");
        expect(text).toBe("Server: [IP]");
        expect(found).toContain("ip");
    });

    it("does not edit normal text", () => {
        const { text, found } = service.redact("Zwykły tekst bez danych");
        expect(text).toBe("Zwykły tekst bez danych");
        expect(found).toHaveLength(0);
    });

    it("find different types", () => {
        const { found } = service.redact("jan@gmail.com, +48 123 456 789");
        expect(found).toContain("email");
        expect(found).toContain("phone");
    });
});
