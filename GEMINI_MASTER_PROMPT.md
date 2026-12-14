# GEMINI MASTER PROMPT — ProposalCraft AI Academic Project Report

> **Copy this entire prompt and paste it directly into Google Gemini to generate your complete academic project report.**

---

You are a Senior Academic Technical Writer. Your task is to generate a comprehensive, professional academic project report for the project described below. This report is intended for college submission.

## INSTRUCTIONS FOR REPORT GENERATION

1. Write the report in simple but professional English. Avoid overly complex jargon.
2. Use consistent chapter numbering and subheadings throughout.
3. The report must follow a **Milestone → Activity** structure for the Project Workflow and Implementation sections (similar to the sample format provided below).
4. Where I mention "[INSERT SCREENSHOT]", insert a placeholder note like: **[Screenshot: <description of what screen to capture>]** — do NOT invent or fabricate screenshots.
5. Do NOT invent any technical details that are not provided in this prompt. If information is unclear, write: *"[CONFIRM: <what needs to be confirmed>]"*.
6. Distinguish clearly between **implemented features** and **future enhancements**.
7. Include suggestions for where diagrams, tables, and screenshots should be placed.
8. Format the report with proper headings, subheadings, bullet points, and tables where appropriate.
9. Write at least 200-350 words per major section.
10. The total report should be approximately 25-35 pages when formatted in a word processor.

---

## PROJECT INFORMATION

**Project Title:** ProposalCraft AI — AI-Powered Personalized Sales Proposal Generator

**Project Description:**
ProposalCraft AI is an AI-powered B2B proposal generation platform that helps sales teams research prospects, build a knowledge base of approved content, and generate professional multi-section proposals — all in one streamlined workflow. Sales teams spend hours manually writing proposals for each prospect. Research is scattered, branding is inconsistent, and customisation is time-consuming. ProposalCraft AI eliminates this friction by automating research via Firecrawl web scraping, surfacing institutional knowledge through a Knowledge Base (designed for future Memento integration), and generating tailored proposals in seconds using Google Gemini AI (specifically the Gemini 3.5 Flash model via the `@google/genai` SDK).

The objective is to personalize sales proposals using current prospect information gathered from the web and previously approved content stored in the knowledge base. The LLM (Gemini) drafts tailored proposal sections grounded in real data.

**Scenarios:**

Scenario 1: A sales representative adds a new prospect (e.g., "Acme Corp") with their website URL. They click "Run AI Research," which uses Firecrawl to scrape the prospect's website and Gemini AI to analyse the scraped content into structured business intelligence (company overview, products/services, industry analysis). The representative then navigates to "Generate Proposal," selects the prospect, fills in their company info and services offered, and clicks Generate. Gemini AI produces a complete 7-section B2B proposal grounded in the research data and any approved knowledge base items. The rep edits sections inline, marks the proposal as complete, and downloads a professional PDF.

Scenario 2: A sales manager maintains a Knowledge Base of approved proposal language, case studies, and pricing guidelines. When any team member generates a proposal, the system automatically retrieves relevant approved knowledge items and injects them as context into the AI prompt. This ensures consistent messaging across all proposals while still personalizing each one to the specific prospect.

Scenario 3: A team member needs to quickly refresh a proposal section. They click the "Regenerate" button on a specific section in the Proposal Editor, and Gemini AI produces a new version of just that section while maintaining consistency with the rest of the proposal.

---

## COMPLETE TECHNICAL ARCHITECTURE

### System Architecture (Three-Tier)

```
Browser (React SPA — React 19 + TypeScript)
        │
        │  HTTP / REST API (JSON)
        ▼
Express API Server (Node.js + TypeScript)
        │
        ├── JWT Auth Middleware (jsonwebtoken + bcryptjs)
        ├── Prospect Controller → CRUD operations
        ├── Research Controller ──► Firecrawl API (external SaaS)
        │                      └──► Google Gemini API (analysis)
        ├── Knowledge Controller → CRUD + approval gate
        ├── Proposal Controller ──► Google Gemini API (generation)
        │                      └──► PDFKit (in-process PDF generation)
        ├── Dashboard Controller → Aggregated statistics
        └── Validation Middleware (express-validator)
                │
                ▼
        PostgreSQL Database (via node-postgres / pg)
```

**[DIAGRAM SUGGESTION: Include a System Architecture Diagram showing the three tiers — React SPA Frontend, Express.js Backend Server, and PostgreSQL Database — with arrows to external services Firecrawl API and Google Gemini API. Also show PDFKit as an in-process module.]**

### Architecture Description
- **Frontend (Presentation Tier):** A Single-Page Application (SPA) built with React 19 and TypeScript, bundled with Vite 6, styled with Tailwind CSS v4. It communicates with the backend exclusively through RESTful API calls using Axios. JWT tokens are stored in localStorage and attached to every request via an Axios interceptor.
- **Backend (Application Tier):** A Node.js server using Express.js framework with TypeScript. It follows the MVC pattern with separate route files, controller files, service files, and middleware. It handles authentication, CRUD for prospects/proposals/knowledge, integrates with Firecrawl for web scraping, integrates with Google Gemini for AI generation and research analysis, and generates PDFs using PDFKit.
- **Database (Data Tier):** PostgreSQL relational database accessed via the `pg` (node-postgres) library using a connection pool. The schema is auto-applied on server startup from a `schema.sql` file.
- **External Services:** Firecrawl API (for web scraping), Google Gemini API (for AI text generation and analysis).

---

## COMPLETE TECHNOLOGY STACK

