import { useMemo, useState } from 'react';
import LineChart from '../../components/charts/LineChart.jsx';
import PieChart from '../../components/charts/PieChart.jsx';
import { formatNumber as number } from '../../components/charts/chartUtils.js';
import { COMMISSION_RULES, loadRevenueData } from '../../data/revenueData.js';
import { href } from '../../router/useHashRoute.js';
import { ErrorState, LoadingState } from '../Services/components/ServiceBits.jsx';
import { dt, money } from '../UserProfile/components/ui.jsx';
import { chartBuckets, FinanceCard, FinanceKpis, groupAmounts, seriesOf, tone, total, TrendChart } from './components/FinanceAnalytics.jsx';
import { compactRupees } from './components/walletActivity.js';
import { transactionTime, useLoaded } from './components/FinanceBits.jsx';
import { isCollected, isServicePayment, openPayout } from './components/FinancePageAnalytics.jsx';
import './FinanceDesign.css';

const PERIODS = [
  ['daily', 'Daily', 30, 'Last 30 days'],
  ['weekly', 'Weekly', 12, 'Last 12 weeks'],
  ['monthly', 'Monthly', 12, 'Last 12 months'],
  ['yearly', 'Yearly', 5, 'Last 5 calendar years'],
];
const SERVICE_RANGES = [
  ['30d', '30 days', 'last 30 days'],
  ['12m', '12 months', 'last 12 months'],
  ['all', 'All time', 'all time'],
];
const SERVICE_LEGEND = [
  ['Text Question', 'Text Questions', 'gold'],
  ['Appointment', 'Appointments', 'ok'],
  ['Instant Call', 'Instant Calls', 'info'],
  ['Instant Chat', 'Instant Chats', 'plum'],
  ['Subscription', 'Subscriptions', 'warn'],
];
const REVENUE_SERIES = [seriesOf('Net revenue', 'gold', (row) => row.net)];

function recentFinanceEvents(payments, refunds, astro, now) {
  const latest = (rows, limit, date = (row) => row.at) => rows
    .filter((row) => date(row) && date(row) <= now)
    .sort((a, b) => date(b) - date(a))
    .slice(0, limit);
  const successful = latest(payments.filter((row) => row.status === 'Success'), 6);
  const failed = latest(payments.filter((row) => row.status === 'Failed'), 3);
  const earnings = latest(astro.earnings.filter((row) => row.net != null && row.rate != null), 2, (row) => row.completedAt);
  const paid = latest(astro.payouts.filter((row) => row.status === 'Paid'), 2, (row) => row.paidAt);
  return [
    ...successful.map((row) => ({
      id: row.id, label: 'Payment successful', detail: [row.id, row.userName, row.astroName, row.serviceType].filter(Boolean).join(' · '),
      amount: row.debit, sign: '+', at: row.at, path: '/finance/payment-transactions', color: 'ok',
    })),
    ...failed.map((row) => ({
      id: row.id, label: 'Payment failed', detail: [row.id, row.userName, row.serviceType].filter(Boolean).join(' · '),
      amount: row.debit, at: row.at, path: '/finance/payment-transactions', color: 'bad',
    })),
    ...latest(refunds, 3).map((row) => ({
      id: row.refundId ?? row.id, label: 'Refund credited', detail: [row.refundId ?? row.id, row.userName, row.refundReason].filter(Boolean).join(' · '),
      amount: row.credit, sign: '+', at: row.at, path: '/finance/refunds', color: 'plum',
    })),
    ...earnings.map((row) => ({
      id: row.id, ref: row.astroId, label: 'Astrologer earning recorded',
      detail: `${row.astroName} · ${row.serviceType} · net after ${Math.round(row.rate * 100)}% commission`,
      amount: row.net, at: row.completedAt, path: '/finance/astrologer-earnings', color: 'ok',
    })),
    ...latest(astro.settlements.filter((row) => row.status === 'Released'), 2).map((row) => ({
      id: row.id, label: 'Settlement released', detail: `${row.id} · ${row.astroName}`,
      amount: row.net, sign: '+', at: row.at, path: '/finance/settlements', color: 'ok',
    })),
    ...latest(astro.payouts.filter(openPayout), 2, (row) => row.requestedAt).map((row) => ({
      id: row.id, label: 'Payout requested', detail: `${row.id} · ${row.astroName} · ${row.method} · ${row.status}`,
      amount: row.amount, at: row.requestedAt, path: '/finance/payouts', color: 'info',
    })),
    ...paid.map((row) => ({
      id: row.id, label: 'Payout completed', detail: [row.id, row.astroName, row.reference || row.method].filter(Boolean).join(' · '),
      amount: row.amount, sign: '−', at: row.paidAt, path: '/finance/payouts', color: 'info',
    })),
  ].sort((a, b) => b.at - a.at).slice(0, 14);
}

