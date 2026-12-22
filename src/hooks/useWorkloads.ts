'use client';

import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import type { WorkloadLine } from '@/types';
import highTrafficWorkloads from '@/data/highTrafficWorkloads.json';

const STORAGE_KEY = 'tokenwise_workloads_v1';

const DEFAULT_WORKLOAD: WorkloadLine = {
  ...highTrafficWorkloads[0],
  id: 'high-traffic-default',
} as WorkloadLine;

export function useWorkloads() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>([DEFAULT_WORKLOAD]);
  const [hydrated, setHydrated] = useState(false);

  // Saved draft ek baar load karo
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
        // Kharab saved data ho to default use karo
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  // Draft load hone ke baad har change browser me save karo
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // Storage quota full ho to app chalti rehni chahiye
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
