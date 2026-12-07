import { useMemo } from 'react';
import { href } from '../../../router/useHashRoute.js';
import LineChart from '../../../components/charts/LineChart.jsx';
import PieChart from '../../../components/charts/PieChart.jsx';
import { formatNumber as number } from '../../../components/charts/chartUtils.js';
import { COMMISSION_RULES } from '../../../data/revenueData.js';
import { DataTable, d, money } from '../../UserProfile/components/ui.jsx';
import { firstEarningPaymentDate } from './FinanceBits.jsx';
import { compactRupees } from './walletActivity.js';
import { Breakdown, chartBuckets, FinanceCard, FinanceKpis, groupAmounts, seriesOf, tone, total, Trend, TrendChart } from './FinanceAnalytics.jsx';

export const paymentStatus = [
  ['Success', 'ok'], ['Refunded', 'plum'], ['Pending', 'warn'], ['Failed', 'bad'], ['Reversed', 'info'],
];
export const payoutStatus = [['Paid', 'ok'], ['Processing', 'info'], ['Pending', 'warn'], ['Failed', 'bad']];
export const isServicePayment = (row) => row.category === 'Wallet Payment' || row.category === 'Direct Payment';
export const isCollected = (row) => row.status === 'Success' || row.status === 'Refunded';
export const openPayout = (row) => row.status === 'Pending' || row.status === 'Processing';
const count = (rows, test) => rows.filter(test).length;
const todayStart = () => new Date().setHours(0, 0, 0, 0);
const statusGroups = (rows, statuses) => statuses.map(([label, color]) => ({ label, color, value: count(rows, (row) => row.status === label) }));
const statusSeries = (statuses) => statuses.map(([label, color]) => seriesOf(label, color, (row) => Number(row.status === label)));
const debit = (row) => row.debit;
const one = () => 1;

function MonthlyLineTrend({ title, description, label, color, rows, date, value = one, currency = false, height = 220 }) {
  const series = seriesOf(label, color, value);
  const trend = chartBuckets(rows, [series], {
    date,
    labelOptions: { month: 'short', year: '2-digit' },
  }).map(({ label: month, fullLabel, values }) => ({ label: month, fullLabel, value: values[series.key] }));

  return (
    <FinanceCard title={title} description={description}>
      <LineChart data={trend} color={series.color} height={height} integer={!currency} seriesLabel={label}
        ariaLabel={`Monthly ${label.toLowerCase()}`} formatValue={currency ? money : number}
        formatTick={currency ? (tick) => compactRupees.format(tick) : number} lastLabel={null} minLabelSpacing={44} />
    </FinanceCard>
  );
}

function StatusDonut({ title, description, centerLabel, rows, note, percentageDigits }) {
  return (
    <FinanceCard title={title} description={description} className="finance-status-donut">
      <PieChart
        data={rows.map((row) => ({ ...row, color: tone(row.color) }))}
        ariaLabel={title}
        formatValue={number}
        centerLabel={centerLabel}
        percentageDigits={percentageDigits}
        diameter={170}
        innerRatio={0.66}
        surface={tone('panel')}
      />
      {note && <p className="cs finance-breakdown-note">{note}</p>}
    </FinanceCard>
  );
}

function paymentMethodBreakdown(rows) {
  const methods = new Map();
  const labels = { UPI: 'Direct UPI', Bank: 'Bank transfer' };
  const colors = { Wallet: 'gold', 'Direct UPI': 'info', 'Bank transfer': 'plum', Card: 'ok', 'Net Banking': 'ink3' };

  for (const row of rows) {
    const label = labels[row.method] ?? row.method ?? 'Unspecified';
    const entry = methods.get(label) ?? { label, value: 0, count: 0 };
    entry.count += 1;
    if (row.status !== 'Failed') entry.value += row.debit ?? 0;
    methods.set(label, entry);
  }

  return [...methods.values()].sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
    .map(({ label, value, count }) => ({
      label,
      value,
      color: colors[label] ?? 'ink3',
      detail: `${number(count)} ${count === 1 ? 'payment' : 'payments'}`,
    }));
}

