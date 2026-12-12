import { useMemo, useState } from 'react';
import { calculateEmi } from '../lib/emi';
import { formatINR, formatNumberIN, formatPercent } from '../lib/format';
import {
  LIMITS,
  parseNumber,
  toMonths,
  validateAmount,
  validateRate,
  validateTenure,
} from '../lib/validation';

const DEFAULT_AMOUNT = '25,00,000';
const DEFAULT_RATE = '9.5';
const DEFAULT_TENURE = '20';
const DEFAULT_UNIT = 'years';

function Row({ id, label, hint, error, action, symbol, suffix, value, onChange, onBlur }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className="text-[11px] font-medium uppercase tracking-[0.09em] text-stone-500"
        >
          {label}
        </label>
        {action}
      </div>

      <div
        className={[
          'mt-2 flex items-baseline gap-1.5 border-b pb-2 transition-colors',
          error ? 'border-red-400' : 'border-stone-200 focus-within:border-stone-900',
        ].join(' ')}
      >
        {symbol && <span className="text-lg text-stone-400">{symbol}</span>}
        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-note`}
          className="w-full min-w-0 bg-transparent text-[1.35rem] font-medium tabular-nums text-stone-900 outline-none"
        />
        {suffix && <span className="whitespace-nowrap text-sm text-stone-400">{suffix}</span>}
      </div>

      <p
        id={`${id}-note`}
        role={error ? 'alert' : undefined}
        className={['mt-2 text-xs', error ? 'text-red-600' : 'text-stone-400'].join(' ')}
      >
        {error ?? hint}
      </p>
    </div>
  );
}

export function EmiCalculator() {
  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [tenure, setTenure] = useState(DEFAULT_TENURE);
  const [unit, setUnit] = useState(DEFAULT_UNIT);
  const [touched, setTouched] = useState({ amount: false, rate: false, tenure: false });

  const errors = {
    amount: validateAmount(amount),
    rate: validateRate(rate),
    tenure: validateTenure(tenure, unit),
  };
  const isValid = !errors.amount && !errors.rate && !errors.tenure;

  const result = useMemo(() => {
    if (!isValid) return null;
    return calculateEmi({
      principal: parseNumber(amount),
      annualRate: parseNumber(rate),
      months: toMonths(tenure, unit),
    });
  }, [amount, rate, tenure, unit, isValid]);

  const touch = (field) => setTouched((prev) => ({ ...prev, [field]: true }));
  const groupAmount = () => {
    touch('amount');
    const value = parseNumber(amount);
    if (Number.isFinite(value) && value > 0) setAmount(formatNumberIN(value));
  };

  const changeUnit = (next) => {
    if (next === unit) return;
    const value = parseNumber(tenure);
    if (Number.isFinite(value)) {
      setTenure(
        String(next === 'years' ? Math.round((value / 12) * 10) / 10 : Math.round(value * 12)),
      );
    }
    setUnit(next);
  };

  const shownError = (field) => (touched[field] ? errors[field] : null);
  const share =
    result && result.totalPayment > 0 ? (result.totalInterest / result.totalPayment) * 100 : 0;

  const unitToggle = (
    <div className="flex items-center gap-1.5 text-[11px]">
      {[
        ['years', 'Years'],
        ['months', 'Months'],
      ].map(([value, label], index) => (
        <span key={value} className="flex items-center gap-1.5">
          {index === 1 && <span className="text-stone-300">/</span>}
          <button
            type="button"
            aria-pressed={unit === value}
            onClick={() => changeUnit(value)}
            className={
              unit === value
                ? 'font-semibold text-stone-900'
                : 'text-stone-400 hover:text-stone-600'
            }
          >
            {label}
          </button>
        </span>
      ))}
    </div>
  );

  return (
    <form
      noValidate
      onSubmit={(event) => event.preventDefault()}
      className="rounded-2xl bg-white p-7 shadow-[0_1px_2px_rgba(28,25,23,0.04),0_16px_40px_-24px_rgba(28,25,23,0.25)] ring-1 ring-stone-900/5 sm:p-8"
    >
      <div className="space-y-7">
        <Row
          id="amount"
          label="Loan amount"
          symbol="₹"
          hint={`${formatINR(LIMITS.amount.min)} to ${formatINR(LIMITS.amount.max)}`}
          error={shownError('amount')}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          onBlur={groupAmount}
        />

        <Row
          id="rate"
          label="Interest rate"
          suffix="% p.a."
          hint="Fixed for the whole tenure"
          error={shownError('rate')}
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          onBlur={() => touch('rate')}
        />

        <Row
          id="tenure"
          label="Loan tenure"
          hint="Up to 30 years"
          error={shownError('tenure')}
          action={unitToggle}
          value={tenure}
          onChange={(event) => setTenure(event.target.value)}
          onBlur={() => touch('tenure')}
        />
      </div>

      <div className="mt-8 border-t border-stone-100 pt-7">
        <p className="text-[11px] font-medium uppercase tracking-[0.09em] text-stone-500">
          Monthly EMI
        </p>
        <div className="mt-2 flex items-baseline gap-2">
          <p
            aria-live="polite"
            className="text-[2.85rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-stone-900"
          >
            {result ? formatINR(result.emi) : '—'}
          </p>
          <span className="text-sm text-stone-400">/ month</span>
        </div>
        <p className="mt-2.5 text-sm text-stone-500">
          {result
            ? `${toMonths(tenure, unit)} months at ${parseNumber(rate)}% p.a.`
            : 'Enter valid values to see your EMI'}
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-6">
          <div>
            <dt className="text-xs text-stone-500">Total interest</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums text-stone-900">
              {result ? formatINR(result.totalInterest) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-stone-500">Total payment</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums text-stone-900">
              {result ? formatINR(result.totalPayment) : '—'}
            </dd>
          </div>
        </dl>

        <div aria-hidden="true" className="mt-6 flex h-1.5 overflow-hidden rounded-full bg-stone-100">
          <span
            className="bg-stone-800 transition-[width] duration-300"
            style={{ width: `${100 - share}%` }}
          />
          <span
            className="bg-amber-400 transition-[width] duration-300"
            style={{ width: `${share}%` }}
          />
        </div>
        <p className="mt-2.5 text-xs text-stone-400">
          {result
            ? `${formatPercent(share)} of what you repay is interest`
            : 'Principal and interest split will appear here'}
        </p>
      </div>
    </form>
  );
}