**[TABLE SUGGESTION: Present this as a formatted table]**

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Frontend Framework | React | 19.0.0 | UI component library |
| Frontend Language | TypeScript | ~5.6.0 | Type-safe JavaScript |
| Build Tool | Vite | 6.0.0 | Fast development server and production bundler |
| CSS Framework | Tailwind CSS | 4.0.0 (with @tailwindcss/vite plugin) | Utility-first styling |
| Client-Side Routing | React Router DOM | 7.0.0 | SPA navigation and route guards |
| HTTP Client | Axios | 1.7.7 | API communication with interceptors |
| Icons | Lucide React | 0.447.0 | SVG icon components |
| Notifications | React Hot Toast | 2.4.1 | Toast notifications |
| Charts | Recharts | 2.13.3 | Dashboard data visualizations (AreaChart, PieChart) |
| Backend Runtime | Node.js | ≥ 18 | Server-side JavaScript runtime |
| Backend Framework | Express.js | 4.21.0 | REST API server |
| Backend Language | TypeScript | 5.6.0 | Type-safe backend |
| Backend Dev Runner | tsx | 4.19.0 | TypeScript execution with watch mode |
| Database | PostgreSQL | ≥ 14 | Relational data storage |
| Database Driver | pg (node-postgres) | 8.13.0 | PostgreSQL connection pool |
| Authentication | jsonwebtoken (JWT) | 9.0.2 | Stateless authentication tokens |
| Password Hashing | bcryptjs | 2.4.3 | Secure password hashing (10 salt rounds) |
| Input Validation | express-validator | 7.2.0 | Request body validation |
| AI / LLM Provider | Google Gemini (via @google/genai SDK) | 3.3.0 | AI proposal generation and research analysis |
| AI Model Used | gemini-3.5-flash | — | The specific Gemini model for all AI operations |
| Web Scraping | Firecrawl SDK | 4.54.0 | Website scraping (returns markdown + metadata) |
| PDF Generation | PDFKit | 0.15.0 | Server-side professional PDF creation |
| Environment Config | dotenv | 16.4.5 | Environment variable management |
| CORS | cors | 2.8.5 | Cross-Origin Resource Sharing |

---

## SOFTWARE AND HARDWARE REQUIREMENTS

**[TABLE SUGGESTION: Present as two separate tables]**

### Software Requirements

| Software | Requirement |
|----------|-------------|
| Operating System | Windows 10/11, macOS, or Linux |
| Node.js | Version 18 or higher |
| npm | Comes with Node.js |
| PostgreSQL | Version 14 or higher |
| Web Browser | Google Chrome, Firefox, or Edge (latest) |
| Code Editor | VS Code (recommended) |
| Git | For version control |
| Firecrawl API Key | Required for web research feature |
| Google Gemini API Key | Required for AI proposal generation |

### Hardware Requirements

| Component | Minimum Requirement |
|-----------|-------------------|
| Processor | Intel i3 / AMD equivalent or higher |
| RAM | 4 GB (8 GB recommended) |
| Storage | 500 MB free disk space |
| Internet | Required for API calls to Firecrawl and Gemini |

---

## DATABASE DESIGN

The application uses PostgreSQL with five tables. The schema is auto-applied on server startup via a `schema.sql` file using `CREATE TABLE IF NOT EXISTS` statements.

**[DIAGRAM SUGGESTION: Include an Entity-Relationship (ER) Diagram showing the five tables and their relationships]**

### Table: `users`
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL (bcrypt hash) |
| created_at | TIMESTAMP | DEFAULT NOW() |
| updated_at | TIMESTAMP | DEFAULT NOW() |

### Table: `prospects`
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| user_id | INTEGER | NOT NULL, FK → users(id) ON DELETE CASCADE |
| company_name | VARCHAR(200) | NOT NULL |
| website_url | VARCHAR(500) | — |
| industry | VARCHAR(100) | — |
| contact_person | VARCHAR(150) | — |
| contact_email | VARCHAR(255) | — |
| company_description | TEXT | — |
| created_at | TIMESTAMP | DEFAULT NOW() |
| updated_at | TIMESTAMP | DEFAULT NOW() |

### Table: `proposals`
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| user_id | INTEGER | NOT NULL, FK → users(id) ON DELETE CASCADE |
| prospect_id | INTEGER | NOT NULL, FK → prospects(id) ON DELETE CASCADE |
| title | VARCHAR(300) | NOT NULL |
| content | TEXT | Compiled markdown of all sections |
| sections | JSONB | Structured JSON of all 8 proposal sections |
| company_info | TEXT | User's company information input |
| services_offered | TEXT | Services offered input |
| objectives | TEXT | Partnership objectives input |
| special_requirements | TEXT | Special requirements input |
| status | VARCHAR(50) | DEFAULT 'draft' (draft → editing → completed) |
| created_at | TIMESTAMP | DEFAULT NOW() |
| updated_at | TIMESTAMP | DEFAULT NOW() |

### Table: `prospect_research`
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| user_id | INTEGER | NOT NULL, FK → users(id) ON DELETE CASCADE |
| prospect_id | INTEGER | NOT NULL, FK → prospects(id) ON DELETE CASCADE |
| source_url | VARCHAR(500) | The URL that was scraped |
| raw_content | TEXT | Raw markdown from Firecrawl |
| company_overview | TEXT | AI-analysed company overview |
| products_services | TEXT | AI-analysed products and services |
| industry_info | TEXT | AI-analysed industry information |
| key_details | TEXT | JSON metadata (title, description, language, HTTP status) |
| research_date | TIMESTAMP | DEFAULT NOW() |
| status | VARCHAR(50) | DEFAULT 'completed' (or 'failed') |
| error_message | TEXT | Error details if scraping/analysis failed |
| created_at | TIMESTAMP | DEFAULT NOW() |
| updated_at | TIMESTAMP | DEFAULT NOW() |

### Table: `knowledge_items`
| Column | Type | Constraints |
|--------|------|-------------|
| id | SERIAL | PRIMARY KEY |
| user_id | INTEGER | NOT NULL, FK → users(id) ON DELETE CASCADE |
| title | VARCHAR(300) | NOT NULL |
| content | TEXT | NOT NULL |
| category | VARCHAR(100) | DEFAULT 'general' |
| tags | TEXT | Optional comma-separated tags |
| is_approved | BOOLEAN | DEFAULT false (approval gate for AI context) |
| source | VARCHAR(100) | DEFAULT 'manual' |
| created_at | TIMESTAMP | DEFAULT NOW() |
| updated_at | TIMESTAMP | DEFAULT NOW() |