export function PaymentsAnalytics({ rows }) {
  const collected = rows.filter(isCollected);
  const pending = rows.filter((row) => row.status === 'Pending');
  const failed = rows.filter((row) => row.status === 'Failed');
  const today = rows.filter((row) => row.at >= todayStart());
  const servicePayments = new Map();
  for (const row of rows) {
    const label = row.serviceType || 'Unknown service';
    const entry = servicePayments.get(label) ?? { label, value: 0, count: 0 };
    entry.count += 1;
    if (isCollected(row)) entry.value += row.debit ?? 0;
    servicePayments.set(label, entry);
  }
  const byService = [...new Set([
    ...Object.keys(EARNING_SERVICE_COLORS).filter((service) => service !== 'Live Session'),
    ...servicePayments.keys(),
  ])].map((label) => {
    const { value = 0, count = 0 } = servicePayments.get(label) ?? {};
    return {
      label,
      value,
      color: EARNING_SERVICE_COLORS[label] ?? 'ink3',
      detail: `${number(count)} ${count === 1 ? 'payment' : 'payments'}`,
    };
  });
  if (!servicePayments.has('Live Session')) {
    byService.push({ label: 'Live Session', color: 'ink3', value: 0, displayValue: 'Free', detail: 'No paid workflow (AD-113)' });
  }
  return <>
    <FinanceKpis cards={[
      ['Total payments', number(rows.length), 'Service payment attempts'],
      ['Successful payments', number(collected.length), 'Includes payments later refunded', 'ok'],
      ['Pending payments', number(pending.length), money(total(pending, debit)), 'warn'],
      ['Failed payments', number(failed.length), money(total(failed, debit)), 'bad'],
      ["Today's payments", number(today.length), `${money(total(today.filter(isCollected), debit))} collected`],
      ['Total collected', money(total(collected, debit)), 'Before refunds', 'info'],
    ]} />
    <div className="g g21">
      <Trend title="Payment volume" description="Payments per day by status, last 30 days" rows={rows}
        series={statusSeries(paymentStatus)} period="daily" count={30} currency={false} stacked height={250} labelInterval={4} />
      <StatusDonut title="Successful vs failed" description="All payments by status" centerLabel="payments"
        rows={statusGroups(rows, paymentStatus).filter((status) => status.label !== 'Reversed' || status.value > 0)} />
    </div>
    <div className="g g2">
      <Breakdown title="Payments by service" description="Collected amount" rows={byService} />
      <Breakdown title="Payment methods" description="Amount excluding failed payments" rows={paymentMethodBreakdown(rows)} />
    </div>
  </>;
}

function RefundOutcomeDonut({ creditedCount }) {
  return (
    <StatusDonut title="Approved vs rejected" centerLabel="recorded refunds" percentageDigits={1}
      rows={[
        { label: 'Credited', value: creditedCount, color: 'ok' },
        { label: 'Rejected', unavailable: true, color: 'bad' },
        { label: 'Pending review', unavailable: true, color: 'warn' },
      ]}
      note="Wallet records track credited refunds. Rejected and pending requests are unavailable." />
  );
}

function RefundedAmountTrend({ rows }) {
  return <MonthlyLineTrend title="Refunded amount"
    label="Refunded amount" color="plum" rows={rows} value={(row) => row.credit} currency height={210} />;
}

export function RefundAnalytics({ rows }) {
  const credits = rows.filter(isCollected);
  const statuses = paymentStatus.filter(([status]) => rows.some((row) => row.status === status));
  const outcomes = statusSeries(statuses.length ? statuses : [['Success', 'ok']])
    .map((series) => series.key === 'Success' ? { ...series, label: 'Credited' } : series);
  const monthlyRequests = chartBuckets(rows, outcomes, {
    labelOptions: { month: 'short', year: '2-digit' },
  });
  const serviceRefunds = new Map();
  for (const row of rows) {
    const label = row.serviceTypeOf ?? 'Unknown service';
    const entry = serviceRefunds.get(label) ?? { label, value: 0, records: 0, credited: 0 };
    entry.records += 1;
    if (isCollected(row)) {
      entry.value += row.amount ?? 0;
      entry.credited += 1;
    }
    serviceRefunds.set(label, entry);
  }
  const byService = [...new Set([...Object.keys(EARNING_SERVICE_COLORS).filter((service) => service !== 'Live Session'), ...serviceRefunds.keys()])]
    .map((label) => {
      const { value = 0, records = 0, credited = 0 } = serviceRefunds.get(label) ?? {};
      return {
        label,
        value,
        color: EARNING_SERVICE_COLORS[label] ?? 'ink3',
        detail: `${number(records)} ${records === 1 ? 'record' : 'records'} · ${number(credited)} credited`,
      };
    });
  return <>
    <FinanceKpis cards={[
      ['Total refund records', number(rows.length), money(total(rows, (row) => row.amount))],
      ['Pending review', '—', 'Request status unavailable in wallet records', 'warn'],
      ['Refunds credited', number(credits.length), 'Completed wallet credits', 'ok'],
      ['Rejected refunds', '—', 'Request status unavailable in wallet records', 'bad'],
      ['Total refunded amount', money(total(credits, (row) => row.amount)), 'Credited to user wallets', 'plum'],
    ]} />
    <div className="g g21">
      <FinanceCard title="Refund requests">
        <TrendChart title="Monthly refund records by status" data={monthlyRequests} series={outcomes}
          currency={false} stacked height={240} labelInterval={2} />
      </FinanceCard>
      <RefundOutcomeDonut creditedCount={credits.length} />
    </div>
    <div className="g g2">
      <Breakdown title="Refunds by service" rows={byService} />
      <RefundedAmountTrend rows={credits} />
    </div>
  </>;
}

