# RecruitFlow — AI-Assisted Candidate Screening Platform

> Upload resumes → AI extracts structured data → manage your talent pipeline.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.11%2B-blue)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)

---

## Features

- 📄 **PDF Resume Upload** — drag-and-drop with real-time progress
- 🤖 **AI Data Extraction** — OpenAI `gpt-4o-mini` or built-in mock (no key needed)
- 🗂 **Candidate Dashboard** — searchable, sortable pipeline
- 🔍 **Full Profile View** — skills, education, experience, original filename
- 📝 **Screening Notes** — inline editor with per-candidate recruiter notes
- 🔐 **JWT Auth** — single admin user, configurable via env
- 🐳 **Docker Compose** — one command to spin up PostgreSQL

---

## Architecture

```
┌──────────────────────────┐    ┌──────────────────────────────┐
│   Next.js 16 Frontend    │    │       FastAPI Backend         │
│  (React 19 + Tailwind)   │◄──►│  (SQLAlchemy + PostgreSQL)   │
│                          │    │                              │
│  /login                  │    │  POST /auth/login            │
│  /dashboard              │    │  POST /candidates/upload     │
│  /upload                 │    │  GET  /candidates            │
│  /candidates/[id]        │    │  GET  /candidates/{id}       │
│                          │    │  PATCH /candidates/{id}/notes│
│                          │    │  DELETE /candidates/{id}     │
└──────────────────────────┘    └──────────┬───────────────────┘
                                           │
                                 ┌─────────▼─────────┐
                                 │   PostgreSQL 16   │
                                 │   (Docker)        │
                                 └───────────────────┘
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Python | 3.11+ |
| Node.js | 20+ |
| Docker & Docker Compose | v2+ |

---

## Quick Start

### 1. Clone & configure environment

```bash
git clone https://github.com/prajwalgowdasa/recruitflow.git
cd recruitflow
cp .env.example .env
```

Edit `.env` with your values (defaults work out of the box for local dev):

```env
DATABASE_URL=postgresql://screening:screening@localhost:5433/screening
JWT_SECRET=change-me-in-production          # Use a random 32+ char string
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
OPENAI_API_KEY=                             # Leave empty to use mock
USE_MOCK_LLM=false
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

PostgreSQL is available at `localhost:5433` (avoids conflict with local installs).

### 3. Start the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

- API: [http://localhost:8000](http://localhost:8000)
- Swagger docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend: [http://localhost:3000](http://localhost:3000)

---

## Default Credentials

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

Override with `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env`.

---

## OpenAI vs Mock Extraction

### Real OpenAI (recommended for production)

```env
OPENAI_API_KEY=sk-...
USE_MOCK_LLM=false
```

Uses `gpt-4o-mini` with JSON mode to extract structured candidate fields.

### Built-in mock (zero cost, great for development)

```env
# Just leave OPENAI_API_KEY empty, or set:
USE_MOCK_LLM=true
```

The mock parser deterministically extracts name/email/phone from resume text and returns plausible structured data. Perfect for development and CI.

---

## Running Tests

```bash
cd backend
source .venv/bin/activate
pytest tests/ -v
```

Tests use an in-memory SQLite database and mock the LLM. Coverage:
- ✅ Upload returns all required fields with mock LLM
- ✅ Upload returns `401` without a valid JWT token

---

## API Reference

### Authentication

**`POST /auth/login`**
```json
{ "username": "admin", "password": "admin123" }
```
Returns `{ "access_token": "...", "token_type": "bearer" }`.  
Attach as `Authorization: Bearer <token>` on all subsequent requests.

### Candidates

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/candidates/upload` | Upload PDF → extract → persist → return candidate |
| `GET` | `/candidates` | List all; supports `?search=` query on name/email |
| `GET` | `/candidates/{id}` | Fetch single candidate |
| `PATCH` | `/candidates/{id}/notes` | Update screening notes |
| `DELETE` | `/candidates/{id}` | Delete candidate + uploaded file |

### Candidate Schema

```json
{
  "id": "uuid",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+1 555-0100",
  "summary": "Senior backend engineer with 8 years experience...",
  "education": [
    { "degree": "B.Sc Computer Science", "university": "MIT", "graduation_year": "2015" }
  ],
  "skill_set": ["Python", "FastAPI", "PostgreSQL", "Docker"],
  "past_companies": [
    { "name": "Acme Corp", "role": "Senior Engineer", "duration": "2019–2024" }
  ],
  "original_filename": "jane_doe_resume.pdf",
  "screening_notes": null,
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": "2025-01-15T10:30:00Z"
}
```

### Error Reference

| Status | Cause |
|--------|-------|
| `400` | Non-PDF file, empty PDF, or malformed extraction result |
| `401` | Missing or invalid JWT token |
| `404` | Candidate not found |
| `422` | Request validation error |
| `502` | OpenAI API failure |

---

## Project Structure

```
recruitflow/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── uploads/               # Runtime PDF storage (git-ignored)
│   ├── app/
│   │   ├── main.py            # FastAPI app, lifespan, CORS
│   │   ├── config.py          # Pydantic settings (reads .env)
│   │   ├── database.py        # SQLAlchemy engine + session
│   │   ├── models.py          # Candidate ORM model
│   │   ├── schemas.py         # Pydantic request/response schemas
│   │   ├── dependencies.py    # JWT auth dependency
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   └── candidates.py
│   │   └── services/
│   │       ├── pdf.py         # pypdf text extraction
│   │       └── extraction.py  # OpenAI / mock LLM
│   └── tests/
│       ├── conftest.py
│       └── test_extraction.py
└── frontend/
    ├── .env.local             # NEXT_PUBLIC_API_URL (git-ignored)
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx       # Redirects → /dashboard
    │   │   ├── globals.css    # Design system + Tailwind
    │   │   ├── login/page.tsx
    │   │   └── (app)/
    │   │       ├── layout.tsx           # Auth guard + Navbar
    │   │       ├── dashboard/page.tsx
    │   │       ├── upload/page.tsx
    │   │       └── candidates/[id]/page.tsx
    │   ├── components/
    │   │   ├── Navbar.tsx
    │   │   ├── CandidateCard.tsx
    │   │   ├── UploadDropzone.tsx
    │   │   └── NotesEditor.tsx
    │   └── lib/
    │       ├── api.ts          # Typed API client + JWT injection
    │       └── auth.ts         # Token storage helpers
    └── package.json
```

---

## Known Limitations

- **Scanned PDFs** (image-only) return a `400` — text-based PDFs required.
- Single admin user by design (prototype). For multi-user, add a users table.
- Uploaded files stored on local disk. Swap to S3/GCS for production deployments.

---

## License

[MIT](./LICENSE)
