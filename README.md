# ProposalCraft AI

An AI-powered B2B sales proposal generation platform that automates prospect research, centralizes approved company knowledge, and generates tailored, client-ready multi-section proposals and PDFs in minutes.

---

## Final Outcome & Capabilities

ProposalCraft AI delivers a complete end-to-end B2B proposal workflow:

1. **Automated Prospect Intelligence** — Scrapes a prospect's live website with **Firecrawl** and structures company overview, products/services, and industry context into reusable research records.
2. **Governed Institutional Knowledge Base** — Stores reusable case studies, capabilities, and positioning statements with an explicit `is_approved` gate so only vetted material is injected into AI prompts.
3. **Grounded Multi-Section AI Proposals** — Uses **Google Gemini 3.5 Flash** (`@google/genai`) to generate a structured 7-section B2B proposal (`Executive Summary`, `Client Understanding`, `Proposed Solution`, `Services & Deliverables`, `Implementation Approach`, `Expected Benefits`, and `Conclusion`) grounded in live prospect research + approved knowledge items.
4. **Interactive Editor & Section Regeneration** — Provides per-section inline editing with 2-second debounced auto-save, `[ACTION REQUIRED]` placeholder highlighting, and one-click AI regeneration for any individual section.
5. **Client-Ready PDF Export & Lifecycle Tracking** — Exports branded **PDFKit** documents (cover page, styled typography, headers, footers, and page numbers) and tracks proposals across `draft` → `editing` → `completed` states on a real-time PostgreSQL-backed dashboard.

> **Project Documentation:** See [ProposalCraft_AI_Report.pdf](./ProposalCraft_AI_Report.pdf) for the full technical report, system design, and milestone breakdown.

---

## Problem Statement & Objectives

Sales teams often spend hours manually researching prospects and assembling bespoke proposals from scattered documents. ProposalCraft AI solves this by:

- Reducing proposal drafting time from hours to minutes
- Grounding AI output in verifiable prospect website research (via Firecrawl)
- Enforcing brand and messaging consistency through an approval-gated Knowledge Base
- Producing polished, downloadable PDFs ready for immediate client delivery
- Enforcing strict multi-tenant data isolation per authenticated user (`WHERE user_id = $1`)

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript 5.6, Vite 6 |
| **Styling & UI** | Tailwind CSS v4, Lucide React, React Hot Toast, Recharts |
| **Routing & HTTP** | React Router DOM v7, Axios |
| **Backend** | Node.js, Express 4, TypeScript 5.6 |
| **Database** | PostgreSQL (`pg` pool + automatic `schema.sql` initialization) |
| **Authentication** | JWT (`jsonwebtoken`) + `bcryptjs` password hashing |
| **AI Generation** | Google Gemini 3.5 Flash (`@google/genai`) |
| **Web Scraping** | Firecrawl SDK (`firecrawl`) |
| **PDF Export** | PDFKit (`pdfkit`) |

---

## Architecture Overview

```
Browser (React 19 + Vite SPA)
        │
        │  HTTPS / REST API (JSON + JWT Bearer Token)
        ▼
Express API Server (Node.js + TypeScript)
        │
        ├── JWT Auth Middleware & express-validator
        ├── Prospect Controller
        ├── Research Controller ───► Firecrawl API (web scraping)
        ├── Knowledge Controller
        ├── Proposal Controller ───► Google Gemini API (gemini-3.5-flash)
        │                       └──► PDFKit (in-process PDF rendering)
        └── Dashboard Controller
                │
                ▼
        PostgreSQL Database (user-scoped relational + JSONB storage)
```

All routes under `/api/*` (except `/api/auth/register` and `/api/auth/login`) require a valid `Authorization: Bearer <token>` header. Every query is scoped to the authenticated user's `user_id`.

---

## Quick Start (For Developers & IT Professionals)

### Prerequisites
- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 (running locally or hosted, e.g. Neon/Supabase/RDS)
- **API Keys:**
  - `GEMINI_API_KEY` from Google AI Studio (required for AI proposal generation & section regeneration)
  - `FIRECRAWL_API_KEY` from Firecrawl (required for automated website research)

