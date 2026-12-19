import { useEffect, useMemo, useState } from 'react';
import { AUDIENCES, DAY, KINDS, STATUS_PARTS, buckets, dayKey, fmtD, fmtDT, isFlagged, now, num, recentActivity } from './contentModel.js';
import { Columns, HBars, KindLabel, Legend, Pager, Pill, PostCell, StatusIcons, StatusTags, Stats, SummaryCards, Timeline, profileHref } from './ContentParts.jsx';

const opt = (list) => list.map(([k, l]) => (
  <option key={k} value={k}>
    {l}
  </option>
));
// Likes and comments with a heart and a speech-bubble icon (published posts only).
const eng = (p) =>
  p.status === 'Published' ? (
    <span className="cm-eng-cell">
      <span aria-label={`${num(p.likes)} likes`}>
        <svg className="cm-heart" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" /></svg>
        {num(p.likes)}
      </span>
      <span aria-label={`${num(p.comments)} comments`}>
        <svg className="cm-bubble" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
        {num(p.comments)}
      </span>
    </span>
  ) : (
    '—'
  );

function PostRow({ p, selected, onOpen, children }) {
  return (
    <tr
      className={`cm-go${selected ? ' is-sel' : ''}`}
      tabIndex={0}
      onClick={() => onOpen(p.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(p.id);
        }
      }}
    >
      {children}
    </tr>
  );
}

