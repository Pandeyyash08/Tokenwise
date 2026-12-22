# TokenWise — LLM Cost Optimizer

TokenWise is a free, no-login LLM API cost analyzer and optimizer. Enter workload estimates manually or use optional AI-assisted extraction, review the projected costs and savings, and save a shareable report.

**[Live Demo](https://tokenwise-virid.vercel.app/)** · **[GitHub Repository](https://github.com/Pandeyyash08/Tokenwise)**

> **Screenshot / demo GIF:** Add a screenshot or short recording of `/analyzer` or `/results` here.
> <!-- Example: ![TokenWise analyzer](docs/analyzer-demo.png) -->

## Why TokenWise?

Teams can overpay when they use a high-cost model for every request, miss opportunities to cache or batch work, or lack a clear view of request and token volumes. Cost estimates also need careful handling: asking a generative model to do financial arithmetic can produce plausible-looking but inconsistent numbers.

TokenWise separates extraction from calculation. **Gemini 3.5 Flash-Lite** is used only for optional plain-English-to-JSON workload extraction. Guessed fields are marked **“AI-inferred — review”** and can be edited. All cost calculations run through a deterministic, unit-tested TypeScript engine; Gemini does not calculate the savings.

## Key Features

- **Optional AI intake (`POST /api/intake`):** Turns a plain-English description into structured workload rows. The response can include clarification questions, and fields identified as inferred are marked for review. Manual entry remains available.
- **Interactive analyzer (`/analyzer`):** Add, edit, or remove workloads, choose a provider and model, set task and quality requirements, and use built-in high-traffic examples. Drafts are stored in browser `localStorage`.
- **Sequential cost engine:** Estimates costs and applies five savings levers in order: model downgrade, prompt caching, batch API discount, smart routing, and a flat 20% committed-capacity assumption. The catalog in `src/lib/pricing/models.ts` covers OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq.
- **Results dashboard (`/results`):** Shows portfolio KPIs, a Recharts savings-by-lever chart, workload breakdowns, and up to three low-cost eligible model options per workload. The save-estimate CTA varies with the estimated savings.
- **Shareable reports (`/report/[id]`):** Saves report data to Supabase and serves a public report page. The public page selects report fields; lead contact details are stored separately in the `leads` table and are not included in the public report query.
- **Open Graph image (`/report/[id]/opengraph-image`):** Generates a PNG savings card for a report using Next.js `ImageResponse`.
- **Lead capture and email (`POST /api/leads`):** Stores submitted contact details separately from report data and attempts to send the report link through Resend. The UI can still provide the report link if email delivery is unavailable.

> **Estimate caveat:** Model prices and some discounts in the catalog are marked illustrative. Results are estimates, not quotes or guaranteed savings. Check current provider pricing and discount eligibility before making purchasing decisions.

## How It Works

```mermaid
flowchart TD
  User[User] --> Analyzer["/analyzer"]
  Analyzer <--> Draft["Browser localStorage"]
  Analyzer -->|Optional description| Intake["POST /api/intake"]
  Intake --> Guard["Rate limit and request validation"]
  Guard --> Gemini["Gemini 3.5 Flash-Lite"]
  Gemini --> Zod["Validate structured JSON with Zod"]
  Zod -->|Workloads, inferred fields, questions| Analyzer
  Analyzer --> Results["/results"]
  Results --> Engine["calculatePortfolio()"]
  Engine --> Results
  Results -->|Save estimate| ReportAPI["POST /api/reports"]
  ReportAPI --> Recalculate["Validate and recalculate on server"]
  Recalculate --> Reports[(Supabase reports)]
  Results -->|Submit contact details| LeadAPI["POST /api/leads"]
  LeadAPI --> Leads[(Supabase leads)]
  LeadAPI --> Resend[Resend]
  Reports --> Public["/report/[id] and Open Graph PNG"]
```

Manual workloads go directly from the analyzer to the deterministic calculator; AI intake is optional. When a report is saved, `/api/reports` validates the submitted workloads and recalculates the result on the server rather than trusting client-supplied totals. The report page and its Open Graph image read report data from Supabase. Lead details are sent separately through `/api/leads`.

The engine calculates a baseline from request volume, average input/output tokens, and catalog rates. It then selects a lower-cost model that fits the requested quality tier where possible, and applies the remaining levers sequentially: caching to the repeated input share, batch discount to the batchable share of remaining spend, routing to a portion of non-batchable remaining spend, and finally the 20% committed-capacity assumption to what remains. Each step uses the cost left by earlier steps to avoid counting the same spend twice.

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 App Router, React 19 |
| Language | TypeScript |
| Styling and UI | Tailwind CSS 4, Recharts, Lucide icons |
| Validation | Zod |
| AI intake | Google Gemini API (`gemini-3.5-flash-lite`) |
| Database | Supabase client with a PostgreSQL-backed Supabase project |
| Email | Resend |
| Testing and quality | Vitest, ESLint, TypeScript |
| CI | GitHub Actions |
| Hosting | Vercel (live demo) |

## Project Structure

```text
.
├── .github/
│   └── workflows/ci.yml       # Type-check, lint, and unit-test workflow
├── scripts/
│   └── load-test.mjs          # Local HTTP load-test runner
├── src/
│   ├── app/                   # Next.js pages, API routes, and report image route
│   │   ├── analyzer/          # Workload entry and optional AI intake UI
│   │   ├── api/               # Intake, report creation, and lead endpoints
│   │   ├── report/[id]/       # Public report page and Open Graph image
│   │   └── results/           # Cost estimate dashboard
│   ├── components/            # Analyzer, landing, dashboard, chart, layout, and UI
│   ├── data/
│   │   └── highTrafficWorkloads.json # Example high-volume workload data
│   ├── hooks/
│   │   └── useWorkloads.ts    # Workload state and localStorage persistence
│   ├── lib/
│   │   ├── ai/                # Gemini workload extraction
│   │   ├── calculations/      # Cost engine and unit tests
│   │   ├── email/             # Resend integration
│   │   ├── pricing/           # Provider and model pricing catalog
│   │   ├── security/          # In-memory rate and spend guards
│   │   ├── supabase/          # Server-side Supabase client
│   │   └── validation/        # Zod schemas and tests
│   └── types/                 # Shared application types
├── .env.example               # Placeholder environment configuration
├── package.json               # Dependencies and npm scripts
├── ARCHITECTURE.md            # Data flow and scaling notes
├── BUILD_LOG.md               # Project build notes
├── CUSTOMER_CONVERSATIONS.md  # Customer discovery notes
├── DEVLOG.md                  # Development log
├── GTM.md                     # Go-to-market notes
├── LANDING_COPY.md            # Landing page copy notes
├── METRICS.md                 # Product metrics notes
├── MODEL_TIERS.md             # Model tier assumptions
├── PRICING_SOURCES.md         # Pricing source and verification notes
├── PROMPTS.md                 # AI intake prompt and output validation
├── RETRO.md                   # Retrospective notes
├── TESTS.md                   # Test notes
└── UNIT_ECONOMICS.md          # Unit economics notes
```

## Security and Cost Controls

- `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` are server-side secrets. Do not expose them in client-side code or commit real values.
- AI intake and lead capture use an in-memory per-IP sliding-window limiter of 10 requests per 60 seconds. It applies to `/api/intake` and `/api/leads`; report creation has no rate limit in the current implementation.
- AI intake has an application-level daily Gemini spend guard. Its default threshold is `$5`, configurable with `GEMINI_DAILY_CAP_USD`. Tracking is in memory and uses a fixed estimated cost recorded after a successful model response; it is **not** a provider-enforced spending limit or a reliable global cap across serverless instances.
- Zod schemas validate incoming workload, intake, and lead payloads. AI output is parsed and validated before the UI receives it.
- `/api/reports` validates workloads and recomputes portfolio costs server-side before saving.
- Public report reads select report fields from `reports`. Contact details are inserted into the separate `leads` table and are not selected by the public report page.
- In-memory rate and spend state is per application process. It does not coordinate across Vercel instances.

The repository does not include database migrations or table-creation SQL. Configure the Supabase project and required `reports` and `leads` tables before using report saving and lead capture.

## Local Setup and Environment Variables

Requirements: Node.js 20+ and npm.

```powershell
git clone https://github.com/Pandeyyash08/Tokenwise.git
Set-Location Tokenwise
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The values below are placeholders from `.env.example`; replace them with your own configuration in `.env.local`. Do not commit `.env.local`.

| Variable | Placeholder | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | `your_gemini_api_key_here` | Server-side key for optional plain-English intake. |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Supabase project URL used by server-side database operations. |
| `SUPABASE_SERVICE_ROLE_KEY` | `your_supabase_service_role_key_here` | Privileged Supabase key; keep server-side and secret. |
| `RESEND_API_KEY` | `re_your_resend_api_key_here` | Server-side key for report email delivery. |
| `RESEND_FROM_EMAIL` | `onboarding@resend.dev` | Sender address used by Resend. Configure a verified sender for production. |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Base URL used to build report links and metadata. |
| `GEMINI_DAILY_CAP_USD` | `5` | Application-level daily Gemini spend threshold in USD. |

Gemini, Supabase, and Resend features require their respective server configuration. The analyzer and deterministic calculator can be used without Gemini. Supabase report and lead workflows require the configured project and corresponding database tables.

## Scripts, Testing, and CI

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production build. |
| `npm run lint` | Run ESLint. |
| `npx tsc --noEmit` | Check TypeScript types without emitting files. |
| `npm test` | Run the Vitest unit tests. |
| `npm run load:test` | Run the local HTTP load-test script. |

The load runner defaults to 200 requests at concurrency 10 against `http://localhost:3000`. `LOAD_MODE=read` tests GET pages; `LOAD_MODE=full` also posts report-creation requests and therefore writes report rows when connected to Supabase. Set `BASE_URL`, `LOAD_REQUESTS`, and `LOAD_CONCURRENCY` to configure the run. Use a local or test database for full mode.

GitHub Actions runs on pushes and pull requests targeting `main`. `.github/workflows/ci.yml` installs dependencies with `npm ci`, then runs `npx tsc --noEmit`, `npm run lint`, and `npm test` on Node.js 20.

## Known Limitations and Future Roadmap

- The model pricing catalog is static and illustrative; periodically verify and sync rates, cache terms, model availability, and batch eligibility against provider sources.
- Move rate-limit and spend tracking to shared persistent storage with atomic updates, and use provider-side quotas where available.
- Externalize the Gemini model ID into configuration so model changes do not require a code edit.
- Add end-to-end smoke tests for analyzer, report creation, public report rendering, and email behavior.

These are potential improvements, not features currently implemented.

## Author and License

- **Author:** [Yash Pandey on GitHub](https://github.com/Pandeyyash08)
- **LinkedIn:** [Yash Pandey](https://www.linkedin.com/in/yash-pandey-9b256b23a/)
- **License:** MIT is the requested project license, but this repository currently has no `LICENSE` file. Add one to formally include the license terms.