export function CommissionKpis({ earnings }) {
  const known = earnings.filter((row) => row.commission != null);
  const month = new Date();
  month.setDate(1);
  month.setHours(0, 0, 0, 0);
  const commission = (row) => row.commission;
  return <FinanceKpis cards={[
    ['Total commission earned', money(total(known, commission)), 'Confirmed rates'],
    ["Today's commission", money(total(known.filter((row) => row.bookedAt >= todayStart()), commission))],
    ['Commission this month', money(total(known.filter((row) => row.bookedAt >= +month), commission))],
    ['Services with a confirmed rate', number(COMMISSION_RULES.filter((rule) => rule.rate > 0).length), 'Paid service types', 'warn'],
    ['Text Question revenue awaiting a split', money(total(earnings.filter((row) => row.serviceType === 'Text Question' && row.commission == null), (row) => row.gross)), 'Rate pending', 'mute'],
  ]} />;
}

function commissionByService(earnings) {
  const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 2 });
  return Object.entries(EARNING_SERVICE_COLORS).map(([service, color]) => {
    const rule = COMMISSION_RULES.find((item) => item.service === service);
    const records = earnings.filter((row) => row.serviceType === service);
    const gross = money(total(records, (row) => row.gross));

    if (rule.free) {
      return { label: service, color, value: 0, displayValue: 'Free', detail: 'No commission (AD-113)' };
    }
    if (rule.rate === null) {
      return { label: service, color, value: 0, displayValue: 'Rate pending', detail: `${gross} gross not split (PP-09)` };
    }
    return {
      label: `${service} · ${percent.format(rule.rate)}`,
      color,
      value: total(records, (row) => row.commission),
      detail: `${gross} gross · ${number(records.length)} services`,
    };
  });
}

function CommissionByAstrologer({ earnings }) {
  const ranking = useMemo(() => {
    const entries = new Map();
    for (const row of earnings) {
      if (row.commission == null) continue;
      const entry = entries.get(row.astroId) ?? {
        id: row.astroId,
        label: row.astroName,
        value: 0,
        url: href('/finance/astrologer-earnings', row.astroId),
      };
      entry.value += row.commission;
      entries.set(row.astroId, entry);
    }
    return [...entries.values()].sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  }, [earnings]);
  return <Breakdown title="Commission by astrologer" className="commission-ranking" rows={ranking} />;
}

export function CommissionAnalytics({ earnings }) {
  const known = earnings.filter((row) => row.commission != null);
  const commission = (row) => row.commission;
  const revenueSeries = [seriesOf('Astrologer net', 'ok', (row) => row.net), seriesOf('Commission', 'gold-d', commission)];
  const revenueSplit = chartBuckets(known, revenueSeries, {
    date: firstEarningPaymentDate,
    count: 6,
    labelOptions: { month: 'short', year: '2-digit' },
  });
  return <>
    <div className="g g2">
      <MonthlyLineTrend title="Commission trend" description="Commission per month, last 12 months"
        label="Commission" color="gold-d" rows={known} date={firstEarningPaymentDate} value={commission} currency height={230} />
      <Breakdown title="Commission by service" description="All time" rows={commissionByService(earnings)} />
    </div>
    <div className="g g2">
      <CommissionByAstrologer earnings={earnings} />
      <FinanceCard title="Gross revenue vs commission vs net earnings" description="Last 6 months">
        <TrendChart title="Gross revenue split by payment month" data={revenueSplit} series={revenueSeries}
          stacked height={240} totalLabel="Gross revenue" />
        <p className="cs finance-breakdown-note">
          The bars split gross revenue for services with a confirmed rate into platform commission (gold) and astrologer net earnings (green).
          Text Question revenue is excluded until its rate is decided (PP-09).
        </p>
      </FinanceCard>
    </div>
  </>;
}