// Short date line for the Directory: "PST-… · 18 Dec" plus "· edited 19 Dec" only when edited on a later day.
// The year is shown only when it is not the current year.
const shortD = (ts) => {
  const d = new Date(ts);
  const sameYear = d.getFullYear() === new Date(now()).getFullYear();
  return d.toLocaleDateString('en-IN', sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
};
const postDates = (p) => {
  const up = shortD(p.createdAt);
  const ed = p.updated ? shortD(p.updated) : up;
  return `${p.id} · ${up}${ed !== up ? ` · edited ${ed}` : ''}`;
};

// ---------------------------------------------------------------- Overview
export function OverviewTab({ posts, onOpen, onGo, onFilter, onAstro }) {
  const t = now();
  const data = useMemo(() => {
    const hid = posts.filter((p) => p.hidden).length;
    const pub = posts.filter((p) => p.status === 'Published').length;
    const c = {
      total: posts.length,
      recent: posts.filter((p) => p.createdAt >= t - 7 * DAY).length,
      pub,
      vis: pub - hid,
      sch: posts.filter((p) => p.status === 'Scheduled').length,
      dr: posts.filter((p) => p.status === 'Draft').length,
      hid,
      fl: posts.filter(isFlagged).length,
    };
    const per = new Map();
    for (const p of posts) {
      const r = per.get(p.astroId) ?? { l: p.astroName, key: p.astroId, v: 0, Published: 0, Scheduled: 0, Draft: 0 };
      r.v += 1;
      r[p.status] += 1;
      per.set(p.astroId, r);
    }
    const top = [...per.values()]
      .sort((a, b) => b.v - a.v || a.l.localeCompare(b.l))
      .slice(0, 10)
      .map((r) => ({ ...r, parts: [[r.Published, 'var(--success)', 'Published'], [r.Scheduled, 'var(--info-ink)', 'Scheduled'], [r.Draft, 'var(--text-faint)', 'Draft']] }));
    const weeks = buckets(t - 84 * DAY, 7 * DAY, t);
    return {
      c,
      astroCount: per.size,
      top,
      weeks,
      weekSeries: KINDS.map(([k, col]) => ({ l: k, c: col, v: weeks.map((w) => posts.filter((p) => p.kind === k && p.createdAt >= w.s && p.createdAt < w.e).length) })),
      byKind: KINDS.map(([k, col]) => ({ l: k, key: k, v: posts.filter((p) => p.kind === k).length, c: col })),
      byAud: AUDIENCES.map((a) => ({ l: a, key: a, v: posts.filter((p) => p.audience === a).length, c: 'var(--gold)' })),
      activity: recentActivity(posts, 8),
    };
  }, [posts, t]);
  const { c } = data;
  const parts = [
    [STATUS_PARTS[0][0], c.vis, STATUS_PARTS[0][1]],
    [STATUS_PARTS[1][0], c.hid, STATUS_PARTS[1][1]],
    ['Scheduled', c.sch, STATUS_PARTS[2][1]],
    ['Draft', c.dr, STATUS_PARTS[3][1]],
  ];
  return (
    <>
      <SummaryCards
        items={[
          { label: 'Total posts', value: c.total, note: `+${num(c.recent)} this week`, icon: 'document' },
          { label: 'Live', value: c.vis, note: 'Visible to users', icon: 'eye', tone: 'ok' },
          { label: 'Coming up', value: c.sch + c.dr, note: `${num(c.sch)} scheduled · ${num(c.dr)} drafts`, icon: 'calendar' },
          { label: 'Needs review', value: c.fl, note: `${num(c.hid)} hidden · Open moderation`, icon: 'alert', tone: c.fl ? 'warn' : undefined, onClick: () => onGo('moderation') },
        ]}
      />
      <div className="cm-grid2">
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Uploads per week, by post type</h2>
            <span className="cm-muted cm-sm">Last 12 weeks · by upload date</span>
          </div>
          <Columns cats={data.weeks.map((w) => w.l)} series={data.weekSeries} label="Uploads per week by post type" />
          <Legend items={KINDS} />
        </section>
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Where posts stand</h2>
            <span className="cm-muted cm-sm">{num(c.total)} posts</span>
          </div>
          <div className="cm-stack">
            {parts.map(([l, v, col]) => (
              <i key={l} style={{ width: `${(v / Math.max(1, c.total)) * 100}%`, background: col }} title={`${l}: ${num(v)}`} />
            ))}
          </div>
          <Legend items={parts.map(([l, v, col]) => [`${l} · ${num(v)}`, col])} />
          <h3 className="cm-h3 cm-mt">Post type</h3>
          <HBars rows={data.byKind} onPick={(k) => onFilter({ fk: k })} />
          <h3 className="cm-h3 cm-mt">Audience</h3>
          <HBars rows={data.byAud} onPick={(a) => onFilter({ fau: a })} />
        </section>
      </div>
      <div className="cm-grid2">
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Astrologer-wise posts</h2>
            <button type="button" className="cm-link" onClick={() => onGo('astrologers')}>
              All {num(data.astroCount)} astrologers →
            </button>
          </div>
          <p className="cm-muted cm-sm cm-lead">Top 10 by posts. Select a row to open that astrologer.</p>
          <HBars rows={data.top} onPick={onAstro} />
          <Legend
            items={[
              ['Published', 'var(--success)'],
              ['Scheduled', 'var(--info-ink)'],
              ['Draft', 'var(--text-faint)'],
            ]}
          />
        </section>
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Recent content activity</h2>
            <button type="button" className="cm-link" onClick={() => onGo('directory')}>
              Open directory →
            </button>
          </div>
          <Timeline items={data.activity} withPost onOpen={onOpen} />
        </section>
      </div>
    </>
  );
}

// --------------------------------------------------------------- Directory
export const EMPTY_FILTERS = { q: '', fa: 'all', fk: 'all', fau: 'all', fs: 'all', from: '', to: '', sort: 'created' };

export function filterPosts(posts, f) {
  const q = f.q.trim().toLowerCase();
  const from = f.from ? new Date(`${f.from}T00:00:00+05:30`).getTime() : -Infinity;
  const to = f.to ? new Date(`${f.to}T23:59:59+05:30`).getTime() : Infinity;
  const list = posts.filter(
    (p) =>
      (f.fa === 'all' || p.astroId === f.fa) &&
      (f.fk === 'all' || p.kind === f.fk) &&
      (f.fau === 'all' || p.audience === f.fau) &&
      (f.fs === 'all' || (f.fs === 'Hidden' ? p.hidden : f.fs === 'Flagged' ? isFlagged(p) : f.fs === 'Reviewed' ? p.modState === 'Reviewed' : p.status === f.fs)) &&
      p.createdAt >= from &&
      p.createdAt <= to &&
      (!q || p.id.toLowerCase().includes(q) || p.title.toLowerCase().includes(q) || p.astroName.toLowerCase().includes(q) || p.astroId.toLowerCase().includes(q))
  );
  const by = {
    created: (a, b) => b.createdAt - a.createdAt,
    oldest: (a, b) => a.createdAt - b.createdAt,
    updated: (a, b) => b.updated - a.updated,
    likes: (a, b) => b.likes - a.likes,
  }[f.sort];
  return list.sort((a, b) => by(a, b) || a.id.localeCompare(b.id));
}

export function DirectoryTab({ posts, rows, f, setF, astrologers, selected, onOpen, panel, page, setPage }) {
  const per = 12;
  const pages = Math.max(1, Math.ceil(rows.length / per));
  const pg = Math.min(page, pages);
  const shown = rows.slice((pg - 1) * per, pg * per);
  const active = f.q || f.fa !== 'all' || f.fk !== 'all' || f.fau !== 'all' || f.fs !== 'all' || f.from || f.to;
  const set = (patch) => setF({ ...f, ...patch });
  return (
    <div className={`cm-split${panel ? ' is-open' : ''}`}>
      <section className="cm-sec">
        <div className="cm-filters">
          <div className="cm-f">
            <label htmlFor="cm-q">Search</label>
            <input id="cm-q" className="cm-in cm-in--q" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="Title, post ID or astrologer" />
          </div>
          <div className="cm-f">
            <label htmlFor="cm-fa">Astrologer</label>
            <select id="cm-fa" className="cm-in" value={f.fa} onChange={(e) => set({ fa: e.target.value })}>
              {opt([['all', 'All astrologers'], ...astrologers.map((a) => [a.id, `${a.name} (${a.id})`])])}
            </select>
          </div>
          <div className="cm-f">
            <label htmlFor="cm-fk">Post type</label>
            <select id="cm-fk" className="cm-in" value={f.fk} onChange={(e) => set({ fk: e.target.value })}>
              {opt([['all', 'All types'], ...KINDS.map(([k]) => [k, k])])}
            </select>
          </div>
          <div className="cm-f">
            <label htmlFor="cm-fau">Audience</label>
            <select id="cm-fau" className="cm-in" value={f.fau} onChange={(e) => set({ fau: e.target.value })}>
              {opt([['all', 'All audiences'], ...AUDIENCES.map((a) => [a, a])])}
            </select>
          </div>
          <div className="cm-f">
            <label htmlFor="cm-fs">Status</label>
            <select id="cm-fs" className="cm-in" value={f.fs} onChange={(e) => set({ fs: e.target.value })}>
              {opt([
                ['all', 'All statuses'],
                ['Published', 'Published'],
                ['Scheduled', 'Scheduled'],
                ['Draft', 'Draft'],
                ['Hidden', 'Hidden by Admin'],
                ['Flagged', 'Flagged · not reviewed'],
                ['Reviewed', 'Reviewed'],
              ])}
            </select>
          </div>
          <div className="cm-f">
            <label htmlFor="cm-from">Uploaded from</label>
            <input id="cm-from" type="date" className="cm-in" value={f.from} max={f.to || undefined} onChange={(e) => set({ from: e.target.value })} />
          </div>
          <div className="cm-f">
            <label htmlFor="cm-to">to</label>
            <input id="cm-to" type="date" className="cm-in" value={f.to} min={f.from || undefined} onChange={(e) => set({ to: e.target.value })} />
          </div>
          <div className="cm-f">
            <label htmlFor="cm-sort">Sort</label>
            <select id="cm-sort" className="cm-in" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
              {opt([
                ['created', 'Newest upload'],
                ['oldest', 'Oldest upload'],
                ['updated', 'Last updated'],
                ['likes', 'Most liked'],
              ])}
            </select>
          </div>
          {active && (
            <button type="button" className="cm-btn cm-btn--ghost" onClick={() => setF({ ...EMPTY_FILTERS, sort: f.sort })}>
              Clear filters
            </button>
          )}
        </div>
        <div className="cm-tw">
          <table className="cm-table">
            <thead>
              <tr>
                <th>Post</th>
                <th>Astrologer</th>
                <th className="cm-hs cm-wo">Audience</th>
                <th className="cm-num cm-hs cm-wo">Likes · Comments</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <PostRow key={p.id} p={p} selected={selected === p.id} onOpen={onOpen}>
                  <td className="cm-ttl">
                    <PostCell p={p} plainSub lead={<StatusIcons p={p} />} sub={postDates(p)} />
                  </td>
                  <td>
                    <div className="cm-t2">
                      <span className="cm-nowrap">{p.astroName}</span>
                      <small>{p.astroId}</small>
                    </div>
                  </td>
                  <td className="cm-hs cm-wo">{p.audience}</td>
                  <td className="cm-num cm-hs cm-wo">{eng(p)}</td>
                </PostRow>
              ))}
              {!shown.length && (
                <tr>
                  <td colSpan={4}>
                    <div className="cm-empty">
                      No posts match these filters.{' '}
                      <button type="button" className="cm-link" onClick={() => setF({ ...EMPTY_FILTERS, sort: f.sort })}>
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager total={rows.length} page={pg} per={per} onPage={setPage} label={`${num(rows.length)} of ${num(posts.length)} posts`} />
      </section>
      {panel}
    </div>
  );
}

