import { MessageSquareText, Calculator, Share2 } from 'lucide-react';

const steps = [
  {
    number: '1',
    title: 'Add your workloads',
    description:
      'Enter the details yourself or use optional AI to draft the rows. Review any inferred values before you continue.',
    icon: MessageSquareText,
  },
  {
    number: '2',
    title: 'Compare cost estimates',
    description:
      'The calculator uses your request and token counts with the model catalog. AI does not calculate the costs.',
    icon: Calculator,
  },
  {
    number: '3',
    title: 'Save a report',
    description:
      'Create a public report link to share with your team. Contact details are stored separately and do not appear on the report.',
    icon: Share2,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-white border-y border-slate-200/70 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-teal-600 uppercase tracking-wide">
            How It Works
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            From workload details to a cost estimate
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative flex flex-col items-start">
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-white font-semibold text-sm shadow-sm tabular-nums">
                    {step.number}
                  </span>
                  <Icon className="h-5 w-5 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
