'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { SavingsWaterfallChart } from '@/components/charts/SavingsWaterfallChart';
import { SavingsCta } from '@/components/dashboard/SavingsCta';
import { WorkloadBreakdown } from '@/components/dashboard/WorkloadBreakdown';
import { ReferenceScenarios } from '@/components/dashboard/ReferenceScenarios';
import { LeadCaptureModal } from '@/components/dashboard/LeadCaptureModal';
import { useWorkloads } from '@/hooks/useWorkloads';
import { calculatePortfolio } from '@/lib/calculations/costEngine';

export default function ResultsPage() {
  const { workloads, hydrated } = useWorkloads();
  const [modalOpen, setModalOpen] = useState(false);

  const portfolio = useMemo(() => calculatePortfolio(workloads), [workloads]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/analyzer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800 mb-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Edit workloads
            </Link>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Your cost estimate
            </h1>
            <p className="mt-1 text-slate-600">
              Estimate across <span className="tabular-nums">{workloads.length}</span>{' '}
              {workloads.length === 1 ? 'workload' : 'workloads'}.
            </p>
          </div>
        </div>

        {!hydrated ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading your saved draft…
          </div>
        ) : workloads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center">
            <h2 className="text-xl font-semibold text-slate-900">No workloads to estimate yet</h2>
            <p className="mt-2 text-sm text-slate-600">
              Add a workload or choose an example to see a cost estimate.
            </p>
            <Link href="/analyzer" className="mt-5 inline-flex">
              <Button>Go to the analyzer</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700">
              <span className="font-semibold text-slate-900">How these numbers work:</span>{' '}
              The estimate uses fixed calculations with catalog rates and the request and token
              counts you entered. AI can suggest input values, but it does not guess or calculate
              costs. Some rates and discounts are illustrative; confirm current provider pricing.
            </div>
            <KpiCards portfolio={portfolio} />
            <SavingsWaterfallChart levers={portfolio.totalLevers} />
            <SavingsCta
              monthlySavings={portfolio.totalMonthlySavings}
              onSaveClick={() => setModalOpen(true)}
            />
            <WorkloadBreakdown results={portfolio.workloads} />
          </>
        )}
        {hydrated && <ReferenceScenarios />}
      </main>
      <Footer />

      <LeadCaptureModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        workloads={workloads}
        monthlySavings={portfolio.totalMonthlySavings}
      />
    </div>
  );
}
