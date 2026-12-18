'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'Is my data stored?',
    a: 'Your draft workload stays in your browser’s localStorage until you choose to save a report. Saved reports store only workload configurations and calculated costs on a public link. If you submit your email or company name, that information is stored privately and never shown on the public report URL.',
  },
  {
    q: 'How accurate is this?',
    a: 'All financial math runs deterministically in TypeScript using our centralized model pricing catalog — no LLM ever calculates dollars. Token counts you provide are estimates, and the committed-capacity lever uses a clearly labelled 20% illustrative discount. For exact billing, always validate against a sample of your real production traffic.',
  },
  {
    q: 'Which LLM providers are supported?',
    a: 'TokenWise supports flagship, mid-tier, and small models across six providers: OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq-hosted Llama models.',
  },
  {
    q: 'Do I have to use the AI plain-English intake?',
    a: 'No. The AI intake only helps translate plain-English descriptions into structured workload rows for you to review and confirm. If it fails or you prefer manual control, the form works completely on its own.',
  },
  {
    q: 'What happens if my setup is already cost-efficient?',
    a: 'We never invent savings. If your projected savings are under $50/month, TokenWise tells you plainly that your current setup is already efficient and lets you opt in to price-drop notifications.',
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
                  className="w-full flex items-center justify-between px-5 py-4 text-left font-medium text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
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
