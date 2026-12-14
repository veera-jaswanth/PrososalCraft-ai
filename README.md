# ProposalCraft AI

An AI-powered B2B proposal generation platform that helps sales teams research prospects, build a knowledge base, and generate professional multi-section proposals — all in one streamlined workflow.

---

## Problem Statement

Sales teams spend hours manually writing proposals for each prospect. Research is scattered, branding is inconsistent, and customisation is time-consuming. ProposalCraft AI eliminates this friction by automating research, surfacing your institutional knowledge, and generating tailored proposals in seconds using Gemini AI.

---

## Objectives

- Reduce proposal creation time from hours to minutes
- Ground AI output in real, verifiable prospect research (via Firecrawl)
- Allow teams to inject their own past experience and knowledge into every proposal
- Produce polished, downloadable PDFs ready for client delivery
- Keep all prospect and proposal data securely isolated per user

---

## Features

| Module | Feature |
|--------|---------|
| **Auth** | Register, Login, JWT authentication, protected routes |
| **Prospects** | Full CRUD, search, industry classification |
| **Research** | Firecrawl web scraping → structured research per prospect |
| **Knowledge Base** | CRUD knowledge items, category tabs, approval gate for AI |
| **Proposal Generation** | Gemini 2.0 Flash — 8-section AI proposal with research & knowledge context |
| **Proposal Editor** | Per-section textarea, 2-second debounce auto-save, AI regenerate per section |
| **Proposal Preview** | Print-ready document, `[ACTION REQUIRED]` marker highlighting |
| **PDF Export** | Professional PDFKit-generated PDF with cover page, header, footer, page numbers |
| **Proposal History** | Table with search, status filter, created/updated dates |
| **Draft Management** | Draft → Editing → Completed status flow |
| **Dashboard** | Real DB stats: total prospects, total/draft/completed proposals, recent proposals, activity feed |
| **UI** | Loading states, empty states, success/error toasts, delete confirmations, responsive sidebar |

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Routing | React Router DOM v7 |
| HTTP Client | Axios |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Node.js + Express |
| Database | PostgreSQL (via `pg`) |
| Auth | JWT + bcryptjs |
| AI Generation | Google Gemini 2.0 Flash (`@google/genai`) |
| Web Scraping | Firecrawl SDK |
| PDF Generation | PDFKit |
| Build Tool | Vite 6 |
| TypeScript | v5.6 (both client and server) |

---

## Architecture Overview

```
Browser (React SPA)
        │
        │  HTTPS / REST API (JSON)
        ▼
Express API Server (Node.js)
        │
        ├── JWT Auth Middleware
        ├── Prospect Controller
        ├── Research Controller ──► Firecrawl API (external)
        ├── Knowledge Controller
        ├── Proposal Controller ──► Google Gemini API (external)
        │                      └──► PDFKit (in-process)
        └── Dashboard Controller
                │
                ▼
        PostgreSQL Database
```

All routes behind `/api/*` require a valid JWT (`Authorization: Bearer <token>`). Users can only read and modify their own data — all queries are scoped with `WHERE user_id = $1`.

---

## Project Folder Structure