### Database Relationships
- **users → prospects:** One-to-Many (a user can have many prospects)
- **users → proposals:** One-to-Many (a user can have many proposals)
- **prospects → proposals:** One-to-Many (a prospect can have many proposals)
- **users → prospect_research:** One-to-Many
- **prospects → prospect_research:** One-to-Many (one research record per prospect per user, managed via UPSERT)
- **users → knowledge_items:** One-to-Many (a user can have many knowledge items)

### Performance Indexes
The schema includes the following indexes for query performance:
- `idx_prospects_user_id` on prospects(user_id)
- `idx_prospects_company_name` on prospects(company_name)
- `idx_proposals_user_id` on proposals(user_id)
- `idx_proposals_prospect_id` on proposals(prospect_id)
- `idx_prospect_research_prospect_id` on prospect_research(prospect_id)
- `idx_prospect_research_user_id` on prospect_research(user_id)
- `idx_knowledge_items_user_id` on knowledge_items(user_id)
- `idx_knowledge_items_category` on knowledge_items(category)

All queries are scoped with `WHERE user_id = $1` to ensure complete data isolation between users.

---

## PRE-REQUISITES

- Node.js and npm: https://nodejs.org/
- PostgreSQL: https://www.postgresql.org/
- React.js: https://react.dev/
- Express.js: https://expressjs.com/
- Tailwind CSS: https://tailwindcss.com/
- Vite: https://vite.dev/
- TypeScript: https://www.typescriptlang.org/
- Google Gemini API (via @google/genai): https://ai.google.dev/
- Firecrawl: https://www.firecrawl.dev/
- PDFKit: https://pdfkit.org/
- JWT Authentication: https://jwt.io/

---

## COMPLETE API ENDPOINTS

**[TABLE SUGGESTION: Present each group as a separate table]**

### Authentication — Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user (name, email, password). Returns JWT token and user object. |
| POST | `/api/auth/login` | Login with email and password. Returns JWT token and user object. |
| GET | `/api/auth/me` | Get current authenticated user profile (Private, requires JWT). |

### Prospects — Private (JWT Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/prospects` | List all prospects for the user. Supports `?search=` query parameter with ILIKE matching. |
| GET | `/api/prospects/:id` | Get a single prospect by ID (ownership verified). |
| POST | `/api/prospects` | Create a new prospect (company_name required; website_url, industry, contact_person, contact_email, company_description optional). |
| PUT | `/api/prospects/:id` | Update a prospect (ownership verified). |
| DELETE | `/api/prospects/:id` | Delete a prospect (ownership verified, cascades to research and proposals). |

### Research — Private (JWT Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/research/:prospectId` | Trigger Firecrawl web scraping → Gemini AI analysis pipeline for a prospect. Requires prospect to have a website_url. |
| GET | `/api/research/:prospectId` | Get the latest research data for a prospect. |

### Knowledge Base — Private (JWT Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/knowledge` | List all knowledge items. Supports `?category=` and `?search=` query parameters. |
| POST | `/api/knowledge` | Create a new knowledge item (title, content required; category, tags, is_approved optional). |
| PUT | `/api/knowledge/:id` | Update a knowledge item (ownership verified). |
| DELETE | `/api/knowledge/:id` | Delete a knowledge item (ownership verified). |

### Proposals — Private (JWT Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/proposals` | List all proposals with prospect names (JOIN with prospects table). |
| POST | `/api/proposals/generate` | Generate a new AI proposal. Requires prospect_id. Optionally accepts title, company_info, services_offered, objectives, special_requirements. Fetches research data and approved knowledge automatically. |
| GET | `/api/proposals/:id` | Get a single proposal with all sections. |
| PUT | `/api/proposals/:id` | Update proposal content, sections, or status. |
| DELETE | `/api/proposals/:id` | Delete a proposal (ownership verified). |
| GET | `/api/proposals/:id/pdf` | Generate and download a professional PDF of the proposal. |
| POST | `/api/proposals/:id/regenerate-section` | Regenerate a single section using Gemini AI. Accepts sectionName and optional instructions. |

### Dashboard — Private (JWT Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Returns: totalProspects, totalProposals, draftProposals, completedProposals, recentProspects (5), recentProposals (5), recentActivity (10 combined events). |

---

## PROJECT WORKFLOW

**[INSTRUCTION: Structure this section using the Milestone → Activity format as shown in the sample report]**

### Milestone 1: Project Setup and Architecture Design
- **Activity 1.1:** Set up the development environment — install Node.js (≥18), PostgreSQL (≥14), and create the project folder structure with separate `client/` and `server/` directories.
- **Activity 1.2:** Initialize the server project with `npm init`, install dependencies (express, pg, jsonwebtoken, bcryptjs, cors, dotenv, express-validator, @google/genai, firecrawl, pdfkit), and configure TypeScript with `tsconfig.json` targeting ES2020.
- **Activity 1.3:** Initialize the client project with Vite + React + TypeScript template, install dependencies (axios, react-router-dom, react-hot-toast, lucide-react, recharts, tailwindcss with @tailwindcss/vite plugin).
- **Activity 1.4:** Design the three-tier system architecture defining the interaction between React SPA, Express API, PostgreSQL database, and external services (Firecrawl, Gemini API).
- **Activity 1.5:** Create the database schema (`schema.sql`) defining all five tables (users, prospects, proposals, prospect_research, knowledge_items) with foreign keys, indexes, and auto-migration logic.