### 1. Clone the repository
```bash
git clone https://github.com/veera-jaswanth/PrososalCraft-ai.git
cd PrososalCraft-ai
```

### 2. Create the PostgreSQL database
```bash
createdb proposalcraft
```
> The Express server automatically executes `server/src/config/schema.sql` on startup (`CREATE TABLE IF NOT EXISTS ...`), so no separate migration step is required.

### 3. Configure environment variables
Copy the provided templates and fill in your credentials:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`**
```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/proposalcraft
JWT_SECRET=replace_with_a_long_random_secret
FIRECRAWL_API_KEY=fc-your_firecrawl_api_key
GEMINI_API_KEY=AIza_your_gemini_api_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**`client/.env`**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **Security Note:** `.env` files are excluded via `.gitignore`. Never commit real credentials or API keys.

### 4. Install dependencies and run

**Start the Backend (Terminal 1):**
```bash
cd server
npm install
npm run dev
# API server runs at http://localhost:5000 (health check: GET /health)
```

**Start the Frontend (Terminal 2):**
```bash
cd client
npm install
npm run dev
# Web app runs at http://localhost:5173
```

### Production Build
```bash
# Backend
cd server && npm run build && npm start

# Frontend (outputs static bundle to client/dist/)
cd client && npm run build
```

---

## How to Use the Application

1. **Create an Account & Sign In** — Register at `/register` or log in at `/login` to receive a JWT session.
2. **Add a Prospect** — Go to **Prospects → Add Prospect** (`/prospects/new`) and enter the target company's name, website URL, industry, and contact person.
3. **Run AI Prospect Research** — Open **Research** (`/research`), select a prospect, and trigger **Run AI Research** to scrape their website via Firecrawl and extract structured company intelligence.
4. **Curate Your Knowledge Base** — Visit **Knowledge Base** (`/knowledge`), add company differentiators, case studies, or service descriptions, and mark items as **Approved** (`is_approved`) so the AI includes them in future proposals.
5. **Generate a Tailored Proposal** — Navigate to **Generate Proposal** (`/proposals/generate`), select your prospect, enter your company details, services offered, and objectives, and click **Generate**.
6. **Refine in the Live Editor** — Edit any of the 7 generated sections inline (auto-saves after 2 seconds) or click **Regenerate** on an individual section with optional custom instructions.
7. **Preview, Finalize & Export PDF** — Open **Preview** to review the formatted document and highlight any `[ACTION REQUIRED]` placeholders, mark the proposal as **Completed**, and click **Download PDF** to export a client-ready PDF.

---

## Project Structure

```text
PrososalCraft-ai/
├── README.md
├── ProposalCraft_AI_Report.pdf         # Technical & academic project report
├── .gitignore
├── client/                             # React 19 + Vite + TypeScript frontend
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── src/
│       ├── App.tsx                     # Routes & ProtectedRoute guards
│       ├── main.tsx
│       ├── context/AuthContext.tsx     # JWT auth state & actions
│       ├── services/api.ts             # Axios client & API methods
│       ├── types/index.ts              # Shared TypeScript interfaces
│       ├── components/
│       │   ├── layout/                 # AppLayout, AuthLayout, Navbar, Sidebar
│       │   ├── prospects/              # ProspectForm, ProspectTable
│       │   └── ui/                     # Button, Input, Card, Badge, Modal, SourceTag
│       └── pages/                      # Dashboard, Prospects, Research, KnowledgeBase,
│                                       # GenerateProposal, ProposalsList, ProposalEditor,
│                                       # ProposalPreview, Login, Register
└── server/                             # Node.js + Express + TypeScript backend
    ├── .env.example
    ├── tsconfig.json
    ├── package.json
    └── src/
        ├── index.ts                    # Express bootstrap, CORS, schema auto-init
        ├── config/
        │   ├── db.ts                   # PostgreSQL connection pool
        │   └── schema.sql              # Tables & indexes (users, prospects, proposals,
        │                               # prospect_research, knowledge_items)
        ├── middleware/
        │   ├── auth.ts                 # JWT bearer verification
        │   └── validate.ts             # express-validator request validation
        ├── routes/                     # auth, prospects, dashboard, research, knowledge, proposals
        ├── controllers/                # Route handlers scoped by user_id
        └── services/
            ├── firecrawlService.ts     # Firecrawl web scraping integration
            ├── geminiService.ts        # Gemini 3.5 Flash proposal & section generation
            ├── knowledgeService.ts     # Approved knowledge retrieval
            └── pdfService.ts           # PDFKit cover page & multi-page PDF export
```

