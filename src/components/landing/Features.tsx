import {
  ArrowDownRight,
  Database,
  Clock,
  GitBranch,
  Percent,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';

const levers = [
  {
    step: '01',
    title: 'Model Downgrade',
    description:
      'Matches each task to the cheapest model whose documented quality tier meets your requirement — no paying frontier prices for ticket tagging.',
    icon: ArrowDownRight,
  },
  {
    step: '02',
    title: 'Prompt Caching',
    description:
      'Calculates savings on your repeated system prompt or shared context using each provider’s actual cache-read pricing, only on the selected model.',
    icon: Database,
  },
  {
    step: '03',
    title: 'Batch Pricing',
    description:
      'Applies official batch API discounts solely to the share of traffic that can tolerate up to a 24-hour turnaround window.',
    icon: Clock,
  },
  {
    step: '04',
    title: 'Smart Routing',
    description:
      'Estimates savings when a documented share of simpler requests is routed to a smaller model while harder prompts stay on the primary model.',
    icon: GitBranch,
  },
  {
    step: '05',
    title: 'Committed Capacity',
    description:
      'Models an additional assumed 20% discount via committed-use capacity on the remaining eligible spend, applied last to avoid inflated totals.',
    icon: Percent,
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-teal-600 uppercase tracking-wide">
            Five Optimization Levers
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Sequential math. Zero double-counting.
          </h2>
          <p className="mt-3 text-slate-600">
            We apply each optimization lever in order so caching savings are never stacked on a
            model you already replaced.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {levers.map((lever) => {
            const Icon = lever.icon;
            return (
              <Card
                key={lever.step}
                className="p-6 hover:border-teal-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-100">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-400">
                    Step {lever.step}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{lever.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{lever.description}</p>
              </Card>
            );
          })}

          {/* Pricing transparency card anchored to #pricing */}
          <Card className="p-6 bg-slate-900 text-white border-slate-800" >
            <div id="pricing" className="scroll-mt-24">
              <span className="inline-block rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-medium px-2.5 py-0.5 mb-4">
                Free Forever Tool
              </span>
              <h3 className="text-lg font-semibold">Pricing Transparency</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                TokenWise is free with no account required. All model token prices are stored in a
                centralized catalog with official provider source URLs and verification dates.
              </p>
              <p className="mt-3 text-xs text-slate-400">
                Committed-capacity discounts assume a flat 20% illustrative reduction off remaining
                list spend.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