### Milestone 2: Authentication Module Development
- **Activity 2.1:** Implement the JWT authentication middleware (`auth.ts`) that extracts Bearer tokens from the Authorization header, verifies them using `jsonwebtoken`, and attaches the decoded user (id, email) to the request object.
- **Activity 2.2:** Implement input validation middleware (`validate.ts`) using `express-validator` with rules for registration (name required, valid email, password ≥ 6 chars), login (valid email, password required), and prospect creation (company_name required, valid URL, valid email).
- **Activity 2.3:** Develop the Auth Controller (`authController.ts`) with three endpoints: `register` (hash password with bcryptjs at 10 salt rounds, insert user, return JWT), `login` (find user by email, compare password, return JWT with 24h expiration), and `getMe` (return user profile excluding password).
- **Activity 2.4:** Build the frontend Auth Context (`AuthContext.tsx`) using React Context API to manage global auth state (user, token, isLoading), with login/register/logout functions and auto-initialization from localStorage on app load via `useEffect`.
- **Activity 2.5:** Create Login and Register pages with form validation, loading states, error display, password visibility toggle, and navigation to the dashboard on success. Implement `ProtectedRoute` and `PublicOnlyRoute` wrapper components in `App.tsx` to guard routes.

### Milestone 3: Prospect Management Module
- **Activity 3.1:** Develop the Prospect Controller (`prospectController.ts`) with full CRUD operations: `getProspects` (with ILIKE search), `getProspectById`, `createProspect`, `updateProspect`, `deleteProspect`. All queries are scoped by `user_id` for data isolation.
- **Activity 3.2:** Create the Prospects page with a searchable list displaying company name, website URL (as external link), industry badge, contact details, and action buttons (Edit, Research, Delete). Implement the ProspectForm component with a dropdown of 11 common industries and the ProspectTable component with colour-coded industry badges.
- **Activity 3.3:** Create the AddProspect and EditProspect pages using the shared ProspectForm component with pre-population for editing.

### Milestone 4: Firecrawl Research Integration
- **Activity 4.1:** Implement the Firecrawl Service (`firecrawlService.ts`) that initializes the Firecrawl SDK client with the API key from environment variables. The `scrapeWebsite` function accepts a URL, validates it, prepends `https://` if missing, calls `client.scrape(url, { formats: ['markdown'] })` to get the page content as markdown, and extracts metadata (title, description, sourceUrl, language, statusCode). Returns a discriminated union type (`ScrapeSuccessResponse | ScrapeErrorResponse`).
- **Activity 4.2:** Implement the Research Controller (`researchController.ts`) with a two-stage pipeline: (1) `runResearch` — verifies prospect ownership, checks for website URL, calls Firecrawl to scrape the website, then sends the raw markdown to Gemini's `analyseResearch` function for AI-powered analysis, saves the structured result (company_overview, products_services, industry_info, key_details) to the `prospect_research` table using UPSERT (delete old + insert new). (2) `getResearch` — retrieves the latest research record.
- **Activity 4.3:** Implement the Gemini `analyseResearch` function in `geminiService.ts` that takes raw scraped markdown, cleans it (pre-processes by removing base64 images, SVGs, and CSS), truncates to 12,000 characters, and sends it to Gemini 3.5 Flash (temperature 0.3 for factual accuracy) with strict rules: only extract information present in the source, never fabricate data, treat scraped content as untrusted. Returns structured JSON with companyOverview (200-350 words), productsServices (150-250 words), and industryInfo.
- **Activity 4.4:** Build the Research page on the frontend showing prospect details, a "Run AI Research" button, loading state with spinner, and the research results rendered in organized sections (Company Overview, Products & Services, Industry Analysis) with SourceTag components indicating data provenance (Firecrawl for scraped data, AI for analysis).

### Milestone 5: Knowledge Base Module (Memento-Ready)
- **Activity 5.1:** Develop the Knowledge Controller (`knowledgeController.ts`) with CRUD operations: `getKnowledgeItems` (supports `?category=` and `?search=` query params with ILIKE matching across title, content, and tags), `createKnowledgeItem`, `updateKnowledgeItem`, `deleteKnowledgeItem`. All scoped by user_id.
- **Activity 5.2:** Implement the Knowledge Service (`knowledgeService.ts`) with two key functions: `searchRelevantKnowledge` (searches approved items by keyword across title, content, category, and tags using ILIKE — used by proposal generation to find relevant context) and `getApprovedKnowledge` (retrieves all approved items as fallback). Only items with `is_approved = true` are included in AI proposal context.
- **Activity 5.3:** Build the Knowledge Base page on the frontend with category tab filtering (All, General, Case Study, Pricing, Technical, Process, Template, Other), search functionality, a create/edit modal form, approval toggle (is_approved checkbox), and delete confirmation. Each item shows a SourceTag indicating "MEMENTO · Approved" for approved items.

**Note on Memento Integration:** The Knowledge Base is architecturally designed as a clean interface ready for future Memento MCP (Model Context Protocol) integration. Currently, knowledge items are stored in PostgreSQL with manual CRUD operations. The `source` field (default: 'manual') and `is_approved` boolean gate are specifically designed so that when Memento integration is implemented, items can be sourced from Memento's long-term memory and the approval workflow will gate which items flow into AI context. The SourceTag UI component already displays "MEMENTO · Approved" labels. Full Memento integration is listed as a future enhancement.

### Milestone 6: AI Proposal Generation (Gemini Integration)
- **Activity 6.1:** Implement the Gemini Service for proposal generation (`geminiService.ts`). The `generateProposal` function constructs a detailed prompt that includes: prospect name, industry, company description, proposal title, the user's company information, services offered, objectives, special requirements, formatted research data (from Firecrawl), and formatted knowledge base context (approved items). It instructs Gemini to return a valid JSON object with 8 sections: proposalTitle, executiveSummary, clientUnderstanding, proposedSolution, servicesAndDeliverables, implementationApproach, expectedBenefits, conclusion. Configuration: model `gemini-3.5-flash`, responseMimeType `application/json`, temperature 0.7, maxOutputTokens 8192. Critical rules enforced: never invent prices/guarantees/testimonials, mark areas needing human input with `[ACTION REQUIRED]`.
- **Activity 6.2:** Implement the `regenerateSection` function that regenerates a single section with full context awareness. Accepts the section name, current content, and proposal context. Uses temperature 0.7 and maxOutputTokens 4096. Returns plain text (not JSON).
- **Activity 6.3:** Implement a JSON parser helper (`parseGeminiJson`) that strips markdown code fences, removes ASCII control characters (thinking model artifacts), and safely parses the response.
- **Activity 6.4:** Develop the Proposal Controller (`proposalController.ts`) with the `generateProposal` endpoint that orchestrates: (1) verify prospect ownership, (2) fetch latest research from `prospect_research`, (3) fetch relevant approved knowledge items using `searchRelevantKnowledge` with services_offered/industry/company_name as search query (falls back to all approved items), (4) call Gemini AI, (5) compile sections into formatted markdown, (6) insert into database with status 'draft'. Also implements `getProposals` (with prospect name JOIN), `getProposalById`, `updateProposal`, `deleteProposal`, `regenerateSection`, and `exportProposalPDF`.
- **Activity 6.5:** Build the Generate Proposal page on the frontend — a multi-step form with: prospect selection dropdown (loads all prospects), automatic research data display when a prospect is selected, knowledge base item count display, input fields for proposal title, company info, services offered, objectives, and special requirements. Shows loading state during generation. On success, navigates to the Proposal Editor.

