import { useMemo, useState } from 'react';
import BarChart from '../../../components/charts/BarChart.jsx';
import { formatNumber } from '../../../components/charts/chartUtils.js';
import { allAstrologers } from '../../../data/astrologerStatus.js';
import { getAstrologerWallet } from '../../../data/astrologersStore.js';
import { getUser } from '../../../data/usersStore.js';
import { affectsBalance } from '../../../data/walletIndex.js';
import { astrologerProfilePath, userProfilePath } from '../../../router/navigation.js';
import { href } from '../../../router/useHashRoute.js';
import { DataTable, DetailPanel, Empty, Fields, Pill, SubHeading, dt, money, usePaged } from '../../UserProfile/components/ui.jsx';
import { transactionTime } from './FinanceBits.jsx';
import { compactRupees, walletActivity, WALLET_SERIES } from './walletActivity.js';

const walletBalance = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const EMPTY_FILTERS = { search: '', balance: '', status: '', days: '' };
const BALANCE_BANDS = [
  [1000, 'Up to ₹1,000'],
  [5000, '₹1,000 – ₹5,000'],
  [20000, '₹5,000 – ₹20,000'],
  [Infinity, 'Above ₹20,000'],
];

function transactionLabel(row, wallet) {
  if (wallet.kind === 'astrologer' && row.category === 'Withdrawal') {
    if (row.method === 'UPI') return 'Payout to UPI';
    if (row.method === 'Bank Account') return 'Payout to bank account';
    return 'Payout';
  }
  if (row.category === 'Wallet Payment') return 'Service payment';
  return row.category;
}

function walletEntry(owner, kind, balance, transactions) {
  const walletPath = kind === 'user' ? userProfilePath(owner.id) : astrologerProfilePath(owner.id);
  const activity = transactions.reduce((summary, row) => {
    if (row.affects) {
      summary.credits += row.credit ?? 0;
      summary.debits += row.debit ?? 0;
    }
    if (row.status === 'Pending' || row.status === 'Processing') summary.pending += 1;
    summary.last = Math.max(summary.last, row.at || 0);
    return summary;
  }, { credits: 0, debits: 0, pending: 0, last: 0 });
  return {
    kind, owner, balance, transactions, ...activity,
    id: `WAL-${owner.id}`,
    url: `${href(walletPath)}?tab=wallet`,
  };
}

function walletDirectory(index) {
  const userRows = new Map();
  for (const row of index.rows) {
    if (row.direct) continue;
    if (!userRows.has(row.userId)) userRows.set(row.userId, []);
    userRows.get(row.userId).push({ ...row, affects: affectsBalance(row) });
  }

  const users = [];
  for (const [id, balance] of Object.entries(index.balances)) {
    const user = getUser(id);
    if (user) users.push(walletEntry(user, 'user', balance, userRows.get(id) ?? []));
  }

  const astrologers = [];
  for (const owner of allAstrologers()) {
    const record = getAstrologerWallet(owner.id);
    if (!record) continue;
    const { wallet } = record;
    const payoutMethods = new Map(wallet.withdrawals.map((row) => [row.id, row.method]));
    const rows = wallet.transactions
      .filter((row) => row.affects || row.serviceType === 'Withdrawal')
      .map((row) => ({ ...row, at: Date.parse(row.at), category: row.serviceType, method: payoutMethods.get(row.ref) }));
    astrologers.push(walletEntry(owner, 'astrologer', wallet.available, rows));
  }
  return { user: users, astrologer: astrologers };
}

const sum = (wallets, key) => wallets.reduce((total, wallet) => total + wallet[key], 0);