```
ProposalCraft AI/
├── README.md
├── .gitignore
├── client/                         # React + Vite frontend
│   ├── .env                        # VITE_API_BASE_URL
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── src/
│       ├── App.tsx                 # Route definitions + guards
│       ├── main.tsx
│       ├── context/
│       │   └── AuthContext.tsx     # Auth state, login/logout/register
│       ├── services/
│       │   └── api.ts              # Axios instance + all API helpers
│       ├── types/
│       │   └── index.ts            # Shared TypeScript interfaces
│       ├── components/
│       │   ├── layout/
│       │   │   ├── AppLayout.tsx   # Page shell with sticky header
│       │   │   └── Sidebar.tsx     # Navigation + user footer
│       │   ├── prospects/
│       │   │   ├── ProspectForm.tsx
│       │   │   └── ProspectTable.tsx
│       │   └── ui/
│       │       ├── Button.tsx
│       │       ├── Input.tsx
│       │       ├── Card.tsx
│       │       ├── Badge.tsx
│       │       └── Modal.tsx
│       └── pages/
│           ├── Login.tsx / Register.tsx
│           ├── Dashboard.tsx       # Stats + recent proposals + activity
│           ├── Prospects.tsx / AddProspect.tsx / EditProspect.tsx
│           ├── Research.tsx        # Firecrawl trigger + results
│           ├── KnowledgeBase.tsx   # Knowledge CRUD
│           ├── GenerateProposal.tsx
│           ├── ProposalsList.tsx   # History + PDF download + status
│           ├── ProposalEditor.tsx  # Per-section editing + auto-save
│           └── ProposalPreview.tsx # Print-ready + PDF download
│
└── server/                         # Node.js + Express backend
    ├── .env                        # Secrets (not committed)
    ├── tsconfig.json
    ├── package.json
    └── src/
        ├── index.ts                # App bootstrap + schema init
        ├── config/
        │   ├── db.ts               # PostgreSQL pool
        │   └── schema.sql          # All table definitions + indexes
        ├── middleware/
        │   ├── auth.ts             # JWT verification middleware
        │   └── validate.ts         # express-validator rules
        ├── routes/
        │   ├── auth.ts
        │   ├── prospects.ts
        │   ├── dashboard.ts
        │   ├── research.ts
        │   ├── knowledge.ts
        │   └── proposals.ts
        ├── controllers/
        │   ├── authController.ts
        │   ├── prospectController.ts
        │   ├── dashboardController.ts
        │   ├── researchController.ts
        │   ├── knowledgeController.ts
        │   └── proposalController.ts
        └── services/
            ├── firecrawlService.ts
            ├── geminiService.ts
            ├── knowledgeService.ts
            └── pdfService.ts       # PDFKit professional PDF generation
```

---

## Database Schema

### `users`
```sql
id SERIAL PRIMARY KEY
name VARCHAR(100)
email VARCHAR(255) UNIQUE
password VARCHAR(255)         -- bcrypt hash
created_at TIMESTAMP
```

### `prospects`
```sql
id SERIAL PRIMARY KEY
user_id INTEGER FK → users
company_name VARCHAR(200)
website_url VARCHAR(500)
industry VARCHAR(100)
contact_person VARCHAR(150)
contact_email VARCHAR(255)
company_description TEXT
created_at / updated_at TIMESTAMP
```

### `proposals`
```sql
id SERIAL PRIMARY KEY
user_id INTEGER FK → users
prospect_id INTEGER FK → prospects
title VARCHAR(300)
content TEXT               -- compiled markdown (all sections combined)
status VARCHAR(50)         -- 'draft' | 'editing' | 'completed'
sections JSONB             -- structured sections object
company_info TEXT
services_offered TEXT
objectives TEXT
special_requirements TEXT
created_at / updated_at TIMESTAMP
```

### `prospect_research`
```sql
id SERIAL PRIMARY KEY
user_id / prospect_id INTEGER FK
source_url VARCHAR(500)
raw_content TEXT           -- full Firecrawl markdown
company_overview TEXT
products_services TEXT
industry_info TEXT
key_details TEXT           -- JSON metadata
research_date TIMESTAMP
status VARCHAR(50)         -- 'completed' | 'failed'
error_message TEXT
created_at / updated_at TIMESTAMP
```

### `knowledge_items`
```sql
id SERIAL PRIMARY KEY
user_id INTEGER FK → users
title VARCHAR(300)
content TEXT
category VARCHAR(100)
tags TEXT
is_approved BOOLEAN        -- gates AI inclusion
source VARCHAR(100)
created_at / updated_at TIMESTAMP
```

---

## API Endpoints

### Auth — `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`

### Prospects — all Private, all scoped to `user_id`
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/prospects` | List all, supports `?search=` |
| GET | `/api/prospects/:id` | Single prospect |
| POST | `/api/prospects` | Create |
| PUT | `/api/prospects/:id` | Update |
| DELETE | `/api/prospects/:id` | Delete |

### Dashboard — Private
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard/stats` | Counts, recent proposals, activity feed |

