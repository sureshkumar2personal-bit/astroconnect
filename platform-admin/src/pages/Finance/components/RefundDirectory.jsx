import { useMemo, useState } from 'react';
import { userProfilePath } from '../../../router/navigation.js';
import { href } from '../../../router/useHashRoute.js';
import { formatNumber } from '../../../components/charts/chartUtils.js';
import { DataTable, DetailPanel, Empty, Fields, Pill, Section, SelectFilter, SubHeading, ViewButton, dt, money, usePaged } from '../../UserProfile/components/ui.jsx';
import { AstroLink, ExportPair, UserLink, useToast } from '../../Services/components/ServiceBits.jsx';
import { iso } from './FinanceBits.jsx';
import { isCollected, isServicePayment } from './FinancePageAnalytics.jsx';

const EMPTY = { query: '', type: 'all', status: 'all' };

export function useRefundRecords(index) {
  return useMemo(() => {
    const rows = index?.rows ?? [];
    const byKey = new Map(rows.map((r) => [`${r.userId}|${r.id}`, r]));
    return rows
      .filter((r) => r.category === 'Refund')
      .map((r) => {
        const original = byKey.get(`${r.userId}|${r.originalTx}`) ?? null;
        return { ...r, amount: r.credit, original, serviceTypeOf: r.refundServiceType ?? original?.serviceType ?? '—' };
      });
  }, [index]);
}

export default function RefundDirectory({ records: all, walletRows, initialQuery = '' }) {
  const [f, setF] = useState({ ...EMPTY, query: initialQuery });
  const [open, setOpen] = useState(null);
  const [notify, toastNode] = useToast();
  const set = (p) => setF((s) => ({ ...s, ...p }));

  const types = useMemo(() => [...new Set(all.map((r) => r.serviceTypeOf))].sort(), [all]);
  const { query, type, status } = f;
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((row) =>
      (type === 'all' || row.serviceTypeOf === type)
      && (!q || [row.refundId, row.id, row.originalTx, row.serviceId, row.userId, row.userName].some((value) => (value ?? '').toLowerCase().includes(q)))
    );
  }, [all, query, type]);
  const credited = useMemo(() => matching.filter(isCollected), [matching]);
  const rows = useMemo(() => [...(status === 'credited' ? credited : matching)]
    .sort((a, b) => b.at - a.at || a.id.localeCompare(b.id)), [status, credited, matching]);
  const paged = usePaged(rows, 10, JSON.stringify(f));

  const columns = [
    { header: 'Refund ID', value: (r) => r.refundId ?? '', width: 16 },
    { header: 'User', value: (r) => `${r.userName} (${r.userId})`, width: 26 },
    { header: 'Service Type', value: (r) => r.serviceTypeOf, width: 14 },
    { header: 'Service ID', value: (r) => r.serviceId ?? '', width: 16 },
    { header: 'Astrologer', value: (r) => (r.astroId ? `${r.astroName} (${r.astroId})` : ''), width: 26 },
    { header: 'Refund Amount', value: (r) => r.amount, width: 12 },
    { header: 'Reason', value: (r) => r.refundReason ?? '', width: 30 },
    { header: 'Refund date', value: (r) => dt(iso(r.at)), width: 20 },
    { header: 'Status', value: (r) => r.status, width: 10 },
    { header: 'Original Transaction', value: (r) => r.originalTx ?? '', width: 16 },
    { header: 'Original Status', value: (r) => r.original?.status ?? '', width: 12 },
    { header: 'Wallet Credit Transaction', value: (r) => r.id, width: 18 },
  ];

  return (
    <>
      <Section
        id="rf-list"
        className="card refunds-directory"
        title="Refund requests directory"
        actions={<ExportPair title="Refunds" columns={columns} rows={rows} fileBase="astroconnect-refunds" notify={notify} />}
      >
        <div className="finance-status-filters" role="group" aria-label="Refund status">
          <button type="button" aria-pressed={status === 'all'} onClick={() => set({ status: 'all' })}>
            All <strong>{formatNumber(matching.length)}</strong>
          </button>
          <button type="button" disabled aria-label="Pending review unavailable">Pending review <strong>—</strong></button>
          <button type="button" aria-pressed={status === 'credited'} onClick={() => set({ status: 'credited' })}>
            Credited <strong>{formatNumber(credited.length)}</strong>
          </button>
          <button type="button" disabled aria-label="Rejected unavailable">Rejected <strong>—</strong></button>
        </div>
        <div className="finance-directory-filters" role="group" aria-label="Refund directory filters">
          <SelectFilter label="Service type" value={type} onChange={(value) => set({ type: value })} options={[['all', 'All services'], ...types]} />
        </div>
        <DataTable
          caption="Refund records"
          rows={paged.rows}
          onRowClick={setOpen}
          empty={<Empty icon="finance" title="No matching refunds" text="Change or clear the filters." />}
          columns={[
            { key: 'id', header: 'Refund ID', primary: true, render: (r) => <span className="p-mono">{r.refundId ?? r.id}</span> },
            { key: 'u', header: 'User', render: (r) => <UserLink id={r.userId} name={r.userName} /> },
            { key: 'astro', header: 'Astrologer', render: (r) => r.astroId ? <AstroLink id={r.astroId} name={r.astroName} /> : '—' },
            { key: 's', header: 'Service type', render: (r) => <span className="p-desc"><span>{r.serviceTypeOf}</span><span className="p-small p-mono">{r.serviceId}</span></span> },
            { key: 'a', header: 'Refund amount', className: 'is-num', render: (r) => <span className="p-credit">+{money(r.amount)}</span> },
            { key: 'o', header: 'Original payment', render: (r) => <span className="p-desc"><span className="p-mono">{r.originalTx}</span>{r.original && <Pill value={r.original.status} />}</span> },
            { key: 'd', header: 'Refund date', render: (r) => dt(iso(r.at)) },
            { key: 'reason', header: 'Refund reason', render: (r) => r.refundReason ?? '—' },
            { key: 'status', header: 'Refund status', render: (r) => <Pill value={isCollected(r) ? 'Credited' : r.status} /> },
            { key: 'v', header: 'Details', render: (r) => <ViewButton label="View" onClick={() => setOpen(r)} /> },
          ]}
        />
        <div className="tq-pager">{paged.pager('refunds', { compact: true })}</div>
      </Section>
      {open && <RefundDetails r={open} refunds={all} walletRows={walletRows} onClose={() => setOpen(null)} />}
      {toastNode}
    </>
  );
}