export default function WalletsLayout({ index, onOpenTransaction }) {
  const [kind, setKind] = useState('user');
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const directory = useMemo(() => walletDirectory(index), [index]);
  const { cards, activity, recent, asOf } = useMemo(() => {
    const now = Date.now();
    const all = [...directory.user, ...directory.astrologer];
    const transactions = all.flatMap((wallet) => wallet.transactions.map((row) => ({ row, wallet })));
    return {
      cards: [
        ['Total wallet balance', money(sum(all, 'balance')), `${formatNumber(all.length)} wallets`, ''],
        ['User wallet balance', money(sum(directory.user, 'balance')), `${formatNumber(directory.user.length)} user wallets`, 'k-info'],
        ['Astrologer wallet balance', money(sum(directory.astrologer, 'balance')), `${formatNumber(directory.astrologer.length)} astrologer wallets`, 'k-plum'],
        ['Total wallet credits', money(sum(all, 'credits')), 'Deposits, refunds, and settlements', 'k-ok'],
        ['Total wallet debits', money(sum(all, 'debits')), 'Service payments and withdrawals', ''],
        ['Pending wallet transactions', formatNumber(sum(all, 'pending')), 'Pending and processing', 'k-warn'],
      ],
      activity: walletActivity(transactions.map(({ row }) => row), true,
        (row) => row.affects && row.status !== 'Pending' && row.status !== 'Processing'),
      recent: transactions.filter(({ row }) => row.at && row.at <= now).sort((a, b) => b.row.at - a.row.at).slice(0, 7),
      asOf: now,
    };
  }, [directory]);

  const filtered = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    const cutoff = Date.now() - Number(filters.days) * 86400000;
    const band = filters.balance === '' ? null : Number(filters.balance);
    return directory[kind].filter((wallet) => (
      (!search || [wallet.owner.name, wallet.owner.id, wallet.id].some((value) => value.toLowerCase().includes(search)))
      && (!filters.status || wallet.owner.status === filters.status)
      && (!filters.days || wallet.last >= cutoff)
      && (band === null || (
        wallet.balance > (BALANCE_BANDS[band - 1]?.[0] ?? -Infinity)
        && wallet.balance <= BALANCE_BANDS[band][0]
      ))
    )).sort((a, b) => b.balance - a.balance || a.id.localeCompare(b.id));
  }, [directory, filters, kind]);
  const paged = usePaged(filtered, 10, kind + JSON.stringify(filters));

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  return (
    <>
      <div className="kpis wallets-kpis" role="region" aria-label="Wallet totals">
        {cards.map(([label, value, description, color]) => (
          <div className={`kpi ${color}`} key={label}>
            <span className="kl"><i />{label}</span>
            <span className="kv">{value}</span>
            <span className="ks">{description}</span>
          </div>
        ))}
      </div>
      <div className="g g21">
        <section className="card">
          <div className="ch">
            <div>
              <h3>Wallet credits and debits</h3>
              <p className="cs">Confirmed transactions, last 12 months</p>
            </div>
          </div>
          <div className="wallets-legend">
            {WALLET_SERIES.map(({ key, label, color }) => (
              <span key={key}><i style={{ background: color }} />{label}</span>
            ))}
          </div>
          <BarChart data={activity} series={WALLET_SERIES} formatValue={money} height={240} labelInterval={2}
            formatTick={(value) => compactRupees.format(value)} ariaLabel="Monthly wallet credits and debits" />
        </section>
        <section className="card">
          <div className="ch"><h3>Recent transactions</h3></div>
          {recent.length ? (
            <ul className="wallets-recent">
              {recent.map(({ row, wallet }) => {
                const credit = row.credit != null;
                const status = ['Pending', 'Processing', 'Failed', 'Reversed'].includes(row.status) ? row.status : null;
                const content = (
                  <>
                    <i style={{ background: credit ? 'var(--fin-ok)' : 'var(--fin-gold)' }} />
                    <span><b>{transactionLabel(row, wallet)}</b><small>{row.id} · {wallet.owner.name}{status ? ` · ${status}` : ''}</small></span>
                    <span>
                      <b className={credit ? 'p-credit' : undefined}>{credit ? '+' : '−'}{money(row.credit ?? row.debit ?? 0)}</b>
                      <small><time dateTime={new Date(row.at).toISOString()} title={dt(row.at)}>{transactionTime(row.at, asOf)}</time></small>
                    </span>
                  </>
                );
                return <li key={`${wallet.kind}-${row.id}`}>{wallet.kind === 'user'
                  ? <button type="button" onClick={() => onOpenTransaction(row)}>{content}</button>
                  : <a href={wallet.url}>{content}</a>}</li>;
              })}
            </ul>
          ) : <p className="cs">No wallet transactions yet.</p>}
        </section>
      </div>
      <section className="card wallets-directory" aria-labelledby="wallet-directory-title">
        <div className="ch">
          <div>
            <h3 id="wallet-directory-title">Wallet directory</h3>
            <p className="cs">Select a wallet to see its full transaction timeline.</p>
          </div>
        </div>
        <div className="wallet-directory-tabs" role="group" aria-label="Wallet owner type">
          <button type="button" aria-pressed={kind === 'user'} onClick={() => setKind('user')}>
            User wallets <span className="wallet-directory-tab-count">{formatNumber(directory.user.length)}</span>
          </button>
          <button type="button" aria-pressed={kind === 'astrologer'} onClick={() => setKind('astrologer')}>
            Astrologer wallets <span className="wallet-directory-tab-count">{formatNumber(directory.astrologer.length)}</span>
          </button>
        </div>
        <div className="wallets-filters">
          <label>Owner or wallet ID<input name="search" type="search" placeholder="Search" value={filters.search} onChange={changeFilter} /></label>
          <label>Balance range<select name="balance" value={filters.balance} onChange={changeFilter}>
            <option value="">Any balance</option>
            {BALANCE_BANDS.map(([, label], i) => <option key={label} value={i}>{label}</option>)}
          </select></label>
          <label>Wallet status<select name="status" value={filters.status} onChange={changeFilter}>
            <option value="">Any status</option>
            <option value="Active">Active</option>
            <option value="Suspended">Owner suspended</option>
            <option value="Blocked">Owner blocked</option>
          </select></label>
          <label>Last transaction<select name="days" value={filters.days} onChange={changeFilter}>
            <option value="">Any time</option>
            {[7, 30, 90].map((days) => <option key={days} value={days}>Last {days} days</option>)}
          </select></label>
        </div>
        <DataTable
          caption="Wallet directory"
          rows={paged.rows}
          onRowClick={setSelectedWallet}
          empty={<Empty title="No wallets match these filters" />}
          columns={[
            { key: 'id', header: 'Wallet ID', primary: true, render: (wallet) => <button type="button" className="p-link p-mono" onClick={() => setSelectedWallet(wallet)}>{wallet.id}</button> },
            { key: 'owner', header: 'Owner name', render: (wallet) => <span className="p-desc"><span>{wallet.owner.name}</span><small className="p-small p-mono">{wallet.owner.id}</small></span> },
            { key: 'kind', header: 'Owner type', render: (wallet) => wallet.kind === 'user' ? 'User' : 'Astrologer' },
            { key: 'balance', header: 'Available balance', className: 'is-num', render: (wallet) => <strong>{walletBalance.format(wallet.balance)}</strong> },
            { key: 'credits', header: 'Total credits', className: 'is-num', render: (wallet) => <span className="p-credit">{money(wallet.credits)}</span> },
            { key: 'debits', header: 'Total debits', className: 'is-num', render: (wallet) => money(wallet.debits) },
            { key: 'last', header: 'Last transaction', render: (wallet) => dt(wallet.last) },
            { key: 'status', header: 'Wallet status', render: (wallet) => <Pill value={wallet.owner.status} /> },
          ]}
        />
        {paged.pager('wallets', { compact: true })}
      </section>
      {selectedWallet && (
        <WalletTimeline key={selectedWallet.id} wallet={selectedWallet} onClose={() => setSelectedWallet(null)} />
      )}
    </>
  );
}

