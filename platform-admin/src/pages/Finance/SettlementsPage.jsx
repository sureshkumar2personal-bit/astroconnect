import { SettlementAnalytics } from './components/FinancePageAnalytics.jsx';
import { useMemo, useState } from 'react';
import { loadAstroFinanceIndex } from '../../data/astroFinanceIndex.js';
import { formatNumber } from '../../components/charts/chartUtils.js';
import { DataTable, DateFilter, DetailPanel, Empty, Fields, Pill, Section, SelectFilter, SubHeading, ViewButton, d, dt, money, usePaged } from '../UserProfile/components/ui.jsx';
import { AstroLink, ErrorState, ExportPair, LoadingState, useToast } from '../Services/components/ServiceBits.jsx';
import { inRange, iso, useLoaded } from './components/FinanceBits.jsx';
import '../Users/UsersPage.css';
import '../UserProfile/UserProfilePage.css';
import '../Services/ServicesPage.css';
import './FinanceDesign.css';

const EMPTY = { status: 'all', astrologer: 'all', query: '', from: '', to: '' };
const DAY_NAME = (ms) => new Date(ms).toLocaleDateString('en-IN', { weekday: 'long' });

const settlementStatus = (status) => status === 'Released' ? 'Completed' : status;

function settlementPeriod(at) {
  const previous = new Date(at);
  previous.setDate(previous.getDate() - (previous.getDay() === 2 ? 4 : 3));
  return `${d(previous)} – ${d(at)}`;
}

function scheduledSettlements(earnings) {
  const batches = new Map();
  for (const earning of earnings) {
    if (earning.status !== 'Awaiting release' || !earning.releaseAt) continue;
    const { astroId, astroName, releaseAt: at } = earning;
    const id = `Scheduled-${at}-${astroId}`;
    const batch = batches.get(id) ?? {
      id, astroId, astroName, at, status: 'Pending', count: 0, gross: 0, commission: 0, net: 0, services: [],
    };
    batch.count += 1;
    batch.gross += earning.gross;
    batch.commission += earning.commission;
    batch.net += earning.net;
    batch.services.push(earning.serviceId);
    batches.set(id, batch);
  }
  return [...batches.values()].map((batch) => ({
    ...batch,
    gross: Math.round(batch.gross * 100) / 100,
    commission: Math.round(batch.commission * 100) / 100,
    net: Math.round(batch.net * 100) / 100,
  }));
}