// ------------------------------------------------------------ By Astrologer
export function AstrologersTab({ posts, predictions, astroId, setAstroId, onOpen, onDirectory }) {
  const [aq, setAq] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [astroId]);
  const groups = useMemo(() => {
    const m = new Map();
    for (const p of posts) {
      const g = m.get(p.astroId) ?? { id: p.astroId, name: p.astroName, ini: p.ini, list: [], last: 0, fl: false };
      g.list.push(p);
      g.last = Math.max(g.last, p.createdAt);
      if (isFlagged(p)) g.fl = true;
      m.set(p.astroId, g);
    }
    return [...m.values()].sort((a, b) => b.list.length - a.list.length || a.name.localeCompare(b.name));
  }, [posts]);
  const q = aq.trim().toLowerCase();
  const list = groups.filter((g) => !q || `${g.name} ${g.id}`.toLowerCase().includes(q));
  const g = groups.find((x) => x.id === astroId) ?? groups[0];
  const t = now();
  const detail = useMemo(() => {
    if (!g) return null;
    const ps = [...g.list].sort((a, b) => b.createdAt - a.createdAt);
    return {
      ps,
      kinds: KINDS.map(([k, col]) => ({ l: k, v: ps.filter((p) => p.kind === k).length, c: col })),
      auds: AUDIENCES.map((a) => ({ l: a, v: ps.filter((p) => p.audience === a).length, c: 'var(--gold)' })).filter((x) => x.v),
      missed: predictions.filter((x) => x.astroId === g.id && x.for > t - 14 * DAY && x.for <= t && x.status === 'Missed').length,
      activity: recentActivity(ps, 6),
    };
  }, [g, predictions, t]);
  if (!g) return <div className="cm-sec cm-empty">No astrologer has posts yet.</div>;
  const per = 10;
  const pages = Math.max(1, Math.ceil(detail.ps.length / per));
  const pg = Math.min(page, pages);
  const cnt = (f) => detail.ps.filter(f).length;
  const pub = cnt((p) => p.status === 'Published');
  const sch = cnt((p) => p.status === 'Scheduled');
  const dr = cnt((p) => p.status === 'Draft');
  const hid = cnt((p) => p.hidden);
  return (
    <div className="cm-agrid cm-agrid--v2">
      <section className="cm-sec cm-afind">
        <div className="cm-f cm-mb">
          <label htmlFor="cm-aq">Find astrologer</label>
          <input id="cm-aq" className="cm-in cm-in--q" value={aq} onChange={(e) => setAq(e.target.value)} placeholder="Name or ID" />
        </div>
        <p className="cm-muted cm-sm cm-lead">{num(list.length)} astrologers · most posts first</p>
        <div className="cm-alist">
          {list.map((x) => (
            <button key={x.id} type="button" className={`cm-arow${x.id === g.id ? ' is-on' : ''}`} onClick={() => setAstroId(x.id)}>
              <span className="cm-av">{x.ini}</span>
              <span className="cm-t2">
                <span className="cm-arow__name">{x.name}</span>
                <small>{x.id} · last {shortD(x.last)}</small>
              </span>
              <span className="cm-arow__n">
                <b>{num(x.list.length)}</b>
                {x.fl && <Pill value="Flagged" />}
              </span>
            </button>
          ))}
          {!list.length && <p className="cm-empty">No astrologer matches.</p>}
        </div>
      </section>
      <div className="cm-aright">
        <section className="cm-sec">
          <div className="cm-ahead">
            <span className="cm-av cm-av--l">{g.ini}</span>
            <div className="cm-ahead__who">
              <h2>{g.name}</h2>
              <small>{g.id}</small>
            </div>
            <a className="cm-chipbtn" href={profileHref(g.id)}>Profile ↗</a>
          </div>
          <SummaryCards
            items={[
              { label: 'Total posts', value: detail.ps.length, note: `${num(pub)} published`, icon: 'document' },
              { label: 'Coming up', value: sch + dr, note: `${num(sch)} scheduled · ${num(dr)} drafts`, icon: 'calendar' },
              { label: 'Hidden', value: hid, note: 'By Admin', icon: 'eye', tone: hid ? 'warn' : undefined },
              { label: 'Predictions missed', value: detail.missed, note: 'Last 14 days', icon: 'alert', tone: detail.missed ? 'warn' : undefined },
            ]}
          />
        </section>
        <div className="cm-ains">
          <section className="cm-sec">
            <h3 className="cm-box__h">Post type</h3>
            <HBars rows={detail.kinds} />
            <h3 className="cm-box__h cm-mt">Audience</h3>
            {detail.auds.length ? <HBars rows={detail.auds} /> : <p className="cm-muted">No posts yet.</p>}
          </section>
          <section className="cm-sec">
            <h3 className="cm-box__h">Recent activity</h3>
            <Timeline items={detail.activity} withPost onOpen={onOpen} />
          </section>
        </div>
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Posts</h2>
            <button type="button" className="cm-link" onClick={() => onDirectory(g.id)}>
              Open in Content Directory →
            </button>
          </div>
          <div className="cm-tw">
            <table className="cm-table">
              <thead>
                <tr>
                  <th>Post</th>
                  <th className="cm-hs">Audience</th>
                  <th className="cm-num cm-hs">Likes · Comments</th>
                </tr>
              </thead>
              <tbody>
                {detail.ps.slice((pg - 1) * per, pg * per).map((p) => (
                  <PostRow key={p.id} p={p} onOpen={onOpen}>
                    <td className="cm-ttl">
                      <PostCell p={p} plainSub lead={<StatusIcons p={p} />} sub={postDates(p)} />
                    </td>
                    <td className="cm-hs">{p.audience}</td>
                    <td className="cm-num cm-hs">{eng(p)}</td>
                  </PostRow>
                ))}
              </tbody>
            </table>
          </div>
          <Pager total={detail.ps.length} page={pg} per={per} onPage={setPage} label={`${num(detail.ps.length)} posts · newest first`} />
        </section>
      </div>
    </div>
  );
}

