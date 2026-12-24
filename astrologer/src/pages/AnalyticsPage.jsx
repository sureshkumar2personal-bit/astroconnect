import { useMemo } from 'react';
import useAnalytics, { analyticsActions } from '@/hooks/useAnalytics.js';
import useCalls from '@/hooks/useCalls.js';
import useLive from '@/hooks/useLive.js';
import useContent from '@/hooks/useContent.js';
import { analyticsTx } from '@/data/earningsWalletModel.js';
import Icon from '@/components/ui/Icon.jsx';
import { buildRecords, period } from '@/lib/analytics.js';
import AnalyticsFilters from '@/components/analytics/AnalyticsFilters.jsx';
import AnalyticsProfile from '@/components/analytics/AnalyticsProfile.jsx';
import AnalyticsService from '@/components/analytics/AnalyticsService.jsx';
import AnalyticsGrowth from '@/components/analytics/AnalyticsGrowth.jsx';

// Analytics and Performance (spec 13_ANALYTICS_AND_PERFORMANCE.md, AD-145 – AD-147), laid out as the
// reference "AstroConnect · Astrologer Analytics" (simplified dashboard + mobile): sticky period bar,
// then eight sections. On a phone, section tabs show one section at a time. Route: #/analytics.
// Figures are counted from each module's own records (AD-147); see lib/analytics.js and data/mockAnalytics.js.
// Save / export (top-right of the heading): opens the browser's Print / Save as PDF dialog for the analytics on screen.
const exportReport = () => window.print();
export const meta = () => ({
  title: 'Analytics',
  parent: '/',
  action: (
    <button type="button" className="an-export" onClick={exportReport} aria-label="Save or export report" title="Save or export report">
      <Icon name="share" size={20} />
    </button>
  ),
});

const SECS = [['prof', 'Profile'], ['svc', 'Performance'], ['g', 'Growth']];

export default function AnalyticsPage({ ctx }) {
  const s = useAnalytics();
  const { hist } = useCalls();
  const { past } = useLive();
  const { posts } = useContent();
  const tx = useMemo(() => analyticsTx(), []); // same records as Earnings & Wallet
  const D = useMemo(
    () => buildRecords({ questions: ctx.tq.questions, apts: ctx.apt.list, hist, past, posts, tx }),
    [ctx.tq.questions, ctx.apt.list, hist, past, posts, tx],
  );
  const P = useMemo(() => period(s.per, s.from, s.to), [s.per, s.from, s.to]);
  // A new period starts every section with nothing hovered or opened (as in the reference).
  const key = `${P.s}:${P.e}:${s.per}`;
  const sec = ['prof', 'svc', 'g'].includes(s.sec) ? s.sec : (s.sec ? 'svc' : 'prof');
  const cur = (id) => (sec === id ? ' is-cur' : '');

  return (
    <div className="an">
      <AnalyticsFilters s={s} P={P} />
      <nav className="stabs" aria-label="Analytics sections">
        {SECS.map(([id, label]) => (
          <button key={id} type="button" className={sec === id ? 'on' : ''} aria-pressed={sec === id} onClick={() => analyticsActions.set({ sec: id })}>{label}</button>
        ))}
      </nav>
      <div className="an-main">
        <AnalyticsProfile key={'p' + key} s={s} P={P} cur={cur('prof')} />
        <AnalyticsService key={'s' + key} D={D} P={P} s={s} cur={cur('svc')} />
        <AnalyticsGrowth key={'g' + key} D={D} P={P} s={s} cur={cur('g')} />
      </div>
    </div>
  );
}