function RefundReviewPreview({ amount }) {
  const [remarks, setRemarks] = useState('');
  const [decision, setDecision] = useState(null);
  const [error, setError] = useState('');

  function preview(next) {
    if (next === 'Rejected' && !remarks.trim()) {
      setError('Enter a reason to preview rejection.');
      return;
    }
    setError('');
    setDecision({ outcome: next, remarks: remarks.trim() });
  }

  return (
    <section className="refund-review-preview" aria-labelledby="refund-review-preview-title">
      <h4 id="refund-review-preview-title">Review this request</h4>
      <p className="cs">Super Admin review simulation. The outcome applies only to this preview.</p>
      {decision ? (
        <div className="refund-review-result" aria-live="polite">
          <Pill value={decision.outcome} />
          <span>Simulated outcome</span>
          {decision.remarks && <p>{decision.remarks}</p>}
          <button type="button" className="p-link" onClick={() => setDecision(null)}>Undo simulation</button>
        </div>
      ) : (
        <>
          <label className="refund-review-remarks">
            Admin remarks
            <textarea className="u-input" value={remarks} rows={3} placeholder="Reason for the decision (required to reject)"
              aria-invalid={Boolean(error)} aria-describedby={error ? 'refund-review-error' : undefined}
              onChange={(event) => { setRemarks(event.target.value); setError(''); }} />
          </label>
          {error && <p id="refund-review-error" className="refund-review-error" role="alert">{error}</p>}
          <div className="refund-review-actions">
            <button type="button" className="u-btn refund-review-approve" onClick={() => preview('Approved')}>
              Preview approval · {money(amount)}
            </button>
            <button type="button" className="u-btn refund-review-reject" onClick={() => preview('Rejected')}>Preview rejection</button>
          </div>
        </>
      )}
    </section>
  );
}