// Finance → Settlements. Astrologer settlement runs (Tuesday and Friday,
// AD-126) from the same wallet records as the Astrologer Profile: released
// Appointment earnings, 3 days after completion. Text Question and Instant
// Call / Chat release are not finalised (PP-09, PP-10). User Settlement is
// shown separately and is not defined yet (PP-12).
export default function SettlementsPage({ initialQuery = '' }) {
  const state = useLoaded(loadAstroFinanceIndex);
  const [f, setF] = useState({ ...EMPTY, query: initialQuery });
  const [open, setOpen] = useState(null);
  const [notify, toastNode] = useToast();
  const set = (p) => setF((s) => ({ ...s, ...p }));
  const earnings = state.data?.earnings;
  const scheduled = useMemo(() => scheduledSettlements(earnings ?? []), [earnings]);
  const all = useMemo(() => [...(state.data?.settlements ?? []), ...scheduled], [state.data, scheduled]);
  const astrologers = useMemo(() => [
    ...new Map(all.map((row) => [row.astroId, row.astroName])),
  ].sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0])), [all]);

  const rows = useMemo(() => {
    const q = f.query.trim().toLowerCase();
    const list = all.filter(
      (r) =>
        (f.status === 'all' || settlementStatus(r.status) === f.status) &&
        (f.astrologer === 'all' || r.astroId === f.astrologer) &&
        inRange(r.at, f.from, f.to) &&
        (!q || r.id.toLowerCase().includes(q) || r.astroId.toLowerCase().includes(q) || r.astroName.toLowerCase().includes(q) || r.services.some((s) => s.toLowerCase() === q))
    );
    return list.sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));
  }, [all, f]);
  const paged = usePaged(rows, 10, JSON.stringify(f));

  const columns = [
    { header: 'Settlement ID', value: (r) => settlementStatus(r.status) === 'Pending' ? '' : r.id, width: 16 },
    { header: 'Astrologer', value: (r) => `${r.astroName} (${r.astroId})`, width: 28 },
    { header: 'Settlement Run', value: (r) => `${DAY_NAME(r.at)} ${dt(iso(r.at))}`, width: 26 },
    { header: 'Services', value: (r) => r.count, width: 9 },
    { header: 'Gross', value: (r) => r.gross, width: 12 },
    { header: 'Commission', value: (r) => r.commission, width: 12 },
    { header: 'Net Settlement', value: (r) => r.net, width: 13 },
    { header: 'Status', value: (r) => settlementStatus(r.status), width: 10 },
    { header: 'Wallet Transaction', value: (r) => r.walletTx ?? '', width: 16 },
    { header: 'Service IDs', value: (r) => r.services.join(', '), width: 40 },
  ];

  return (
    <div className="users services fin-page">
      <header className="ph">
        <div>
          <h1>Settlements</h1>
        </div>
      </header>
      {state.status === 'loading' && <LoadingState label="Loading settlements" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ready' && <SettlementAnalytics rows={all} scheduled={scheduled} />}
      {state.status === 'ready' && (
        <>
          <Section
            id="st-list"
            className="card"
            title="Settlement directory"
            actions={<ExportPair title="Astrologer Settlements" columns={columns} rows={rows} fileBase="astroconnect-settlements" notify={notify} />}
          >
            <div className="finance-directory-filters" role="group" aria-label="Settlement directory filters">
              <SelectFilter label="Settlement status" value={f.status} onChange={(status) => set({ status })} options={[['all', 'All statuses'], 'Pending', 'Completed']} />
              <SelectFilter label="Astrologer" value={f.astrologer} onChange={(astrologer) => set({ astrologer })} options={[['all', 'All astrologers'], ...astrologers]} />
              <DateFilter label="Run from" value={f.from} max={f.to || undefined} onChange={(from) => set({ from })} />
              <DateFilter label="To" value={f.to} min={f.from || undefined} onChange={(to) => set({ to })} />
              <button type="button" className="u-btn u-btn--ghost" onClick={() => setF(EMPTY)}>Reset</button>
            </div>
            <DataTable
              caption="Astrologer settlements"
              rows={paged.rows}
              onRowClick={setOpen}
              empty={<Empty icon="finance" title="No matching settlements" text="Change or clear the filters." />}
              columns={[
                { key: 'id', header: 'Settlement ID', primary: true, render: (r) => <span className="p-mono">{r.status === 'Pending' ? 'Scheduled' : r.id}</span> },
                { key: 'a', header: 'Astrologer', render: (r) => <AstroLink id={r.astroId} name={r.astroName} tab="wallet" /> },
                { key: 'period', header: 'Settlement period', render: (r) => settlementPeriod(r.at) },
                { key: 'g', header: 'Gross', className: 'is-num', render: (r) => money(r.gross) },
                { key: 'cm', header: 'Commission', className: 'is-num', render: (r) => money(r.commission) },
                { key: 'n', header: 'Net Settlement', className: 'is-num', render: (r) => <span className="p-credit">{money(r.net)}</span> },
                { key: 'd', header: 'Settlement date', render: (r) => `${DAY_NAME(r.at)}, ${d(r.at)}` },
                { key: 'status', header: 'Settlement status', render: (r) => <Pill value={settlementStatus(r.status)} /> },
                { key: 'v', header: 'Details', render: (r) => <ViewButton onClick={() => setOpen(r)} /> },
              ]}
            />
            <div className="tq-pager">{paged.pager('settlements', { compact: true })}</div>
          </Section>
          {/* User Settlement: contents not defined yet (PP-12), so the section is not shown. */}
        </>
      )}
      {open && <SettlementDetails row={open} earnings={(earnings ?? []).filter((e) => e.astroId === open.astroId && (
        open.status === 'Pending'
          ? e.status === 'Awaiting release' && e.releaseAt === open.at
          : e.settlementId === open.id
      ))} onClose={() => setOpen(null)} />}
      {toastNode}
    </div>
  );
}

function SettlementDetails({ row: r, earnings, onClose }) {
  return (
    <DetailPanel title={r.status === 'Pending' ? 'Scheduled settlement' : r.id} subtitle={`Settlement · ${r.astroName} (${r.astroId})`} onClose={onClose}>
      <Fields
        columns={2}
        items={[
          ['Status', <Pill key="s" value={settlementStatus(r.status)} />],
          ['Settlement Run', `${DAY_NAME(r.at)}, ${dt(iso(r.at))}`],
          ['Astrologer', <AstroLink key="a" id={r.astroId} name={r.astroName} tab="wallet" />],
          ['Wallet Transaction', r.walletTx ?? '—'],
          ['Services', r.count],
          ['Gross', money(r.gross)],
          ['Platform Commission', money(r.commission)],
          [r.status === 'Pending' ? 'Net to release' : 'Net released to available balance', money(r.net)],
        ]}
      />
      <SubHeading>{r.status === 'Pending' ? 'Earnings awaiting release' : 'Released earnings'}</SubHeading>
      <DataTable
        caption="Earnings in this settlement"
        rows={earnings}
        columns={[
          { key: 'id', header: 'Service ID', primary: true, render: (e) => <span className="p-desc"><span className="p-mono">{e.serviceId}</span><span className="p-small">{e.serviceType}</span></span> },
          { key: 'c', header: 'Completed', render: (e) => dt(iso(e.completedAt)) },
          { key: 'g', header: 'Gross', className: 'is-num', render: (e) => money(e.gross) },
          { key: 'n', header: 'Net', className: 'is-num', render: (e) => money(e.net) },
        ]}
      />
    </DetailPanel>
  );
}