### Milestone 7: Proposal Editor and Preview
- **Activity 7.1:** Build the Proposal Editor page (`ProposalEditor.tsx`) with per-section editing. Each of the 8 sections is displayed as a labeled textarea with its description. Features: 2-second debounce auto-save (shows "Saving..." → "Saved" indicator), "Regenerate" button per section that calls the Gemini regeneration API, download PDF button, preview button, mark-as-complete button. Section configurations define titles and descriptions for: Proposal Title, Executive Summary, Client Understanding & Context, Proposed Solution, Services & Deliverables, Implementation Approach & Timeline, Expected Benefits & ROI, Conclusion & Next Steps.
- **Activity 7.2:** Build the Proposal Preview page (`ProposalPreview.tsx`) that renders the proposal in a print-ready document format. Features: formatted display of all sections with proper headings, `[ACTION REQUIRED]` markers highlighted visually, Print button (opens browser print dialog), Edit button (navigates to editor), Download PDF button. Includes SourceTag components showing "AI DRAFT" labels.
- **Activity 7.3:** Build the Proposals List page (`ProposalsList.tsx`) with a table showing all proposals: title, prospect name, status badge (Draft/Editing/Completed with colour coding), created date, updated date. Action buttons: Edit (pencil), Preview (eye), Download PDF (download), Mark Complete (checkmark), Delete (trash with confirmation modal). Supports search filtering.

### Milestone 8: PDF Export
- **Activity 8.1:** Implement the PDF Service (`pdfService.ts`) using PDFKit to generate professional A4 PDFs with: a branded cover page (dark header with "BUSINESS PROPOSAL" label, proposal title in large font, "Prepared for: [Prospect Name]", metadata block with reference number, date, status, industry, contact details, confidentiality notice), consistent header bar on every page (indigo-600 background with "PROPOSALCRAFT AI" branding and proposal title), footer on every page (prospect name, page numbers "Page X of Y"), 7 numbered sections (01-07) with indigo badge numbering, section titles, horizontal rule dividers, paragraph text with bullet point detection, and proper page-break management. Colour palette: primary #4F46E5 (indigo-600), dark #0F172A (slate-900), fonts: Helvetica (built-in PDFKit). `[ACTION REQUIRED]` markers are stripped and converted to plain annotations.

### Milestone 9: Dashboard
- **Activity 9.1:** Develop the Dashboard Controller (`dashboardController.ts`) that returns: totalProspects, totalProposals (with breakdown: drafts including 'editing' status, completed), 5 most recent proposals with prospect names, 5 most recent prospects, combined activity feed (up to 10 items) merging prospect events (created/updated) and proposal events (created/updated), sorted by timestamp.
- **Activity 9.2:** Build the Dashboard page (`Dashboard.tsx`) with: personalized greeting (Good morning/afternoon/evening + user name), date display, 4 stat cards (Total Prospects, Total Proposals, Drafts, Completed) with animated counters, quick action buttons (New Prospect, New Proposal, Knowledge Base), AreaChart (using Recharts) for proposal activity trends, PieChart for proposal status distribution, recent proposals table with quick actions (edit, preview, download PDF), recent activity feed with relative timestamps, empty state messaging when no data exists.

### Milestone 10: Frontend Layout and UI Components
- **Activity 10.1:** Implement the AppLayout component with: dark/light theme toggle using React Context (ThemeContext), CSS variables for theme colors (`--ds-bg`, `--ds-surface`, `--ds-border`, `--ds-text`, etc.), sticky header with hamburger menu, notifications bell, and theme toggle, responsive sidebar integration, animated entrance effects (staggered slide-up, count-up animations).
- **Activity 10.2:** Implement the Sidebar component with: collapsible navigation (expand/collapse toggle), 6 nav items (Dashboard, Prospects, Knowledge Base, Research, Proposals, Generate Proposal) with Lucide icons and active state highlighting with indigo indicator bar, prospect/proposal counts as badges, user profile card with avatar (initials), name, email, and logout button, free plan usage indicator bar, theme-aware styling.
- **Activity 10.3:** Build reusable UI components: Button (5 variants: primary/secondary/outline/ghost/danger, 3 sizes, loading state), Input (with label, error, helper text, left/right icons), Card (with optional hover effect, CardHeader, CardTitle, CardDescription, CardContent), Badge (6 variants: default/primary/success/warning/danger/info), Modal (with backdrop, close button, title, description, footer), SourceTag (3 source types: firecrawl/memento/ai with appropriate icons and colors).
- **Activity 10.4:** Implement the AuthLayout component for Login and Register pages with a split-screen design.