---

## API Reference

All endpoints below (except `/api/auth/register` and `/api/auth/login`) require `Authorization: Bearer <token>`.

| Module | Method | Endpoint | Description |
|--------|--------|----------|-------------|
| **Health** | `GET` | `/health` | Server health & uptime check |
| **Auth** | `POST` | `/api/auth/register` | Register a new user |
| **Auth** | `POST` | `/api/auth/login` | Authenticate and receive JWT |
| **Auth** | `GET` | `/api/auth/me` | Fetch authenticated user profile |
| **Dashboard** | `GET` | `/api/dashboard/stats` | Prospect/proposal counts & activity feed |
| **Prospects** | `GET` | `/api/prospects` | List prospects (`?search=`) |
| **Prospects** | `GET` | `/api/prospects/:id` | Get single prospect |
| **Prospects** | `POST` | `/api/prospects` | Create prospect |
| **Prospects** | `PUT` | `/api/prospects/:id` | Update prospect |
| **Prospects** | `DELETE` | `/api/prospects/:id` | Delete prospect |
| **Research** | `POST` | `/api/research/:prospectId` | Trigger Firecrawl website research |
| **Research** | `GET` | `/api/research/:prospectId` | Fetch latest prospect research |
| **Knowledge** | `GET` | `/api/knowledge` | List knowledge items (`?category=&search=`) |
| **Knowledge** | `POST` | `/api/knowledge` | Create knowledge item |
| **Knowledge** | `PUT` | `/api/knowledge/:id` | Update knowledge item / approval flag |
| **Knowledge** | `DELETE` | `/api/knowledge/:id` | Delete knowledge item |
| **Proposals** | `GET` | `/api/proposals` | List proposals with prospect names |
| **Proposals** | `POST` | `/api/proposals/generate` | Generate AI proposal via Gemini |
| **Proposals** | `GET` | `/api/proposals/:id` | Get single proposal |
| **Proposals** | `PUT` | `/api/proposals/:id` | Update proposal sections/status |
| **Proposals** | `DELETE` | `/api/proposals/:id` | Delete proposal |
| **Proposals** | `GET` | `/api/proposals/:id/pdf` | Download formatted PDF |
| **Proposals** | `POST` | `/api/proposals/:id/regenerate-section` | Regenerate a single proposal section |

---

## Database Schema Summary

| Table | Purpose |
|-------|---------|
| `users` | Registered accounts (`name`, `email`, bcrypt `password`) |
| `prospects` | Target B2B accounts (`company_name`, `website_url`, `industry`, `contact_person`, `contact_email`, `company_description`) |
| `prospect_research` | Firecrawl raw scrape & structured intelligence (`company_overview`, `products_services`, `industry_info`, `key_details`) |
| `knowledge_items` | Reusable company knowledge (`title`, `content`, `category`, `tags`, `is_approved`, `source`) |
| `proposals` | Generated proposals (`title`, `content`, `sections` JSONB, `status`, `company_info`, `services_offered`, `objectives`, `special_requirements`) |

---

## Verification & Security Checklist

- **End-to-End Flow:** Register → Login → Create Prospect → Run Research → Approve Knowledge Item → Generate Proposal → Edit Section (2s auto-save) → Regenerate Section → Mark Completed → Download PDF → Verify Dashboard metrics.
- **Authorization & Isolation:** Requests without a valid JWT redirect to `/login` (frontend) or return `401` (API); accessing another user's prospect or proposal ID returns `404`.