function buildSummary({ wallet, astro, services }) {
  const today = new Date().setHours(0, 0, 0, 0);
  const now = Date.now();
  const payments = wallet.rows.filter(isServicePayment);
  const collected = payments.filter(isCollected);
  const refunds = wallet.rows.filter((row) => row.category === 'Refund' && isCollected(row));
  const open = astro.payouts.filter(openPayout);
  const late = open.filter((row) => row.targetAt < now);
  const gross = total(collected, (row) => row.debit);
  const refunded = total(refunds, (row) => row.credit);
  const commission = total(astro.earnings, (row) => row.commission);
  const net = gross - refunded;
  const awaiting = astro.earnings.filter((row) => row.status === 'Awaiting release');
  const next = awaiting.map((row) => row.releaseAt).filter(Boolean).sort((a, b) => a - b)[0];
  const nextRun = awaiting.filter((row) => row.releaseAt === next);
  const nextRunDate = next ? new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short',
  }).format(next) : null;
  const nextRunAstrologers = new Set(nextRun.map((row) => row.astroId)).size;
  const pendingRates = COMMISSION_RULES.filter((rule) => rule.rate === null && !rule.free);
  const countStatus = (status) => payments.filter((row) => row.status === status).length;
  const failedToday = payments.filter((row) => row.status === 'Failed' && row.at >= today).length;

  const activity = recentFinanceEvents(payments, refunds, astro, now);

  return {
    services,
    activity,
    asOf: now,
    cards: [
      ['Net platform revenue', money(net), 'Collected payments less wallet refunds', 'ok'],
      ["Today's collections", money(total(collected.filter((row) => row.at >= today), (row) => row.debit)), 'Before refunds', 'ok'],
      ['Total payments', number(payments.length), 'Service payment attempts'],
      ['Successful payments', number(collected.length), 'Includes payments later refunded', 'ok'],
      ['Pending payments', number(countStatus('Pending')), '', 'warn'],
      ['Failed payments', number(countStatus('Failed')), '', 'bad'],
      ['Total refunds', money(refunded), `${number(refunds.length)} wallet credits`, 'plum'],
      ['Pending refund requests', '—', 'Request status unavailable in wallet records', 'warn'],
      ['Total commission', money(commission), 'Confirmed rates', ''],
      ['Open payouts', money(total(open, (row) => row.amount)), `${number(open.length)} pending or processing`, 'info'],
    ],
    attention: [
      {
        label: 'Refund requests awaiting review',
        detail: 'Review queue and oldest request age are unavailable',
        value: '—',
        path: '/finance/refunds',
      },
      {
        label: 'Payouts beyond 3 working days',
        detail: 'Processing target under AD-125',
        value: number(late.length),
        path: '/finance/payouts',
        urgent: late.length > 0,
      },
      {
        label: nextRunDate ? `Next settlement run · ${nextRunDate}` : 'Next settlement run',
        detail: nextRunDate ? `${number(nextRunAstrologers)} astrologers · awaiting Super Admin approval` : 'No earnings scheduled for release',
        value: nextRunDate ? money(total(nextRun, (row) => row.net)) : '—',
        path: '/finance/settlements',
      },
      {
        label: 'Failed payments today',
        detail: 'No funds collected or wallet balances changed',
        value: number(failedToday),
        path: '/finance/payments',
      },
      {
        label: 'Services without a decided commission rate',
        detail: `${pendingRates.map((rule) => rule.service).join(', ')} (PP-09)`,
        value: number(pendingRates.length),
        path: '/finance/commission',
      },
    ],
  };
}

