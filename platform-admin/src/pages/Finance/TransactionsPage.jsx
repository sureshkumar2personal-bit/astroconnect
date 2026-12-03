import { isServicePayment, PaymentsAnalytics } from './components/FinancePageAnalytics.jsx';
import { useEffect, useMemo, useState } from 'react';
import { loadWalletIndex } from '../../data/walletIndex.js';
import { DataTable, DateFilter, Empty, FilterBar, Pill, SearchFilter, Section, SelectFilter, ViewButton, dt, money, usePaged } from '../UserProfile/components/ui.jsx';
import { AstroLink, ErrorState, ExportPair, LoadingState, UserLink, useToast } from '../Services/components/ServiceBits.jsx';
import { Amount, TxDetails, iso } from './components/FinanceBits.jsx';
import PaymentDetails from './components/PaymentDetails.jsx';
import '../Users/UsersPage.css';
import '../UserProfile/UserProfilePage.css';
import '../Services/ServicesPage.css';
import './FinanceDesign.css';

const STATUSES = ['Success', 'Pending', 'Failed', 'Reversed', 'Refunded'];
const EMPTY_FILTERS = { query: '', category: 'all', status: 'all', service: 'all', user: 'all', astrologer: 'all', from: '', to: '', min: '', max: '' };

/**
 * Finance → Payment Transactions (mode "all") and User Wallet Deposits
 * (mode "deposits"). Both read the same wallet index as Wallet Overview and
 * the User Profile Wallet tab.
 */
