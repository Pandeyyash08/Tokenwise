# Metrics and KPIs — TokenWise

This is an instrumentation plan, not a report of measured traffic, savings, or conversions. No production baseline is recorded here.

## North-star candidate

**Completed analyses with reviewed inputs** — count analysis runs where users reach the results view after entering workload data. This measures product use, not verified or realized customer savings.

Do not sum estimated savings across anonymous analyses and label the result as actual savings. Estimates are not proof that a user implemented a recommendation.

## Funnel and reliability metrics

| Stage | Metric | Definition |
| --- | --- | --- |
| Acquisition | Landing-page visits | Unique visits during a stated period, subject to privacy-conscious analytics configuration |
| Activation | Analyzer-start rate | Analyzer starts divided by landing-page visits |
| Completion | Results completion rate | Results views divided by analyzer starts |
| AI intake | Success and error rates | Successful, invalid, timed-out, rate-limited, and budget-blocked intake responses |
| Trust | AI field review/edit rate | Share of AI-drafted fields edited before results; only measure if instrumentation can do so without retaining workload content |
| Sharing intent | Report saves / shares | Successful report saves and share actions, reported separately |
| Lead conversion | Valid lead submissions | Successful lead records divided by report saves or results views; state the denominator |
| Reliability | Route latency and failures | Latency percentiles and error rates for intake, report, and lead endpoints |
| Cost control | Provider spend | Actual provider billing and token usage; do not substitute the in-memory estimate |

## Measurement safeguards

- Define event names, denominators, and reporting windows before comparing numbers.
- Avoid collecting prompts, workload labels, email addresses, or company names in analytics events.
- Set consent, retention, access, and deletion rules before enabling analytics.
- Keep estimates distinct from realized savings and user-reported outcomes.

## Baseline

Not yet recorded. Add a date range, data source, instrumentation version, and measured values only after collecting them. CI checks are software quality checks, not product usage metrics.