function FinancialDistribution({ services, payouts, rangeDescription }) {
  const gross = total(services, (row) => Math.round(row.gross * 100));
  const refunded = total(services, (row) => Math.round(row.refunded * 100));
  const net = gross - refunded;
  let commission = 0;
  let earnings = 0;
  for (const row of services) {
    if (row.commission == null || row.astroNet == null) continue;
    const platformShare = Math.round(row.commission * 100);
    const astrologerShare = Math.round(row.astroNet * 100);
    // Include recorded allocations only when they reconcile to this payment.
    if (platformShare + astrologerShare > Math.round(row.gross * 100) - Math.round(row.refunded * 100)) continue;
    commission += platformShare;
    earnings += astrologerShare;
  }
  const parts = [
    ['Platform commission', commission, 'gold-d'],
    ['Astrologer net earnings', earnings, 'ok'],
    ['Revenue not yet split', net - commission - earnings, 'gold'],
  ];
  const paid = total(payouts, (row) => Math.round(row.amount * 100));
  const width = (value, base) => `${base > 0 ? Math.max(0, Math.min(100, value / base * 100)) : 0}%`;
  const display = (value) => money(value / 100);
  const percent = (value) => net > 0 ? `${(value / net * 100).toFixed(1)}%` : '—';

  return (
    <FinanceCard title="Financial distribution" description={`How the money splits, ${rangeDescription}. Each rupee is counted once.`}>
      <dl className="fin-flow financial-distribution">
        <div className="fin-fr">
          <dt className="fin-fr__label">Gross service revenue collected</dt>
          <dd className="fin-fr__val">{display(gross)}</dd>
          <dd className="fin-fr__bar" aria-hidden="true"><i style={{ width: width(gross, gross), background: tone('gold') }} /></dd>
        </div>
        <div className="fin-fr">
          <dt className="fin-fr__label">− Refunded to user wallets</dt>
          <dd className="fin-fr__val" style={{ color: tone('plum') }}>{refunded ? '−' : ''}{display(refunded)}</dd>
          <dd className="fin-fr__bar" aria-hidden="true"><i style={{ width: width(refunded, gross), background: tone('plum') }} /></dd>
        </div>
        <div className="fin-fr fin-fr--eq">
          <dt className="fin-fr__label"><strong>= Net service revenue</strong></dt>
          <dd className="fin-fr__val">{display(net)}</dd>
        </div>
      </dl>
      <div className="fin-fr__bar" aria-hidden="true">
        {parts.map(([label, value, color]) => <i key={label} style={{ width: width(value, net), background: tone(color) }} />)}
      </div>
      <ul className="financial-distribution-legend">
        {parts.map(([label, value, color]) => (
          <li key={label}>
            <i style={{ background: tone(color) }} />
            <span>{label}</span><strong>{display(value)}</strong><span>{percent(value)}</span>
          </li>
        ))}
      </ul>
      <dl className="fin-flow financial-distribution">
        <div className="fin-fr fin-fr--eq">
          <dt className="fin-fr__label">Payouts paid to astrologers</dt>
          <dd className="fin-fr__val">{display(paid)}</dd>
        </div>
      </dl>
      <p className="cs finance-breakdown-note">Payouts transfer previously earned funds and are shown separately from revenue.</p>
    </FinanceCard>
  );
}

