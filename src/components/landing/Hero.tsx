import Link from 'next/link';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const productFacts = [
  { value: '6', label: 'providers in the catalog' },
  { value: '5', label: 'optimization scenarios' },
  { value: '0', label: 'LLM calls for cost math' },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-50 pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-slate-200/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <Badge variant="teal" className="mb-6">
          Free · No login required · Deterministic math
        </Badge>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
          Get a clearer view of your LLM costs.
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Enter your workloads or describe them in plain English. Compare estimated costs across
          models and common optimization options. The math is deterministic; the assumptions are
          yours to review.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Link href="/analyzer" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto">
              Analyze My AI Costs
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <a href="#how-it-works" className="w-full sm:w-auto">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              <PlayCircle className="h-4 w-4 text-teal-600" />
              See How It Works
            </Button>
          </a>
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {productFacts.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm"
            >
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
