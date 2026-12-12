import { describe, expect, it } from 'vitest';
import { calculateEmi } from './emi';
import { parseNumber, toMonths, validateAmount, validateRate, validateTenure } from './validation';

const round2 = (value) => Math.round(value * 100) / 100;

describe('calculateEmi', () => {
  it('matches the standard formula for a typical home loan', () => {
    // 25,00,000 at 9.5% for 20 years, checked against a month by month
    // amortisation loop that ends at a zero balance.
    const result = calculateEmi({ principal: 2_500_000, annualRate: 9.5, months: 240 });
    expect(round2(result.emi)).toBe(23_303.28);
    expect(round2(result.totalPayment)).toBe(5_592_787.13);
    expect(round2(result.totalInterest)).toBe(3_092_787.13);
  });

  it('splits the principal evenly when the rate is zero', () => {
    const result = calculateEmi({ principal: 120_000, annualRate: 0, months: 12 });
    expect(result.emi).toBe(10_000);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(120_000);
  });

  it('reduces to one month of principal plus one month of interest', () => {
    // 24% a year is 2% a month, so a single instalment is 50,000 + 1,000.
    const result = calculateEmi({ principal: 50_000, annualRate: 24, months: 1 });
    expect(round2(result.emi)).toBe(51_000);
  });

  it('is monotonic in tenure: longer tenure means lower EMI, more interest', () => {
    const short = calculateEmi({ principal: 1_000_000, annualRate: 10, months: 60 });
    const long = calculateEmi({ principal: 1_000_000, annualRate: 10, months: 240 });
    expect(long.emi).toBeLessThan(short.emi);
    expect(long.totalInterest).toBeGreaterThan(short.totalInterest);
  });

  it('rejects inputs that cannot describe a loan', () => {
    expect(() => calculateEmi({ principal: 0, annualRate: 10, months: 12 })).toThrow();
    expect(() => calculateEmi({ principal: 100_000, annualRate: -1, months: 12 })).toThrow();
    expect(() => calculateEmi({ principal: 100_000, annualRate: 10, months: 0 })).toThrow();
    expect(() => calculateEmi({ principal: NaN, annualRate: 10, months: 12 })).toThrow();
  });
});

describe('parseNumber', () => {
  it('accepts the formats people actually type', () => {
    expect(parseNumber('25,00,000')).toBe(2_500_000);
    expect(parseNumber(' 2500000 ')).toBe(2_500_000);
    expect(parseNumber('₹2500000')).toBe(2_500_000);
    expect(parseNumber('9.5')).toBe(9.5);
  });

  it('rejects junk rather than guessing', () => {
    expect(parseNumber('')).toBeNaN();
    expect(parseNumber('abc')).toBeNaN();
    expect(parseNumber('-500')).toBeNaN();
    expect(parseNumber('1e5')).toBeNaN();
    expect(parseNumber('25,00,000.')).toBeNaN();
  });
});

describe('validation messages', () => {
  it('requires a value in every field', () => {
    expect(validateAmount('')).toBe('Enter the loan amount.');
    expect(validateRate(' ')).toBe('Enter the interest rate.');
    expect(validateTenure('', 'years')).toBe('Enter the loan tenure.');
  });

  it('enforces the supported ranges', () => {
    expect(validateAmount('5000')).toMatch(/at least/);
    expect(validateAmount('60000000')).toMatch(/up to/);
    expect(validateRate('55')).toMatch(/50%/);
    expect(validateRate('0')).toBeNull();
    expect(validateTenure('31', 'years')).toMatch(/30 years/);
    expect(validateTenure('361', 'months')).toMatch(/360 months/);
    expect(validateTenure('30', 'years')).toBeNull();
  });

  it('converts years to months', () => {
    expect(toMonths('5', 'years')).toBe(60);
    expect(toMonths('1.5', 'years')).toBe(18);
    expect(toMonths('18', 'months')).toBe(18);
  });
});