export default function TransactionsPage({ mode = 'all', initialQuery = '' }) {
  const payments = mode === 'payments';
  const deposits = mode === 'deposits';
  const [state, setState] = useState({ status: 'loading', index: null, message: '' });
  const [f, setF] = useState({ ...EMPTY_FILTERS, query: initialQuery });
  const [open, setOpen] = useState(null);
  const [notify, toastNode] = useToast();
  useEffect(() => {
    let live = true;
    loadWalletIndex().then((index) => live && setState({ status: 'ready', index, message: '' }), (e) => live && setState({ status: 'error', index: null, message: e.message }));
    return () => {
      live = false;
    };
  }, []);
  const set = (p) => setF((s) => ({ ...s, ...p }));
  const base = useMemo(() => (state.index?.rows ?? []).filter((r) => payments ? isServicePayment(r) : !deposits || r.category === 'Wallet Deposit'), [state.index, deposits, payments]);
  const paymentOptions = useMemo(() => {
    const users = new Map();
    const astrologers = new Map();
    const services = new Set();
    if (payments) {
      for (const row of base) {
        users.set(row.userId, row.userName);
        if (row.astroId && row.astroName) astrologers.set(row.astroId, row.astroName);
        if (row.serviceType) services.add(row.serviceType);
      }
    }
    const sortNames = (entries) => [...entries].sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
    return { users: sortNames(users), astrologers: sortNames(astrologers), services: [...services].sort() };
  }, [base, payments]);
  const rows = useMemo(() => {
    const q = f.query.trim().toLowerCase();
    const from = f.from ? new Date(`${f.from}T00:00:00`).getTime() : null;
    const to = f.to ? new Date(`${f.to}T23:59:59`).getTime() : null;
    const list = base.filter(
      (r) =>
        (f.category === 'all' || r.category === f.category) &&
        (f.status === 'all' || r.status === f.status) &&
        (f.service === 'all' || r.serviceType === f.service) &&
        (f.user === 'all' || r.userId === f.user) &&
        (f.astrologer === 'all' || r.astroId === f.astrologer) &&
        (f.min === '' || (r.debit ?? 0) >= Number(f.min)) &&
        (f.max === '' || (r.debit ?? 0) <= Number(f.max)) &&
        (from === null || r.at >= from) &&
        (to === null || r.at <= to) &&
        (!q || r.id.toLowerCase().includes(q) || r.userId.toLowerCase().includes(q) || r.userName.toLowerCase().includes(q) || (r.serviceId ?? '').toLowerCase().includes(q))
    );
    return list.sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));
  }, [base, f]);
  const paged = usePaged(rows, 10, JSON.stringify(f));

  const columns = [
    { header: 'Transaction ID', value: (r) => r.id, width: 18 },
    { header: 'User', value: (r) => `${r.userName} (${r.userId})`, width: 28 },
    ...(deposits ? [] : [{ header: 'Type', value: (r) => r.category, width: 16 }, { header: 'Service Type', value: (r) => r.serviceType, width: 14 }]),
    { header: deposits ? 'Deposit Amount' : 'Credit', value: (r) => r.credit ?? '', width: 12 },
    ...(deposits ? [] : [{ header: 'Debit', value: (r) => r.debit ?? '', width: 12 }]),
    { header: 'Status', value: (r) => r.status, width: 11 },
    { header: 'Date / Time', value: (r) => dt(iso(r.at)), width: 20 },
    ...(deposits ? [] : [{ header: 'Related Service', value: (r) => r.serviceId ?? '', width: 16 }, { header: 'Astrologer', value: (r) => (r.astroId ? `${r.astroName} (${r.astroId})` : ''), width: 28 }]),
    { header: 'Payment Method', value: (r) => r.method ?? '', width: 14 },
    { header: 'Gateway / Reference', value: (r) => r.gatewayRef ?? '', width: 18 },
  ];

  const paymentColumns = [
    { key: 'id', header: 'Payment ID', primary: true, render: (row) => <span className="p-mono">{row.id}</span> },
    { key: 'user', header: 'User', render: (row) => <UserLink id={row.userId} name={row.userName} /> },
    { key: 'service', header: 'Service type', render: (row) => <span className="p-desc"><span>{row.serviceType}</span><small className="p-mono">{row.serviceId}</small></span> },
    { key: 'astro', header: 'Astrologer', render: (row) => row.astroId ? <AstroLink id={row.astroId} name={row.astroName} /> : '—' },
    { key: 'amount', header: 'Gross amount', className: 'is-num', render: (row) => <strong>{money(row.debit)}</strong> },
    { key: 'method', header: 'Payment method', render: (row) => row.method ?? '—' },
    { key: 'date', header: 'Payment date', render: (row) => dt(iso(row.at)) },
    { key: 'status', header: 'Payment status', render: (row) => <Pill value={row.status} /> },
    { key: 'details', header: 'Details', render: (row) => <ViewButton label="View" onClick={() => setOpen(row)} /> },
  ];

  return (
    <div className="users services fin-page">
      <header className="ph">
        <div>
          <h1>{deposits ? 'User Wallet Deposits' : payments ? 'Payments' : 'Payment Transactions'}</h1>
        </div>
      </header>
      {state.status === 'loading' && <LoadingState label="Loading transactions" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ready' && payments && <PaymentsAnalytics rows={base} />}
      {state.status === 'ready' && payments && (
        <Section className="card payments-directory" id="payment-directory" title="Payment directory">
          <div className="finance-directory-filters" role="group" aria-label="Payment directory filters">
            <SelectFilter label="Payment status" value={f.status} onChange={(status) => set({ status })} options={[['all', 'All statuses'], ...STATUSES]} />
            <SelectFilter label="Service type" value={f.service} onChange={(service) => set({ service })} options={[['all', 'All services'], ...paymentOptions.services]} />
            <SelectFilter label="User" value={f.user} onChange={(user) => set({ user })} options={[['all', 'All users'], ...paymentOptions.users]} />
            <SelectFilter label="Astrologer" value={f.astrologer} onChange={(astrologer) => set({ astrologer })} options={[['all', 'All astrologers'], ...paymentOptions.astrologers]} />
            <div className="u-field p-filter">
              <label className="u-label" htmlFor="payment-min">Min ₹</label>
              <input id="payment-min" className="u-input" type="number" min="0" max={f.max || undefined} step="any" placeholder="0" value={f.min} onChange={(event) => set({ min: event.target.value })} />
            </div>
            <div className="u-field p-filter">
              <label className="u-label" htmlFor="payment-max">Max ₹</label>
              <input id="payment-max" className="u-input" type="number" min={f.min || '0'} step="any" placeholder="Any" value={f.max} onChange={(event) => set({ max: event.target.value })} />
            </div>
          </div>
          <DataTable caption="Service payments" rows={paged.rows} columns={paymentColumns} onRowClick={setOpen}
            empty={<Empty title="No matching payments" text="Change or clear the filters." />} />
          <div className="tq-pager">{paged.pager('payments', { compact: true })}</div>
        </Section>
      )}
      {state.status === 'ready' && !payments && (
        <Section className="card" id="ft-list" title={deposits ? 'Deposits' : 'Transactions'} actions={<ExportPair title={deposits ? 'User Wallet Deposits' : 'Payment Transactions'} columns={columns} rows={rows} fileBase={deposits ? 'astroconnect-wallet-deposits' : 'astroconnect-payment-transactions'} notify={notify} />}>
          {!deposits && (
            <FilterBar>
              <SearchFilter label="Search" value={f.query} onChange={(v) => set({ query: v })} placeholder="Transaction, User or service ID / name" />
              <DateFilter label="From" value={f.from} max={f.to || undefined} onChange={(from) => set({ from })} />
              <DateFilter label="To" value={f.to} min={f.from || undefined} onChange={(to) => set({ to })} />
            </FilterBar>
          )}
          <DataTable
            caption={deposits ? 'Wallet deposits' : 'Payment transactions'}
            rows={paged.rows}
            onRowClick={setOpen}
            empty={<Empty title="No matching transactions" text="Change or clear the filters." />}
            columns={[
              { key: 'id', header: 'Transaction ID', primary: true, render: (r) => <span className="p-mono">{r.id}</span> },
              { key: 'u', header: 'User', render: (r) => <UserLink id={r.userId} name={r.userName} /> },
              ...(deposits ? [] : [{ key: 't', header: 'Type', render: (r) => <span className="p-desc"><span>{r.category}</span><span className="p-small">{r.serviceType}</span></span> }]),
              { key: 'amt', header: deposits ? 'Deposit Amount' : 'Amount', className: 'is-num', render: (r) => <Amount row={r} /> },
              { key: 'st', header: 'Status', render: (r) => <Pill value={r.status} /> },
              { key: 'at', header: 'Date / Time', render: (r) => dt(iso(r.at)) },
              ...(deposits ? [] : [{ key: 'svc', header: 'Related Service / Astrologer', render: (r) => (r.serviceId ? <span className="p-desc"><span className="p-mono">{r.serviceId}</span>{r.astroId && <AstroLink id={r.astroId} name={r.astroName} />}</span> : '—') }]),
              { key: 'm', header: 'Method / Reference', render: (r) => <span className="p-desc"><span>{r.method ?? '—'}</span><span className="p-small p-mono">{r.gatewayRef ?? ''}</span></span> },
              { key: 'v', header: 'Details', render: (r) => <ViewButton onClick={() => setOpen(r)} /> },
            ]}
          />
          <div className="tq-pager">{paged.pager(deposits ? 'deposits' : 'transactions')}</div>
        </Section>
      )}
      {open && (payments && isServicePayment(open)
        ? <PaymentDetails row={open} rows={state.index.rows} onClose={() => setOpen(null)} />
        : <TxDetails row={open} rows={state.index.rows} onClose={() => setOpen(null)} onOpen={setOpen} />)}
      {toastNode}
    </div>
  );
}