const EARNING_SERVICE_COLORS = {
  'Text Question': 'gold', Appointment: 'ok', 'Instant Call': 'info', 'Instant Chat': 'plum', 'Live Session': 'ink3',
};

function EarningsStatusCard({ rows, known, awaiting }) {
  const next = awaiting.reduce((earliest, row) => row.releaseAt ? Math.min(earliest, row.releaseAt) : earliest, Infinity);
  const sumNet = (records) => total(records, (row) => row.net);
  const nextRun = awaiting.filter((row) => row.releaseAt === next);
  const states = [
    ['Held: service not completed', 'AD-126', 'ink3', sumNet(known.filter((row) => row.status === 'Held'))],
    ['In eligibility window (3 days)', 'AD-126', 'info', sumNet(awaiting.filter((row) => row.releaseAt !== next))],
    [nextRun.length ? `Pending settlement: next run ${d(next)}` : 'Pending settlement: next run', 'AD-126', 'warn', sumNet(nextRun)],
    ['Settled to wallet', 'AD-126', 'ok', sumNet(known.filter((row) => row.status === 'Released'))],
    ['Release eligibility pending', 'PP-10', 'plum', sumNet(known.filter((row) => row.status === 'Not finalised'))],
  ];
  const net = total(states, ([, , , amount]) => amount);
  const unsplit = total(rows.filter((row) => row.net == null), (row) => row.gross);
  return (
    <FinanceCard title="Where astrologer net earnings sit">
      <div className="earnings-status-bar" aria-hidden="true">
        {states.map(([label, , color, value]) => (
          <span key={label} style={{ width: `${net ? value / net * 100 : 0}%`, background: tone(color) }} title={label} />
        ))}
      </div>
      <dl className="fin-kvl earnings-status-list">
        {states.map(([label, rule, color, value]) => (
          <div className="fin-kvl__row" key={label}>
            <dt><i style={{ background: tone(color) }} />{label} <small>{rule}</small></dt>
            <dd>{money(value)}</dd>
          </div>
        ))}
        <div className="fin-kvl__row">
          <dt><i style={{ background: tone('gold') }} />Commission rate pending <small>PP-09</small></dt>
          <dd>{money(unsplit)} gross</dd>
        </div>
      </dl>
      <p className="cs finance-breakdown-note">Appointment earnings settle on Tuesday or Friday after three days. Instant Call and Chat release dates depend on the pending eligibility rules.</p>
    </FinanceCard>
  );
}

function ServiceEarningsCard({ rows }) {
  const byService = new Map();
  for (const row of rows) {
    if (!byService.has(row.serviceType)) byService.set(row.serviceType, []);
    byService.get(row.serviceType).push(row);
  }
  const services = ['Text Question', 'Appointment', 'Instant Call', 'Instant Chat', 'Live Session'];
  const data = [...new Set([...services, ...byService.keys()])].map((service) => {
    const records = byService.get(service) ?? [];
    const rule = COMMISSION_RULES.find((item) => item.service === service);
    const known = records.filter((row) => row.commission != null && row.net != null);
    const unsplit = !rule?.free && (known.length !== records.length || (!known.length && rule?.rate == null));
    return {
      id: service,
      gross: rule?.free ? 'Free' : money(total(records, (row) => row.gross)),
      commission: rule?.free ? '—' : unsplit ? 'Rate pending' : money(total(known, (row) => row.commission)),
      net: rule?.free ? '—' : unsplit ? 'Not split' : money(total(known, (row) => row.net)),
    };
  });

  return (
    <FinanceCard title="Service-wise earnings">
      <DataTable caption="Service-wise earnings" rows={data} columns={[
        { key: 'service', header: 'Service', primary: true, render: (row) => <span className="earnings-service"><i style={{ background: tone(EARNING_SERVICE_COLORS[row.id] ?? 'ink3') }} />{row.id}</span> },
        { key: 'gross', header: 'Gross', className: 'is-num', render: (row) => row.gross },
        { key: 'commission', header: 'Commission', className: 'is-num', render: (row) => row.commission },
        { key: 'net', header: 'Net earnings', className: 'is-num', render: (row) => <strong>{row.net}</strong> },
      ]} />
    </FinanceCard>
  );
}

