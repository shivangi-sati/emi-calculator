import { EmiCalculator } from './components/EmiCalculator';

export default function App() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f4f1] px-4 py-12 text-stone-900 antialiased">
      <main className="w-full max-w-lg">
        <div className="mb-5 px-1">
          <h1 className="text-lg font-semibold tracking-tight">Loan EMI calculator</h1>
          <p className="mt-1 text-sm text-stone-500">
            Your monthly repayment, and what it costs you over the term.
          </p>
        </div>

        <EmiCalculator />

        <p className="mt-5 px-1 text-xs leading-relaxed text-stone-400">
          Estimates only. Your lender’s schedule may differ because of rounding and fees.
        </p>
      </main>
    </div>
  );
}
