import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { workloadLineSchema } from '@/lib/validation/schemas';
import { calculatePortfolio } from '@/lib/calculations/costEngine';
import { getSupabaseAdmin } from '@/lib/supabase/server';

const createReportSchema = z.object({
  workloads: z.array(workloadLineSchema).min(1).max(20),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = createReportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid workload payload.' },
        { status: 400 }
      );
    }

    // Recompute deterministically on the server so stored reports cannot be tampered with
    const portfolio = calculatePortfolio(parsed.data.workloads);
    const reportId = `tw_${nanoid(10)}`;

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('reports').insert({
      id: reportId,
      total_current_monthly: portfolio.totalCurrentMonthly,
      total_optimized_monthly: portfolio.totalOptimizedMonthly,
      total_monthly_savings: portfolio.totalMonthlySavings,
      total_annual_savings: portfolio.totalAnnualSavings,
      savings_percentage: portfolio.savingsPercentage,
      workloads_json: parsed.data.workloads,
      results_json: portfolio,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
    return NextResponse.json(
      {
        reportId,
        reportUrl: `${baseUrl}/report/${reportId}`,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save report.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
