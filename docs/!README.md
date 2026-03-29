# Skyfi.stack — Data Refinery
**Version 1.0.0**

A web application for uploading, sanitizing, and AI-enriching files.
Supports PDF, TXT, MD, CSV, JPG, PNG, SVG — validates, cleans, redacts PII, and returns enriched metadata via Gemini API.

**Stack:** NestJS · React · Gemini API · Docker

---

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (for containerized run)
- Gemini API key — [get one here](https://aistudio.google.com/app/apikey)
- ![img.png](shared/img.png)

---

### Environment Setup

> Both backend and frontend require their own `.env` file created from the provided example.

**Backend**
```bash
cp backend/.env.example backend/.env
# Then open backend/.env and set your GEMINI_API_KEY
```

```env
NODE_ENV=local
APP_PORT=3000
APP_HOST=0.0.0.0
CORS_URLS=http://localhost:5173
GEMINI_API_KEY=your_key_here
```

**Frontend**
```bash
cp frontend/.env.example frontend/.env
```

```env
VITE_API_BASE_URL=http://localhost:3000
```

---

### Run with Docker (recommended)

```bash
docker-compose up --build
```

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost            |
| Backend  | http://localhost:3000       |
| Swagger  | http://localhost:3000/api/docs |

---

### Run locally (dev)

**Backend**
```bash
cd backend
npm install
npm run start:dev
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:3000`.

---

### Run tests

```bash
cd backend
npm run test
```

---

## Possible Improvements

- Replace in-memory storage with **S3 / GCS / Azure Blob** — currently 100% of data is held in RAM and lost on restart.
- Use **PostgreSQL / MongoDB / Redis** for file metadata; store only the path in DB.
- Add **authentication** — currently the API is open.
- Scale PII redaction with additional RegExp patterns or a dedicated NLP service.