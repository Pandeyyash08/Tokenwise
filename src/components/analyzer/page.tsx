// 'use client';

// import { Navbar } from '@/components/layout/Navbar';
// import { Footer } from '@/components/layout/Footer';
// import { PlainEnglishIntake } from '@/components/analyzer/PlainEnglishIntake';
// import { WorkloadForm } from '@/components/analyzer/WorkloadForm';
// import { useWorkloads } from '@/hooks/useWorkloads';

// export default function AnalyzerPage() {
//   const {
//     workloads,
//     hydrated,
//     addWorkload,
//     removeWorkload,
//     updateWorkload,
//     replaceAllWorkloads,
//   } = useWorkloads();

//   return (
//     <div className="min-h-screen flex flex-col bg-slate-50">
//       <Navbar />
//       <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
//         <div className="mb-8">
//           <p className="text-sm font-semibold text-teal-600 uppercase tracking-wide">
//             Workload Analyzer
//           </p>
//           <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
//             Enter your current LLM usage
//           </h1>
//           <p className="mt-2 text-slate-600 max-w-2xl">
//             Paste a plain-English description below to auto-fill, or enter one row per workload
//             manually. Your draft saves automatically in your browser.
//           </p>
//         </div>

//         <PlainEnglishIntake onExtract={replaceAllWorkloads} />

//         {!hydrated ? (
//           <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
//             Loading your saved workloads…
//           </div>
//         ) : (
//           <WorkloadForm
//             workloads={workloads}
//             onAdd={addWorkload}
//             onRemove={removeWorkload}
//             onUpdate={updateWorkload}
//           />
//         )}
//       </main>
//       <Footer />
//     </div>
//   );
// }
