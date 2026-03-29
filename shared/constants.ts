export const FILE_SIZE_LIMIT = 10 * 1024 * 1024;
export const MAX_FILE_COUNT = 5;
export const ALLOWED_TYPES = [
    'application/pdf',
    'text/plain',
    'text/csv',
    'text/markdown',
    'image/jpeg',
    'image/png',
    'image/svg+xml',
];
export const ALLOWED_EXTENSIONS = new Map<string, string>([
    ["pdf", "application/pdf"],
    ["txt", "text/plain"],
    ["md", "text/markdown"],
    ["csv", "text/csv"],
    ["svg", "image/svg+xml"],
    ["jpeg", "image/jpeg"],
    ["jpg", "image/jpeg"],
    ["png", "image/png"],
]);
export const TEXT_MIME_TYPES = new Set(["application/pdf", "text/plain", "text/markdown", "text/csv", "image/svg+xml"]);
export const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/svg+xml"]);
