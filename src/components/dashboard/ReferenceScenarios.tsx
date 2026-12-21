import { ChevronDown } from 'lucide-react';

const referenceRuns = [
  {
    name: 'Support Chatbot',
    requests: 45_000,
    inputTokens: 1_100,
    outputTokens: 220,
    currentMonthly: 178.2,
    optimizedMonthly: 9.84,
    monthlySavings: 168.36,
    savingsPercentage: 94.5,
    annualSavings: 2_020.32,
  },
  {
    name: 'Nightly Ticket Summaries',
    requests: 180_000,
    inputTokens: 900,
    outputTokens: 180,
    currentMonthly: 129.6,
    optimizedMonthly: 4.92,
    monthlySavings: 124.68,
    savingsPercentage: 96.2,
    annualSavings: 1_496.16,
  },
  {
    name: 'Code Review Agent',
    requests: 8_000,
    inputTokens: 6_000,
    outputTokens: 1_200,
    currentMonthly: 288,
    optimizedMonthly: 13.62,
    monthlySavings: 274.38,
    savingsPercentage: 95.3,
    annualSavings: 3_292.56,
  },
];

function formatCurrency(value: number): string {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function ReferenceScenarios() {
  return (
    <details className="group rounded-2xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2">
        <span>
          <span className="block font-semibold text-slate-900">Reference runs</span>
          <span className="mt-0.5 block text-sm text-slate-600">
            Compare with three built-in example workloads.
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
        />
      </summary>

      <div className="space-y-4 border-t border-slate-200 p-4 sm:p-5">
        <p className="text-sm leading-relaxed text-slate-600">
          These are repeatable sample runs, not customer data or verified savings. They use
          illustrative catalog pricing, so actual costs may differ.
        </p>

        <div className="grid gap-3 lg:grid-cols-3">
          {referenceRuns.map((run) => (
            <article
              key={run.name}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <h3 className="font-semibold text-slate-900">{run.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 tabular-nums">
                {run.requests.toLocaleString('en-US')} requests/mo ·{' '}
                {run.inputTokens.toLocaleString('en-US')} input ·{' '}
                {run.outputTokens.toLocaleString('en-US')} output tokens/request
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Current / month</dt>
                  <dd className="mt-0.5 font-medium text-slate-800 tabular-nums">
                    {formatCurrency(run.currentMonthly)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Optimized / month</dt>
                  <dd className="mt-0.5 font-medium text-slate-800 tabular-nums">
                    {formatCurrency(run.optimizedMonthly)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Estimated savings / month</dt>
                  <dd className="mt-0.5 font-semibold text-teal-800 tabular-nums">
                    {formatCurrency(run.monthlySavings)} ({run.savingsPercentage.toFixed(1)}%)
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Estimated savings / year</dt>
                  <dd className="mt-0.5 font-medium text-slate-800 tabular-nums">
                    {formatCurrency(run.annualSavings)}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </details>
  );
}
