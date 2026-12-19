import { useEffect, useMemo, useState } from 'react';
import { href } from '../../router/useHashRoute.js';
import { userProfilePath } from '../../router/navigation.js';
import { formatNumber } from '../../components/charts/chartUtils.js';
import LineChart from '../../components/charts/LineChart.jsx';
import BarChart from '../../components/charts/BarChart.jsx';
import { loadServiceIndex } from '../../data/serviceIndex.js';
import { presentationClock } from '../../data/mock/presentationDemo.js';
import { formatTime } from '../../data/usersStore.js';

// People Management → Users → Overview. Every figure is worked out from the
// existing user records (status, registeredAt, lastActiveAt) and the existing
// service records; nothing here is stored separately.
// "Active" = an Active account with activity in the last 30 days; "Inactive"
// = an Active account without; "Restricted" = Suspended + Blocked.

const DAY = 86400000;
const WINDOW = 30 * DAY;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const istDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
const istMonth = (t) => {
  const [y, m] = istDay.format(new Date(t)).split('-');
  return `${y}-${m}`;
};
const t = (iso) => (iso ? new Date(iso).getTime() : 0);
const pct = (a, b) => (b ? (a / b) * 100 : 0);
const signed = (n, digits = 0) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(digits)}`;

// Registration trends: the reference chart's gold, green and blue (theme tokens).
const REG_COLORS = ['var(--gold-deep)', 'var(--accent)', 'var(--info-ink)'];

const SERVICE_ROWS = [
  { key: 'Instant Chat', label: 'Instant Chats', tone: 'gold' },
  { key: 'Text Question', label: 'Text Questions', tone: 'green' },
  { key: 'Instant Call', label: 'Instant Calls', tone: 'blue' },
  { key: 'Appointment', label: 'Appointments', tone: 'plum' },
];

function Sparkline({ values, tone }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 72},${20 - ((v - min) / span) * 16}`).join(' ');
  return (
    <svg className={`uo-spark uo-tone--${tone}`} viewBox="0 0 72 22" width="72" height="22" aria-hidden="true" focusable="false">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Donut({ parts }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg className="uo-donut__svg" viewBox="0 0 140 140" aria-hidden="true" focusable="false">
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--line-subtle)" strokeWidth="18" />
      {parts.map((p) => {
        const len = (p.value / total) * c;
        const el = (
          <circle key={p.key} className={`uo-tone--${p.tone}`} cx="70" cy="70" r={r} fill="none" stroke="currentColor" strokeWidth="18" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />
        );
        offset += len;
        return el;
      })}
    </svg>
  );
}

