import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { WorkloadResult } from '@/types';

interface WorkloadBreakdownProps {
  results: WorkloadResult[];
}

function money(n: number): string {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function WorkloadBreakdown({ results }: WorkloadBreakdownProps) {
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-slate-900">Per-Workload Breakdown &amp; Alternatives</h2>

      {results.map((r) => (
        <Card key={r.workload.id} className="p-5 sm:p-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-semibold text-slate-900">{r.workload.label}</h3>
                <Badge variant="slate">{r.workload.taskType}</Badge>
                <Badge variant="teal">
                  {r.workload.monthlyRequests.toLocaleString()} req/mo
                </Badge>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="font-medium text-slate-800">{r.currentModel.name}</span>
                <ArrowRight className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-semibold text-teal-700">{r.recommendedModel.name}</span>
              </div>
            </div>

            <div className="sm:text-right">
              <div className="text-xs text-slate-500">
                {money(r.currentMonthlyCost)} → {money(r.optimizedMonthlyCost)}/mo
              </div>
              <div className="text-xl font-bold text-emerald-700">
                Save {money(r.monthlySavings)}/mo ({r.savingsPercentage.toFixed(1)}%)
              </div>
            </div>
          </div>

          {/* Reason */}
          <p className="mt-4 text-sm text-slate-700 leading-relaxed">{r.explanation}</p>

          {/* Individual lever pills */}
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Badge variant="slate">Downgrade: {money(r.levers.downgrade)}</Badge>
            <Badge variant="slate">Caching: {money(r.levers.caching)}</Badge>
            <Badge variant="slate">Batch: {money(r.levers.batch)}</Badge>
            <Badge variant="slate">
              Routing{r.routingAssumedSplitPct > 0 ? ` (${r.routingAssumedSplitPct}%)` : ''}:{' '}
              {money(r.levers.routing)}
            </Badge>
            <Badge variant="slate">Committed (20%): {money(r.levers.committedCapacity)}</Badge>
          </div>

          {/* Top 3 model alternatives table */}
          <div className="mt-5 overflow-x-auto">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Top 3 Eligible Model Options (Base List Pricing)
            </p>
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4 font-medium">Model</th>
                  <th className="py-2 pr-4 font-medium">Tier</th>
                  <th className="py-2 pr-4 font-medium">Input / Output ($/1M)</th>
                  <th className="py-2 pr-4 font-medium">Est. Base Cost</th>
                  <th className="py-2 font-medium">Trade-off</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {r.topAlternatives.map((alt) => (
                  <tr key={alt.model.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      {alt.model.name}
                    </td>
                    <td className="py-2.5 pr-4 capitalize text-slate-600">{alt.model.tier}</td>
                    <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">
                      ${alt.model.inputPerMillion} / ${alt.model.outputPerMillion}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      {money(alt.estimatedMonthlyCost)}/mo
                    </td>
                    <td className="py-2.5 text-xs text-slate-500">{alt.tradeOff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
    </div>
  );
}
