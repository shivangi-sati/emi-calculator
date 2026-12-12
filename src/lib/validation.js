import { formatINR } from './format';

export const LIMITS = {
  amount: { min: 10_000, max: 50_000_000 },
  rate: { min: 0, max: 50 },
  tenureMonths: { min: 1, max: 360 },
};

// Accepts "25,00,000", " 2500000 ", "₹2500000", "9.5". Anything else is NaN,
// so callers only have one error path to handle.
export function parseNumber(raw) {
  const cleaned = raw.replace(/[,\s₹]/g, '');
  if (!/^\d*\.?\d+$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

export function toMonths(raw, unit) {
  const value = parseNumber(raw);
  return unit === 'years' ? Math.round(value * 12) : Math.round(value);
}

export function validateAmount(raw) {
  if (raw.trim() === '') return 'Enter the loan amount.';
  const value = parseNumber(raw);
  if (Number.isNaN(value)) return 'Enter a number, for example 25,00,000.';
  if (value < LIMITS.amount.min) return `Enter at least ${formatINR(LIMITS.amount.min)}.`;
  if (value > LIMITS.amount.max) return `We support amounts up to ${formatINR(LIMITS.amount.max)}.`;
  return null;
}

export function validateRate(raw) {
  if (raw.trim() === '') return 'Enter the interest rate.';
  const value = parseNumber(raw);
  if (Number.isNaN(value)) return 'Enter a number, for example 9.5.';
  if (value < LIMITS.rate.min) return "Interest rate can't be negative.";
  if (value > LIMITS.rate.max) return 'Enter a rate of 50% or less.';
  return null;
}

export function validateTenure(raw, unit) {
  if (raw.trim() === '') return 'Enter the loan tenure.';
  const value = parseNumber(raw);
  if (Number.isNaN(value)) return 'Enter a number, for example 5.';

  const months = toMonths(raw, unit);
  if (months < LIMITS.tenureMonths.min) return 'Tenure must be at least 1 month.';
  if (months > LIMITS.tenureMonths.max) {
    return unit === 'years' ? 'Tenure can be up to 30 years.' : 'Tenure can be up to 360 months.';
  }
  return null;
}
