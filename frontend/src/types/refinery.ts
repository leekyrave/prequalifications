// Actual response structure from the backend
export interface ProcessingResult {
  id: string;

  source: {
    filename: string;
    originalType: string; // 'image/jpeg', 'text/plain', etc.
    detectedType: string; // 'jpg', 'pdf', etc.
    size: number;         // bytes
  };

  processing: {
    piiRedacted: string[];   // list of redacted PII tokens, e.g., ['EMAIL', 'PHONE']
    noiseRemoved: boolean;
    exifStripped: boolean;
    svgSanitized: boolean;
  };

  // base64 string for images OR text for text files
  content: string;

  enrichment?: {
    summary?: string;
    documentType?: string;
    language?: string;
    topics: string[];
    keyEntities: string[];
  };

  approvedAt: string | null;
}