export function EarningsAnalytics({ rows, payouts, settlements }) {
  const known = rows.filter((row) => row.net != null);
  const net = (row) => row.net;
  const byAstrologer = new Map();
  for (const row of known) {
    const entry = byAstrologer.get(row.astroId) ?? {
      name: row.astroName, gross: 0, net: 0,
    };
    entry.gross += row.gross ?? 0;
    entry.net += row.net;
    byAstrologer.set(row.astroId, entry);
  }
  const leaders = [...byAstrologer].sort(([, a], [, b]) => b.net - a.net || a.name.localeCompare(b.name)).slice(0, 5)
    .map(([id, row]) => ({
      id,
      label: row.name.split(/\s+/).at(-1),
      fullLabel: row.name,
      values: { Gross: row.gross, Net: row.net },
    }));
  const trend = [seriesOf('Net earnings', 'ok', net)];
  const dailyTrend = chartBuckets(known, trend, {
    period: 'daily',
    count: 30,
    date: firstEarningPaymentDate,
  }).map(({ label, fullLabel, values }) => ({ label, fullLabel, value: values['Net earnings'] }));
  const released = total(settlements.filter((row) => row.status === 'Released'), net);
  const paid = payouts.filter((row) => row.status === 'Paid');
  const reserved = total(payouts.filter((row) => openPayout(row) || row.status === 'Paid'), (row) => row.amount);
  const awaiting = known.filter((row) => row.status === 'Awaiting release');
  return <>
    <FinanceKpis cards={[
      ['Total gross earnings', money(total(rows, (row) => row.gross))],
      ['Total commission', money(total(known, (row) => row.commission)), 'Confirmed rates'],
      ['Total net earnings', money(total(known, net)), 'Known net earnings', 'ok'],
      ['Available earnings', money(released - reserved), 'Released earnings less paid and open payouts', 'info'],
      ['Pending settlement', money(total(awaiting, net)), `${number(awaiting.length)} services awaiting release`, 'warn'],
      ['Total paid out', money(total(paid, (row) => row.amount)), `${number(paid.length)} paid payouts`, 'ok'],
    ]} />
    <div className="g"><EarningsStatusCard rows={rows} known={known} awaiting={awaiting} /></div>
    <div className="g g2">
      <FinanceCard title="Daily net earnings">
        <LineChart data={dailyTrend} color={trend[0].color} height={220} seriesLabel="Net earnings"
          ariaLabel="Daily net earnings by payment date" formatValue={money} formatTick={(value) => compactRupees.format(value)}
          lastLabel={null} minLabelSpacing={44} />
      </FinanceCard>
      <Trend title="Monthly net earnings" rows={known} date={(row) => row.bookedAt} series={trend} />
    </div>
    <div className="g g2">
      <ServiceEarningsCard rows={rows} />
      <FinanceCard title="Top earning astrologers">
        <TrendChart title="Gross and net earnings for the top five astrologers" data={leaders} height={260}
          series={[seriesOf('Gross', 'gold', null), seriesOf('Net', 'ok', null)]} />
      </FinanceCard>
    </div>
  </>;
}

function payoutAgeBands(rows, now) {
  const bands = [
    { label: '0–1 working day', color: 'ok', count: 0, value: 0 },
    { label: '2–3 working days', color: 'warn', count: 0, value: 0 },
    { label: 'More than 3 working days', color: 'bad', count: 0, value: 0 },
  ];
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  for (const row of rows) {
    const date = new Date(row.requestedAt);
    date.setHours(0, 0, 0, 0);
    let days = 0;
    while (date < today && days < 4) {
      date.setDate(date.getDate() + 1);
      if (date.getDay() !== 0 && date.getDay() !== 6) days += 1;
    }
    const band = bands[Math.floor(days / 2)];
    band.count += 1;
    band.value += row.amount;
  }

  return bands.map((band) => ({
    ...band,
    detail: `${number(band.count)} ${band.count === 1 ? 'request' : 'requests'}`,
  }));
}

