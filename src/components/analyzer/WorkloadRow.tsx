'use client';

import { Trash2 } from 'lucide-react';
import { PROVIDERS, getModelsByProvider } from '@/lib/pricing/models';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { ProviderId, QualityRequirement, TaskType, WorkloadLine } from '@/types';

interface WorkloadRowProps {
  workload: WorkloadLine;
  index: number;
  canRemove: boolean;
  onUpdate: (id: string, patch: Partial<WorkloadLine>) => void;
  onRemove: (id: string) => void;
}

const TASK_OPTIONS: { value: TaskType; label: string }[] = [
  { value: 'chat', label: 'Chat' },
  { value: 'classification', label: 'Classification / Extraction' },
  { value: 'summarization', label: 'Summarization' },
  { value: 'code', label: 'Code generation' },
  { value: 'rag', label: 'RAG / Q&A' },
  { value: 'agentic', label: 'Agentic / Multi-step' },
];

const QUALITY_OPTIONS: { value: QualityRequirement; label: string }[] = [
  { value: 'frontier', label: 'Must stay frontier' },
  { value: 'good_enough', label: 'Good enough is fine' },
  { value: 'cheapest', label: 'Cheapest that works' },
];

export function WorkloadRow({
  workload,
  index,
  canRemove,
  onUpdate,
  onRemove,
}: WorkloadRowProps) {
  const modelsForProvider = getModelsByProvider(workload.provider);

  const handleProviderChange = (provider: ProviderId) => {
    const models = getModelsByProvider(provider);
    onUpdate(workload.id, {
      provider,
      modelId: models[0]?.id ?? workload.modelId,
    });
  };

  const isInferred = (field: string) => workload.inferredFields?.includes(field) ?? false;

  const labelClass = 'block text-xs font-medium text-slate-700 mb-1';
  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30';

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-600">
            {index + 1}
          </span>
          <input
            type="text"
            value={workload.label}
            onChange={(e) => onUpdate(workload.id, { label: e.target.value })}
            placeholder="Workload name (e.g. Support bot)"
            aria-label={`Workload ${index + 1} name`}
            className="font-semibold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus-visible:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 px-1 py-0.5 text-sm sm:text-base w-full max-w-xs"
          />
          {workload.inferredFields && workload.inferredFields.length > 0 && (
            <Badge variant="amber">AI-inferred — review</Badge>
          )}
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(workload.id)}
            aria-label={`Remove workload ${index + 1}`}
            className="inline-flex items-center gap-1 rounded px-1 py-1 text-xs font-medium text-slate-600 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Provider */}
        <div>
          <label className={labelClass} htmlFor={`provider-${workload.id}`}>
            Provider {isInferred('provider') && <span className="text-amber-600">*</span>}
          </label>
          <select
            id={`provider-${workload.id}`}
            value={workload.provider}
            onChange={(e) => handleProviderChange(e.target.value as ProviderId)}
            className={inputClass}
          >
            {PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div>
          <label className={labelClass} htmlFor={`model-${workload.id}`}>
            Model {isInferred('modelId') && <span className="text-amber-600">*</span>}
          </label>
          <select
            id={`model-${workload.id}`}
            value={workload.modelId}
            onChange={(e) => onUpdate(workload.id, { modelId: e.target.value })}
            className={inputClass}
          >
            {modelsForProvider.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {/* Task Type */}
        <div>
          <label className={labelClass} htmlFor={`task-${workload.id}`}>
            Task type {isInferred('taskType') && <span className="text-amber-600">*</span>}
          </label>
          <select
            id={`task-${workload.id}`}
            value={workload.taskType}
            onChange={(e) => onUpdate(workload.id, { taskType: e.target.value as TaskType })}
            className={inputClass}
          >
            {TASK_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Quality Requirement */}
        <div>
          <label className={labelClass} htmlFor={`quality-${workload.id}`}>
            Quality requirement{' '}
            {isInferred('qualityRequirement') && <span className="text-amber-600">*</span>}
          </label>
          <select
            id={`quality-${workload.id}`}
            value={workload.qualityRequirement}
            onChange={(e) =>
              onUpdate(workload.id, { qualityRequirement: e.target.value as QualityRequirement })
            }
            className={inputClass}
          >
            {QUALITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Monthly Requests */}
        <div>
          <label className={labelClass} htmlFor={`req-${workload.id}`}>
            Monthly requests {isInferred('monthlyRequests') && <span className="text-amber-600">*</span>}
          </label>
          <input
            id={`req-${workload.id}`}
            type="number"
            min={1}
            value={workload.monthlyRequests || ''}
            onChange={(e) =>
              onUpdate(workload.id, { monthlyRequests: Math.max(0, Number(e.target.value)) })
            }
            className={`${inputClass} tabular-nums`}
          />
        </div>

        {/* Avg Input Tokens */}
        <div>
          <label className={labelClass} htmlFor={`in-${workload.id}`}>
            Avg input tokens / req{' '}
            {isInferred('avgInputTokens') && <span className="text-amber-600">*</span>}
          </label>
          <input
            id={`in-${workload.id}`}
            type="number"
            min={1}
            value={workload.avgInputTokens || ''}
            onChange={(e) =>
              onUpdate(workload.id, { avgInputTokens: Math.max(0, Number(e.target.value)) })
            }
            className={`${inputClass} tabular-nums`}
          />
        </div>

        {/* Avg Output Tokens */}
        <div>
          <label className={labelClass} htmlFor={`out-${workload.id}`}>
            Avg output tokens / req{' '}
            {isInferred('avgOutputTokens') && <span className="text-amber-600">*</span>}
          </label>
          <input
            id={`out-${workload.id}`}
            type="number"
            min={1}
            value={workload.avgOutputTokens || ''}
            onChange={(e) =>
              onUpdate(workload.id, { avgOutputTokens: Math.max(0, Number(e.target.value)) })
            }
            className={`${inputClass} tabular-nums`}
          />
        </div>

        {/* Repeated Prefix % */}
        <div className="flex flex-col">
          <label className={labelClass} htmlFor={`prefix-${workload.id}`}>
            Repeated prefix % (<span className="tabular-nums">{workload.repeatedPrefixPct}%</span>)
          </label>
          <input
            id={`prefix-${workload.id}`}
            type="range"
            min={0}
            max={100}
            value={workload.repeatedPrefixPct}
            onChange={(e) =>
              onUpdate(workload.id, { repeatedPrefixPct: Number(e.target.value) })
            }
            className="w-full accent-teal-700 mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40"
          />
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            How much of each input repeats, like a shared system prompt. Set 0 if unsure.
          </p>
        </div>
      </div>

      {/* Batchable % */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,1fr)] items-center gap-2 sm:gap-5">
        <div>
          <label className="block text-xs font-medium text-slate-700" htmlFor={`batch-${workload.id}`}>
            Can wait up to 24h (batchable):{' '}
            <span className="text-teal-800 font-semibold tabular-nums">{workload.batchablePct}%</span>
          </label>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Include only requests that can wait for an asynchronous result.
          </p>
        </div>
        <input
          id={`batch-${workload.id}`}
          type="range"
          min={0}
          max={100}
          value={workload.batchablePct}
          onChange={(e) =>
            onUpdate(workload.id, { batchablePct: Number(e.target.value) })
          }
          className="w-full accent-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/40"
        />
      </div>
    </Card>
  );
}
