import Link from 'next/link';
import { Zap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-600 text-white">
            <Zap className="h-3.5 w-3.5" />
          </span>
          <span className="font-semibold text-slate-900">TokenWise</span>
          <span className="text-slate-400">·</span>
          <span>Built as a free LLM cost analysis tool for Meterline.</span>
        </div>

        <div className="flex items-center gap-6 text-sm text-slate-500">
          <Link href="/analyzer" className="hover:text-slate-900 transition-colors">
            Analyzer
          </Link>
          <Link href="/#features" className="hover:text-slate-900 transition-colors">
            Methodology
          </Link>
          <Link href="/#faq" className="hover:text-slate-900 transition-colors">
            FAQ
          </Link>
        </div>
      </div>
    </footer>
  );
}