// --------------------------------------------------------------- Moderation
const GROUPS = [
  ['Flagged', 'Flagged · not reviewed'],
  ['Reviewed', 'Reviewed · visible'],
  ['Hidden', 'Hidden'],
];
const EMPTY_GROUP = { Flagged: 'No flagged posts waiting for review.', Reviewed: 'No reviewed posts.', Hidden: 'No hidden posts.' };

export function ModerationTab({ posts, group, setGroup, hiddenReady, selected, onOpen, panel }) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [group]);
  const groups = useMemo(
    () => ({
      Flagged: posts.filter(isFlagged),
      Reviewed: posts.filter((p) => p.modState === 'Reviewed'),
      Hidden: posts.filter((p) => p.hidden),
    }),
    [posts]
  );
  const list = [...groups[group]].sort((a, b) => (b.lastMod?.at ?? b.updated) - (a.lastMod?.at ?? a.updated));
  const per = 12;
  const pages = Math.max(1, Math.ceil(list.length / per));
  const pg = Math.min(page, pages);
  const waiting = group === 'Hidden' && !hiddenReady;
  return (
    <>
      <div className="cm-legendbox">
        <div>
          <b>Draft</b>Saved by the astrologer; not visible to users.
        </div>
        <div>
          <b>Scheduled</b>Publishes at its scheduled time.
        </div>
        <div>
          <b>Published</b>Visible in the User App to its audience. Admin can Flag, Review or Hide.
        </div>
        <div>
          <b>Hidden by Admin</b>Removed from the User App by Admin with a reason; still visible to Admin.
        </div>
      </div>
      <div className={`cm-split${panel ? ' is-open' : ''}`}>
        <section className="cm-sec">
          <div className="cm-sec__h">
            <div className="cm-seg" role="tablist" aria-label="Moderation groups">
              {GROUPS.map(([k, l]) => (
                <button key={k} type="button" role="tab" aria-selected={group === k} className={group === k ? 'is-on' : ''} onClick={() => setGroup(k)}>
                  {l}
                  {k !== 'Hidden' || hiddenReady ? ` (${num(groups[k].length)})` : ''}
                </button>
              ))}
            </div>
            <span className="cm-muted cm-sm">Flag, review and hide actions are taken by Admin with a reason.</span>
          </div>
          {waiting ? (
            <div className="cm-loading" role="status" aria-live="polite">
              <span className="cm-muted cm-sm">Loading hidden posts…</span>
              <i />
              <i />
              <i />
              <i />
            </div>
          ) : (
            <>
              <div className="cm-tw">
                <table className="cm-table">
                  <thead>
                    <tr>
                      <th>Post</th>
                      <th>Astrologer</th>
                      <th>Latest action</th>
                      <th className="cm-wo">Reason</th>
                      <th className="cm-hs">When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.slice((pg - 1) * per, pg * per).map((p) => (
                      <PostRow key={p.id} p={p} selected={selected === p.id} onOpen={onOpen}>
                        <td className="cm-ttl">
                          <PostCell p={p} />
                        </td>
                        <td className="cm-nowrap">{p.astroName}</td>
                        <td>
                          <Pill value={p.lastMod?.action ?? p.modState} />
                        </td>
                        <td className="cm-wo cm-reason">{p.lastMod?.reason ?? '—'}</td>
                        <td className="cm-hs cm-nowrap">{fmtDT(p.lastMod?.at)}</td>
                      </PostRow>
                    ))}
                    {!list.length && (
                      <tr>
                        <td colSpan={5}>
                          <div className="cm-empty">{EMPTY_GROUP[group]}</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {list.length > 0 && <Pager total={list.length} page={pg} per={per} onPage={setPage} label={`${num(list.length)} posts`} />}
            </>
          )}
        </section>
        {panel}
      </div>
    </>
  );
}

