import { useState } from 'react';
import { FILTERS, SUB_FILTERS, FOLLOW_FILTERS } from '@/data/mockAudience.js';
import { audienceActions, audienceCounts, effectiveFilters, subStatus, visibleUsers } from '@/hooks/useAudience.js';
import CustomerCard, { Ic } from './CustomerCard.jsx';

const PER_PAGE = 10;
const UNIT = { all: ['user', 'users'], followers: ['follower', 'followers'], subscribers: ['subscriber', 'subscribers'] };

const Select = ({ k, label, options, value }) => (
  <label className="au-sel">
    <span className="au-sel__k">{label}</span>
    <select value={value} onChange={(e) => audienceActions.setFilter(k, e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>
);

// The one Audience list (AD-135): summary, All Users / Followers / Subscribers tabs, search by name or User ID,
// subscription / follow filters and pages (AD-137). Filter state lives in the store, so it is
// kept while a profile is open and when coming back (AD-77).
export default function AudienceList({ s, onView }) {
  const f = s.filters;
  const eff = effectiveFilters(f);
  const set = audienceActions.setFilter;
  const c = audienceCounts(s.list);
  const users = visibleUsers(s.list, f);
  const pages = Math.max(1, Math.ceil(users.length / PER_PAGE));
  const page = Math.min(f.page, pages);
  const rows = users.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const [showFilters, setShowFilters] = useState(false);
  const active = (f.q.trim() ? 1 : 0) + (eff.subF !== 'all' ? 1 : 0) + (eff.followF !== 'all' ? 1 : 0);
  const [one, many] = UNIT[f.f];
  const subsInTab = s.list.filter((u) => subStatus(u) !== 'none');
  const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

  return (
    <div className="au-list">
      <dl className="au-stats">
        <div><dt>Total users</dt><dd>{c.total}</dd><small>All relationships</small></div>
        <div><dt>Current followers</dt><dd>{c.followers}</dd><small>{pct(c.followers, c.total)}% of all users</small></div>
        <div><dt>Active subscribers</dt><dd>{c.active}</dd><small className="au-tiers">{c.byTier.map(([t, n]) => <span key={t} className={`t-${t.toLowerCase()}`} title={`${t}: ${n}`}><Ic n="diamond" size={10} />{n}<span className="au-sr"> {t}</span></span>)}</small></div>
        <div><dt>Expired subscribers</dt><dd>{c.expired}</dd><small>{pct(c.expired, c.subscribers)}% of all subscribers</small></div>
      </dl>

      <div className="au-tabs" role="tablist" aria-label="Audience">
        {FILTERS.map(([v, l]) => (
          <button type="button" role="tab" key={v} aria-selected={f.f === v} className="au-tab" onClick={() => set('f', v)}>
            {l}<span className="au-count">{v === 'all' ? c.total : v === 'followers' ? c.followers : c.subscribers}</span>
          </button>
        ))}
      </div>

      <div className="au-tools">
        <label className="au-search">
          <Ic n="search" size={16} /><span className="au-sr">Search customers</span>
          <input type="search" placeholder="Search by name or User ID" value={f.q} onChange={(e) => set('q', e.target.value)} />
        </label>
        <button type="button" className={`au-btn au-filters-btn${active ? ' is-set' : ''}`} aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
          <Ic n="filter" size={15} />Filters{active > 0 && <span className="au-count">{active}</span>}
        </button>
        <div className={`au-filters${showFilters ? ' is-open' : ''}`}>
          {f.f !== 'subscribers' && <Select k="subF" label="Subscription" options={SUB_FILTERS} value={eff.subF} />}
          {f.f !== 'followers' && <Select k="followF" label="Follow" options={FOLLOW_FILTERS} value={eff.followF} />}
        </div>
      </div>

      {f.f === 'subscribers' && (
        <div className="au-chips" role="group" aria-label="Subscription status">
          {[['all', 'All', subsInTab.length], ['active', 'Active', c.active], ['expired', 'Expired', c.expired]].map(([v, l, n]) => (
            <button type="button" key={v} className={`au-chip${eff.subF === v ? ' is-on' : ''}`} aria-pressed={eff.subF === v} onClick={() => set('subF', v)}>{l}<span className="au-count">{n}</span></button>
          ))}
        </div>
      )}

      <div className="au-meta">
        <span>{users.length ? `Showing ${(page - 1) * PER_PAGE + 1}–${(page - 1) * PER_PAGE + rows.length} of ${users.length} ${users.length === 1 ? one : many}` : `No ${many} found`}
          {active > 0 && <> · <button type="button" className="au-link" onClick={audienceActions.resetFilters}>Clear filters</button></>}</span>
      </div>

      {rows.length ? (
        <div className="au-table">
          <div className="au-thead" aria-hidden="true"><span>Customer</span><span>Relationship</span><span>Customer since</span><span>Last activity</span><span /></div>
          <ul className="au-rows">{rows.map((u) => <CustomerCard key={u.uid} u={u} onView={onView} />)}</ul>
        </div>
      ) : (
        <div className="au-empty">
          <span className="au-empty__ic"><Ic n={f.q.trim() ? 'search' : 'users'} size={22} /></span>
          <b>{f.q.trim() ? `No results for “${f.q.trim()}”` : `No ${many} match these filters`}</b>
          <span>{f.q.trim() ? 'Check the spelling, or search by User ID — for example U-44821.' : 'Try a different filter.'}</span>
          {active > 0 && <button type="button" className="au-btn" onClick={audienceActions.resetFilters}>Clear filters</button>}
        </div>
      )}

      {pages > 1 && (
        <nav className="au-pager" aria-label="Pages">
          <span>Page <b>{page}</b> of <b>{pages}</b> · {PER_PAGE} per page</span>
          <div className="au-pager__b">
            <button type="button" className="au-pb" disabled={page === 1} onClick={() => set('page', page - 1)}><Ic n="chevL" size={14} />Previous</button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button type="button" key={n} className={`au-pb au-pnum${n === page ? ' is-on' : ''}`} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => set('page', n)}>{n}</button>
            ))}
            <button type="button" className="au-pb" disabled={page === pages} onClick={() => set('page', page + 1)}>Next<Ic n="chevR" size={14} /></button>
          </div>
        </nav>
      )}

      <p className="au-note">Follow is free and never subscribes; subscribing is paid and also follows. Counts here are sample data.</p>
    </div>
  );
}
