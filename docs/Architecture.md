# SkyfiStack — Architecture Overview

## Backend

**NestJS** — Monolith, REST-ful API, no database (in-memory storage via Map).
MVC pattern without the View layer.

- DTOs with `class-validator` / `class-transformer`
- Swagger docs at `/api/docs`
- To get access to swagger - you need to set `process.env.SWAGGER_USER` and `process.env.SWAGGER_PASSWORD`.
- Unit tests per module

> Auth is not required.

---

### Module Architecture

```
App.Module
├── UploadModule       — receives files via multipart/form-data
├── ProcessingModule   — validates, processes, enriches
│   ├── ValidationService   — file size + MIME type check (magic bytes via file-type)
│   ├── TextService         — extracts content from PDF / TXT / MD / CSV
│   ├── ImageService        — re-encodes JPG/PNG (sharp), sanitizes SVG (DOMPurify + JSDOM)
│   ├── PiiService          — redacts PII using RegExp patterns
│   ├── EnrichmentService   — AI metadata via Gemini API (max 500 tokens/request)
│   └── ValidationService
└── ResultModule       — stores results in memory, approve status, JSON download
```

**Processing flow:**

```
Upload → Validate → [Text: extract → redact PII → enrich]
                    [Image: re-encode / sanitize SVG → enrich]
                  → Store result
```

---

### Supported File Types

| Type | MIME            | Pipeline          |
|------|-----------------|-------------------|
| PDF  | application/pdf | Text              |
| TXT  | text/plain      | Text              |
| MD   | text/markdown   | Text              |
| CSV  | text/csv        | Text              |
| JPG  | image/jpeg      | Image (sharp)     |
| PNG  | image/png       | Image (sharp)     |
| SVG  | image/svg+xml   | Image (DOMPurify) |

---

---
### Swagger overview
![img.png](swagger.png)

### Notes

- **PII** is redacted via `pii.service.ts` using RegExp — intentionally not delegated to Gemini to avoid token waste.
- **Image re-encoding** via sharp strips EXIF and all metadata as a side effect.
- **GEMINI_API_KEY** must be set in `backend/.env` (see `.env.example`).

---

## Frontend

**React + TypeScript**, bundled with Vite.

- Tailwind CSS for styling
- React Router for navigation
- React Dropzone for drag & drop upload
- Axios for API calls

### Pages & Components

```
src/
├── pages/
│   ├── UploadPage.tsx      — drag & drop, file submission
│   └── ResultPage.tsx      — displays enrichment result
├── components/
│   ├── Dropzone.tsx
│   ├── EnrichmentCard.tsx
│   ├── Progressbar.tsx
│   └── ...
├── api/
│   ├── upload.ts
│   ├── result.ts
│   └── refinery.ts
└── types/
    └── refinery.ts
```

---

## Shared

```
/shared
└── constants.ts    — FILE_SIZE_LIMIT, MAX_FILE_COUNT, ALLOWED_EXTENSIONS, MIME type sets
```

---

## Infrastructure

```
/infra
├── docker-compose.yml          — combined orchestration
└── ...                         — separate frontend / backend compose files
```

Docker is used for both frontend and backend services.

---

## Environment

```
backend/.env          — GEMINI_API_KEY (set your own key)
backend/.env.example  — reference structure
```