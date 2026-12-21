import { TrendingDown, DollarSign, Calendar, Percent } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { PortfolioResult } from '@/types';

interface KpiCardsProps {
  portfolio: PortfolioResult;
}

function fmt(n: number): string {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function KpiCards({ portfolio }: KpiCardsProps) {
  const items = [
    {
      label: 'Current Monthly Spend',
      value: fmt(portfolio.totalCurrentMonthly),
      sub: 'Baseline list pricing',
      icon: DollarSign,
      highlight: false,
    },
    {
      label: 'Optimized Monthly Spend',
      value: fmt(portfolio.totalOptimizedMonthly),
      sub: 'After all 5 sequential levers',
      icon: TrendingDown,
      highlight: false,
    },
    {
      label: 'Monthly Savings',
      value: fmt(portfolio.totalMonthlySavings),
      sub: `${portfolio.savingsPercentage.toFixed(1)}% reduction`,
      icon: Percent,
      highlight: true,
    },
    {
      label: 'Annual Savings',
      value: fmt(portfolio.totalAnnualSavings),
      sub: 'Projected 12-month impact',
      icon: Calendar,
      highlight: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.label}
            className={`p-5 ${
              item.highlight
                ? 'border-teal-200 bg-gradient-to-br from-teal-50/70 to-emerald-50/40'
                : 'bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-600">{item.label}</span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  item.highlight
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div
              className={`text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
                item.highlight ? 'text-teal-900' : 'text-slate-900'
              }`}
            >
              {item.value}
            </div>
            <p className="text-xs text-slate-600 mt-1 tabular-nums">{item.sub}</p>
          </Card>
        );
      })}
    </div>
  );
}
