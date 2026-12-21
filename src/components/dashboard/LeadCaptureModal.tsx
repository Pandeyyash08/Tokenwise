'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X, Loader2, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CopyReportLinkButton } from '@/components/dashboard/CopyReportLinkButton';
import type { WorkloadLine } from '@/types';

interface LeadCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  workloads: WorkloadLine[];
  monthlySavings: number;
}

export function LeadCaptureModal({
  isOpen,
  onClose,
  workloads,
  monthlySavings,
}: LeadCaptureModalProps) {
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [spendBand, setSpendBand] = useState('2k_10k');
  const [wantPriceAlerts, setWantPriceAlerts] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportUrl, setReportUrl] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Save sanitized public report
      const reportRes = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workloads }),
      });
      const reportData = await reportRes.json();
      if (!reportRes.ok) {
        throw new Error(reportData.error || 'Could not save report.');
      }

      // 2. Save private lead & trigger Resend email
      const leadRes = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: reportData.reportId,
          email,
          companyName,
          jobRole,
          spendBand,
          wantPriceAlerts,
        }),
      });
      const leadData = await leadRes.json();
      if (!leadRes.ok) {
        throw new Error(leadData.error || 'Could not save email.');
      }

      setReportUrl(reportData.reportUrl);
      setEmailSent(Boolean(leadData.emailSent));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/50 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {reportUrl ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold">
              <CheckCircle2 className="h-5 w-5" />
              Report saved
            </div>
            <p className="text-sm text-slate-600">
              {emailSent
                ? 'We emailed the report link to your inbox.'
                : 'Email delivery is unavailable right now. You can still open or copy the report link.'}
            </p>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs break-all text-slate-700 font-mono">
              {reportUrl}
            </div>
            <CopyReportLinkButton url={reportUrl} className="w-full" />
            <div className="flex gap-2">
              <Link href={reportUrl} className="flex-1">
                <Button className="w-full">
                  Open Public Report
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
              <Button variant="secondary" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h2 id="save-modal-title" className="text-xl font-bold text-slate-900">
              {monthlySavings < 50 ? 'Save this estimate' : 'Save and email this estimate'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Your contact details are stored separately and do not appear on the public report.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="lead-email">
                  Work email *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className={`${inputClass} focus-visible:ring-2 focus-visible:ring-teal-600/30`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="lead-company">
                    Company (optional)
                  </label>
                  <input
                    id="lead-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Inc."
                    className={`${inputClass} focus-visible:ring-2 focus-visible:ring-teal-600/30`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="lead-role">
                    Role (optional)
                  </label>
                  <input
                    id="lead-role"
                    type="text"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    placeholder="CTO / Eng Lead"
                    className={`${inputClass} focus-visible:ring-2 focus-visible:ring-teal-600/30`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="lead-spend">
                  Monthly LLM spend (optional)
                </label>
                <select
                  id="lead-spend"
                  value={spendBand}
                  onChange={(e) => setSpendBand(e.target.value)}
                  className={`${inputClass} focus-visible:ring-2 focus-visible:ring-teal-600/30 tabular-nums`}
                >
                  <option value="under_500">Under $500 / mo</option>
                  <option value="500_2k">$500 – $2,000 / mo</option>
                  <option value="2k_10k">$2,000 – $10,000 / mo</option>
                  <option value="10k_50k">$10,000 – $50,000 / mo</option>
                  <option value="over_50k">Over $50,000 / mo</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={wantPriceAlerts}
                  onChange={(e) => setWantPriceAlerts(e.target.checked)}
                  className="accent-teal-700 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40"
                />
                I’m interested in price updates for this model mix
              </label>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving report…
                  </>
                ) : (
                  'Save report'
                )}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
