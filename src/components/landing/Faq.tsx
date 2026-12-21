'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'Is my data stored?',
    a: 'Draft workloads stay in your browser. If you save a report, its workload details and estimate are available on a public link. Contact details submitted with a report are stored separately and are not displayed on that report.',
  },
  {
    q: 'How accurate is this?',
    a: 'The calculator uses your request and token counts with rates in the model catalog; an LLM does not calculate costs. Catalog rates and some discounts are illustrative, and your inputs are estimates. Check current provider pricing and test any model changes with your own workloads.',
  },
  {
    q: 'Which LLM providers are supported?',
    a: 'The catalog includes models from OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq-hosted Llama. Model availability and prices can change.',
  },
  {
    q: 'Do I have to use the AI plain-English intake?',
    a: 'No. AI intake can draft workload rows from a description, but you can enter and edit every value manually.',
  },
  {
    q: 'Are the savings guaranteed?',
    a: 'No. They are estimates based on the inputs and catalog assumptions, not a promise of savings on your bill. Confirm current rates, eligibility, and quality before changing production workloads.',
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 bg-slate-50 scroll-mt-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold text-teal-600 uppercase tracking-wide">FAQ</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">
            Common questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between px-5 py-4 text-left font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
