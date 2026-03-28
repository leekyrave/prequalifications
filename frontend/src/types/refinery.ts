export interface ProcessingResult {
  id: string;
  fileType?: string;           // e.g. 'image/png', 'text/plain'

  // Text results
  originalContent?: string;
  cleanedContent?: string;

  // Image results
  originalUrl?: string;
  cleanedUrl?: string;

  enrichment?: {
    summary?: string;
    documentType?: string;
    language?: string;
    topics: string[];
    keyEntities: string[];
  };
}