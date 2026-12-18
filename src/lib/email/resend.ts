import { Resend } from 'resend';

interface SendReportEmailArgs {
  to: string;
  reportUrl: string;
  monthlySavings: number;
  annualSavings: number;
}

export async function sendReportEmail({
  to,
  reportUrl,
  monthlySavings,
  annualSavings,
}: SendReportEmailArgs) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

  if (!apiKey) {
    // Do not fail the whole lead save if Resend isn't configured yet in local dev
    return { sent: false, reason: 'RESEND_API_KEY is not configured.' };
  }

  const resend = new Resend(apiKey);
  const formattedMonthly = monthlySavings.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedAnnual = annualSavings.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const { error } = await resend.emails.send({
    from: `TokenWise <${from}>`,
    to,
    subject: `Your TokenWise LLM Cost Report ($${formattedMonthly}/mo potential savings)`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #0f172a; max-width: 560px; margin: 0 auto; padding: 24px;">
        <h2 style="margin-bottom: 8px;">Your TokenWise Report is Ready</h2>
        <p style="color: #475569; line-height: 1.6;">
          Here is your saved LLM cost optimization report. Based on your workloads, we identified
          <strong>$${formattedMonthly}/month</strong> (<strong>$${formattedAnnual}/year</strong>) in potential savings.
        </p>
        <p style="margin: 24px 0;">
          <a href="${reportUrl}" style="background-color: #0d9488; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
            View Your Shareable Report
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b;">
          Public report link: <a href="${reportUrl}" style="color: #0d9488;">${reportUrl}</a><br/>
          Your email address and company name are kept private and are never shown on the public report URL.
        </p>
      </div>
    `,
  });

  if (error) {
    return { sent: false, reason: error.message };
  }

  return { sent: true };
}
