import { affectsBalance } from '../../../data/walletIndex.js';

export const WALLET_SERIES = [
  { key: 'credits', label: 'Credits', color: 'var(--fin-ok)' },
  { key: 'debits', label: 'Debits', color: 'var(--fin-gold)' },
];
export const compactRupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1,
});
const dayLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' });
const fullDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });

export function walletActivity(rows, monthly, include = affectsBalance) {
  const today = new Date();
  const count = monthly ? 12 : 7;
  const buckets = new Map();
  const bucketDate = (date) => new Date(
    date.getFullYear(), date.getMonth(), monthly ? 1 : date.getDate(),
  );

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const start = monthly
      ? new Date(today.getFullYear(), today.getMonth() - offset, 1)
      : new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    buckets.set(start.getTime(), {
      label: (monthly ? monthLabel : dayLabel).format(start),
      fullLabel: monthly
        ? start.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
        : fullDate.format(start),
      values: { credits: 0, debits: 0 },
    });
  }

  for (const row of rows) {
    if (!include(row) || row.at > today.getTime()) continue;
    const bucket = buckets.get(bucketDate(new Date(row.at)).getTime());
    if (!bucket) continue;
    bucket.values.credits += row.credit ?? 0;
    bucket.values.debits += row.debit ?? 0;
  }
  return [...buckets.values()];
}

