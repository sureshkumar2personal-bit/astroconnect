import { PayoutAnalytics } from './components/FinancePageAnalytics.jsx';
import { useMemo, useState } from 'react';
import { loadAstroFinanceIndex } from '../../data/astroFinanceIndex.js';
import { formatNumber } from '../../components/charts/chartUtils.js';
import { DataTable, DateFilter, DetailPanel, Empty, Fields, Pill, Section, SelectFilter, SubHeading, ViewButton, dt, money, usePaged } from '../UserProfile/components/ui.jsx';
import { AstroLink, ErrorState, ExportPair, LoadingState, NOT_FINALISED, UnavailableAction, useToast } from '../Services/components/ServiceBits.jsx';
import { inRange, iso, useLoaded } from './components/FinanceBits.jsx';
import '../Users/UsersPage.css';
import '../UserProfile/UserProfilePage.css';
import '../Services/ServicesPage.css';
import './FinanceDesign.css';

// Approved payout rules (Astrologer AD-125, AD-126).
export const PAYOUT_MIN = 500;
const STATUSES = ['Pending', 'Processing', 'Paid', 'Failed'];
const EMPTY = { query: '', status: 'all', astrologer: 'all', from: '', to: '' };
const NO_PAYOUTS = [];


// Finance → Payouts (Payout Requests): astrologer withdrawal requests, read
// from the same wallet records as the Astrologer Profile. View only — the
// Admin steps for moving a payout through its statuses are not documented.
export default function PayoutRequestsPage({ initialQuery = '' }) {
  const state = useLoaded(loadAstroFinanceIndex);
  const [f, setF] = useState({ ...EMPTY, query: initialQuery });
  const [open, setOpen] = useState(null);
  const [notify, toastNode] = useToast();
  const set = (p) => setF((s) => ({ ...s, ...p }));
  const all = state.data?.payouts ?? NO_PAYOUTS;
  const astrologers = useMemo(() => [
    ...new Map(all.map((row) => [row.astroId, row.astroName])),
  ].sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0])), [all]);

  const { query, astrologer, from, to, status } = f;
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((row) =>
      (astrologer === 'all' || row.astroId === astrologer)
      && inRange(row.requestedAt, from, to)
      && (!q || [row.id, row.astroId, row.astroName].some((value) => value.toLowerCase().includes(q)))
    );
  }, [all, query, astrologer, from, to]);
  const rows = useMemo(() => matching.filter((row) => status === 'all' || row.status === status)
    .sort((a, b) => b.requestedAt - a.requestedAt || a.id.localeCompare(b.id)), [matching, status]);
  const counts = useMemo(() => Object.fromEntries(
    STATUSES.map((value) => [value, matching.filter((row) => row.status === value).length]),
  ), [matching]);
  const paged = usePaged(rows, 10, JSON.stringify(f));

  const columns = [
    { header: 'Payout Request ID', value: (r) => r.id, width: 16 },
    { header: 'Astrologer', value: (r) => `${r.astroName} (${r.astroId})`, width: 28 },
    { header: 'Requested Amount', value: (r) => r.amount, width: 14 },
    { header: 'Payout Method', value: (r) => r.method, width: 14 },
    { header: 'Request Date', value: (r) => dt(iso(r.requestedAt)), width: 20 },
    { header: 'Status', value: (r) => r.status, width: 11 },
    { header: 'Payout Reference', value: (r) => r.reference ?? '', width: 18 },
    { header: 'Paid On', value: (r) => (r.paidAt ? dt(iso(r.paidAt)) : ''), width: 20 },
    { header: 'Failure Reason', value: (r) => r.failureReason, width: 30 },
    { header: 'Wallet Transaction', value: (r) => r.walletTx ?? '', width: 16 },
  ];

  return (
    <div className="users services fin-page">
      <header className="ph">
        <div>
          <h1>Payouts</h1>
        </div>
      </header>
      {state.status === 'loading' && <LoadingState label="Loading payout requests" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ready' && <PayoutAnalytics rows={all} />}
      {state.status === 'ready' && (
        <Section
          id="po-list"
          title="Payout directory"
          description="Open a payout to review its status and details."
          className="card"
          actions={<ExportPair title="Payout Requests" columns={columns} rows={rows} fileBase="astroconnect-payout-requests" notify={notify} />}
        >
          <div className="finance-status-filters" role="group" aria-label="Payout status">
            {[['all', 'All', matching.length], ...STATUSES.map((value) => [value, value, counts[value]])].map(([value, label, count]) => (
              <button type="button" key={value} aria-pressed={status === value} onClick={() => set({ status: value })}>
                {label} <strong>{formatNumber(count)}</strong>
              </button>
            ))}
          </div>
          <div className="finance-directory-filters" role="group" aria-label="Payout directory filters">
            <SelectFilter label="Astrologer" value={astrologer} onChange={(value) => set({ astrologer: value })} options={[['all', 'All astrologers'], ...astrologers]} />
            <DateFilter label="Requested from" value={from} max={to || undefined} onChange={(value) => set({ from: value })} />
            <DateFilter label="To" value={to} min={from || undefined} onChange={(value) => set({ to: value })} />
            <button type="button" className="u-btn u-btn--ghost" onClick={() => setF(EMPTY)}>Reset</button>
          </div>
          <DataTable
            caption="Payout requests"
            rows={paged.rows}
            onRowClick={setOpen}
            empty={<Empty title="No matching payout requests" text="Change or clear the filters." />}
            columns={[
              { key: 'id', header: 'Payout ID', primary: true, render: (r) => <span className="p-mono">{r.id}</span> },
              { key: 'a', header: 'Astrologer', render: (r) => <AstroLink id={r.astroId} name={r.astroName} tab="wallet" /> },
              { key: 'amt', header: 'Requested amount', className: 'is-num', render: (r) => money(r.amount) },
              { key: 'm', header: 'Payment method', render: (r) => r.method },
              { key: 'd', header: 'Request date', render: (r) => dt(iso(r.requestedAt)) },
              { key: 'paid', header: 'Paid on', render: (r) => dt(iso(r.paidAt)) },
              { key: 's', header: 'Payout status', render: (r) => <Pill value={r.status} /> },
              { key: 'ref', header: 'Reference', render: (r) => <span className="p-mono">{r.reference ?? '—'}</span> },
              { key: 'v', header: 'Details', render: (r) => <ViewButton onClick={() => setOpen(r)} /> },
            ]}
          />
          <div className="tq-pager">{paged.pager('requests', { compact: true })}</div>
        </Section>
      )}
      {open && <PayoutDetails row={open} history={all.filter((r) => r.astroId === open.astroId).sort((a, b) => b.requestedAt - a.requestedAt)} onOpen={setOpen} onClose={() => setOpen(null)} />}
      {toastNode}
    </div>
  );
}