function WalletTimeline({ wallet, onClose }) {
  const [direction, setDirection] = useState('all');
  const transactions = useMemo(() => wallet.transactions
    .filter((row) => direction === 'all' || row[direction] != null)
    .sort((a, b) => b.at - a.at || a.id.localeCompare(b.id)), [wallet, direction]);
  const paged = usePaged(transactions, 10, direction);

  return (
    <DetailPanel className="wallet-timeline-panel" title={wallet.owner.name} subtitle={`${wallet.id} · ${wallet.kind === 'user' ? 'User' : 'Astrologer'} wallet`} onClose={onClose}>
      <section className="wallet-timeline-summary" aria-label="Wallet summary">
        <dl className="wallet-timeline-balance">
          <div><dt>Available balance</dt><dd>{money(wallet.balance)}</dd></div>
          <div><dt>Wallet status</dt><dd><Pill value={wallet.owner.status} /></dd></div>
        </dl>
        <Fields columns={2} items={[
          ['Total credits', money(wallet.credits)],
          ['Total debits', money(wallet.debits)],
        ]} />
        <a className="finance-tool-link" href={wallet.url}>Open owner’s wallet profile</a>
      </section>
      <div className="wallet-timeline-toolbar">
        <SubHeading>Transaction timeline</SubHeading>
        <div className="wallet-activity__period" role="group" aria-label="Transaction direction">
          {[['all', 'All'], ['credit', 'Credits'], ['debit', 'Debits']].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={key === direction} onClick={() => setDirection(key)}>{label}</button>
          ))}
        </div>
      </div>
      {paged.rows.length ? (
        <ul className="wallet-timeline">
          {paged.rows.map((row) => {
            const credit = row.credit != null;
            return (
              <li key={row.id} className={credit ? 'is-credit' : undefined}>
                <div>
                  <strong>{transactionLabel(row, wallet)}</strong>
                  <small>{row.id} · {dt(row.at)}</small>
                  {row.serviceId && <small>{row.serviceType} · {row.serviceId}</small>}
                </div>
                <div>
                  <strong className={credit ? 'p-credit' : undefined}>
                    {credit ? '+' : '−'}{money(row.credit ?? row.debit)}
                  </strong>
                  <Pill value={row.status} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : <Empty title="No matching wallet transactions" />}
      {paged.pager('transactions', { compact: true })}
    </DetailPanel>
  );
}