// --------------------------------------------------- Subscriber Predictions
export function PredictionsTab({ predictions, onAstro }) {
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [type]);
  const t = now();
  const data = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, i) => t - (13 - i) * DAY);
    const since = t - 14 * DAY;
    const inType = (x) => type === 'all' || x.type === type;
    const recent = predictions.filter((x) => x.for > since && x.for <= t && inType(x));
    const cells = new Map();
    const m = new Map();
    for (const x of recent) {
      const k = `${x.astroId}|${dayKey(x.for)}`;
      cells.set(k, [...(cells.get(k) ?? []), x]);
      const g = m.get(x.astroId) ?? { id: x.astroId, name: x.astroName, Delivered: 0, Missed: 0, Pending: 0 };
      g[x.status] = (g[x.status] ?? 0) + 1;
      m.set(x.astroId, g);
    }
    const rows = [...m.values()].sort((a, b) => b.Missed - a.Missed || a.name.localeCompare(b.name));
    const tot = rows.reduce((s, g) => ({ D: s.D + g.Delivered, M: s.M + g.Missed, P: s.P + g.Pending }), { D: 0, M: 0, P: 0 });
    return { days, rows, tot, cells };
  }, [predictions, type, t]);
  const per = 20;
  const pages = Math.max(1, Math.ceil(data.rows.length / per));
  const pg = Math.min(page, pages);
  const cell = (g, day) => {
    const xs = data.cells.get(`${g.id}|${dayKey(day)}`) ?? [];
    if (!xs.length) return null;
    const color = xs.some((x) => x.status === 'Missed') ? 'var(--danger)' : xs.some((x) => x.status === 'Pending') ? 'var(--info-ink)' : 'var(--success)';
    return <span className="cm-dot cm-dot--cell" style={{ background: color }} title={`${fmtD(day)} · ${xs.map((x) => `${x.type.replace(' Predictions', '')}: ${x.status}`).join(', ')}`} />;
  };
  return (
    <section className="cm-sec">
      <div className="cm-sec__h">
        <div>
          <h2>Subscriber Predictions · delivery</h2>
          <p className="cm-muted cm-sm cm-sub">
            Daily and Weekly Predictions for subscribers, {fmtD(data.days[0])} to {fmtD(t)}.
          </p>
        </div>
        <div className="cm-f">
          <label htmlFor="cm-pt">Prediction type</label>
          <select id="cm-pt" className="cm-in" value={type} onChange={(e) => setType(e.target.value)}>
            {opt([
              ['all', 'Daily and Weekly'],
              ['Daily Predictions', 'Daily Predictions'],
              ['Weekly Predictions', 'Weekly Predictions'],
            ])}
          </select>
        </div>
      </div>
      <Stats
        className="cm-stats--inner"
        items={[
          ['Delivered', data.tot.D],
          ['Missed', data.tot.M],
          ['Pending', data.tot.P],
        ]}
      />
      <div className="cm-tw">
        <table className="cm-table cm-strip">
          <thead>
            <tr>
              <th>Astrologer</th>
              {data.days.map((day) => (
                <th key={day} className="cm-d cm-hs">
                  {new Date(day).toLocaleDateString('en-IN', { day: 'numeric', timeZone: 'Asia/Kolkata' })}
                </th>
              ))}
              <th className="cm-num">Delivered</th>
              <th className="cm-num">Missed</th>
              <th className="cm-num">Pending</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.slice((pg - 1) * per, pg * per).map((g) => (
              <tr
                key={g.id}
                className="cm-go"
                tabIndex={0}
                onClick={() => onAstro(g.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onAstro(g.id);
                }}
              >
                <td className="cm-nowrap">
                  {g.name} <span className="cm-mono">{g.id}</span>
                </td>
                {data.days.map((day) => (
                  <td key={day} className="cm-d cm-hs">
                    {cell(g, day)}
                  </td>
                ))}
                <td className="cm-num">{num(g.Delivered)}</td>
                <td className="cm-num">{g.Missed ? <b className="cm-bad">{num(g.Missed)}</b> : 0}</td>
                <td className="cm-num">{num(g.Pending)}</td>
              </tr>
            ))}
            {!data.rows.length && (
              <tr>
                <td colSpan={18}>
                  <div className="cm-empty">No predictions in this period.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pager total={data.rows.length} page={pg} per={per} onPage={setPage} label={`${num(data.rows.length)} astrologers · most missed first`} />
      <Legend
        items={[
          ['Delivered', 'var(--success)'],
          ['Missed', 'var(--danger)'],
          ['Pending', 'var(--info-ink)'],
        ]}
      />
    </section>
  );
}