### Milestone 11: Deployment
- **Activity 11.1:** Configure environment variables: Server `.env` requires PORT, DATABASE_URL (PostgreSQL connection string), JWT_SECRET (random 256-bit hex string), FIRECRAWL_API_KEY, GEMINI_API_KEY, NODE_ENV, CLIENT_URL. Client `.env` requires VITE_API_BASE_URL.
- **Activity 11.2:** Backend build and start: Run `npm run build` (compiles TypeScript via `tsc` to `dist/` folder), then `npm start` (runs `node dist/index.js`). Development mode uses `npm run dev` (runs `tsx watch src/index.ts` for hot-reloading).
- **Activity 11.3:** Frontend build: Run `npm run build` (runs `tsc -b && vite build`, outputs to `client/dist/`). Development mode uses `npm run dev` (Vite dev server on port 5173 with API proxy to backend).
- **Activity 11.4:** Database auto-initialization: On server startup, the `initializeDatabase()` function searches for `schema.sql` across multiple candidate paths and executes it to create all tables and indexes using `CREATE TABLE IF NOT EXISTS`, ensuring idempotent migrations.

### Milestone 12: Conclusion
- Summarize the project achievements, learning outcomes, and the technologies applied.

---

## FRONTEND PAGES AND COMPONENTS (Complete List)

### Pages (12 total):
1. **Login** (`Login.tsx`, 183 lines) — Email/password form, password visibility toggle, remember me, error display, link to register.
2. **Register** (`Register.tsx`, 191 lines) — Name/email/password form, validation, success toast, auto-login after registration.
3. **Dashboard** (`Dashboard.tsx`, 843 lines) — Full analytics dashboard with charts, stats, recent items, activity feed.
4. **Prospects** (`Prospects.tsx`, 403 lines) — Searchable prospect list with CRUD actions.
5. **AddProspect** (`AddProspect.tsx`) — Prospect creation form.
6. **EditProspect** (`EditProspect.tsx`) — Prospect editing with pre-populated form.
7. **Research** (`Research.tsx`) — Firecrawl research trigger and results display.
8. **KnowledgeBase** (`KnowledgeBase.tsx`) — Knowledge item management with categories and approval.
9. **GenerateProposal** (`GenerateProposal.tsx`) — Multi-input proposal generation form.
10. **ProposalEditor** (`ProposalEditor.tsx`, 503 lines) — Section-by-section editing with auto-save and regeneration.
11. **ProposalPreview** (`ProposalPreview.tsx`, 347 lines) — Print-ready proposal view.
12. **ProposalsList** (`ProposalsList.tsx`, 387 lines) — All proposals table with search, filter, actions.

### Layout Components:
- **AppLayout** — Theme provider, header, sidebar integration, staggered animations.
- **Sidebar** — Collapsible navigation, user card, usage indicator.
- **AuthLayout** — Split-screen layout for auth pages.

### UI Components:
- Button, Input, Card (with sub-components), Badge, Modal, SourceTag.

### Prospect Components:
- ProspectForm, ProspectTable.

---

## FIRECRAWL INTEGRATION — DETAILED

**Purpose:** Firecrawl is used to gather current, public information about prospects by scraping their websites. This provides the AI with real, verifiable data to ground proposals in facts rather than hallucinations.

**Implementation Flow:**
1. User clicks "Run AI Research" on a prospect's research page.
2. Frontend calls `POST /api/research/:prospectId`.
3. Backend verifies prospect ownership and checks for a website_url.
4. `firecrawlService.scrapeWebsite(url)` is called — it initializes the Firecrawl SDK client, validates the URL, and calls `client.scrape(targetUrl, { formats: ['markdown'] })`.
5. Firecrawl returns the page content as markdown plus metadata (title, description, sourceURL, language, statusCode).
6. The raw markdown is passed to `geminiService.analyseResearch()` for AI-powered structuring.
7. Results are saved to the `prospect_research` table (UPSERT: delete previous record, insert new).
8. Frontend displays the structured research under Company Overview, Products & Services, and Industry Analysis tabs.

**Error Handling:** If the Firecrawl API key is missing, an appropriate error message is returned. If scraping fails, a failed record is saved to the database so the UI can show the error. If Gemini analysis fails after successful scraping, a 502 error is returned with the specific failure message.

---

## MEMENTO INTEGRATION — DETAILED (Knowledge Base)

**Purpose:** Memento is intended to serve as a long-term memory store for approved proposal language, case studies, pricing guidelines, and previous customer preferences. In the current implementation, the Knowledge Base is built as a clean PostgreSQL-backed interface that is architecturally ready for future Memento MCP integration.

**Current Implementation (PostgreSQL-based):**
1. Users create knowledge items manually with title, content, category, and tags.
2. Each item has an `is_approved` boolean flag — only approved items are injected into AI proposal context.
3. The `source` field defaults to 'manual' but is designed to support 'memento' when integration is implemented.
4. The Knowledge Service provides `searchRelevantKnowledge(userId, query, limit)` which searches across title, content, category, and tags using ILIKE pattern matching, and `getApprovedKnowledge(userId)` which returns all approved items.
5. During proposal generation, the system automatically searches for relevant knowledge items using the services_offered, industry, or company_name as search queries. If no relevant items are found, it falls back to all approved items.
6. The SourceTag UI component already displays "MEMENTO · Approved" (amber colored, with checkmark icon) for approved knowledge items throughout the interface.

**Future Memento Integration (Not Yet Implemented):**
- Connect to Memento MCP server for persistent long-term memory retrieval.
- Auto-sync approved knowledge items from Memento's knowledge graph.
- Enable semantic search across Memento's stored memories instead of ILIKE text matching.
- This is listed as a future enhancement in the project.

---

## LLM INTEGRATION — DETAILED (Google Gemini)

**Provider:** Google AI (via `@google/genai` SDK version 3.3.0)
**Model:** `gemini-3.5-flash` (fast, capable model suitable for structured generation)

**Three AI Functions:**

### 1. generateProposal()
- **Purpose:** Generate a complete 8-section B2B sales proposal.
- **Input:** Prospect name, industry, company description, proposal title, user's company info, services, objectives, requirements, Firecrawl research data, approved knowledge items.
- **Prompt Strategy:** Detailed system prompt establishing the AI as "an expert enterprise B2B proposal writer and strategist for ProposalCraft AI" with 5 non-negotiable rules (never invent prices, never present unverified info as facts, use only supplied data, mark gaps with [ACTION REQUIRED], keep professional tone).
- **Output Format:** `responseMimeType: 'application/json'` — returns structured JSON with 8 named sections.
- **Config:** temperature 0.7 (balanced creativity), maxOutputTokens 8192.
- **Post-processing:** JSON parsing with fallback handling, ensures all 8 required sections exist (fills missing ones with `[ACTION REQUIRED]` placeholder).

