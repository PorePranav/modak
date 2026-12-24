const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  trailingZeroDisplay: 'stripIfInteger',
});

export function formatAmount(amount: string | number): string {
  return currency.format(Number(amount));
}
