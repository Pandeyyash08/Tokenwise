# Unit Economics — TokenWise

This document records the cost model and known unknowns. It does not claim verified margins or actual infrastructure bills.

## Cost per activity

| Activity | Current cost drivers | Notes |
| --- | --- | --- |
| Manual analysis | Application hosting and client/server compute | The cost calculation itself is deterministic TypeScript and does not call an LLM. This does not make the overall service infrastructure-free. |
| AI-assisted intake | Gemini request volume, input/output tokens, hosting | `src/lib/ai/gemini.ts` records a fixed `$0.002` estimate per successful provider response. It is not measured billing data and may not match actual rates or token usage. |
| Save a report | Supabase database and hosting | Cost depends on provider plan, storage, egress, retention, and volume. |
| Capture a lead and send email | Supabase writes and Resend delivery | Actual charges depend on the configured plans and usage. |

## Configured intake threshold and limitations

`GEMINI_DAILY_CAP_USD` defaults to `$5`. The application estimates each successful Gemini response at `$0.002`, so the threshold is a software estimate—not a hard provider-side spending cap. The check and tracking are in process memory, and requests can be concurrent or served by multiple instances. The configured threshold therefore cannot guarantee a global daily maximum. Configure provider-side quotas and shared atomic reservation/usage tracking before relying on a strict ceiling.

## Operating cost worksheet

Calculate actual monthly cost from invoices rather than assuming free tiers:

```text
monthly operating cost =
  hosting charges
  + database/storage/egress charges
  + actual Gemini charges
  + email charges
  + monitoring and other service charges
```

```text
cost per completed analysis =
  monthly operating cost / completed analyses in that month
```

Fill in actual billing period, plan, usage, and invoice values before using these figures in a business case. Provider free tiers, quotas, and terms can change.

## Potential future revenue

Paid team features, verified cost audits, or consulting are possibilities to test, not current revenue streams or validated willingness to pay. Collect evidence before choosing a monetization model.