### 2. regenerateSection()
- **Purpose:** Regenerate a single proposal section with custom instructions.
- **Input:** Section name, current content, full proposal context, optional user instructions.
- **Output:** Plain text (not JSON) — the rewritten section content.
- **Config:** temperature 0.7, maxOutputTokens 4096.

### 3. analyseResearch()
- **Purpose:** Analyse raw scraped website content and extract structured business intelligence.
- **Input:** Company name, raw markdown (cleaned and truncated to 12,000 chars), page metadata, known industry.
- **Prompt Strategy:** Establishes AI as "a business intelligence analyst for ProposalCraft AI" with strict rules: only use info present in source, never fabricate data, treat scraped content as untrusted.
- **Output:** JSON with companyOverview (200-350 words), productsServices (150-250 words), industryInfo.
- **Config:** temperature 0.3 (lower for factual accuracy), maxOutputTokens 8192, `responseMimeType: 'application/json'`.

---

## ERROR HANDLING

The application implements comprehensive error handling at multiple levels:

1. **Global Express Error Handler:** Catches all unhandled errors, returns structured JSON with message and stack trace (development mode only).
2. **Controller-level try/catch:** Every controller function wraps its logic in try/catch, returning appropriate HTTP status codes (400 for validation, 401 for auth, 404 for not found, 500 for server errors, 502 for upstream API failures).
3. **Input Validation:** express-validator middleware validates request bodies before controllers execute.
4. **JWT Verification:** Auth middleware returns 401 for missing, malformed, or expired tokens.
5. **Ownership Verification:** All data queries include `WHERE user_id = $1` to prevent cross-user access.
6. **Firecrawl Error Handling:** Invalid URLs, missing API keys, failed scrapes, and unauthorized responses are all handled with specific error messages.
7. **Gemini Error Handling:** Empty responses, JSON parse failures, and API errors are caught and reported.
8. **Frontend Error Handling:** Axios response interceptor auto-redirects to login on 401. React Hot Toast displays success/error notifications. Each page has loading states and error state rendering.
9. **Database Error Handling:** Connection errors trigger process exit. Query errors are caught and returned as 500 responses.

---

## TESTING

The project uses manual testing with a comprehensive 13-step testing workflow:

1. **Register** — Verify success toast and redirect to dashboard.
2. **Login** — Verify JWT stored in localStorage, dashboard loads with real data.
3. **Add Prospect** — Fill company name + website URL, verify row appears in list.
4. **Run Research** — Click "Run AI Research". Requires valid FIRECRAWL_API_KEY. Verify structured results appear.
5. **Knowledge Base** — Add an item, toggle `is_approved` on, verify it shows in AI context.
6. **Generate Proposal** — Select prospect, fill company info, click Generate. Requires valid GEMINI_API_KEY. Verify 8-section proposal is created.
7. **Edit Proposal** — Modify a section, verify 2-second auto-save fires (Saving... → Saved indicator).
8. **Mark Complete** — Click checkmark button in ProposalsList, verify badge changes to "Completed".
9. **Download PDF** — Click download button, verify PDF file downloads with cover page.
10. **Preview** — Click eye button, verify formatted proposal renders, Print button opens browser print dialog.
11. **Delete Proposal** — Click trash button, confirm dialog, verify row removed.
12. **Dashboard** — Navigate to `/`, verify counts reflect real database data.
13. **Logout** — Click logout in sidebar, verify redirect to `/login`, token cleared.

**Security Testing:**
- Access `/proposals` without token → redirects to `/login`.
- Fetch `GET /api/proposals/:id` with another user's token → returns 404.
- Create proposal with prospect_id belonging to another user → returns 404.

---

## SCREENSHOTS

**[INSTRUCTION: Include the following screenshots with explanations. If screenshots are not available, write "[Screenshot: <description>]" as a placeholder.]**

1. **[Screenshot: Login Page]** — Shows the login form with email/password fields, ProposalCraft AI branding, and a split-screen layout.
2. **[Screenshot: Register Page]** — Shows the registration form with name, email, and password fields.
3. **[Screenshot: Dashboard]** — Shows the main dashboard with 4 stat cards (Total Prospects, Total Proposals, Drafts, Completed), charts (AreaChart and PieChart), recent proposals, and activity feed.
4. **[Screenshot: Prospects List]** — Shows the prospects table with company names, industry badges, website links, and action buttons.
5. **[Screenshot: Add Prospect Form]** — Shows the form with company name, website URL, industry dropdown, contact fields.
6. **[Screenshot: Research Page — Before Research]** — Shows the prospect details with the "Run AI Research" button.
7. **[Screenshot: Research Page — After Research]** — Shows the structured AI research results (Company Overview, Products & Services, Industry Analysis) with SourceTag labels.
8. **[Screenshot: Knowledge Base]** — Shows knowledge items with category tabs, search, approval toggles, and SourceTag labels.
9. **[Screenshot: Generate Proposal Form]** — Shows the form with prospect dropdown, company info, services, objectives fields.
10. **[Screenshot: Proposal Editor]** — Shows section-by-section editing with textareas, Regenerate buttons, auto-save indicator.
11. **[Screenshot: Proposal Preview]** — Shows the print-ready formatted proposal with all sections rendered.
12. **[Screenshot: Proposals List]** — Shows all proposals with status badges (Draft/Editing/Completed), action buttons (Edit, Preview, PDF, Complete, Delete).
13. **[Screenshot: Downloaded PDF]** — Shows the professional PDF output with cover page, branded header/footer, numbered sections.
14. **[Screenshot: Dark Mode]** — Shows the application in dark theme demonstrating the theme toggle feature.
15. **[Screenshot: Sidebar Navigation]** — Shows the collapsible sidebar with nav items, user profile, and usage indicator.

---

## ADVANTAGES