const STATUS_NOTE = {
  Pending: 'Requested; awaiting Platform verification.',
  Processing: 'Platform verification completed; payout in progress.',
  Paid: 'Paid to the astrologer’s account.',
  Failed: 'Payout failed; the amount was returned to the Available Balance.',
};

function PayoutDetails({ row: r, history, onOpen, onClose }) {
  const paged = usePaged(history, 5, r.astroId);
  return (
    <DetailPanel title={r.id} subtitle={`Payout request · ${r.astroName} (${r.astroId})`} onClose={onClose}>
      <Fields
        columns={2}
        items={[
          ['Status', <Pill key="s" value={r.status} />],
          ['Requested Amount', money(r.amount)],
          ['Astrologer', <AstroLink key="a" id={r.astroId} name={r.astroName} tab="wallet" />],
          ['Payout Method', r.method],
          ['Request Date', dt(iso(r.requestedAt))],
          ['Processing Target', `${dt(iso(r.targetAt))} (3 working days)`],
          ['Paid On', r.paidAt ? dt(iso(r.paidAt)) : '—'],
          ['Payout Reference', r.reference ?? '—'],
          ['Wallet Transaction', r.walletTx ?? '—'],
          ['Minimum Payout', `${money(PAYOUT_MIN)} · ${r.amount >= PAYOUT_MIN ? 'met' : 'not met'}`],
          ['Status Meaning', STATUS_NOTE[r.status], { wide: true }],
          ...(r.failureReason ? [['Failure Reason', r.failureReason, { wide: true }]] : []),
        ]}
      />
      <UnavailableAction label="Update Payout Status" reason={`Admin payout processing steps: ${NOT_FINALISED}.`} />
      <SubHeading>Payout History · {r.astroName}</SubHeading>
      <div className="ap-table">
        <DataTable
          caption="Payout history for this astrologer"
        rows={paged.rows}
        columns={[
          { key: 'id', header: 'Payout ID', primary: true, render: (h) => (h.id === r.id ? <strong className="p-mono">{h.id}</strong> : <button type="button" className="p-link" onClick={() => onOpen(h)}>{h.id}</button>) },
          { key: 'd', header: 'Requested', render: (h) => dt(iso(h.requestedAt)) },
          { key: 'a', header: 'Requested amount', className: 'is-num', render: (h) => money(h.amount) },
          { key: 's', header: 'Status', render: (h) => <Pill value={h.status} /> },
        ]}
      />
      </div>
      <div className="tq-pager">{paged.pager('requests')}</div>
    </DetailPanel>
  );
}
