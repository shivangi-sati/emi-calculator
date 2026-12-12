const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const plain = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

export const formatINR = (value) => inr.format(value);

export const formatNumberIN = (value) => plain.format(value);

export const formatPercent = (value) => `${Math.round(value)}%`;