export default function FinanceOverviewPage() {
  const state = useLoaded(loadRevenueData);
  const [period, setPeriod] = useState('daily');
  const [range, setRange] = useState('12m');
  const summary = useMemo(() => state.data && buildSummary(state.data), [state.data]);
  const [, , bucketCount, periodDescription] = PERIODS.find(([key]) => key === period);

  const rangeDescription = SERVICE_RANGES.find(([key]) => key === range)[2];
  const { rangedServices, paidPayouts } = useMemo(() => {
    if (!state.data) return { rangedServices: [], paidPayouts: [] };
    const now = new Date();
    const start = range === '30d'
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)
      : new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const inPeriod = (at) => at && at <= +now && (range === 'all' || at >= +start);
    return {
      rangedServices: state.data.services.filter((row) => inPeriod(row.at)),
      paidPayouts: state.data.astro.payouts.filter((row) => row.status === 'Paid' && inPeriod(row.paidAt)),
    };
  }, [state.data, range]);
  const serviceDistribution = useMemo(() => {
    const amounts = new Map(groupAmounts(rangedServices, (row) => row.type, (row) => row.net)
      .map(({ label, value }) => [label, value]));
    const services = SERVICE_LEGEND.map(([type, label, color]) => ({ label, color: tone(color), value: amounts.get(type) ?? 0 }));
    const known = new Set(SERVICE_LEGEND.map(([type]) => type));
    for (const [label, value] of amounts) {
      if (!known.has(label)) services.push({ label, value, color: tone('ink3') });
    }
    if (!amounts.has('Live Session')) {
      services.push({ label: 'Live Sessions', value: 0, color: tone('ink3'), displayValue: 'Free' });
    }
    return services.filter((row) => row.value >= 0);
  }, [rangedServices]);
  const trend = summary ? chartBuckets(summary.services, REVENUE_SERIES, { period, count: bucketCount }) : [];

  return <div className="fin-page">
    <header className="ph"><div><h1>Finance overview</h1></div></header>
    {state.status === 'loading' && <LoadingState label="Loading finance overview" />}
    {state.status === 'error' && <ErrorState message={state.message} />}
    {summary && <>
      <FinanceKpis cards={summary.cards} />
      <FinanceCard className="finance-overview-trend" title="Revenue analytics" description={`Service payments less linked refunds, by payment date. ${periodDescription}.`}
        actions={<div className="wallet-activity__period" role="group" aria-label="Revenue period">
          {PERIODS.map(([key, label]) => <button type="button" key={key} aria-pressed={period === key} onClick={() => setPeriod(key)}>{label}</button>)}
        </div>}>
        <strong className="finance-trend-total">{money(total(trend, (bucket) => bucket.values['Net revenue']))}</strong>
        {period === 'daily' ? <LineChart
          ariaLabel="Net service revenue" seriesLabel="Net revenue" color={REVENUE_SERIES[0].color} height={260}
          data={trend.map((bucket) => ({ ...bucket, value: bucket.values['Net revenue'] }))}
          formatValue={money} formatTick={(value) => compactRupees.format(value)}
        /> : <TrendChart key={period} title="Net service revenue" data={trend} series={REVENUE_SERIES} height={260} />}
      </FinanceCard>
      <div className="g g2">
        <FinanceCard title="Revenue by service" className="finance-status-donut"
          description={`Net service revenue, ${rangeDescription}`}
          actions={<div className="wallet-activity__period" role="group" aria-label="Revenue by service range">
            {SERVICE_RANGES.map(([key, label]) => (
              <button type="button" key={key} aria-pressed={range === key} onClick={() => setRange(key)}>{label}</button>
            ))}
          </div>}>
          <PieChart key={range} data={serviceDistribution} ariaLabel="Net revenue by service"
            formatValue={money} formatCenter={(value) => compactRupees.format(value)} centerLabel="net revenue"
            diameter={170} innerRatio={0.66} surface={tone('panel')} percentageDigits={1} />
        </FinanceCard>
        <FinancialDistribution services={rangedServices} payouts={paidPayouts} rangeDescription={rangeDescription} />
      </div>
      <div className="g g21">
        <FinanceCard title="Recent financial activity" description="Latest events across payments, refunds, earnings and payouts">
          <ul className="wallets-recent">
            {summary.activity.map((row) => <li key={`${row.path}-${row.id}`}>
              <a href={href(row.path, row.ref ?? row.id)}>
                <i style={{ background: tone(row.color) }} />
                <span><b>{row.label}</b><small>{row.detail}</small></span>
                <span>
                  <b style={{ color: tone(row.color) }}>{row.sign}{money(row.amount)}</b>
                  <small><time dateTime={new Date(row.at).toISOString()} title={dt(row.at)}>{transactionTime(row.at, summary.asOf)}</time></small>
                </span>
              </a>
            </li>)}
          </ul>
        </FinanceCard>
        <FinanceCard title="Needs attention">
          <ul className="finance-attention">
            {summary.attention.map(({ label, detail, value, path, urgent }) => (
              <li key={path}>
                <a href={href(path)}>
                  <span>{label}<small>{detail}</small></span>
                  <b className={urgent ? 'is-urgent' : undefined}>{value}</b>
                </a>
              </li>
            ))}
          </ul>
        </FinanceCard>
      </div>
    </>}
  </div>;
}
