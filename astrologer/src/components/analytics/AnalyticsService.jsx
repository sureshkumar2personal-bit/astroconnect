import { useState } from 'react';
import { inB, n } from '@/lib/analytics.js';
import { C } from './AnalyticsCharts.jsx';
import { BarLegend, BarRow } from './AnalyticsTable.jsx';
import AnalyticsQuestions from './AnalyticsQuestions.jsx';
import AnalyticsAppointments from './AnalyticsAppointments.jsx';
import AnalyticsCalls from './AnalyticsCalls.jsx';
import AnalyticsLive from './AnalyticsLive.jsx';
import AnalyticsContent from './AnalyticsContent.jsx';

// Performance by Service Type (reference "Views by content type"): one row per service with its total for the
// period on the right and a bar split into completed / still in progress. Tap a row to open that service's
// existing details (cards, charts, tables, filters) under it; one row is open at a time.
const DONE = C.pri, OPEN = C.sec, ONE = C.c3;

export default function AnalyticsService({ D, P, s, cur = '' }) {
  const [open, setOpen] = useState(null);
  const q = inB(D.Q, P.tot), a = inB(D.A, P.tot), i = inB(D.I, P.tot), l = inB(D.L, P.tot);
  const posts = D.POSTS.filter((p) => p.day >= P.s && p.day <= P.e);
  const is = (L, k, v) => L.filter((x) => x[k] === v).length;
  const svc = (f) => { const X = i.filter((x) => x.svc === f); const acc = is(X, 'out', 'accepted'), done = X.filter((x) => x.done).length; return { req: X.length, acc, done }; };
  const ca = svc('call'), ch = svc('chat');
  const rows = [
    { id: 'q', label: 'Text-Based Questions', v: q.length, unit: 'received', segs: [{ v: is(q, 'status', 'answered'), c: DONE }, { v: is(q, 'status', 'pending'), c: OPEN }],
      body: <AnalyticsQuestions D={D} P={P} /> },
    { id: 'a', label: 'Appointments', v: a.length, unit: 'booked', segs: [{ v: is(a, 'status', 'completed'), c: DONE }, { v: is(a, 'status', 'upcoming'), c: OPEN }],
      body: <AnalyticsAppointments D={D} P={P} /> },
    { id: 'call', label: 'Instant Call', v: ca.req, unit: 'requests', segs: [{ v: ca.done, c: DONE }, { v: ca.acc - ca.done, c: OPEN }],
      body: <AnalyticsCalls D={D} P={P} s={s} /> },
    { id: 'chat', label: 'Instant Chat', v: ch.req, unit: 'requests', segs: [{ v: ch.done, c: DONE }, { v: ch.acc - ch.done, c: OPEN }],
      body: <AnalyticsCalls D={D} P={P} s={s} /> },
    { id: 'l', label: 'Live Sessions', v: l.length, unit: 'sessions', segs: [{ v: l.length, c: ONE }], body: <AnalyticsLive D={D} P={P} /> },
    { id: 'c', label: 'Posts', v: posts.length, unit: 'published', segs: [{ v: posts.length, c: ONE }], body: <AnalyticsContent D={D} P={P} s={s} /> },
  ];
  const max = Math.max(1, ...rows.map((r) => r.v));

  return (
    <section className={'panel an-svc' + cur} aria-labelledby="s-svc">
      <div className="sh"><h2 className="h2" id="s-svc">Performance by Service Type</h2></div>
      <BarLegend items={[['Completed / answered', DONE], ['Pending / upcoming / accepted', OPEN], ['Total (Live, Posts)', ONE]]} />
      <div className="brows">
        {rows.map((r) => (
          <div key={r.id} className={'svc-r' + (open === r.id ? ' on' : '')}>
            <BarRow label={r.label} value={n(r.v)} sub={<span className="brow-p">{r.unit}</span>} max={max} segs={r.segs} on={open === r.id}
              aria={`${r.label}: ${n(r.v)} ${r.unit}`} onPick={() => setOpen((x) => (x === r.id ? null : r.id))} />
            {open === r.id && <div className="svc-body">{r.body}</div>}
          </div>
        ))}
      </div>
      <p className="svc-hint muted">Tap a service to see its details.</p>
    </section>
  );
}
