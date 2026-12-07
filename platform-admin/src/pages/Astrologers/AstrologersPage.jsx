import { useCallback, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import Icon from '../../components/icons.jsx';
import { formatNumber } from '../../components/charts/chartUtils.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { ACTIONS, formatDate } from '../../data/usersStore.js';
import { changeAstrologerStatus } from '../../data/astrologerStatus.js';
import {
  EXPERIENCE_BANDS,
  RATING_BANDS,
  SERVICE_KEYS,
  countAstrologers,
  filterAstrologers,
  loadAstrologers,
  sortAstrologers,
} from '../../data/astrologersStore.js';
import Pagination from '../Users/components/Pagination.jsx';
import DirectoryExport from '../Users/components/DirectoryExport.jsx';
import FilterToggle from '../../components/FilterToggle.jsx';
import { href } from '../../router/useHashRoute.js';
import StatusActionDialog from '../Users/components/StatusActionDialog.jsx';
import AstroTable from './components/AstroTable.jsx';
import AstroCardList from './components/AstroCardList.jsx';
import AstroOverview from './components/AstroOverview.jsx';
import '../Users/UsersPage.css';
import './AstrologersPage.css';

// People Management → Astrologers (docs/03-platform-admin/04-people-management/astrologer-management.md §2).

const EMPTY_FILTERS = {
  query: '',
  status: 'all',
  availability: 'all',
  specialization: 'all',
  service: 'all',
  experience: 'all',
  verification: 'all',
  rating: 'all',
  from: '',
  to: '',
};

const SORT_OPTIONS = [
  ['joined:desc', 'Newest joined'],
  ['joined:asc', 'Oldest joined'],
  ['name:asc', 'Name A–Z'],
  ['name:desc', 'Name Z–A'],
  ['experience:desc', 'Experience (most)'],
  ['experience:asc', 'Experience (least)'],
  ['rating:desc', 'Rating (highest)'],
  ['totalServices:desc', 'Total services (most)'],
];

const CARDS = [
  { key: 'all', label: 'Total Astrologers', icon: 'people', tone: 'gold', count: (c) => c.total, hint: () => 'All accounts', apply: { status: 'all', availability: 'all' } },
  { key: 'Active', label: 'Active', icon: 'userCheck', tone: 'green', count: (c) => c.Active, hint: () => 'Can log in and provide services', apply: { status: 'Active', availability: 'all' } },
  { key: 'restricted', label: 'Restricted', icon: 'userBlock', tone: 'amber', count: (c) => c.restricted, hint: (c) => `${formatNumber(c.Suspended)} suspended · ${formatNumber(c.Blocked)} blocked`, apply: { status: 'restricted', availability: 'all' } },
];

export default function AstrologersPage({ session }) {
  const [load, setLoad] = useState({ status: 'loading', list: [], message: '' });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ key: 'joined', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const [exporting, setExporting] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState(() =>
    typeof window !== 'undefined' && window.location.hash.includes('view=directory') ? 'directory' : 'overview'
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const toastTimer = useRef(null);
  const isMobile = useMediaQuery('(max-width: 720px)');
  const uid = useId();

  const fetchList = useCallback(() => {
    let cancelled = false;
    setLoad((s) => ({ ...s, status: 'loading' }));
    loadAstrologers().then(
      (list) => !cancelled && setLoad({ status: 'ready', list, message: '' }),
      (err) => !cancelled && setLoad({ status: 'error', list: [], message: err.message })
    );
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => fetchList(), [fetchList]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  function notify(tone, text) {
    clearTimeout(toastTimer.current);
    setToast({ tone, text });
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  }

  const query = useDeferredValue(filters.query);
  const dateError = filters.from && filters.to && filters.from > filters.to ? 'The start date must be on or before the end date.' : '';
  const criteria = useMemo(() => ({ ...filters, query, from: dateError ? '' : filters.from, to: dateError ? '' : filters.to }), [filters, query, dateError]);
  const counts = useMemo(() => countAstrologers(load.list), [load.list]);
  const filtered = useMemo(() => filterAstrologers(load.list, criteria), [load.list, criteria]);
  const sorted = useMemo(() => sortAstrologers(filtered, sort), [filtered, sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const rows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS);
  const activeCard = CARDS.find((c) => filters.status === c.apply.status && filters.availability === c.apply.availability)?.key ?? null;

  const set = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };

  function onSort(key) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' || key === 'id' ? 'asc' : 'desc' }));
    setPage(1);
  }

  function summary() {
    const parts = [];
    const f = criteria;
    if (f.query.trim()) parts.push(`Search "${f.query.trim()}"`);
    if (f.status !== 'all') parts.push(`Status: ${f.status === 'restricted' ? 'Suspended + Blocked' : f.status}`);
    if (f.availability !== 'all') parts.push(`Availability: ${f.availability}`);
    if (f.specialization !== 'all') parts.push(`Specialization: ${f.specialization}`);
    if (f.service !== 'all') parts.push(`Service: ${SERVICE_KEYS.find(([k]) => k === f.service)[1]}`);
    if (f.experience !== 'all') parts.push(`Experience: ${EXPERIENCE_BANDS.find((b) => b[0] === f.experience)[1]}`);
    if (f.verification !== 'all') parts.push(`KYC: ${f.verification}`);
    if (f.rating !== 'all') parts.push(`Rating: ${RATING_BANDS.find((b) => b[0] === f.rating)[1]}`);
    if (f.from || f.to) parts.push(`Joined ${f.from ? formatDate(`${f.from}T00:00:00`) : 'any time'} to ${f.to ? formatDate(`${f.to}T00:00:00`) : 'today'}`);
    return parts.length ? parts.join('; ') : 'None (all astrologers)';
  }

  async function onExport(kind) {
    setExporting(kind);
    try {
      const { exportAstrologers } = await import('../../data/exporters.js');
      await exportAstrologers(kind, sorted, summary());
      notify('success', `Exported ${formatNumber(sorted.length)} astrologer${sorted.length === 1 ? '' : 's'} to ${kind === 'pdf' ? 'PDF' : 'Excel'}.`);
    } catch (err) {
      console.warn(err);
      notify('error', 'The export could not be created. Please try again.');
    } finally {
      setExporting(null);
    }
  }

  function onConfirm({ reason, notes }) {
    const result = changeAstrologerStatus({ user: dialog.user, action: dialog.action, reason, notes, admin: session });
    if (!result.ok) return result;
    setLoad((s) => ({
      ...s,
      list: s.list.map((a) => (a.id === result.user.id ? { ...a, status: result.user.status, availability: result.user.status === 'Active' ? a.availability : 'Offline' } : a)),
    }));
    setDialog(null);
    notify('success', `${result.user.name}’s account was ${ACTIONS[dialog.action].past} (${result.entry.previousStatus} → ${result.entry.newStatus}). Recorded in the account history.`);
    return result;
  }

  let body;
  if (load.status === 'loading') {
    body = (
      <div className="u-skeleton" role="status" aria-label="Loading astrologers">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="u-skeleton__row" />
        ))}
      </div>
    );
  } else if (load.status === 'error') {
    body = (
      <div className="u-state u-state--error" role="alert">
        <Icon name="alert" size={22} />
        <p className="u-state__title">Astrologers unavailable</p>
        <p className="u-state__text">{load.message} Please try again.</p>
        <button type="button" className="u-btn" onClick={fetchList}>
          <Icon name="refresh" size={16} />
          Retry
        </button>
      </div>
    );
  } else if (!load.list.length) {
    body = (
      <div className="u-state">
        <Icon name="people" size={22} />
        <p className="u-state__title">No astrologers yet</p>
        <p className="u-state__text">Registered astrologer accounts will appear here.</p>
      </div>
    );
  } else if (!sorted.length) {
    body = (
      <div className="u-state">
        <Icon name="search" size={22} />
        <p className="u-state__title">No astrologers match these filters</p>
        <p className="u-state__text">Try a different search or filter, or clear the filters.</p>
        <button type="button" className="u-btn" onClick={() => set(EMPTY_FILTERS)}>
          Clear filters
        </button>
      </div>
    );
  } else {
    const onAction = (user, action) => setDialog({ user, action });
    body = (
      <>
        {isMobile ? <AstroCardList rows={rows} onAction={onAction} /> : <AstroTable rows={rows} sort={sort} onSort={onSort} onAction={onAction} page={currentPage} pageSize={pageSize} />}
        <Pagination page={currentPage} pageSize={pageSize} total={sorted.length} onPage={(p) => setPage(Math.min(Math.max(1, p), pageCount))} onPageSize={(n) => { setPageSize(n); setPage(1); }} itemLabel="astrologers" />
      </>
    );
  }

  const select = (key, label, options) => (
    <div className="u-field">
      <label htmlFor={`${uid}-${key}`} className="u-label">
        {label}
      </label>
      <select id={`${uid}-${key}`} className="u-input u-select" value={filters[key]} onChange={(e) => set({ [key]: e.target.value })}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="users astrologers">
      {view === 'overview' ? (
        <AstroOverview counts={counts} list={load.list} onOpenDirectory={() => setView('directory')} />
      ) : (
        <>
          <div className="ao-back-row">
            <button type="button" className="btn-g ao-back-btn" onClick={() => setView('overview')}>
              ← Back to Overview
            </button>
          </div>
      <section id="astro-directory" className="u-directory" aria-labelledby="astro-dir-title">
        <div className="u-toolbar">
          <div id={`${uid}-filters`} className={`u-toolbar__filters${filtersOpen ? ' is-open' : ''}`}>
            <FilterToggle open={filtersOpen} onToggle={() => setFiltersOpen((v) => !v)} controls={`${uid}-filters`} active={hasFilters && !filters.query} />
            <div className="u-field">
              <label htmlFor={`${uid}-sort`} className="u-label">
                Sort by
              </label>
              <select
                id={`${uid}-sort`}
                className="u-input u-select"
                value={SORT_OPTIONS.some(([v]) => v === `${sort.key}:${sort.dir}`) ? `${sort.key}:${sort.dir}` : ''}
                onChange={(e) => {
                  const [key, dir] = e.target.value.split(':');
                  setSort({ key, dir });
                  setPage(1);
                }}
              >
                {!SORT_OPTIONS.some(([v]) => v === `${sort.key}:${sort.dir}`) && <option value="">Custom column sort</option>}
                {SORT_OPTIONS.map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            {select('status', 'Account Status', [['all', 'All'], ['Active', 'Active'], ['Suspended', 'Suspended'], ['Blocked', 'Blocked'], ...(filters.status === 'restricted' ? [['restricted', 'Suspended + Blocked']] : [])])}
            <h2 id="astro-dir-title" className="ao-dir-heading">
              Astrologer Directory
            </h2>
            <div className={`ao-search-wrap${searchOpen || filters.query ? ' is-open' : ''}`}>
              <button
                type="button"
                className="u-btn ao-search-btn"
                aria-label="Search astrologers"
                onClick={() => {
                  setSearchOpen(true);
                  setTimeout(() => searchRef.current?.focus(), 60);
                }}
              >
                <Icon name="search" size={18} />
              </button>
              <label htmlFor={`${uid}-q`} className="visually-hidden">
                Search astrologers
              </label>
              <input
                ref={searchRef}
                id={`${uid}-q`}
                type="search"
                className="u-input ao-search-input"
                placeholder="Search name, ID..."
                value={filters.query}
                onChange={(e) => set({ query: e.target.value })}
                onBlur={() => {
                  if (!filters.query) setSearchOpen(false);
                }}
                autoComplete="off"
              />
              {filters.query && (
                <button
                  type="button"
                  className="u-search__clear"
                  aria-label="Clear search"
                  onClick={() => {
                    set({ query: '' });
                    setSearchOpen(false);
                  }}
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </div>
            <button
              type="button"
              className="u-btn ao-export-btn"
              aria-busy={exporting === 'pdf'}
              disabled={!sorted.length || load.status !== 'ready' || exporting === 'pdf'}
              onClick={() => onExport('pdf')}
            >
              <Icon name="download" size={16} />
              Export PDF
            </button>
          </div>
        </div>
        {body}
      </section>
        </>
      )}

      <div className="u-toast-region" aria-live="polite" role="status">
        {toast && (
          <div className={`u-toast u-toast--${toast.tone}`}>
            <Icon name={toast.tone === 'success' ? 'check' : 'alert'} size={18} />
            <span>{toast.text}</span>
            <button type="button" className="u-toast__close" aria-label="Dismiss" onClick={() => setToast(null)}>
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
      </div>

      {dialog && (
        <StatusActionDialog key={`${dialog.user.id}-${dialog.action}`} user={dialog.user} action={dialog.action} subject="astrologer" onConfirm={onConfirm} onCancel={() => setDialog(null)} />
      )}
    </div>
  );
}
