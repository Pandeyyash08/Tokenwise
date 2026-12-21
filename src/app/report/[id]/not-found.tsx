import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';

export default function ReportNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center shadow-sm">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            We couldn’t find that report
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            The link may be incorrect, or the report may no longer be available. You can start a
            new estimate with your own workload details.
          </p>
          <Link href="/analyzer" className="mt-6 inline-flex">
            <Button>
              Start a new estimate
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