// ---------------------------------------------------------------- Analytics
const PERIODS = [
  [30, 'Last 30 days'],
  [90, 'Last 90 days'],
  [180, 'Last 6 months'],
];

export function AnalyticsTab({ posts, period, setPeriod, onAstro }) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [period]);
  const t = now();
  const data = useMemo(() => {
    const since = t - period * DAY;
    const ps = posts.filter((p) => p.createdAt >= since && p.createdAt <= t);
    const b = period > 90 ? buckets(since, 30 * DAY, t) : buckets(since, 7 * DAY, t);
    const inB = (p, w) => p.createdAt >= w.s && p.createdAt < w.e;
    const statusFns = [(p) => p.status === 'Published' && !p.hidden, (p) => p.hidden, (p) => p.status === 'Scheduled', (p) => p.status === 'Draft'];
    const agg = new Map();
    for (const p of ps) {
      const r = agg.get(p.astroId) ?? { id: p.astroId, name: p.astroName, up: 0, pub: 0, hid: 0, likes: 0, com: 0 };
      r.up += 1;
      if (p.status === 'Published') r.pub += 1;
      if (p.hidden) r.hid += 1;
      r.likes += p.likes;
      r.com += p.comments;
      agg.set(p.astroId, r);
    }
    const avg = (k, field) => {
      const x = ps.filter((p) => p.kind === k && p.status === 'Published');
      return x.length ? Math.round(x.reduce((s, p) => s + p[field], 0) / x.length) : 0;
    };
    return {
      ps,
      cats: b.map((w) => w.l),
      typeSeries: KINDS.map(([k, col]) => ({ l: k, c: col, v: b.map((w) => ps.filter((p) => p.kind === k && inB(p, w)).length) })),
      statusSeries: STATUS_PARTS.map(([l, c], i) => ({ l, c, v: b.map((w) => ps.filter((p) => statusFns[i](p) && inB(p, w)).length) })),
      auds: AUDIENCES.map((a) => ({ l: a, v: ps.filter((p) => p.audience === a).length, c: 'var(--gold)' })),
      likes: KINDS.map(([k, col]) => ({ l: k, v: avg(k, 'likes'), c: col })),
      comments: KINDS.map(([k, col]) => ({ l: k, v: avg(k, 'comments'), c: col })),
      byA: [...agg.values()].sort((a, b2) => b2.up - a.up || a.name.localeCompare(b2.name)),
    };
  }, [posts, period, t]);
  const per = 15;
  const pages = Math.max(1, Math.ceil(data.byA.length / per));
  const pg = Math.min(page, pages);
  const topUp = data.byA[0]?.up ?? 1;
  return (
    <>
      <div className="cm-head cm-head--tight">
        <div className="cm-seg" role="group" aria-label="Period">
          {PERIODS.map(([k, l]) => (
            <button key={k} type="button" className={period === k ? 'is-on' : ''} aria-pressed={period === k} onClick={() => setPeriod(k)}>
              {l}
            </button>
          ))}
        </div>
        <span className="cm-muted cm-sm">{num(data.ps.length)} posts uploaded in this period · by upload date</span>
      </div>
      <div className="cm-grid2">
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Upload trend by post type</h2>
          </div>
          <Columns cats={data.cats} series={data.typeSeries} label="Upload trend by post type" />
          <Legend items={KINDS} />
        </section>
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Current status of uploads</h2>
          </div>
          <Columns cats={data.cats} series={data.statusSeries} label="Current status of uploads by upload period" />
          <Legend items={STATUS_PARTS} />
        </section>
      </div>
      <div className="cm-grid2">
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Audience</h2>
          </div>
          <HBars rows={data.auds} />
        </section>
        <section className="cm-sec">
          <div className="cm-sec__h">
            <h2>Engagement per published post</h2>
          </div>
          <h3 className="cm-h3">Average likes</h3>
          <HBars rows={data.likes} />
          <h3 className="cm-h3 cm-mt">Average comments</h3>
          <HBars rows={data.comments} />
        </section>
      </div>
      <section className="cm-sec">
        <div className="cm-sec__h">
          <h2>Astrologer-wise uploads</h2>
          <span className="cm-muted cm-sm">{num(data.byA.length)} astrologers uploaded in this period</span>
        </div>
        <div className="cm-tw">
          <table className="cm-table">
            <thead>
              <tr>
                <th>Astrologer</th>
                <th className="cm-num">Uploaded</th>
                <th className="cm-num">Published</th>
                <th className="cm-num">Hidden</th>
                <th className="cm-num cm-hs">Likes</th>
                <th className="cm-num cm-hs">Comments</th>
                <th className="cm-hs cm-share">Share of uploads</th>
              </tr>
            </thead>
            <tbody>
              {data.byA.slice((pg - 1) * per, pg * per).map((r) => (
                <tr
                  key={r.id}
                  className="cm-go"
                  tabIndex={0}
                  onClick={() => onAstro(r.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onAstro(r.id);
                  }}
                >
                  <td className="cm-nowrap">
                    {r.name} <span className="cm-mono">{r.id}</span>
                  </td>
                  <td className="cm-num">{num(r.up)}</td>
                  <td className="cm-num">{num(r.pub)}</td>
                  <td className="cm-num">{num(r.hid)}</td>
                  <td className="cm-num cm-hs">{num(r.likes)}</td>
                  <td className="cm-num cm-hs">{num(r.com)}</td>
                  <td className="cm-hs">
                    <span className="cm-track">
                      <i style={{ width: `${(r.up / topUp) * 100}%`, background: 'var(--gold)' }} title={`${((r.up / Math.max(1, data.ps.length)) * 100).toFixed(1)}% of uploads`} />
                    </span>
                  </td>
                </tr>
              ))}
              {!data.byA.length && (
                <tr>
                  <td colSpan={7}>
                    <div className="cm-empty">No uploads in this period.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager total={data.byA.length} page={pg} per={per} onPage={setPage} label="Most uploads first" />
      </section>
    </>
  );
}
