'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, ArrowRight, AlertCircle } from 'lucide-react';
import { workloadLineSchema } from '@/lib/validation/schemas';
import { Button } from '@/components/ui/Button';
import { WorkloadRow } from './WorkloadRow';
import type { WorkloadLine } from '@/types';

const PRESETS: { label: string; workload: WorkloadLine }[] = [
  {
    label: 'Support Chatbot',
    workload: {
      id: 'preset-support-chatbot',
      label: 'Support Chatbot',
      provider: 'openai',
      modelId: 'openai-gpt-4.1',
      monthlyRequests: 45_000,
      avgInputTokens: 1_100,
      avgOutputTokens: 220,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixPct: 55,
      batchablePct: 0,
    },
  },
  {
    label: 'Nightly Ticket Summaries',
    workload: {
      id: 'preset-nightly-summaries',
      label: 'Nightly Ticket Summaries',
      provider: 'google',
      modelId: 'google-gemini-flash',
      monthlyRequests: 180_000,
      avgInputTokens: 900,
      avgOutputTokens: 180,
      taskType: 'summarization',
      qualityRequirement: 'cheapest',
      repeatedPrefixPct: 10,
      batchablePct: 85,
    },
  },
  {
    label: 'Code Review Agent',
    workload: {
      id: 'preset-code-review-agent',
      label: 'Code Review Agent',
      provider: 'anthropic',
      modelId: 'anthropic-claude-sonnet',
      monthlyRequests: 8_000,
      avgInputTokens: 6_000,
      avgOutputTokens: 1_200,
      taskType: 'code',
      qualityRequirement: 'good_enough',
      repeatedPrefixPct: 35,
      batchablePct: 10,
    },
  },
];

interface WorkloadFormProps {
  workloads: WorkloadLine[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, patch: Partial<WorkloadLine>) => void;
  onLoadPreset: (workloads: WorkloadLine[]) => void;
}

export function WorkloadForm({
  workloads,
  onAdd,
  onRemove,
  onUpdate,
  onLoadPreset,
}: WorkloadFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = () => {
    setError(null);
    for (let i = 0; i < workloads.length; i++) {
      const check = workloadLineSchema.safeParse(workloads[i]);
      if (!check.success) {
        const firstIssue = check.error.issues[0];
        setError(
          `Workload ${i + 1} (${workloads[i].label || 'Untitled'}): ${firstIssue.path.join('.')} — ${firstIssue.message}`
        );
        return;
      }
    }
    router.push('/results');
  };

  return (
    <div className="space-y-4">
      <section
        aria-label="Example workloads"
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-sm font-semibold text-slate-900">Start with an example</h2>
          <p className="text-xs text-slate-500">Choosing one replaces your current draft.</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => onLoadPreset([preset.workload])}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </section>

      {workloads.map((w, idx) => (
        <WorkloadRow
          key={w.id}
          workload={w}
          index={idx}
          canRemove={workloads.length > 1}
          onUpdate={onUpdate}
          onRemove={onRemove}
        />
      ))}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onAdd}>
          <Plus className="h-4 w-4" />
          Add another workload
        </Button>

        <Button size="lg" type="button" onClick={handleAnalyze}>
          Calculate estimate
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