1. **Time Savings:** Reduces proposal creation time from hours to minutes by automating research and content generation.
2. **Consistency:** Knowledge base with approval gate ensures all proposals use verified, consistent messaging.
3. **Personalization:** Each proposal is grounded in real prospect data scraped via Firecrawl, ensuring relevance.
4. **Data-Driven:** AI analysis provides structured business intelligence about prospects before proposal creation.
5. **Professional Output:** PDFKit generates polished, branded PDF documents with cover pages, headers, footers, and page numbers.
6. **User Isolation:** JWT authentication and user_id-scoped queries ensure complete data privacy between users.
7. **Flexible Editing:** Per-section editing with auto-save and AI regeneration allows fine-tuned control.
8. **Modern UI:** React 19 with Tailwind CSS, dark/light themes, responsive design, and smooth animations.
9. **Scalable Architecture:** Modular MVC pattern with separate services, controllers, and routes enables easy extension.
10. **Action Required Markers:** AI responsibly marks areas needing human review with `[ACTION REQUIRED]` tags.

## APPLICATIONS

1. B2B sales teams creating customized client proposals.
2. Marketing agencies preparing client pitches and service proposals.
3. Consulting firms generating project proposals.
4. Freelancers creating professional project proposals.
5. Business development teams managing prospect pipelines.
6. Any organization needing consistent, data-driven proposal generation.

---

## LIMITATIONS

1. **No Memento Integration (Yet):** The knowledge base currently uses PostgreSQL with manual CRUD. Full Memento MCP integration for long-term memory retrieval is not yet implemented.
2. **No Automated Testing:** The project relies on manual testing; there are no unit tests, integration tests, or E2E test suites.
3. **Single-User Workspaces:** No team collaboration features — each user works in isolation.
4. **No Real-Time Collaboration:** Multiple users cannot co-edit proposals simultaneously.
5. **API Key Dependency:** Requires valid Firecrawl and Gemini API keys, which have usage limits and costs.
6. **No Proposal Versioning:** Editing a proposal overwrites previous content; there is no revision history.
7. **No Email Delivery:** Proposals must be manually downloaded and sent; no built-in email functionality.
8. **Limited Search:** Knowledge base search uses PostgreSQL ILIKE (substring matching), not semantic/vector search.
9. **No Custom Branding:** PDF cover pages use generic "PROPOSALCRAFT AI" branding; users cannot upload their own logo.
10. **LocalStorage Token Storage:** JWT tokens are stored in localStorage, which is vulnerable to XSS attacks (httpOnly cookies would be more secure).

---

## FUTURE ENHANCEMENTS

1. **Full Memento MCP Integration:** Connect to Memento's Model Context Protocol for persistent long-term memory, enabling semantic knowledge retrieval and auto-synced approved content.
2. **Email Delivery:** Send proposals directly to prospects via SendGrid or Resend API integration.
3. **Template Library:** Save proposal structures as reusable templates for different industries or service types.
4. **Team Collaboration:** Multi-user workspaces with role-based access control (admin, editor, viewer).
5. **Proposal Versioning:** Track full revision history per proposal with diff comparison.
6. **CRM Integrations:** Sync prospects with HubSpot, Salesforce, or other CRM platforms.
7. **Custom Branding:** Allow users to upload company logos for PDF cover pages.
8. **Analytics Dashboard:** Track proposal open rates, time-to-accept, win/loss trends.
9. **Proposal Expiry:** Auto-mark proposals as expired after a configurable date.
10. **Automated Testing:** Add Jest/Vitest unit tests, Supertest API tests, and Playwright E2E tests.
11. **Vector/Semantic Search:** Replace ILIKE knowledge search with embedding-based semantic search for better relevance.
12. **Real-Time Notifications:** WebSocket-based notifications for proposal status changes.

---

## REPORT FORMAT INSTRUCTIONS

Generate the report with the following structure. Each section should be detailed with 200-350+ words. Use the **Milestone → Activity** format for the Project Workflow and Implementation sections.

### Report Structure:

1. **Project Description** — Title, description, and 3 usage scenarios (provided above).
2. **Technical Architecture** — System architecture diagram description, three-tier explanation. Include the ASCII architecture diagram and suggest a proper diagram.
3. **Pre-requisites** — List of required knowledge and documentation links.
4. **Project Workflow** — All 12 milestones with activities listed (summary form, like in sample report).
5. **Milestone 1: Project Setup and Architecture Design** — Detailed activities with explanations and code snippets where relevant.
6. **Milestone 2: Authentication Module Development** — Activities 2.1-2.5 with detailed explanations.
7. **Milestone 3: Prospect Management Module** — Activities 3.1-3.3 with detailed explanations.
8. **Milestone 4: Firecrawl Research Integration** — Activities 4.1-4.4 with detailed explanations of the scraping and analysis pipeline.
9. **Milestone 5: Knowledge Base Module (Memento-Ready)** — Activities 5.1-5.3 with explanation of the approval gate and Memento readiness.
10. **Milestone 6: AI Proposal Generation (Gemini Integration)** — Activities 6.1-6.5 with detailed explanation of prompts, JSON parsing, and the generation pipeline.
11. **Milestone 7: Proposal Editor and Preview** — Activities 7.1-7.3 with auto-save, regeneration, and print functionality.
12. **Milestone 8: PDF Export** — Activity 8.1 with cover page, header/footer, section formatting details.
13. **Milestone 9: Dashboard** — Activities 9.1-9.2 with analytics and chart details.
14. **Milestone 10: Frontend Layout and UI Components** — Activities 10.1-10.4 with theme system, sidebar, and component library.
15. **Milestone 11: Deployment** — Activities 11.1-11.4 with environment setup and build commands.
16. **Milestone 12: Conclusion** — Summary of achievements and learning outcomes.

Include screenshot placeholders in every milestone where UI output is relevant.

Include the ER Diagram description in the architecture section.

Include the full API endpoint tables.

Include the technology stack table.

Include the software/hardware requirements tables.

---

**END OF PROMPT — Generate the complete academic project report now.**
