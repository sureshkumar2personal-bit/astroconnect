import { EarningsAnalytics, openPayout } from './components/FinancePageAnalytics.jsx';
import { useMemo, useState } from 'react';
import { loadAstroFinanceIndex } from '../../data/astroFinanceIndex.js';
import { DataTable, Empty, SearchFilter, Section, SelectFilter, d, money, usePaged } from '../UserProfile/components/ui.jsx';
import { AstroLink, ErrorState, LoadingState, NOT_SET } from '../Services/components/ServiceBits.jsx';
import { firstEarningPaymentDate, useLoaded } from './components/FinanceBits.jsx';
import '../Users/UsersPage.css';
import '../UserProfile/UserProfilePage.css';
import '../Services/ServicesPage.css';
import './FinanceDesign.css';

const EMPTY = { query: '', period: 'all', minimum: '', payout: 'all' };
const NO_EARNINGS = [];

function periodStart(period) {
  if (period === 'all') return null;
  const today = new Date();
  return period === '12m'
    ? +new Date(today.getFullYear(), today.getMonth() - 11, 1)
    : +new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29);
}

function walletTotals(data) {
  const totals = new Map();
  const forAstro = (id) => {
    if (!totals.has(id)) totals.set(id, { available: 0, pending: 0, lastPaid: null });
    return totals.get(id);
  };
  for (const row of data.settlements) {
    if (row.status === 'Released') forAstro(row.astroId).available += row.net;
  }
  for (const row of data.payouts) {
    const wallet = forAstro(row.astroId);
    if (openPayout(row)) {
      wallet.pending += row.amount;
      wallet.available -= row.amount;
    } else if (row.status === 'Paid') {
      wallet.available -= row.amount;
      if (row.paidAt && (wallet.lastPaid === null || row.paidAt > wallet.lastPaid)) wallet.lastPaid = row.paidAt;
    }
  }
  return totals;
}
const amt = (v) => (v === null || v === undefined ? NOT_SET : money(v));

// Finance → Astrologer Earnings. One record per astrologer service, read from
// the same wallet records as the Astrologer Profile Wallet tab. Commission and
// net earnings are calculated only for confirmed rates (Call / Chat 2%,
// Appointment 3%); Text Question figures stay "Not finalised" (PP-09).
export default function AstrologerEarningsPage({ initialQuery = '' }) {
  const state = useLoaded(loadAstroFinanceIndex);
  const [f, setF] = useState({ ...EMPTY, query: initialQuery });
  const set = (p) => setF((s) => ({ ...s, ...p }));
  const all = state.data?.earnings ?? NO_EARNINGS;
  const currentBalances = useMemo(() => state.data ? walletTotals(state.data) : new Map(), [state.data]);

  const { query, period, minimum, payout } = f;
  const periodRecords = useMemo(() => {
    const since = periodStart(period);
    return since === null ? all : all.filter((row) => firstEarningPaymentDate(row) >= since);
  }, [all, period]);

  const directory = useMemo(() => {
    const q = query.trim().toLowerCase();
    const grouped = new Map();
    for (const row of all) {
      if (grouped.has(row.astroId)) continue;
      if (q && !row.astroId.toLowerCase().includes(q) && !row.astroName.toLowerCase().includes(q)) continue;
      const wallet = currentBalances.get(row.astroId);
      grouped.set(row.astroId, {
        id: row.astroId, name: row.astroName, gross: 0, commission: 0, net: 0, calculated: 0,
        available: wallet?.available ?? 0, pending: wallet?.pending ?? 0, lastPaid: wallet?.lastPaid ?? null,
      });
    }
    for (const row of periodRecords) {
      const entry = grouped.get(row.astroId);
      if (!entry) continue;
      entry.gross += row.gross ?? 0;
      if (row.net != null) {
        entry.calculated += 1;
        entry.commission += row.commission ?? 0;
        entry.net += row.net;
      }
    }
    return [...grouped.values()].filter((row) =>
      row.net >= Number(minimum)
      && (payout === 'all' || (payout === 'inflight' ? row.pending > 0 : row.pending === 0))
    ).sort((a, b) => b.net - a.net || a.name.localeCompare(b.name));
  }, [all, currentBalances, periodRecords, query, minimum, payout]);
  const directoryPage = usePaged(directory, 10, JSON.stringify(f));
  return (
    <div className="users services fin-page">
      <header className="ph">
        <div>
          <h1>Astrologer Earnings</h1>
        </div>
      </header>
      {state.status === 'loading' && <LoadingState label="Calculating astrologer earnings" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ready' && <EarningsAnalytics rows={all} payouts={state.data.payouts} settlements={state.data.settlements} />}
      {state.status === 'ready' && (
        <Section
          id="ae-list"
          className="card earnings-directory"
          title="Astrologer earnings directory"
        >
          <div className="finance-directory-filters" role="group" aria-label="Astrologer earnings directory filters">
            <SearchFilter label="Astrologer" value={query} onChange={(value) => set({ query: value })} placeholder="Search name or ID" />
            <SelectFilter label="Earnings period" value={period} onChange={(value) => set({ period: value })} options={[['all', 'All time'], ['12m', 'Last 12 months'], ['30d', 'Last 30 days']]} />
            <SelectFilter label="Earnings range" value={minimum} onChange={(value) => set({ minimum: value })} options={[['', 'Any amount'], ['10000', 'Net ≥ ₹10,000'], ['50000', 'Net ≥ ₹50,000'], ['100000', 'Net ≥ ₹1,00,000']]} />
            <SelectFilter label="Payout status" value={payout} onChange={(value) => set({ payout: value })} options={[['all', 'Any'], ['inflight', 'Has a payout in progress'], ['none', 'No payout in progress']]} />
          </div>
          <DataTable
            caption="Earnings by astrologer"
            rows={directoryPage.rows}
            empty={<Empty title="No matching astrologers" text="Change or clear the filters." />}
            columns={[
              { key: 'astro', header: 'Astrologer', primary: true, render: (row) => <AstroLink id={row.id} name={row.name} /> },
              { key: 'gross', header: 'Total gross earnings', className: 'is-num', render: (row) => money(row.gross) },
              { key: 'commission', header: 'Commission', className: 'is-num', render: (row) => amt(row.calculated ? row.commission : null) },
              { key: 'net', header: 'Net earnings', className: 'is-num', render: (row) => amt(row.calculated ? row.net : null) },
              { key: 'available', header: 'Available balance', className: 'is-num', render: (row) => money(row.available) },
              { key: 'pending', header: 'Pending payout', className: 'is-num', render: (row) => row.pending ? money(row.pending) : '—' },
              { key: 'lastPaid', header: 'Last payout date', render: (row) => d(row.lastPaid) },
            ]}
          />
          <div className="tq-pager">{directoryPage.pager('astrologers', { compact: true })}</div>
        </Section>
      )}
    </div>
  );
}
