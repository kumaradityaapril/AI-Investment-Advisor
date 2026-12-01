# AI Investment Advisor — Full-Stack Grounded Wealth Intelligence Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black.svg)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB.svg)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.142-009688.svg)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2B%20pgvector-336791.svg)](https://github.com/pgvector/pgvector)
[![LangGraph](https://img.shields.io/badge/LangGraph-Agentic%20Orchestration-orange.svg)](https://www.langchain.com/langgraph)
[![Groq](https://img.shields.io/badge/Groq-openai%2Fgpt--oss--120b-F55036.svg)](https://groq.com/)
[![Gemini](https://img.shields.io/badge/Google%20GenAI-Gemini%20Embeddings%20%26%20Rerank-4285F4.svg)](https://ai.google.dev/)

An enterprise-grade, **zero-hallucination AI Investment Advisory platform** that combines deterministic financial mathematics, **PostgreSQL `pgvector` Hybrid RAG**, **LangGraph** autonomous research, and multi-layer regulatory guardrails inside a modern **Next.js** dark glassmorphic web application.

* **Live Frontend (Vercel):** [ai-investment-advisor-inky.vercel.app](https://ai-investment-advisor-inky.vercel.app)
* **Live Backend API (Render):** [ai-investment-advisor-api.onrender.com](https://ai-investment-advisor-api.onrender.com) (`/docs` for Swagger UI)

---

## What Is This Project?

Generic AI chatbots frequently hallucinate financial figures, invent compounding projections, or make unsafe investment promises. **AI Investment Advisor** solves this by separating **mathematical truth** from **natural-language explanation**:

1. **Deterministic Backend First:** Every income surplus, savings rate, emergency buffer, goal shortfall, SIP future value, and lump-sum return is computed deterministically in Python using fixed-precision `Decimal` arithmetic—never guessed by an LLM.
2. **User-Scoped Hybrid RAG (`pgvector`):** Investors can upload personal financial PDFs (portfolio statements, fund factsheets, tax reports). Documents are extracted, chunked, embedded into **768-dimensional vectors**, and searched using both semantic cosine similarity (HNSW index) and keyword search (`TSVECTOR` + GIN index) fused via **Reciprocal Rank Fusion (RRF)** and reranked.
3. **Strict Anti-Hallucination Guardrails:** Every AI output is checked against a **Numerical Claim Ledger**, **Document Ownership & Chunk Verification**, and **SEBI/Safety Language Policies** before reaching the user.

---

## Core Features

* **Investor Profile, Goals & SEBI Risk Calibration (`/profile`, `/dashboard`):**
  * Tracks monthly income, living expenses, liquid savings, existing investments, and multi-horizon financial goals.
  * Computes monthly surplus, savings rate %, emergency runway (months), and per-goal monthly contribution shortfalls.
  * 5-question risk calibration (0–20 score) mapped deterministically to `conservative`, `moderate`, or `aggressive` risk tiers.
* **Document Ingestion & Hybrid RAG (`/documents`):**
  * Secure PDF upload (MIME/magic-byte/size validation), text extraction (`pymupdf` / `pymupdf4llm`), chunking, and idempotent vector indexing (`gemini-embedding-001`, 768 dims).
  * Hybrid search combining dense `pgvector` cosine distance (`HNSW`) + PostgreSQL full-text search (`GIN`), merged with RRF ($k=60$) and contextual reranking.
* **Grounded AI Investment Advisor (`/dashboard`, `/advisor/analyze`):**
  * Answers personalized wealth questions using the user's live financial context + retrieved document chunks.
  * Outputs structured JSON with actionable recommendations, disclosures, and verified citations.
* **Autonomous Research Agent (`/research`):**
  * **LangGraph** state-machine workflow that plans research steps, queries indexed user documents, runs deterministic calculations, cross-checks Indian regulatory/tax rules (e.g., LTCG, PPF, Section 80C, SGBs), and compiles an evidence-backed dossier.
* **Multi-Asset Investment Comparator (`/compare`):**
  * Compares 2 to 5 instruments (e.g., Bank FD, Nifty 50 Index Fund, PPF, Sovereign Gold Bonds) side-by-side for Monthly SIP or Lump Sum horizons with exact `Decimal` future value math and unbiased suitability trade-offs.
* **Financial "What-If" Scenario Simulator (`/scenarios`):**
  * Simulates hypothetical SIP step-ups, lump-sum additions, return rate changes, and time horizons with baseline vs. scenario comparisons and preset templates.
* **Safety Audit Ledger ("Why This Plan?") (`/why-this-plan`):**
  * Transparent numerical claim audit log and SEBI compliance checklist verifying every figure back to database calculations.
* **Analysis History & Snapshot Diff (`/history`):**
  * Stores point-in-time consultation snapshots (`AnalysisHistory`) and computes deterministic metric deltas between any two snapshots while flagging superseded advice.

---

## Tech Stack & Cloud Infrastructure

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | Next.js 16.4, React 19, TypeScript, Tailwind CSS v4, Three.js, Lucide Icons | Dark glassmorphic UI, 3D hero showcase, interactive dashboards & simulators (deployed on **Vercel**) |
| **Backend API** | FastAPI, Uvicorn, SQLAlchemy 2, Alembic, Pydantic v2 | REST APIs, JWT auth, security headers, rate limiting, audit logging (deployed on **Render**) |
| **Database & Vector DB** | PostgreSQL 16 + **`pgvector` (`0.5.0`)** | Unified relational + vector store (`HNSW` cosine index + `GIN` `TSVECTOR` index) hosted on **Neon** (cloud) / Docker (local) |
| **LLM & Embeddings** | Groq (`openai/gpt-oss-120b`), Google Gemini (`gemini-embedding-001`, `gemini-2.5-flash`) | Structured JSON advisory generation, 768-dim embeddings, contextual reranking |
| **Agent Orchestration** | LangGraph & LangChain Core | Multi-step stateful financial research agent |
| **PDF Processing** | `pymupdf`, `pymupdf4llm`, `pymupdf_layout` | Layout-aware PDF text extraction & page-preserving chunking |
| **Security & Auth** | `PyJWT`, `argon2-cffi`, `pwdlib` | Argon2 password hashing, HS256 JWT bearer auth, per-user SQL ownership isolation |

---

## Architecture Overview

### 1. System Architecture

```mermaid
flowchart TB
    subgraph ClientLayer["Frontend (Next.js 16 on Vercel)"]
        UI["Dashboard, Profile, Documents, Compare, Scenarios, Research, History, Safety Audits"]
    end

    subgraph FastAPILayer["FastAPI Gateway (Render)"]
        Auth["JWT Auth + Rate Limiter + Security Headers + Audit Middleware"]
        Routers["API Routers (/auth, /profile, /goals, /documents, /advisor, /research, /scenarios, /investment-comparison)"]
    end

    subgraph Engines["Domain, Math & Agent Engines"]
        Context["Financial Context & Decimal Math Engine"]
        CompareSim["Comparator & Scenario Simulator"]
        HistoryDiff["History & Snapshot Diff Engine"]
        LangGraphAgent["LangGraph Autonomous Research Agent"]
    end

    subgraph RAG["Hybrid RAG Pipeline"]
        PDF["PyMuPDF PDF Extractor & Chunker"]
        Embed["gemini-embedding-001 (768-dim)"]
        Search["HNSW Vector Search + GIN Full-Text Search"]
        RRF["Reciprocal Rank Fusion (k=60) + Reranker"]
    end

    subgraph Guardrails["Anti-Hallucination Guardrails"]
        Claims["Numerical Claim Ledger Validator"]
        Evidence["Chunk Ownership & Status Validator"]
        Safety["Prohibited Guarantee & SEBI Compliance Filter"]
    end

    subgraph Storage["Persistence & AI Providers"]
        DB[("Neon PostgreSQL 16 + pgvector")]
        LLM["Groq (openai/gpt-oss-120b) & Google Gemini"]
    end

    UI --> Auth --> Routers
    Routers --> Context & CompareSim & HistoryDiff & LangGraphAgent
    Routers --> PDF --> Embed --> DB
    Routers --> Search --> DB
    Search --> RRF --> Context
    Context & CompareSim & HistoryDiff & LangGraphAgent --> LLM
    LLM --> Guardrails
    Claims & Evidence & Safety --> Routers
```

### 2. Core Database Schema

```mermaid
erDiagram
    users ||--o| profiles : "has"
    users ||--o{ financial_goals : "defines"
    users ||--o{ risk_assessments : "completes"
    users ||--o{ documents : "uploads"
    users ||--o{ analysis_histories : "saves"
    documents ||--o{ document_chunks : "chunked into"

    users {
        int id PK
        string email UK
        string name
        string hashed_password
        boolean is_active
        datetime created_at
    }

    profiles {
        int id PK
        int user_id FK,UK
        numeric monthly_income
        numeric monthly_expenses
        numeric savings
        numeric existing_investments
        datetime updated_at
    }

    financial_goals {
        int id PK
        int user_id FK
        string title
        string goal_type
        numeric target_amount
        int time_horizon_months
        numeric planned_monthly_investment
    }

    risk_assessments {
        int id PK
        int user_id FK
        jsonb answers
        int risk_score
        string risk_category
        datetime assessed_at
    }

    documents {
        int id PK
        int user_id FK
        string original_filename
        string stored_filename
        string status
        string indexing_status
    }

    document_chunks {
        int id PK
        int document_id FK
        int chunk_index
        int page_number
        text content
        vector embedding "768-dim HNSW"
        tsvector search_vector "GIN Indexed"
    }

    analysis_histories {
        int id PK
        int user_id FK
        jsonb financial_context_snapshot
        jsonb recommendations
        string risk_category
        datetime created_at
    }
```

### 3. Hybrid RAG & Anti-Hallucination Flow

```mermaid
sequenceDiagram
    autonumber
    actor Investor
    participant API as POST /advisor/analyze
    participant Context as Decimal Context Engine
    participant RAG as Hybrid Retrieval (pgvector + BM25)
    participant LLM as Groq / Gemini (Structured JSON)
    participant Guard as Output Guardrails
    participant DB as PostgreSQL + pgvector

    Investor->>API: Ask investment question
    API->>Context: Build verified profile, goals, risk & metrics
    Context->>DB: Load user financial records
    API->>RAG: Run HNSW cosine + GIN tsvector + RRF (k=60) + rerank
    DB-->>RAG: Top-K user-owned DocumentChunks
    API->>LLM: Prompt with strict financial context + retrieved chunks
    LLM-->>API: Structured JSON response + financial_claims + citations
    API->>Guard: Verify claim numbers, chunk ownership & no-guarantee policy
    Guard-->>API: Verified response + statutory disclaimer
    API->>DB: Persist AnalysisHistory snapshot
    API-->>Investor: Return grounded plan
```

---

## Project Structure

```text
AI INVESTMENT ADVISOR/
├── backend/
│   ├── alembic/                      # Database migrations (pgvector schema, tables, indexes)
│   ├── app/
│   │   ├── api/                      # FastAPI route handlers (auth, profile, goals, advisor, documents, research, scenarios, comparison)
│   │   ├── core/                     # Config, DB session, JWT security, rate limiting, audit & security headers middleware
│   │   ├── evaluation/               # AI evaluation benchmarks & scoring harness
│   │   ├── models/                   # SQLAlchemy ORM models (User, Profile, Goal, RiskAssessment, Document, DocumentChunk, AnalysisHistory)
│   │   ├── schemas/                  # Pydantic v2 request/response & guardrail schemas
│   │   ├── services/                 # Financial math, PDF extraction, chunking, embeddings, hybrid RAG, reranking, LangGraph research, guardrails
│   │   └── main.py                   # FastAPI entrypoint, CORS, exception handlers, /health endpoints
│   ├── test_*.py                     # Automated pytest suite (unit, integration, RAG, guardrails, security)
│   ├── pytest.ini                    # Pytest discovery settings
│   └── requirements.txt              # Backend Python dependencies
├── frontend/
│   ├── src/
│   │   ├── app/                      # Next.js App Router pages (/dashboard, /profile, /documents, /compare, /scenarios, /research, /history, /why-this-plan, /login, /register)
│   │   ├── components/               # Navbar, Footer, AuthModal, HeroWealthShowcase3D, ProtectedRoute, TiltCard, reactbits
│   │   ├── context/                  # AuthContext (JWT session, background health pre-warming, optimistic login)
│   │   └── lib/                      # Typed API client & auth token storage helpers
│   └── package.json                  # Next.js 16, React 19, Tailwind CSS v4, Three.js
├── demo_documents/                   # Sample investor PDFs for live demonstrations
├── test_documents/                   # Sample PDF portfolios for testing
├── docs/                             # Additional architectural notes
├── docker-compose.yml                # Local PostgreSQL 16 + pgvector container (port 5433)
└── Procfile                          # Production start command for Render
```

---

## API Reference

Interactive Swagger docs are served at `/docs` and ReDoc at `/redoc`.

### Health & Diagnostics
* `GET /health` — Service health and middleware status.
* `GET /health/db` — PostgreSQL connectivity check.
* `GET /health/vector` — Verifies `pgvector` extension vector distance operations.

### Authentication & Investor Profile
* `POST /auth/register` — Register a new investor account (Argon2 password hash).
* `POST /auth/login` — Authenticate and receive a JWT Bearer token.
* `GET /auth/me` — Get current authenticated user info.
* `GET /profile/me` | `PUT /profile/me` — Read or update income, expenses, liquid savings, and investments.
* `POST /goals` | `GET /goals` | `GET /goals/{goal_id}` | `PUT /goals/{goal_id}` | `DELETE /goals/{goal_id}` — Manage financial goals.
* `POST /risk-assessments` | `GET /risk-assessments/latest` — Submit or fetch SEBI-style risk assessment.
* `GET /financial-analysis/me` — Deterministic `Decimal` financial analysis & per-goal shortfall breakdown.

### Documents & Hybrid RAG
* `GET /documents` — List uploaded documents with processing & indexing status and chunk counts.
* `POST /documents/upload` — Upload a financial PDF (validates file type, size, and signature).
* `POST /documents/{document_id}/process` — Extract text from the uploaded PDF.
* `POST /documents/{document_id}/index` — Chunk text, generate 768-dim embeddings, and store in `document_chunks`.
* `GET /documents/{document_id}/text` — Retrieve extracted document text.

### Advisory, Research, Comparison, Scenarios & History
* `POST /advisor/analyze` — Run grounded AI wealth analysis using user context + Hybrid RAG + output guardrails.
* `GET /advisor/history` | `GET /advisor/history/{analysis_id}` | `DELETE /advisor/history/{analysis_id}` — Manage saved analysis snapshots.
* `POST /advisor/history/diff` — Compute deterministic deltas and stale-advice analysis between two snapshots.
* `POST /advisor/research` & `POST /research` — Run the autonomous LangGraph multi-step research agent.
* `POST /investment-comparison/compare` — Compare 2–5 investment options with deterministic projections and trade-offs.
* `GET /scenarios/templates` | `POST /scenarios/simulate` — Fetch preset templates or run "What-If" compounding simulations.

---

## Local Setup & Running

### Prerequisites
* Python 3.11+
* Node.js 20+
* Docker Desktop (for local PostgreSQL 16 + `pgvector`)
* API keys for **Groq** and/or **Google Gemini**

### 1. Start PostgreSQL + pgvector
```bash
docker compose up -d
```
Local PostgreSQL runs on port `5433` (`investment_advisor` database).

### 2. Configure & Start Backend
```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate      # Windows (or: source .venv/bin/activate)
pip install -r requirements.txt
```

Create `backend/.env`:
```ini
DATABASE_URL=postgresql+psycopg://investment_user:investment_password@localhost:5433/investment_advisor
JWT_SECRET_KEY=replace-with-a-strong-random-secret-key
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
LLM_PROVIDER=groq
APP_ENV=development
```

Run Alembic migrations and start FastAPI:
```bash
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Configure & Start Frontend
```bash
cd frontend
npm install
```

Create `frontend/.env.local` pointing to your backend:
```ini
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Run the Next.js development server:
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Running Tests

Run the backend automated test suite (`pytest.ini` discovers all `backend/test_*.py` suites):
```bash
pytest backend -c backend/pytest.ini -v
```

Run frontend production build verification:
```bash
npm --prefix frontend run build
```

---

## Demo & Viva Walkthrough

1. **Investor Onboarding & Deterministic Math:** Register/sign in, fill out your profile on `/profile` (income, expenses, savings, goals, risk questionnaire), and view live `Decimal`-calculated surplus, savings rate, and goal shortfalls on `/dashboard`.
2. **Document Upload & Hybrid RAG:** Upload a sample PDF from `demo_documents/` on `/documents`, extract and index its chunks into Neon `pgvector`, and ask grounded questions citing exact document chunks.
3. **AI Consultation & Audit Trail:** Ask the AI Advisor on `/dashboard`, then inspect `/why-this-plan` to show the numerical claim ledger and SEBI compliance checks that block hallucinations.
4. **Comparison, Scenarios & Research:** Compare FD vs. Nifty 50 Index Fund vs. PPF on `/compare`, test a SIP increase on `/scenarios`, run a tax/regulatory query via the LangGraph agent on `/research`, and compare snapshots over time on `/history`.

---

## License

Developed under the MIT License for educational, portfolio, and production-architecture evaluation.
