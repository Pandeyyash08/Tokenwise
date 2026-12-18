import { NextRequest, NextResponse } from 'next/server';
import { leadCaptureSchema } from '@/lib/validation/schemas';
import { checkRateLimit } from '@/lib/security/rateLimit';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { sendReportEmail } from '@/lib/email/resend';

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'local';

    const rate = checkRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Please wait ${rate.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = leadCaptureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid lead details.' },
        { status: 400 }
      );
    }

    const { reportId, email, companyName, jobRole, spendBand, wantPriceAlerts } = parsed.data;
    const supabase = getSupabaseAdmin();

    // Verify report exists and grab savings figures for the email
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('id, total_monthly_savings, total_annual_savings')
      .eq('id', reportId)
      .single();

    if (reportError || !report) {
      return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
    }

    // Store private lead record (never exposed on public /report/[id])
    const { error: insertError } = await supabase.from('leads').insert({
      report_id: reportId,
      email,
      company_name: companyName || null,
      job_role: jobRole || null,
      spend_band: spendBand || null,
      want_price_alerts: Boolean(wantPriceAlerts),
    });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
    const reportUrl = `${baseUrl}/report/${reportId}`;

    const emailResult = await sendReportEmail({
      to: email,
      reportUrl,
      monthlySavings: Number(report.total_monthly_savings),
      annualSavings: Number(report.total_annual_savings),
    });

    return NextResponse.json(
      {
        saved: true,
        reportUrl,
        emailSent: emailResult.sent,
        emailNote: emailResult.sent ? undefined : emailResult.reason,
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save your email.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