export function PayoutAnalytics({ rows }) {
  const amount = (row) => row.amount;
  const pending = rows.filter(openPayout);
  const ageing = payoutAgeBands(pending, Date.now());
  const paid = rows.filter((row) => row.status === 'Paid');
  return <>
    <FinanceKpis cards={[
      ['Total payout requests', number(rows.length), money(total(rows, amount))],
      ['Pending payouts', number(count(rows, (row) => row.status === 'Pending')), '', 'warn'],
      ['Processing payouts', number(count(rows, (row) => row.status === 'Processing')), '', 'info'],
      ['Paid payouts', number(paid.length), 'Transferred', 'ok'],
      ['Failed payouts', number(count(rows, (row) => row.status === 'Failed')), '', 'bad'],
      ['Total payout amount', money(total(paid, amount)), 'Paid to astrologers', 'ok'],
    ]} />
    <div className="g g2">
      <MonthlyLineTrend title="Payout trend" description="Payout requests per month, last 12 months"
        label="Payout requests" color="info" rows={rows} date={(row) => row.requestedAt} />
      <Trend title="Monthly payout amounts" rows={paid} date={(row) => row.paidAt} series={[seriesOf('Paid', 'ok', amount)]} />
      <StatusDonut title="Payout status distribution" centerLabel="requests" rows={statusGroups(rows, payoutStatus)} />
      <Breakdown title="Pending payout ageing" rows={ageing}
        note="Age of pending and processing requests against the three-working-day processing target." />
    </div>
  </>;
}

export function SettlementAnalytics({ rows, scheduled }) {
  const completed = rows.filter((row) => row.status === 'Released');
  const next = scheduled.length ? Math.min(...scheduled.map((row) => row.at)) : null;
  const nextRun = scheduled.filter((row) => row.at === next);
  const nextDate = next ? `${new Date(next).toLocaleDateString('en-IN', { weekday: 'short' })} ${d(next)}` : 'No release scheduled';
  const status = [
    { label: 'Completed', value: completed.length, color: 'ok' },
    { label: 'Pending', value: rows.filter((row) => row.status === 'Pending').length, color: 'warn' },
    ...groupAmounts(rows.filter((row) => row.status !== 'Released' && row.status !== 'Pending'), (row) => row.status, one)
      .map((item) => ({ ...item, color: 'info' })),
  ];
  return <>
    <FinanceKpis cards={[
      ['Total settlements', number(rows.length), 'Astrologer settlements'],
      ['Pending settlements', number(scheduled.length), `${money(total(scheduled, (row) => row.net))} scheduled`, 'warn'],
      ['Completed settlements', number(completed.length), 'Released to wallets', 'ok'],
      ['Failed settlements', '—', 'No failure status defined', 'mute'],
      ['Total settlement amount', money(total(completed, (row) => row.net)), 'Net released, all time', 'ok'],
    ]} />
    <div className="g g2">
      <MonthlyLineTrend title="Settlement trend" description="Settlements per month, last 12 months"
        label="Settlements" color="ok" rows={completed} />
      <Trend title="Monthly settlement amounts" rows={completed} stacked series={[seriesOf('Net settled', 'ok', (row) => row.net), seriesOf('Commission', 'gold', (row) => row.commission)]} />
      <StatusDonut title="Settlement status" centerLabel="settlements" rows={status} />
      <FinanceCard title="Pending settlement summary">
        <dl className="fin-kvl settlement-reconciliation">
          <div className="fin-kvl__row">
            <dt>Next run<small>{nextDate}{next && ' · awaiting Super Admin approval'}</small></dt>
            <dd>{number(nextRun.length)} astrologers</dd>
          </div>
          <div className="fin-kvl__row">
            <dt>Gross earnings<small>{number(total(nextRun, (row) => row.count))} completed appointments past the three-day window by this run</small></dt>
            <dd>{money(total(nextRun, (row) => row.gross))}</dd>
          </div>
          <div className="fin-kvl__row">
            <dt>− Platform commission (3%)</dt>
            <dd>{money(total(nextRun, (row) => row.commission))}</dd>
          </div>
          <div className="fin-kvl__row settlement-reconciliation__total">
            <dt>= Net to release</dt>
            <dd>{money(total(nextRun, (row) => row.net))}</dd>
          </div>
        </dl>
      </FinanceCard>
    </div>
  </>;
}
