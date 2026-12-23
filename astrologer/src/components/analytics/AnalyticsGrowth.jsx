import { useState } from 'react';
import { analyticsActions } from '@/hooks/useAnalytics.js';
import { chg, dateOf, inB, n } from '@/lib/analytics.js';
import { C } from './AnalyticsCharts.jsx';
import { Stat, prevTxt } from './Metric.jsx';
import Icon from '@/components/ui/Icon.jsx';

// Audience Active Times (AD-145; reference "Follower active times"): Text Questions, Appointments, Instant Calls
// and Instant Chats in the period, counted per weekday and 3-hour slot (IST). Tap a category card to show or hide it;
// pick a day to see its slots. "Most active" lists the top 3 days with their busiest slot.
const GS = [
  { id: 'tq', name: 'Written Guidance', c: C.pri, L: (D) => D.Q, f: (D, b) => inB(D.Q, b).length },
  { id: 'ap', name: 'Appointments', c: C.sec, L: (D) => D.A, f: (D, b) => inB(D.A, b).length },
  { id: 'call', name: 'Instant Calls', c: C.c4, L: (D) => D.I.filter((x) => x.svc === 'call'), f: (D, b) => inB(D.I, b).filter((x) => x.svc === 'call').length },
  { id: 'chat', name: 'Instant Chats', c: C.c3, L: (D) => D.I.filter((x) => x.svc === 'chat'), f: (D, b) => inB(D.I, b).filter((x) => x.svc === 'chat').length },
];
const DAYS = [['Su', 'Sunday'], ['M', 'Monday'], ['Tu', 'Tuesday'], ['W', 'Wednesday'], ['Th', 'Thursday'], ['F', 'Friday'], ['Sa', 'Saturday']];
const SLOTS = ['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p'];
const h12 = (h) => ((h % 12) || 12) + ' ' + (h < 12 || h === 24 ? 'AM' : 'PM');
const range = (k) => h12(k * 3) + ' – ' + h12(k * 3 + 3);
const INFO = 'Written Guidance questions, appointments, Instant Calls and Instant Chats in the selected period, counted by weekday and 3-hour slot. Hidden categories are not counted.';

export default function AnalyticsGrowth({ D, P, s, cur = '' }) {
  const [day, setDay] = useState(null);
  const [hi, setHi] = useState(null);
  const hid = s.hidden || {};
  const vis = GS.filter((g) => !hid[g.id]);
  const gM = P.coarse.map((b) => GS.map((g) => g.f(D, b))), gMP = P.coarseP.map((b) => GS.map((g) => g.f(D, b)));
  const visSum = (rw) => GS.reduce((a, g, j) => a + (hid[g.id] ? 0 : rw[j]), 0);
  const tot = gM.reduce((a, rw) => a + visSum(rw), 0), totP = gMP.reduce((a, rw) => a + visSum(rw), 0);

  // weekday × 3-hour slot counts for the shown categories in this period
  const M = DAYS.map(() => SLOTS.map(() => 0));
  vis.forEach((g) => inB(g.L(D), P.tot).forEach((x) => { M[dateOf(x.day).getUTCDay()][Math.min(7, Math.floor((x.hour || 0) / 3))] += 1; }));
  const dTot = M.map((r) => r.reduce((a, v) => a + v, 0));
  const busiest = dTot.indexOf(Math.max(...dTot));
  const d = day ?? busiest;
  const bars = M[d], max = Math.max(1, ...bars);
  const top = dTot.map((t, i) => ({ i, t, k: M[i].indexOf(Math.max(...M[i])) })).filter((x) => x.t > 0).sort((a, b) => b.t - a.t).slice(0, 3);

  return (
    <section className={'panel an-act' + cur} aria-labelledby="s-g">
      <div className="sh"><h2 className="h2 act-h" id="s-g">Audience Active Times
        <span className="act-i" tabIndex={0} role="img" aria-label={INFO} title={INFO}><Icon name="info" size={20} /></span></h2></div>
      <p className="act-tz">Based on India Standard Time (GMT+05:30)</p>
      <div className="cards c5">
        <Stat hero name="Total activity" val={n(tot)} chg={chg(tot, totP)} sub={(vis.length < 4 ? 'Shown categories · ' : '') + prevTxt(totP)} />
        {GS.map((g, j) => {
          const t = gM.reduce((a, rw) => a + rw[j], 0), tp = gMP.reduce((a, rw) => a + rw[j], 0); const off = !!hid[g.id];
          return <Stat key={g.id} name={g.name} c={g.c} val={n(t)} chg={chg(t, tp)} sub={off ? 'Hidden · tap to show' : prevTxt(tp)} off={off} onClick={() => analyticsActions.toggleSeries(g.id)} />;
        })}
      </div>
      <div className="act-days" role="group" aria-label="Day of the week">
        {DAYS.map(([sh, full], i) => (
          <button key={sh} type="button" className={i === d ? 'on' : ''} aria-pressed={i === d} aria-label={full} onClick={() => { setDay(i); setHi(null); }}>{sh}</button>
        ))}
      </div>
      {!vis.length ? <div className="empty">All categories are hidden. Turn one on above to see activity.</div> : (
        <div className="act-chart">
          {!dTot[d] && <p className="act-empty muted">No activity on {DAYS[d][1]}s in this period.</p>}
          <div className="act-bars">
            {bars.map((v, k) => (
              <div key={k} className={'act-col' + (hi === k ? ' hi' : '')} onMouseEnter={() => setHi(k)} onMouseLeave={() => setHi(null)}>
                {hi === k && <span className="act-tip">{n(v)} · {range(k)}</span>}
                <span className="act-bar" role="img" aria-label={`${DAYS[d][1]} ${range(k)}: ${v} activities`} tabIndex={0} onFocus={() => setHi(k)} onBlur={() => setHi(null)}
                  style={{ height: (v / max * 100).toFixed(1) + '%' }} />
              </div>
            ))}
          </div>
          <div className="act-x">{SLOTS.map((l) => <span key={l}>{l}</span>)}</div>
        </div>
      )}
      <h3 className="act-mh">When your audience is most active</h3>
      {!top.length ? <p className="muted act-none">No activity in this period yet.</p> : (
        <ul className="act-top">{top.map((x) => <li key={x.i}><b>{DAYS[x.i][1]}s</b><span>{range(x.k)}</span></li>)}</ul>
      )}
    </section>
  );
}
