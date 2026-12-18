'use client';

import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import type { WorkloadLine } from '@/types';

const STORAGE_KEY = 'tokenwise_workloads_v1';

const DEFAULT_WORKLOAD: WorkloadLine = {
  id: 'default-1',
  label: 'Customer Support Chat',
  provider: 'openai',
  modelId: 'openai-gpt-4.1',
  monthlyRequests: 50_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 350,
  taskType: 'chat',
  qualityRequirement: 'good_enough',
  repeatedPrefixPct: 40,
  batchablePct: 0,
};

export function useWorkloads() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>([DEFAULT_WORKLOAD]);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage once on mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setWorkloads(parsed);
          }
        }
      } catch {
        // Ignore corrupt localStorage and keep default
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  // Persist to localStorage on every change after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // Ignore storage quota errors
    }
  }, [workloads, hydrated]);

  const addWorkload = () => {
    setWorkloads((prev) => [
      ...prev,
      {
        ...DEFAULT_WORKLOAD,
        id: nanoid(8),
        label: `Workload ${prev.length + 1}`,
      },
    ]);
  };

  const removeWorkload = (id: string) => {
    setWorkloads((prev) => (prev.length > 1 ? prev.filter((w) => w.id !== id) : prev));
  };

  const updateWorkload = (id: string, patch: Partial<WorkloadLine>) => {
    setWorkloads((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...patch } : w))
    );
  };

  const replaceAllWorkloads = (next: WorkloadLine[]) => {
    if (next.length > 0) {
      setWorkloads(next);
    }
  };

  return {
    workloads,
    hydrated,
    addWorkload,
    removeWorkload,
    updateWorkload,
    replaceAllWorkloads,
  };
}
