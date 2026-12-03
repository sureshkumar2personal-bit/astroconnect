import BarChart from '../../../components/charts/BarChart.jsx';
import { formatNumber } from '../../../components/charts/chartUtils.js';
import { money } from '../../UserProfile/components/ui.jsx';
import { compactRupees } from './walletActivity.js';

export const tone = (name) => `var(--fin-${name})`;
export const total = (rows, value) => rows.reduce((sum, row) => sum + (value(row) ?? 0), 0);

export function FinanceKpis({ cards }) {
  return <div className="kpis" role="region" aria-label="Summary">
    {cards.map(([label, value, detail, color]) => (
      <div className={`kpi ${color ? `k-${color}` : ''}`} key={label}>
        <span className="kl"><i />{label}</span>
        <span className="kv">{value}</span>
        {detail && <span className="ks">{detail}</span>}
      </div>
    ))}
  </div>;
}

export function FinanceCard({ title, description, actions, children, className = '' }) {
  return <section className={`card finance-analytics-card ${className}`}>
    <div className="ch"><div><h3>{title}</h3>{description && <p className="cs">{description}</p>}</div>{actions}</div>
    {children}
  </section>;
}

export function chartBuckets(rows, series, { period = 'monthly', count = 12, date = (row) => row.at, labelOptions } = {}) {
  const now = new Date();
  const start = (d) => {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (period === 'weekly') day.setDate(day.getDate() - (day.getDay() + 6) % 7);
    if (period === 'monthly') day.setDate(1);
    if (period === 'yearly') day.setMonth(0, 1);
    return day;
  };
  const current = start(now);
  const buckets = new Map();
  const options = period === 'yearly' ? { year: 'numeric' } : period === 'monthly' ? { month: 'short' } : { day: 'numeric', month: 'short' };
  const format = new Intl.DateTimeFormat('en-IN', labelOptions ?? options);
  const full = new Intl.DateTimeFormat('en-IN', period === 'monthly' ? { month: 'long', year: 'numeric' } : period === 'yearly' ? options : { dateStyle: 'medium' });
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const d = new Date(current);
    if (period === 'yearly') d.setFullYear(d.getFullYear() - offset);
    else if (period === 'monthly') d.setMonth(d.getMonth() - offset);
    else d.setDate(d.getDate() - offset * (period === 'weekly' ? 7 : 1));
    buckets.set(+d, { label: format.format(d), fullLabel: full.format(d), values: Object.fromEntries(series.map(({ key }) => [key, 0])) });
  }
  for (const row of rows) {
    const at = date(row);
    if (!at || at > +now) continue;
    const bucket = buckets.get(+start(new Date(at)));
    if (!bucket) continue;
    for (const { key, value } of series) bucket.values[key] += value(row) ?? 0;
  }
  return [...buckets.values()];
}

export const seriesOf = (label, color, value) => ({ key: label, label, color: tone(color), value });

export function Trend({ title, description, rows, series, date, period, count, currency = true, stacked = false, height = 220, labelInterval }) {
  const data = chartBuckets(rows, series, { date, period, count });
  return <FinanceCard title={title} description={description}>
    <TrendChart title={title} data={data} series={series} currency={currency} stacked={stacked} height={height} labelInterval={labelInterval} />
  </FinanceCard>;
}

export function TrendChart({ data, series, currency = true, stacked = false, title, height = 220, totalLabel, labelInterval }) {
  return <>
    {series.length > 1 && <div className="wallets-legend">{series.map(({ key, label, color }) => (
      <span key={key}><i style={{ background: color }} />{label}</span>
    ))}</div>}
    <BarChart data={data} series={series} height={height} stacked={stacked} totalLabel={totalLabel} labelInterval={labelInterval} ariaLabel={title}
      integer={!currency} formatValue={currency ? money : formatNumber}
      formatTick={currency ? (value) => compactRupees.format(value) : formatNumber} />
  </>;
}

export function Breakdown({ title, description, rows, currency = true, note, className }) {
  const format = currency ? money : formatNumber;
  const scale = Math.max(1, ...rows.map(({ value }) => Math.abs(value)));
  return <FinanceCard title={title} description={description} className={className}>
    {rows.length ? <div className="fin-flow">{rows.map(({ id, label, value, displayValue, detail, color = 'gold', url }) => {
      const Row = url ? 'a' : 'div';
      return <Row className={url ? 'fin-fr finance-breakdown-link' : 'fin-fr'} href={url} key={id ?? label}>
        <span className="fin-fr__label">{label}{detail && <small className="finance-breakdown-detail">{detail}</small>}</span>
        <span className="fin-fr__val">{displayValue ?? format(value)}</span>
        <div className="fin-fr__bar"><i style={{ width: `${Math.abs(value) / scale * 100}%`, background: tone(color) }} /></div>
      </Row>;
    })}</div> : <p className="cs">No matching records.</p>}
    {note && <p className="cs finance-breakdown-note">{note}</p>}
  </FinanceCard>;
}

export function groupAmounts(rows, key, value) {
  const groups = new Map();
  for (const row of rows) {
    const label = key(row);
    groups.set(label, (groups.get(label) ?? 0) + (value(row) ?? 0));
  }
  return [...groups].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}
