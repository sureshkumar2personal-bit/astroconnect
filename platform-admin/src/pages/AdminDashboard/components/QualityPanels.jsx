import { useEffect, useId, useState } from 'react';
import { formatNumber, formatRupees } from '../../../components/charts/chartUtils.js';
import { loadServiceIndex } from '../../../data/serviceIndex.js';
import { astrologerProfilePath } from '../../../router/navigation.js';
import { href } from '../../../router/useHashRoute.js';
import { EmptyNote } from './Common.jsx';

const DAY = 24 * 60 * 60 * 1000;
const WITH_ADMIN = new Set(['Open', 'Under Investigation']);

// Derived only from the shared service records (Services, Disputes, Ratings
// pages use the same index). Nothing here is stored or generated.
function summarise(index) {
  const clock = index.snapshot;
  const dayStart = new Date(clock);
  dayStart.setHours(0, 0, 0, 0);
  const from = dayStart.getTime();
  const today = (t) => t != null && t >= from && t <= clock;

  const lowRatings = index.reviews.filter((r) => r.rating <= 2 && r.at >= clock - 7 * DAY && r.at <= clock).length;
  const disputesWithAdmin = index.disputes.filter((d) => WITH_ADMIN.has(d.status)).length;
  const complaintsOpen = index.complaints.filter((c) => WITH_ADMIN.has(c.status)).length;

  const byAstro = new Map();
  const add = (row, at) => {
    if (!today(at)) return;
    const a = byAstro.get(row.astroId) ?? { id: row.astroId, name: row.astroName, sessions: 0, gross: 0 };
    a.sessions += 1;
    a.gross += row.amount ?? 0;
    byAstro.set(row.astroId, a);
  };
  for (const q of index.questions) if (q.answeredAt) add(q, q.answeredAt);
  for (const ap of index.appointments) if (ap.status === 'Completed') add(ap, ap.serviceAt);
  for (const s of index.sessions) if (s.status === 'Completed') add(s, s.completedAt);

  const ratings = new Map();
  for (const r of index.reviews) {
    if (r.status !== 'Published') continue;
    const x = ratings.get(r.astroId) ?? { sum: 0, n: 0 };
    x.sum += r.rating;
    x.n += 1;
    ratings.set(r.astroId, x);
  }
  const top = [...byAstro.values()]
    .sort((a, b) => b.gross - a.gross || b.sessions - a.sessions)
    .slice(0, 4)
    .map((a) => {
      const r = ratings.get(a.id);
      return { ...a, rating: r ? Math.round((r.sum / r.n) * 10) / 10 : null };
    });
  return { lowRatings, disputesWithAdmin, complaintsOpen, top, dayLabel: dayStart.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) };
}

function useServiceSummary() {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    let live = true;
    loadServiceIndex().then(
      (index) => live && setState({ status: 'ready', data: summarise(index) }),
      () => live && setState({ status: 'error' })
    );
    return () => {
      live = false;
    };
  }, []);
  return state;
}

function Loading({ label }) {
  return (
    <div className="db-loading" role="status" aria-label={label}>
      <span />
      <span />
    </div>
  );
}

export function QualityPanel({ state }) {
  const titleId = useId();
  const d = state.data;
  return (
    <section className="db-card db-quality" aria-labelledby={titleId}>
      <h3 id={titleId} className="db-card__title">Quality &amp; safety</h3>
      {state.status === 'loading' && <Loading label="Loading quality figures" />}
      {state.status === 'error' && <EmptyNote>Quality figures are unavailable.</EmptyNote>}
      {state.status === 'ready' && (
        <div className="db-stats">
          <a className="db-stat db-stat--rust" href={href('/operations/ratings-reviews')}>
            <span className="db-stat__value">{formatNumber(d.lowRatings)}</span>
            <span className="db-stat__label" title="Reviews rated 1–2 stars in the last 7 days">Low ratings (7 days)</span>
          </a>
          <a className="db-stat db-stat--rose" href={href('/services/disputes')}>
            <span className="db-stat__value">{formatNumber(d.disputesWithAdmin)}</span>
            <span className="db-stat__label">Disputes with Admin</span>
          </a>
          <a className="db-stat db-stat--plum" href={href('/operations/technical-complaints')}>
            <span className="db-stat__value">{formatNumber(d.complaintsOpen)}</span>
            <span className="db-stat__label">Open complaints</span>
          </a>
        </div>
      )}
    </section>
  );
}

export function TopAstrologersPanel({ state }) {
  const titleId = useId();
  const d = state.data;
  return (
    <section className="db-card db-top" aria-labelledby={titleId}>
      <h3 id={titleId} className="db-card__title">Top astrologers today</h3>
      {state.status === 'loading' && <Loading label="Loading top astrologers" />}
      {state.status === 'error' && <EmptyNote>Top astrologers are unavailable.</EmptyNote>}
      {state.status === 'ready' &&
        (d.top.length ? (
          <ol className="db-top__list">
            {d.top.map((a, i) => (
              <li key={a.id}>
                <a className="db-top__row" href={href(astrologerProfilePath(a.id))}>
                  <span className={`db-top__rank${i === 0 ? ' is-first' : ''}`}>{i + 1}</span>
                  <span className="db-top__main">
                    <span className="db-top__name">{a.name}</span>
                    <span className="db-top__sub">
                      {a.sessions} completed {a.sessions === 1 ? 'service' : 'services'}
                      {a.rating != null ? ` · ★ ${a.rating}` : ''}
                    </span>
                  </span>
                  <strong className="db-top__amount">{formatRupees(a.gross)}</strong>
                </a>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyNote>No services completed today yet.</EmptyNote>
        ))}
    </section>
  );
}

export { useServiceSummary };
