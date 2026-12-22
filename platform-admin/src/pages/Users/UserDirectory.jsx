import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../components/icons.jsx';
import { formatNumber } from '../../components/charts/chartUtils.js';
import { href } from '../../router/useHashRoute.js';
import { userProfilePath } from '../../router/navigation.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { countByStatus, filterUsers, formatDate, sortUsers } from '../../data/usersStore.js';
import UserCardList from './components/UserCardList.jsx';
import Pagination from './components/Pagination.jsx';
import ActionsMenu from './components/ActionsMenu.jsx';
import { Avatar, StatusBadge } from './components/UserBits.jsx';
import './UserDirectory.css';

// People Management → Users → User Directory: search, filter, table and a
// preview of the selected user. Uses the same users, filters, sorting,
// exports and status actions as before; only the layout changed.

const MODES = [
  ['name', 'Name', 'Search by name…'],
  ['id', 'User ID', 'Search by User ID…'],
  ['email', 'Email', 'Search by email…'],
  ['phone', 'Phone', 'Search by mobile number…'],
];
const STATUS_CHIPS = [
  ['all', 'All', 'total'],
  ['Active', 'Active', 'Active'],
  ['Suspended', 'Suspended', 'Suspended'],
  ['Blocked', 'Blocked', 'Blocked'],
];
const RANGES = [
  ['any', 'Any time'],
  ['7', 'Last 7 days'],
  ['30', 'Last 30 days'],
  ['365', 'Last 12 months'],
  ['custom', 'Custom dates'],
];
const SORTS = {
  new: { key: 'registeredAt', dir: 'desc', label: 'Newest first' },
  old: { key: 'registeredAt', dir: 'asc', label: 'Oldest first' },
  name: { key: 'name', dir: 'asc', label: 'Name A–Z' },
  active: { key: 'lastActiveAt', dir: 'desc', label: 'Last active' },
  id: { key: 'id', dir: 'asc', label: 'User ID' },
  status: { key: 'status', dir: 'asc', label: 'Status' },
};
const STATUS_LABEL = { all: 'All', Active: 'Active', Suspended: 'Suspended', Blocked: 'Blocked', restricted: 'Suspended + Blocked' };
const DAY = 864e5;

