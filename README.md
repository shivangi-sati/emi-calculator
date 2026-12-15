# Loan EMI Calculator

React + Tailwind app that takes a loan amount, annual interest rate and tenure, then shows the monthly EMI, total interest and total payment.

Live demo: https://emi-calculator-chkj.vercel.app/

## Run

```bash
npm install
npm run dev
npm test
npm run build
```

## EMI formula

```
EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
r   = annual rate / 12 / 100
n   = tenure in months
```

At 0% interest the formula divides by zero, so EMI is simply `P / n`. Values are kept unrounded and rounded only for display, so the three outputs agree. Total interest is `(EMI * n) - P`.

The 25,00,000 at 9.5% over 20 years case is checked against a month-by-month amortisation loop that ends at a zero balance.

## Validation

- Amount: ₹10,000 to ₹5,00,00,000
- Rate: 0 to 50% per year, decimals allowed
- Tenure: 1 to 360 months (or 1 to 30 years)

Input accepts commas and the ₹ sign. Errors show after a field is left. Invalid input shows a dash instead of a stale result.

## Files

- `src/components/EmiCalculator.jsx` — form and result display
- `src/lib/emi.js` — EMI formula
- `src/lib/validation.js` — parsing and validation
- `src/lib/format.js` — Indian number and currency formatting
- `src/lib/emi.test.js` — unit tests

## Notes

The formula and validation live outside React so they can be tested directly. Currency uses `Intl` with `en-IN`, so amounts read `25,00,000`. The calculator assumes a fixed rate, monthly compounding and no fees or prepayment, so the figures are indicative.
