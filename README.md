# TokenWise — LLM Cost Optimizer

TokenWise is a free, no-login web application for engineering leads, founders, and developers who want to estimate and reduce LLM API spending.

Users can describe workloads in plain English or enter them manually, compare six LLM providers, and run deterministic sequential cost calculations. A shareable public report presents the current and optimized spend.

**Live Demo:** [https://tokenwise-virid.vercel.app/](https://tokenwise-virid.vercel.app/)

**Source:** [https://github.com/Pandeyyash08/Tokenwise](https://github.com/Pandeyyash08/Tokenwise)

## Key Features

- Optional plain-English workload extraction with Gemini
- Manual workload analysis with provider-filtered model selection
- Sequential, no-double-counting savings calculations
- Model downgrade, prompt caching, batching, routing, and committed-capacity scenarios
- KPI dashboard and savings breakdown
- Browser-persisted drafts
- Supabase-backed shareable reports and private lead capture
- Dynamic Open Graph report cards
- Transactional report email delivery through Resend

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16, React, and TypeScript |
| Styling | Tailwind CSS and Recharts |
| Validation | Zod |
| AI Intake | Google Gemini API |
| Database | Supabase |
| Email | Resend |
| Testing | Vitest, ESLint, and TypeScript |
| CI | GitHub Actions |
| Hosting | Vercel |

## Architecture and Data Flow

AI is used only for optional plain-English workload extraction. Gemini output is validated by Zod and reviewed in the interface. Cost calculations remain deterministic and run in TypeScript.

The analyzer stores drafts in browser `localStorage`. Report creation validates workloads and recalculates totals on the server before saving sanitized report data to Supabase.

See [Architecture](./ARCHITECTURE.md), [Prompt documentation](./PROMPTS.md), and [Tests](./TESTS.md) for implementation details.

## Quick Start

Requirements: Node.js 20+ and npm.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Configure the variables documented in `.env.example` before using Gemini, Supabase, or Resend features.

## Development Checks

```powershell
npm test
npx tsc --noEmit
npm run lint
npm run build
```

The GitHub Actions workflow runs type-checking, linting, and unit tests for pushes and pull requests targeting `main`.
