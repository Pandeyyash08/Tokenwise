import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { SavingsWaterfallChart } from '@/components/charts/SavingsWaterfallChart';
import { WorkloadBreakdown } from '@/components/dashboard/WorkloadBreakdown';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import type { PortfolioResult } from '@/types';

//export const dynamic = 'force-dynamic';
export const instant = false;

interface ReportRow {
  id: string;
  created_at: string;
  total_current_monthly: number;
  total_optimized_monthly: number;
  total_monthly_savings: number;
  total_annual_savings: number;
  savings_percentage: number;
  results_json: PortfolioResult;
}

async function fetchPublicReport(id: string): Promise<ReportRow | null> {
  try {
    const supabase = getSupabaseAdmin();
    // Explicitly select ONLY public columns — never touch leads, emails, or company names
    const { data, error } = await supabase
      .from('reports')
      .select(
        'id, created_at, total_current_monthly, total_optimized_monthly, total_monthly_savings, total_annual_savings, savings_percentage, results_json'
      )
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return data as ReportRow;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await fetchPublicReport(id);

  if (!report) {
    return {
      title: 'Report Not Found — TokenWise',
    };
  }

  const monthly = Number(report.total_monthly_savings).toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });
  const annual = Number(report.total_annual_savings).toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });
  const pct = Number(report.savings_percentage).toFixed(1);

  const title = `Save $${monthly}/mo (${pct}%) on LLM APIs — TokenWise Report`;
  const description = `Deterministic LLM cost optimization report showing $${annual}/year in potential savings across model selection, caching, batching, routing, and committed capacity.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await fetchPublicReport(id);

  if (!report) {
    notFound();
  }

  const portfolio = report.results_json;
  const createdDate = new Date(report.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800 mb-3">
              <ShieldCheck className="h-3.5 w-3.5" />
              Public Shareable Report · No personal info included
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              LLM Cost Optimization Report
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Report ID: <span className="font-mono text-slate-700">{report.id}</span> · Generated{' '}
              {createdDate}
            </p>
          </div>

          <Link href="/analyzer">
            <Button size="lg">
              Analyze Your Own Stack
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <KpiCards portfolio={portfolio} />
        <SavingsWaterfallChart levers={portfolio.totalLevers} />
        <WorkloadBreakdown results={portfolio.workloads} />

        {/* Bottom viral growth loop CTA */}
        <div className="rounded-2xl bg-slate-900 text-white p-8 text-center">
          <h2 className="text-2xl font-bold">How much could your team save?</h2>
          <p className="mt-2 text-sm text-slate-300 max-w-lg mx-auto">
            Run a free, deterministic cost analysis across OpenAI, Anthropic, Gemini, Mistral,
            DeepSeek, and Groq in under 2 minutes. No login required.
          </p>
          <div className="mt-6">
            <Link href="/analyzer">
              <Button
                size="lg"
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold"
              >
                Analyze My AI Costs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