### Research — Private
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/research/:prospectId` | Trigger Firecrawl scrape |
| GET | `/api/research/:prospectId` | Get latest research |

### Knowledge Base — Private
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/knowledge` | List, supports `?category=&search=` |
| POST | `/api/knowledge` | Create |
| PUT | `/api/knowledge/:id` | Update |
| DELETE | `/api/knowledge/:id` | Delete |

### Proposals — Private
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/proposals` | List all with prospect names |
| POST | `/api/proposals/generate` | Generate AI proposal |
| GET | `/api/proposals/:id` | Single proposal |
| PUT | `/api/proposals/:id` | Update content / status |
| DELETE | `/api/proposals/:id` | Delete |
| GET | `/api/proposals/:id/pdf` | Download professional PDF |
| POST | `/api/proposals/:id/regenerate-section` | AI-regenerate one section |

---

## Installation Instructions

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14 running locally or remote
- API keys: Gemini, Firecrawl (optional for research)

### 1. Clone the repository
```bash
git clone <repo-url>
cd "ProposalCraft AI"
```

### 2. Install server dependencies
```bash
cd server
npm install
```

### 3. Install client dependencies
```bash
cd ../client
npm install
```

---

## Environment Variables

### `server/.env`
```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/proposalcraft
JWT_SECRET=your_long_random_secret_here
FIRECRAWL_API_KEY=fc-your_firecrawl_key
GEMINI_API_KEY=AIza_your_gemini_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### `client/.env`
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> **Never commit `.env` files or real API keys.**

---

## How to Run

### Backend (development)
```bash
cd server
npm run dev
# Server starts on http://localhost:5000
# Database schema is auto-applied on startup
```

### Backend (production)
```bash
cd server
npm run build
npm start
```

### Frontend (development)
```bash
cd client
npm run dev
# App available at http://localhost:5173
```

### Frontend (production build)
```bash
cd client
npm run build
# Output in client/dist/
```

---

## Testing Instructions

### Manual Workflow Test

1. **Register** at `/register` — verify success toast and redirect to dashboard
2. **Login** at `/login` — verify JWT stored in localStorage, dashboard loads with real zeros
3. **Add Prospect** at `/prospects/new` — fill company name + website URL, verify row appears in list
4. **Run Research** — click prospect → Research → "Run AI Research". Requires valid `FIRECRAWL_API_KEY`
5. **Knowledge Base** — add an item, toggle `is_approved` on, verify it shows in AI context
6. **Generate Proposal** — `/proposals/generate`, select prospect, fill company info, click Generate. Requires valid `GEMINI_API_KEY`
7. **Edit Proposal** — modify a section, verify 2-second auto-save fires (Saving... → Saved)
8. **Mark Complete** — click ✓ button in ProposalsList, verify badge changes to "Completed"
9. **Download PDF** — click ⬇ button on any proposal, verify PDF file downloads with cover page
10. **Preview** — click 👁 button, verify formatted proposal renders, Print button opens browser print dialog
11. **Delete Proposal** — click 🗑 button, confirm dialog, verify row removed
12. **Dashboard** — navigate to `/`, verify counts reflect real DB data
13. **Logout** — click logout in sidebar, verify redirect to `/login`, token cleared

### Security Checks
- Try accessing `/proposals` without a token → should redirect to `/login`
- Try fetching `GET /api/proposals/:id` with another user's token → should return 404
- Try creating a proposal with a `prospect_id` belonging to another user → should return 404

---

## Screenshots

> _Add screenshots here after running the application._

---

## Future Enhancements

- **Email delivery** — Send proposals directly to prospects via SendGrid/Resend
- **Template library** — Save proposal structures as reusable templates
- **Team collaboration** — Multi-user workspaces with role-based access
- **Proposal versioning** — Track revision history per proposal
- **CRM integrations** — Sync prospects with HubSpot / Salesforce
- **Custom branding** — Upload company logo for PDF cover page
- **Analytics** — Track proposal open rates, time-to-accept, win/loss trends
- **Memento integration** — Full knowledge retrieval from Memento for deeper context
- **Proposal expiry** — Auto-mark proposals as expired after a configurable date
