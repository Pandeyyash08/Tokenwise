import { ArrowRight, CheckCircle2, Bell } from 'lucide-react';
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
            <span className="inline-block rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-medium px-2.5 py-0.5 mb-2">
              High-Impact Savings Detected
            </span>
            <h3 className="text-xl sm:text-2xl font-bold">
              Capture ${monthlySavings.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo with Meterline
            </h3>
            <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
              Your workloads qualify for significant savings through smart routing and committed-use
              capacity. Save your report or book a walkthrough to unlock the full discount.
            </p>
          </div>
          <Button
            size="lg"
            onClick={onSaveClick}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold shrink-0"
          >
            Save Report &amp; Talk to Meterline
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
                Your current setup is already efficient
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-xl">
                Projected savings are under $50/month, so we won&apos;t invent savings that
                aren&apos;t there. Leave your email if you&apos;d like to be notified when providers
                drop prices for your stack.
              </p>
            </div>
          </div>
          <Button variant="secondary" onClick={onSaveClick} className="shrink-0">
            <Bell className="h-4 w-4" />
            Notify Me of Price Drops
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
            Save &amp; share this cost report
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Generate a clean public link to share with your team. Your email and company name stay
            private.
          </p>
        </div>
        <Button onClick={onSaveClick} className="shrink-0">
          Save &amp; Get Shareable Link
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
