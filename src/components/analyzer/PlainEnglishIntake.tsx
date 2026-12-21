'use client';

import { useState } from 'react';
import { Sparkles, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { WorkloadLine } from '@/types';

interface PlainEnglishIntakeProps {
  onExtract: (workloads: WorkloadLine[]) => void;
}

const EXAMPLE_PROMPT =
  'We use GPT models for 40,000 customer support chats monthly with a long system prompt. We also summarize 200,000 support tickets every night.';

export function PlainEnglishIntake({ onExtract }: PlainEnglishIntakeProps) {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setQuestions([]);

    if (description.trim().length < 10) {
      setError('Please describe your workload in at least 10 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI intake failed. Please use the manual form below.');
      }

      if (Array.isArray(data.workloads) && data.workloads.length > 0) {
        onExtract(data.workloads);
        setQuestions(Array.isArray(data.clarificationQuestions) ? data.clarificationQuestions : []);
        setSuccessMsg(
          `Extracted ${data.workloads.length} workload(s). Please review and confirm any fields marked with * or "AI-inferred" below before calculating.`
        );
      } else {
        throw new Error('No workloads could be extracted. Please enter them manually below.');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'AI intake is unavailable. Please use the manual form below.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6 mb-8 border-teal-200/80 bg-gradient-to-br from-teal-50/40 to-white">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            Optional AI Intake
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
            Describe your AI usage in plain English
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Gemini can draft workload rows for you to review. The calculator, not AI, does the cost
            math.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDescription(EXAMPLE_PROMPT)}
          className="rounded text-xs font-medium text-teal-800 underline underline-offset-2 hover:text-teal-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40 shrink-0 cursor-pointer"
        >
          Try example
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={EXAMPLE_PROMPT}
          aria-label="Describe your LLM workloads in plain English"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-600 tabular-nums">{description.length} / 2000 characters</span>
          <Button type="submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Extracting workloads…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Extract Structured Workloads
              </>
            )}
          </Button>
        </div>
      </form>

      {loading && (
        <p role="status" className="mt-3 text-sm text-slate-600">
          This can take a few seconds. You can still add or edit workloads below.
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-sm text-slate-800">
          <div className="flex items-start gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-teal-700" />
            <span>{successMsg}</span>
          </div>
          {questions.length > 0 && (
            <ul className="mt-2 ml-6 list-disc text-xs text-slate-700 space-y-1">
              {questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Card>
  );
}
