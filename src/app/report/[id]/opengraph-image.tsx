import { ImageResponse } from 'next/og';
import { getSupabaseAdmin } from '@/lib/supabase/server';

// This is a server component, so we can use the nodejs runtime
//export const runtime = 'nodejs';
export const alt = 'TokenWise LLM Cost Optimization Report';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function formatMoney(n: number): string {
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let monthlySavings = 0;
  let annualSavings = 0;
  let savingsPct = 0;
  let currentMonthly = 0;
  let found = false;

  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from('reports')
      .select(
        'total_current_monthly, total_monthly_savings, total_annual_savings, savings_percentage'
      )
      .eq('id', id)
      .single();

    if (data) {
      found = true;
      currentMonthly = Number(data.total_current_monthly);
      monthlySavings = Number(data.total_monthly_savings);
      annualSavings = Number(data.total_annual_savings);
      savingsPct = Number(data.savings_percentage);
    }
  } catch {
    // Fallback to generic TokenWise card if DB is unreachable
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '64px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top brand bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: '#0d9488',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px',
                fontWeight: 700,
              }}
            >
              ⚡
            </div>
            <div style={{ fontSize: '34px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              TokenWise
            </div>
          </div>
          <div
            style={{
              fontSize: '20px',
              color: '#5eead4',
              backgroundColor: 'rgba(13, 148, 136, 0.2)',
              padding: '10px 20px',
              borderRadius: '999px',
              border: '1px solid rgba(94, 234, 212, 0.3)',
            }}
          >
            LLM Cost Optimization Report
          </div>
        </div>

        {/* Center savings hero */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {found ? (
            <>
              <div style={{ fontSize: '28px', color: '#94a3b8' }}>
                Projected Monthly Savings ({savingsPct.toFixed(1)}% off {formatMoney(currentMonthly)}/mo)
              </div>
              <div
                style={{
                  fontSize: '96px',
                  fontWeight: 800,
                  color: '#34d399',
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                }}
              >
                {formatMoney(monthlySavings)}/mo
              </div>
              <div style={{ fontSize: '36px', color: '#e2e8f0', marginTop: '8px' }}>
                {formatMoney(annualSavings)} saved per year
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '72px', fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }}>
                Stop Overpaying for AI APIs.
              </div>
              <div style={{ fontSize: '30px', color: '#94a3b8' }}>
                Deterministic cost optimization across 6 LLM providers.
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '22px',
            color: '#64748b',
            borderTop: '1px solid #1e293b',
            paddingTop: '24px',
          }}
        >
          <span>Sequential math · Zero double-counting</span>
          <span>Report ID: {id}</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
