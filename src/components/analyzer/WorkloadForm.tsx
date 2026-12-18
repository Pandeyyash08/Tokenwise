'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, ArrowRight, AlertCircle } from 'lucide-react';
import { workloadLineSchema } from '@/lib/validation/schemas';
import { Button } from '@/components/ui/Button';
import { WorkloadRow } from './WorkloadRow';
import type { WorkloadLine } from '@/types';

interface WorkloadFormProps {
  workloads: WorkloadLine[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, patch: Partial<WorkloadLine>) => void;
}

export function WorkloadForm({
  workloads,
  onAdd,
  onRemove,
  onUpdate,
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
          Add Another Workload
        </Button>

        <Button size="lg" type="button" onClick={handleAnalyze}>
          Calculate My Savings
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
