import { useState } from 'react';
import { chg, dl, hm, inB, n, r } from '@/lib/analytics.js';
import { C } from './AnalyticsCharts.jsx';
import { Stat, prevTxt } from './Metric.jsx';
import { Breakdown, DataTable, Pill, SLAB, TableFoot, usePager } from './AnalyticsTable.jsx';

// Appointments (AD-145): totals by status (Confirmed / Under Review slots stay "Upcoming" until they happen),
// the status breakdown, appointment records filtered by status (or by a day picked in the breakdown table)
// and bookings by day. The Appointments module keeps no separate booking date, so records are counted by
// appointment date and "Booked on" shows "—".
const AS = [['completed', 'Completed', C.pri, false], ['upcoming', 'Upcoming / confirmed', C.sec, false], ['cancelled', 'Cancelled', C.sand, true], ['missed', 'Missed', C.red, true]];
const cnt = (L, s) => L.filter((x) => x.status === s).length;

export default function AnalyticsAppointments({ D, P, cur = '' }) {
  const [st, setSt] = useState(null);
  const [bi, setBi] = useState(null);
  const pg = usePager();
  const aL = inB(D.A, P.tot), aLP = inB(D.A, P.totP);
  const raw = AS.map(([id, label, c, inv]) => ({ id, label, c, n: cnt(aL, id), p: cnt(aLP, id), chg: chg(cnt(aL, id), cnt(aLP, id), inv) }));
  const aB = P.coarse.map((b) => inB(D.A, b)), aBP = P.coarseP.map((b) => inB(D.A, b).length);
  const bSel = bi != null && P.coarse[bi] ? bi : null;
  const base = bSel != null ? aB[bSel] : aL;
  const list = (st ? base.filter((x) => x.status === st) : base).slice().reverse();
  const pickSt = (id) => { setSt(id); pg.reset(); };
  const chips = [['all', 'All'], ...AS.map((a) => [a[0], a[1].replace(' / confirmed', '')])];

  return (
    <section className={'panel' + cur} aria-labelledby="s-a">
      <div className="sh"><h2 className="h2" id="s-a">Bookings and their status</h2></div>
      <div className="cards">
        <Stat name="Total appointments" val={n(aL.length)} chg={chg(aL.length, aLP.length)} sub={prevTxt(aLP.length)} />
        <Stat name="Completed" c={C.pri} val={n(raw[0].n)} chg={raw[0].chg} sub={prevTxt(raw[0].p)} />
        <Stat name="Upcoming" c={C.sec} val={n(raw[1].n)} chg={raw[1].chg} sub={prevTxt(raw[1].p)} />
        <Stat name="Cancelled" c={C.sand} val={n(raw[2].n)} chg={raw[2].chg} sub={prevTxt(raw[2].p)} />
      </div>
      <div className="block">
        <h3 className="bt">Status breakdown</h3>
        <Breakdown segs={raw} total={aL.length} />
      </div>
    </section>
  );
}
