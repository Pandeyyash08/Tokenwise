# TokenWise — LLM Cost Optimizer

**Live Demo:** [https://tokenwise-virid.vercel.app/](https://tokenwise-virid.vercel.app/)

**TokenWise** is a free, no-login web application designed for engineering leads, founders, and developers who want to understand and reduce their LLM API spending. Users can describe their AI workloads in plain English (or enter them manually), run a **deterministic sequential cost calculation engine** across six major LLM providers, and generate a clean, shareable public report with a dynamic Open Graph savings card.

---

## Why TokenWise?

Teams often overpay for LLM APIs by running simple classification or chat workloads on flagship models, ignoring prompt caching, running non-urgent jobs synchronously instead of batching, or routing every request through the same tier. At the same time, trusting an LLM to do financial math leads to hallucinated and non-reproducible savings estimates.

TokenWise solves this by separating **input parsing** from **financial calculation**:
- **AI is used strictly for optional plain-English → JSON extraction** (with human review badges before any calculation runs).
- **Math is handled exclusively by a deterministic TypeScript engine** with unit tests proving there is no double-counting.

---

## Key Features

- **Optional AI Plain-English Intake (`/api/intake`):** Powered by **Gemini 3.5 Flash-Lite**, users can paste a description like *"We use GPT models for 40,000 customer support chats monthly with a long system prompt"* and get structured workload rows automatically. Any estimated fields are flagged with **"AI-inferred — review"** badges and clarification questions.
- **Interactive Workload Analyzer (`/analyzer`):** Add, edit, or remove multiple workload lines with provider-filtered model dropdowns, task types, quality requirements, token counts, repeated prefix %, and batchable %. Drafts persist automatically in `localStorage`.
- **Deterministic 5-Lever Cost Engine:** Calculates baseline vs. optimized spend across **OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq**. Levers are applied sequentially to prevent double-counting:
  1. **Model Downgrade** (respecting `"Must stay frontier"` constraints)
  2. **Prompt Caching** (based on `repeatedPrefixPct` and provider cache pricing)
  3. **Batch API Discount** (based on `batchablePct` and provider batch discounts)
  4. **Smart Routing** (splitting eligible traffic to lower-cost tiers)
  5. **Committed Capacity** (flat 20% discount on remaining eligible spend)
- **Visual Results Dashboard (`/results`):** Displays KPI cards (current spend, optimized spend, monthly & annual savings), a **Recharts** savings breakdown bar chart, conditional CTAs (high-savings Meterline call-to-action, honest "already efficient" message under $50/mo, or save/share prompt), and top 3 model alternatives per workload.
- **Privacy-First Shareable Reports (`/report/[id]`):** Saves sanitized workload snapshots to **Supabase** (`reports` table) while keeping contact info (email, company name, role, spend band) isolated in a separate private `leads` table.
- **Dynamic Open Graph Cards (`/report/[id]/opengraph-image`):** Generates a 1200×630 PNG savings summary card on the fly for X, LinkedIn, Slack, and Discord link previews.
- **Transactional Email Delivery (`/api/leads`):** Emails the shareable report URL to the user via **Resend**.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React, TypeScript |
| Styling & UI | Tailwind CSS v4, Lucide Icons, Recharts |
| Validation | Zod (forms, API boundaries, and AI JSON output) |
| AI Intake | Google Gemini API (`gemini-3.5-flash-lite`) via `@google/genai` |
| Database | Supabase (PostgreSQL) |
| Email | Resend |
| Testing & CI | Vitest, ESLint, TypeScript (`tsc --noEmit`), GitHub Actions |
| Hosting | Vercel |

---

## Project Structure

```text
tokenwise/
├── .github/workflows/ci.yml        # Automated type-check, lint & Vitest CI
├── src/
│   ├── app/
│   │   ├── page.tsx                # Landing page (/)
│   │   ├── analyzer/page.tsx       # AI Intake + manual workload form (/analyzer)
│   │   ├── results/page.tsx        # Cost optimization dashboard (/results)
│   │   ├── report/[id]/
│   │   │   ├── page.tsx            # Public shareable report (/report/[id])
│   │   │   └── opengraph-image.tsx # Dynamic 1200×630 OG savings card
│   │   └── api/
│   │       ├── intake/route.ts     # Rate-limited Gemini extraction endpoint
│   │       ├── reports/route.ts    # Server-recomputed report persistence
│   │       └── leads/route.ts      # Private lead capture + Resend email
│   ├── components/
│   │   ├── analyzer/               # PlainEnglishIntake, WorkloadForm, WorkloadRow
│   │   ├── charts/                 # SavingsWaterfallChart (Recharts)
│   │   ├── dashboard/              # KpiCards, SavingsCta, WorkloadBreakdown, LeadCaptureModal
│   │   ├── landing/                # Hero, Features, HowItWorks, Faq
│   │   ├── layout/                 # Navbar, Footer
│   │   └── ui/                     # Button, Card, Badge
│   ├── hooks/
│   │   └── useWorkloads.ts         # Browser localStorage persistence hook
│   ├── lib/
│   │   ├── ai/gemini.ts            # Gemini client + strict JSON prompt + timeout
│   │   ├── calculations/           # Deterministic costEngine.ts + unit tests
│   │   ├── email/resend.ts         # Transactional report email helper
│   │   ├── pricing/models.ts       # Centralized 6-provider model pricing catalog
│   │   ├── security/rateLimit.ts   # Per-IP rate limit + $5/day Gemini spend cap
│   │   ├── supabase/server.ts      # Server-only Supabase admin client
│   │   └── validation/             # Zod schemas + unit tests
│   └── types/index.ts              # Shared TypeScript interfaces
├── .env.example                    # Environment variable template
└── vitest.config.ts                # Vitest configuration
