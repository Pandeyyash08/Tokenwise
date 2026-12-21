'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import type { LeverBreakdown } from '@/types';

interface SavingsWaterfallChartProps {
  levers: LeverBreakdown;
}

export function SavingsWaterfallChart({ levers }: SavingsWaterfallChartProps) {
  const data = [
    { name: 'Downgrade', value: levers.downgrade, color: '#0d9488' },
    { name: 'Caching', value: levers.caching, color: '#14b8a6' },
    { name: 'Batch', value: levers.batch, color: '#10b981' },
    { name: 'Routing', value: levers.routing, color: '#059669' },
    { name: 'Committed (20%)', value: levers.committedCapacity, color: '#0f172a' },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Estimated monthly savings by lever
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Applied in sequence to avoid counting the same spend twice. The committed-capacity lever
          assumes a flat 20% discount on the remaining eligible spend.
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#475569', fontSize: 12, fontVariant: 'tabular-nums' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#475569', fontSize: 12, fontVariant: 'tabular-nums' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              formatter={(value) => [
                `$${Number(value).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`,
                'Monthly Savings',
              ]}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                fontSize: '13px',
                fontVariantNumeric: 'tabular-nums',
              }}
            />
            <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={64}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
