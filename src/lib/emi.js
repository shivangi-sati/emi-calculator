// Reducing-balance EMI: P * r * (1 + r)^n / ((1 + r)^n - 1),
// where r is the monthly rate and n the number of months.
export function calculateEmi({ principal, annualRate, months }) {
  if (!Number.isFinite(principal) || !Number.isFinite(annualRate) || !Number.isFinite(months)) {
    throw new Error('inputs must be finite numbers');
  }
  if (principal <= 0 || months <= 0 || annualRate < 0) {
    throw new Error('amount and tenure must be positive, rate cannot be negative');
  }

  const monthlyRate = annualRate / 1200;
  let emi;

  if (monthlyRate === 0) {
    // No-interest loan: the EMI is just the principal spread over the months.
    emi = principal / months;
  } else {
    const growth = Math.pow(1 + monthlyRate, months);
    emi = (principal * monthlyRate * growth) / (growth - 1);
  }

  const totalPayment = emi * months;

  return {
    emi,
    totalInterest: totalPayment - principal,
    totalPayment,
  };
}
