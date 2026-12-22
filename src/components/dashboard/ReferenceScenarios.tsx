import { ChevronDown } from 'lucide-react';
import highTrafficWorkloads from '@/data/highTrafficWorkloads.json';

export function ReferenceScenarios() {
  return (
    <details className="group rounded-2xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2">
        <span>
          <span className="block font-semibold text-slate-900">Reference runs</span>
          <span className="mt-0.5 block text-sm text-slate-600">
            Compare with five high-traffic example workloads.
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
        />
      </summary>

      <div className="space-y-4 border-t border-slate-200 p-4 sm:p-5">
        <p className="text-sm leading-relaxed text-slate-600">
          Ye repeatable sample runs hain, customer data nahi. Prices illustrative hain,
          actual bill alag ho sakta hai.
        </p>

        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {highTrafficWorkloads.map((run) => (
            <article
              key={run.label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <h3 className="font-semibold text-slate-900">{run.label}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 tabular-nums">
                {run.monthlyRequests.toLocaleString('en-US')} requests/mo ·{' '}
                {run.avgInputTokens.toLocaleString('en-US')} input ·{' '}
                {run.avgOutputTokens.toLocaleString('en-US')} output tokens/request
              </p>
              <p className="mt-3 text-sm text-slate-700">
                {run.provider} · {run.taskType} · {run.qualityRequirement}
              </p>
            </article>
          ))}
        </div>
      </div>
    </details>
  );
}