const isoDay = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function relative(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 60) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} months ago`;
  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

function matchesMode(u, mode, q) {
  if (!q) return true;
  if (mode === 'phone') {
    const digits = q.replace(/\D/g, '');
    return digits.length > 0 && u.mobile.replace(/\D/g, '').includes(digits);
  }
  const field = mode === 'id' ? u.id : mode === 'email' ? u.email : u.name;
  return field.toLowerCase().includes(q);
}

export default function UserDirectory({ users, status, onStatus, onAction, showToast }) {
  const [mode, setMode] = useState('name');
  const [query, setQuery] = useState('');
  const [range, setRange] = useState('any');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sortKey, setSortKey] = useState('new');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedId, setSelectedId] = useState(null);
  const [exporting, setExporting] = useState(null);
  const isMobile = useMediaQuery('(max-width: 720px)');
  const [headSlot, setHeadSlot] = useState(null);
  useEffect(() => setHeadSlot(document.getElementById('users-head-actions')), []);

  const deferredQuery = useDeferredValue(query);
  const q = deferredQuery.trim().toLowerCase();
  const dateError = range === 'custom' && from && to && from > to ? 'The start date must be on or before the end date.' : '';
  const dates = useMemo(() => {
    if (range === 'custom') return dateError ? { from: '', to: '' } : { from, to };
    if (range === 'any') return { from: '', to: '' };
    return { from: isoDay(Date.now() - (Number(range) - 1) * DAY), to: '' };
  }, [range, from, to, dateError]);

  const counts = useMemo(() => countByStatus(users), [users]);
  const filtered = useMemo(
    () => filterUsers(users, { status, ...dates }).filter((u) => matchesMode(u, mode, q)),
    [users, status, dates, mode, q]
  );
  const sorted = useMemo(() => sortUsers(filtered, SORTS[sortKey]), [filtered, sortKey]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasFilters = Boolean(query || status !== 'all' || range !== 'any');
  const selected = users.find((u) => u.id === selectedId) ?? rows[0] ?? null;

  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };
  function onReset() {
    setQuery('');
    onStatus('all');
    setRange('any');
    setFrom('');
    setTo('');
    setPage(1);
  }
  function onPage(p) {
    setPage(Math.min(Math.max(1, p), pageCount));
    document.getElementById('users-directory')?.scrollIntoView({ block: 'start' });
  }
  function onRowClick(event, u) {
    if (event.target.closest('a, button, input, select, [role=menu]')) return;
    setSelectedId(u.id);
  }

  function filterSummary() {
    const parts = [];
    if (q) parts.push(`${MODES.find((m) => m[0] === mode)[1]} contains "${deferredQuery.trim()}"`);
    if (status !== 'all') parts.push(`Status: ${STATUS_LABEL[status]}`);
    if (dates.from || dates.to) {
      parts.push(`Registered ${dates.from ? formatDate(`${dates.from}T00:00:00`) : 'any time'} to ${dates.to ? formatDate(`${dates.to}T00:00:00`) : 'today'}`);
    }
    return parts.length ? parts.join('; ') : 'None (all users)';
  }

  async function onExport(kind) {
    if (!sorted.length) return;
    setExporting(kind);
    try {
      const exporters = await import('../../data/exporters.js');
      if (kind === 'pdf') await exporters.exportUsersPdf(sorted, filterSummary());
      else await exporters.exportUsersExcel(sorted);
      showToast('success', `Exported ${formatNumber(sorted.length)} ${sorted.length === 1 ? 'user' : 'users'} to ${kind === 'pdf' ? 'PDF' : 'Excel'}.`);
    } catch (err) {
      console.warn('Export failed', err);
      showToast('error', `The ${kind === 'pdf' ? 'PDF' : 'Excel'} export could not be created. Please try again.`);
    } finally {
      setExporting(null);
    }
  }

  const placeholder = MODES.find((m) => m[0] === mode)[2];
  const savedViews = [
    { label: 'Suspended + Blocked', active: status === 'restricted', apply: () => reset(onStatus)(status === 'restricted' ? 'all' : 'restricted') },
    { label: 'Joined this week', active: range === '7', apply: () => reset(setRange)(range === '7' ? 'any' : '7') },
    { label: 'Joined this month', active: range === '30', apply: () => reset(setRange)(range === '30' ? 'any' : '30') },
  ];

  let body;
  if (!sorted.length) {
    const searchOnly = q && status === 'all' && range === 'any';
    body = (
      <div className="u-state">
        <Icon name="search" size={22} />
        <p className="u-state__title">{searchOnly ? `No users match “${query.trim()}”` : 'No users match these filters'}</p>
        <p className="u-state__text">
          {searchOnly ? 'Check the spelling, or search by another field instead.' : 'Try a different status or date range, or reset the filters.'}
        </p>
        <button type="button" className="u-btn" onClick={onReset}>Reset filters</button>
      </div>
    );
  } else if (isMobile) {
    body = <UserCardList rows={rows} onAction={onAction} />;
  } else {
    body = (
      <div className="ud-table-wrap">
        <table className="ud-table">
          <caption className="visually-hidden">Users. Select a row to preview the user, or a name to open the full profile.</caption>
          <thead>
            <tr>
              <th scope="col" className="ud-c-user">User</th>
              <th scope="col" className="ud-c-contact">Contact</th>
              <th scope="col" className="ud-c-date">Registered</th>
              <th scope="col" className="ud-c-last">Last active</th>
              <th scope="col" className="ud-c-status">Status</th>
              <th scope="col" className="ud-c-act"><span className="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className={selected?.id === u.id ? 'is-selected' : undefined} aria-selected={selected?.id === u.id} onClick={(e) => onRowClick(e, u)}>
                <td>
                  <div className="ud-user">
                    <Avatar user={u} size={32} />
                    <div className="ud-user__text">
                      <a className="ud-user__name" href={href(userProfilePath(u.id))}>{u.name}</a>
                      <span className="ud-sub">{u.id}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="ud-contact">{u.email}</div>
                  <div className="ud-sub">{u.mobile}</div>
                </td>
                <td className="ud-nowrap">{formatDate(u.registeredAt)}</td>
                <td className="ud-soft">{relative(u.lastActiveAt)}</td>
                <td><StatusBadge status={u.status} /></td>
                <td className="ud-c-act"><ActionsMenu user={u} onAction={onAction} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <>
      {headSlot && createPortal(
      <div className="ud-export">
        <button type="button" className="u-btn" onClick={() => onExport('pdf')} disabled={!sorted.length || Boolean(exporting)} aria-busy={exporting === 'pdf'}>
          <Icon name="download" size={16} />
          {exporting === 'pdf' ? 'Preparing PDF…' : 'Export PDF'}
        </button>
        <button type="button" className="u-btn" onClick={() => onExport('excel')} disabled={!sorted.length || Boolean(exporting)} aria-busy={exporting === 'excel'}>
          <Icon name="download" size={16} />
          {exporting === 'excel' ? 'Preparing Excel…' : 'Export Excel'}
        </button>
      </div>
      , headSlot)}

      <section className="ud-card ud-filters" aria-label="Search and filters">
        <div className="ud-filters__row">
          <div className="ud-seg" role="group" aria-label="Search by">
            {MODES.map(([key, label]) => (
              <button key={key} type="button" className={mode === key ? 'is-on' : undefined} aria-pressed={mode === key} onClick={() => reset(setMode)(key)}>
                {label}
              </button>
            ))}
          </div>
          <label className="ud-search">
            <Icon name="search" size={16} />
            <span className="visually-hidden">Search users</span>
            <input type="search" placeholder={placeholder} value={query} onChange={(e) => reset(setQuery)(e.target.value)} />
          </label>
          <label className="ud-select">
            Registered
            <select value={range} onChange={(e) => reset(setRange)(e.target.value)}>
              {RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="ud-select">
            Sort
            <select value={sortKey} onChange={(e) => reset(setSortKey)(e.target.value)}>
              {Object.entries(SORTS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
            </select>
          </label>
        </div>
        {range === 'custom' && (
          <div className="ud-filters__row ud-dates">
            <label className="ud-select">From<input type="date" value={from} max={to || undefined} onChange={(e) => reset(setFrom)(e.target.value)} /></label>
            <label className="ud-select">To<input type="date" value={to} min={from || undefined} onChange={(e) => reset(setTo)(e.target.value)} /></label>
            {dateError && <span className="ud-error" role="alert">{dateError}</span>}
          </div>
        )}
        <div className="ud-filters__row ud-chips">
          <span className="ud-label">Status</span>
          {STATUS_CHIPS.map(([key, label, countKey]) => (
            <button key={key} type="button" className={`ud-chip${status === key ? ' is-on' : ''}`} aria-pressed={status === key} onClick={() => reset(onStatus)(key)}>
              {label} <span className="ud-chip__n">{formatNumber(counts[countKey])}</span>
            </button>
          ))}
          <span className="ud-divider" aria-hidden="true" />
          <span className="ud-label">Saved views</span>
          {savedViews.map((v) => (
            <button key={v.label} type="button" className={`ud-chip${v.active ? ' is-on' : ''}`} aria-pressed={v.active} onClick={v.apply}>
              {v.label}
            </button>
          ))}
          {hasFilters && (
            <button type="button" className="ud-reset" onClick={onReset}>Reset filters</button>
          )}
        </div>
      </section>

      <div className="ud-split">
        <section id="users-directory" className="ud-card ud-list" aria-label="User directory">
          {body}
          {sorted.length > 0 && (
            <Pagination page={currentPage} pageSize={pageSize} total={sorted.length} onPage={onPage} onPageSize={reset(setPageSize)} />
          )}
        </section>

        {selected && !isMobile && <UserPreview user={selected} onAction={onAction} />}
      </div>
    </>
  );
}

function UserPreview({ user, onAction }) {
  const daysJoined = Math.max(0, Math.floor((Date.now() - new Date(user.registeredAt).getTime()) / DAY));
  const daysIdle = Math.max(0, Math.floor((Date.now() - new Date(user.lastActiveAt).getTime()) / DAY));
  return (
    <aside className="ud-card ud-preview" aria-label="Selected user preview">
      <div className="ud-preview__head">
        <Avatar user={user} size={52} />
        <div className="ud-user__text">
          <div className="ud-preview__name">{user.name}</div>
          <div className="ud-sub">{user.id}</div>
        </div>
        <ActionsMenu user={user} onAction={onAction} showProfileLink={false} />
      </div>
      <div className="ud-preview__tags">
        <StatusBadge status={user.status} showRestriction />
        <span className="ud-tag">{user.accountType}</span>
      </div>
      <dl className="ud-preview__dl">
        <dt>Email</dt><dd className="ud-break">{user.email}</dd>
        <dt>Phone</dt><dd>{user.mobile}</dd>
        <dt>Registered</dt><dd>{formatDate(user.registeredAt)}</dd>
        <dt>Last active</dt><dd>{relative(user.lastActiveAt)}</dd>
      </dl>
      <div className="ud-preview__stats">
        <div><strong>{formatNumber(daysJoined)}</strong><span>Days on platform</span></div>
        <div><strong>{formatNumber(daysIdle)}</strong><span>Days since active</span></div>
      </div>
      <a href={href(userProfilePath(user.id))} className="u-btn u-btn--primary ud-preview__open">Open full profile →</a>
    </aside>
  );
}
