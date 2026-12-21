import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface SavingsCtaProps {
  monthlySavings: number;
  onSaveClick?: () => void;
}

export function SavingsCta({ monthlySavings, onSaveClick }: SavingsCtaProps) {
  if (monthlySavings > 1000) {
    return (
      <Card className="p-6 sm:p-7 bg-slate-900 text-white border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <span className="inline-block rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-medium px-2.5 py-0.5 mb-2">
              Potential savings estimate
            </span>
            <h3 className="text-xl sm:text-2xl font-bold tabular-nums">
              About ${monthlySavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo in this estimate
            </h3>
            <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
              Review the model choices and assumptions before changing production workloads.
            </p>
          </div>
          <Button
            size="lg"
            onClick={onSaveClick}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold shrink-0"
          >
            Save this estimate
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    );
  }

  if (monthlySavings < 50) {
    return (
      <Card className="p-6 border-slate-200 bg-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                The estimated savings are modest
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-xl">
                This estimate is under $50/month. Check your inputs and current provider rates
                before deciding whether a change is worthwhile.
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={onSaveClick} className="shrink-0">
            <ArrowRight className="h-4 w-4" />
            Save this estimate
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 border-teal-200 bg-teal-50/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Save and share this estimate
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Create a public report link for your team. Contact details are not shown on the report.
          </p>
        </div>
        <Button onClick={onSaveClick} className="shrink-0">
          Save report
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