function RefundDetails({ r, refunds, walletRows, onClose }) {
  const original = r.original;
  const id = r.refundId ?? r.id;
  const status = isCollected(r) ? 'Credited' : r.status;
  const date = dt(iso(r.at));
  const walletUrl = `${href(userProfilePath(r.userId))}?tab=wallet`;
  const now = Date.now();
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - 90);
  const recentPayments = walletRows.filter((row) =>
    row.userId === r.userId && row.at >= +cutoff && row.at <= now && isServicePayment(row) && isCollected(row),
  );
  const collected = recentPayments.reduce((amount, row) => amount + (row.debit ?? 0), 0);
  const otherRefunds = refunds.filter((row) => row.userId === r.userId && row.id !== r.id);

  return (
    <DetailPanel className="refund-details-panel" title={id} subtitle={`Refund · ${date}`} onClose={onClose}>
      <div className="finance-details-hero">
        <strong>{money(r.amount)}</strong>
        <Pill value={status} />
        <span>To the user’s wallet</span>
      </div>

      <SubHeading>Refund record</SubHeading>
      <Fields columns={2} items={[
        ['Refund ID', id],
        ['Refund date', date],
        ['Refund amount', money(r.amount)],
        ['Source', 'Wallet ledger'],
        ['Reason', r.refundReason ?? '—', { wide: true }],
      ]} />

      <RefundReviewPreview amount={r.amount} />

      <SubHeading>People</SubHeading>
      <div className="finance-details-people">
        <div>
          <UserLink id={r.userId} name={r.userName} />
          <a className="finance-tool-link" href={walletUrl}>Open wallet</a>
        </div>
        {r.astroId && (
          <div>
            <AstroLink id={r.astroId} name={r.astroName} />
            <a className="finance-tool-link" href={href('/finance/astrologer-earnings', r.astroId)}>Open earnings</a>
          </div>
        )}
      </div>

      <SubHeading>Original payment and service</SubHeading>
      <Fields columns={2} items={[
        ['Payment ID', r.originalTx ? <a key="payment" className="finance-tool-link" href={href('/finance/payment-transactions', r.originalTx)}>{r.originalTx}</a> : '—'],
        ['Payment date', original ? dt(iso(original.at)) : '—'],
        ['Paid amount', money(original?.debit)],
        ['Payment method', original ? (original.direct ? original.method ?? 'Direct payment' : 'Wallet') : '—'],
        ['Service', [r.serviceTypeOf, r.serviceId ?? original?.serviceId].filter(Boolean).join(' · ')],
        ['Payment status', original ? <Pill key="original-status" value={original.status} /> : '—'],
        ...(original?.gatewayRef ? [['Gateway reference', original.gatewayRef]] : []),
      ]} />

      <SubHeading>Previous activity</SubHeading>
      <Fields columns={2} items={[
        ['Collected payments, last 90 days', `${formatNumber(recentPayments.length)} · ${money(collected)}`],
        ['Other recorded refunds', formatNumber(otherRefunds.length)],
        ['Other refunds credited', formatNumber(otherRefunds.filter(isCollected).length)],
      ]} />

      <SubHeading>Refund history</SubHeading>
      <ul className="wallet-timeline">
        <li className={isCollected(r) ? 'is-credit' : undefined}>
          <div>
            <strong>{isCollected(r) ? 'Credited to user wallet' : 'Wallet refund recorded'}</strong>
            <small>{r.id} · {date}</small>
            <a className="finance-tool-link" href={walletUrl}>View wallet transaction</a>
          </div>
          <div><strong>{money(r.amount)}</strong><Pill value={status} /></div>
        </li>
      </ul>
    </DetailPanel>
  );
}