function computeUsers(users, now) {
  const todayKey = istDay.format(new Date(now));
  const reg = users.map((u) => t(u.registeredAt));
  const active = users.filter((u) => u.status === 'Active' && now - t(u.lastActiveAt) <= WINDOW).length;
  const restricted = users.filter((u) => u.status !== 'Active').length;
  const blocked = users.filter((u) => u.status === 'Blocked').length;
  const suspended = restricted - blocked;
  const inactive = users.length - active - restricted;
  const newToday = users.filter((u) => istDay.format(new Date(t(u.registeredAt))) === todayKey).length;
  const last30 = reg.filter((r) => r > now - WINDOW && r <= now).length;
  const prev30 = reg.filter((r) => r > now - 2 * WINDOW && r <= now - WINDOW).length;
  const dailyAvg = Math.round(last30 / 30);
  // Accounts whose last activity fell 30–60 days ago became inactive in the last 30 days.
  const becameInactive = users.filter((u) => u.status === 'Active' && now - t(u.lastActiveAt) > WINDOW && now - t(u.lastActiveAt) <= 2 * WINDOW).length;
  const restrictedThisWeek = users.filter((u) => u.status !== 'Active' && now - t(u.lastActiveAt) <= 7 * DAY).length;

  // Weekly series (8 weeks) for the sparklines.
  const weeks = Array.from({ length: 8 }, (_, i) => now - (7 - i) * 7 * DAY);
  const totalAt = (end) => reg.filter((r) => r <= end).length;
  const activeAt = (end) => users.filter((u) => t(u.registeredAt) <= end && t(u.lastActiveAt) > end - WINDOW && t(u.lastActiveAt) <= end + 7 * DAY).length;
  const newIn = (end) => reg.filter((r) => r > end - 7 * DAY && r <= end).length;

  // Growth series.
  const daily = Array.from({ length: 30 }, (_, i) => {
    const end = now - (29 - i) * DAY;
    const key = istDay.format(new Date(end));
    const [, m, d] = key.split('-');
    return { label: `${Number(d)}`, fullLabel: `${Number(d)} ${MONTHS[Number(m) - 1]}`, value: users.filter((u) => istDay.format(new Date(t(u.registeredAt))) === key).length };
  });
  const weekly = Array.from({ length: 12 }, (_, i) => {
    const end = now - (11 - i) * 7 * DAY;
    const [, m, d] = istDay.format(new Date(end - 6 * DAY)).split('-');
    return { label: `${Number(d)} ${MONTHS[Number(m) - 1]}`, fullLabel: `Week of ${Number(d)} ${MONTHS[Number(m) - 1]}`, value: newIn(end) };
  });
  const year = istDay.format(new Date(now)).slice(0, 4);
  const thisMonth = Number(istDay.format(new Date(now)).slice(5, 7));
  const monthCount = (key) => reg.filter((r) => istMonth(r) === key).length;
  const monthly = Array.from({ length: thisMonth }, (_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, '0')}`;
    return { label: MONTHS[i], fullLabel: `${MONTHS[i]} ${year}`, value: monthCount(key) };
  });
  // Last 6 months for Registration trends.
  const six = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now);
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { label: MONTHS[d.getMonth()], fullLabel: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, values: { users: monthCount(key) } };
  });

  return {
    total: users.length,
    active,
    inactive,
    restricted,
    blocked,
    suspended,
    newToday,
    dailyAvg,
    last30,
    prev30,
    becameInactive,
    restrictedThisWeek,
    spark: {
      total: weeks.map(totalAt),
      newUsers: weeks.map(newIn),
      active: weeks.map(activeAt),
      inactive: weeks.map((w) => totalAt(w) - activeAt(w)),
    },
    growth: { daily, weekly, monthly },
    six,
  };
}

function computeServices(idx, users, now) {
  const from = now - WINDOW;
  const rows = [
    ...idx.questions.map((s) => ({ type: 'Text Question', userId: s.userId, at: s.createdAt })),
    ...idx.appointments.map((s) => ({ type: 'Appointment', userId: s.userId, at: s.createdAt })),
    ...idx.sessions.map((s) => ({ type: s.type, userId: s.userId, at: s.createdAt })),
  ].filter((r) => r.at && r.at > from && r.at <= now);
  const counts = Object.fromEntries(SERVICE_ROWS.map((r) => [r.key, rows.filter((x) => x.type === r.key).length]));
  const perUser = new Map();
  for (const r of rows) {
    if (!perUser.has(r.userId)) perUser.set(r.userId, new Set());
    perUser.get(r.userId).add(r.type);
  }
  const multi = [...perUser.values()].filter((s) => s.size >= 2).length;
  const requestsPerUser = perUser.size ? rows.length / perUser.size : 0;

  const names = new Map(users.map((u) => [u.id, u.name]));
  const kind = { 'Text Question': ['asked a text question', 'Question', 'gold'], Appointment: ['booked an appointment', 'Appointment', 'blue'], 'Instant Chat': ['started an instant chat', 'Chat', 'gold'], 'Instant Call': ['started an instant call', 'Call', 'blue'] };
  const activity = [
    ...users.map((u) => ({ at: t(u.registeredAt), userId: u.id, text: 'registered', tag: 'New user', tone: 'green' })),
    ...rows.map((r) => ({ at: r.at, userId: r.userId, text: kind[r.type][0], tag: kind[r.type][1], tone: kind[r.type][2] })),
    ...idx.disputes.map((d) => ({ at: d.raisedAt, userId: d.userId, text: `raised a dispute on ${d.serviceId}`, tag: 'Dispute', tone: 'red' })),
    ...idx.complaints.map((c) => ({ at: c.raisedAt, userId: c.userId, text: 'raised a technical complaint', tag: 'Complaint', tone: 'red' })),
  ]
    .filter((a) => a.at && a.at <= now)
    .sort((x, y) => y.at - x.at)
    .slice(0, 6)
    .map((a) => ({ ...a, name: names.get(a.userId) ?? a.userId }));

  const waiting = (list) => list.filter((x) => x.status === 'Open' || x.status === 'Under Investigation').length;
  return {
    counts,
    totalRequests: rows.length,
    multiPct: pct(multi, perUser.size),
    requestsPerUser,
    activity,
    disputesWaiting: waiting(idx.disputes),
    complaintsWaiting: waiting(idx.complaints),
  };
}

export default function UsersOverview({ users, onOpenDirectory }) {
  const now = useMemo(() => presentationClock(), []);
  const [range, setRange] = useState('monthly');
  const [svc, setSvc] = useState(null);
  const u = useMemo(() => computeUsers(users, now), [users, now]);

  useEffect(() => {
    let cancelled = false;
    loadServiceIndex().then((idx) => !cancelled && setSvc(computeServices(idx, users, now)));
    return () => {
      cancelled = true;
    };
  }, [users, now]);

  const growth = u.growth[range];
  const growthTotal = growth.reduce((s, d) => s + d.value, 0);
  const half = Math.floor(growth.length / 2);
  const firstHalf = growth.slice(0, half).reduce((s, d) => s + d.value, 0);
  const secondHalf = growth.slice(growth.length - half).reduce((s, d) => s + d.value, 0);
  const growthChange = firstHalf ? ((secondHalf - firstHalf) / firstHalf) * 100 : 0;
  const growthSub = { daily: 'New users per day, last 30 days', weekly: 'New users per week, last 12 weeks', monthly: `New users per month, ${growth.at(-1)?.fullLabel.slice(-4) ?? ''}` }[range];
  const maxService = svc ? Math.max(1, ...Object.values(svc.counts)) : 1;
  const totalChange = pct(u.last30, u.total - u.last30);

  const kpis = [
    { key: 'total', label: 'Total users', tone: 'gold', value: u.total, chip: `${signed(totalChange, 1)}%`, chipTone: 'green', note: 'new in the last 30 days', spark: u.spark.total },
    { key: 'new', label: 'New users today', tone: 'blue', value: u.newToday, chip: `${signed(u.newToday - u.dailyAvg)} vs. avg`, chipTone: u.newToday >= u.dailyAvg ? 'green' : 'amber', note: `Daily average ${u.dailyAvg}`, spark: u.spark.newUsers },
    { key: 'active', label: 'Active users', tone: 'green', value: u.active, chip: `${pct(u.active, u.total).toFixed(1)}%`, chipTone: 'green', note: 'Activity in the last 30 days', spark: u.spark.active },
    { key: 'inactive', label: 'Inactive users', tone: 'amber', value: u.inactive, chip: `+${formatNumber(u.becameInactive)}`, chipTone: 'amber', note: 'No activity in 30 days', spark: u.spark.inactive },
    { key: 'restricted', label: 'Restricted users', tone: 'red', value: u.restricted, chip: `${formatNumber(u.suspended)} suspended`, chipTone: 'red', note: `${formatNumber(u.blocked)} blocked · ${pct(u.restricted, u.total).toFixed(1)}% of all users` },
  ];

  const attention = svc
    ? [
        { n: svc.disputesWaiting, text: 'Disputes waiting for platform review', tone: 'red', path: '/services/disputes' },
        { n: svc.complaintsWaiting, text: 'Technical complaints waiting for platform review', tone: 'amber', path: '/operations/technical-complaints' },
        { n: u.suspended, text: 'Suspended accounts', tone: 'blue', action: onOpenDirectory },
        { n: u.blocked, text: 'Blocked accounts', tone: 'neutral', action: onOpenDirectory },
      ]
    : [];

  return (
    <div className="uo">
      <div className="uo-kpis" role="list" aria-label="User summary">
        {kpis.map((k) => (
          <div key={k.key} className="uo-kpi" role="listitem">
            <p className="uo-kpi__label">
              <span className={`uo-dot uo-tone--${k.tone}`} aria-hidden="true" />
              {k.label}
            </p>
            <p className="uo-kpi__value">{formatNumber(k.value)}</p>
            <div className="uo-kpi__row">
              <span className={`uo-chip uo-chip--${k.chipTone}`}>{k.chip}</span>
              {k.spark && <Sparkline values={k.spark} tone={k.tone} />}
            </div>
            <p className="uo-kpi__note">{k.note}</p>
          </div>
        ))}
      </div>

      <div className="uo-grid uo-grid--wide">
        <section className="uo-panel" aria-labelledby="uo-growth">
          <header className="uo-panel__head">
            <div>
              <h2 id="uo-growth" className="uo-panel__title">User growth</h2>
              <p className="uo-panel__sub">{growthSub}</p>
            </div>
            <div className="uo-seg" role="group" aria-label="Growth period">
              {[['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']].map(([k, l]) => (
                <button key={k} type="button" aria-pressed={range === k} className={range === k ? 'is-on' : ''} onClick={() => setRange(k)}>
                  {l}
                </button>
              ))}
            </div>
          </header>
          <div className="uo-stats">
            <div>
              <p className="uo-stat__label">New registrations</p>
              <p className="uo-stat__value">{formatNumber(growthTotal)}</p>
            </div>
            <div>
              <p className="uo-stat__label">vs first half of period</p>
              <p className={`uo-stat__value ${growthChange >= 0 ? 'is-up' : 'is-down'}`}>{signed(growthChange, 1)}%</p>
            </div>
          </div>
          <LineChart data={growth} color="var(--gold-deep)" seriesLabel="New users" height={220} integer formatValue={formatNumber} formatTick={formatNumber} lastLabel={growth.at(-1)?.label} minLabelSpacing={44} ariaLabel={`User growth, ${growthSub}`} />
        </section>

        <section className="uo-panel" aria-labelledby="uo-active">
          <header className="uo-panel__head">
            <div>
              <h2 id="uo-active" className="uo-panel__title">Active vs inactive</h2>
              <p className="uo-panel__sub">Active = any activity in the last 30 days</p>
            </div>
          </header>
          <div className="uo-donut">
            <div className="uo-donut__chart">
              <Donut parts={[{ key: 'a', value: u.active, tone: 'green' }, { key: 'i', value: u.inactive, tone: 'amber' }, { key: 'r', value: u.restricted, tone: 'red' }]} />
              <div className="uo-donut__center">
                <strong>{pct(u.active, u.total).toFixed(1)}%</strong>
                <span>active</span>
              </div>
            </div>
            <div className="uo-legend">
              {[['Active', u.active, 'green'], ['Inactive', u.inactive, 'amber'], ['Restricted', u.restricted, 'red']].map(([l, v, tone]) => (
                <p key={l} className="uo-legend__row">
                  <span className={`uo-sq uo-tone--${tone}`} aria-hidden="true" />
                  <span>{l}</span>
                  <strong>{formatNumber(v)}</strong>
                </p>
              ))}
              <p className="uo-legend__note">{formatNumber(u.becameInactive)} users became inactive in the last 30 days</p>
            </div>
          </div>
        </section>
      </div>

      <div className="uo-grid uo-grid--half">
        <section className="uo-panel" aria-labelledby="uo-reg">
          <header className="uo-panel__head">
            <h2 id="uo-reg" className="uo-panel__title">
              Registration trends <span className="uo-panel__inline">new users, last 6 months</span>
            </h2>
          </header>
          <BarChart data={u.six} series={[{ key: 'users', label: 'New users', color: 'var(--gold-deep)' }]} height={240} integer formatValue={formatNumber} barColor={(_, i) => REG_COLORS[i % REG_COLORS.length]} ariaLabel="New users per month, last 6 months" />
        </section>

        <section className="uo-panel" aria-labelledby="uo-svc">
          <header className="uo-panel__head">
            <h2 id="uo-svc" className="uo-panel__title">
              Service usage <span className="uo-panel__inline">requests by users, last 30 days</span>
            </h2>
            <a className="uo-link" href={href('/services/overview')}>
              Service Management →
            </a>
          </header>
          {!svc ? (
            <div className="u-skeleton" role="status" aria-label="Loading service usage">
              {Array.from({ length: 4 }, (_, i) => <div key={i} className="u-skeleton__row" />)}
            </div>
          ) : (
            <>
              <ul className="uo-bars">
                {SERVICE_ROWS.map((r) => (
                  <li key={r.key} className="uo-bar">
                    <span className="uo-bar__label">{r.label}</span>
                    <span className="uo-bar__track" aria-hidden="true">
                      <span className={`uo-bar__fill uo-tone--${r.tone}`} style={{ width: `${(svc.counts[r.key] / maxService) * 100}%` }} />
                    </span>
                    <strong className="uo-bar__value">{formatNumber(svc.counts[r.key])}</strong>
                  </li>
                ))}
              </ul>
              <p className="uo-foot">
                Users using 2+ services: <strong>{svc.multiPct.toFixed(0)}%</strong>
                <span>
                  Avg. requests per requesting user: <strong>{svc.requestsPerUser.toFixed(1)}</strong>
                </span>
              </p>
            </>
          )}
        </section>
      </div>

      <div className="uo-grid uo-grid--wide">
        <section className="uo-panel" aria-labelledby="uo-recent">
          <header className="uo-panel__head">
            <h2 id="uo-recent" className="uo-panel__title">Recent user activity</h2>
            <span className="uo-panel__sub">IST</span>
          </header>
          {!svc ? (
            <div className="u-skeleton" role="status" aria-label="Loading recent activity">
              {Array.from({ length: 5 }, (_, i) => <div key={i} className="u-skeleton__row" />)}
            </div>
          ) : (
            <ol className="uo-feed">
              {svc.activity.map((a, i) => (
                <li key={`${a.userId}-${a.at}-${i}`} className="uo-feed__item">
                  <time className="uo-feed__time" dateTime={new Date(a.at).toISOString()}>{formatTime(new Date(a.at).toISOString())}</time>
                  <span className={`uo-feed__dot uo-tone--${a.tone}`} aria-hidden="true" />
                  <p className="uo-feed__text">
                    <a className="uo-feed__name" href={href(userProfilePath(a.userId))}>{a.name}</a> {a.text}
                    <span className={`uo-chip uo-chip--${a.tone}`}>{a.tag}</span>
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="uo-panel" aria-labelledby="uo-attn">
          <header className="uo-panel__head">
            <h2 id="uo-attn" className="uo-panel__title">Needs attention</h2>
          </header>
          <ul className="uo-attn">
            {attention.map((a) => (
              <li key={a.text}>
                {a.path ? (
                  <a className={`uo-attn__item uo-attn--${a.tone}`} href={href(a.path)}>
                    <strong>{formatNumber(a.n)}</strong>
                    <span>{a.text}</span>
                  </a>
                ) : (
                  <button type="button" className={`uo-attn__item uo-attn--${a.tone}`} onClick={a.action}>
                    <strong>{formatNumber(a.n)}</strong>
                    <span>{a.text}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
