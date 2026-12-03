import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../components/icons.jsx';
import BarChart from '../../components/charts/BarChart.jsx';
import LineChart from '../../components/charts/LineChart.jsx';
import PieChart from '../../components/charts/PieChart.jsx';
import { formatNumber, formatRupees } from '../../components/charts/chartUtils.js';
import { DASHBOARD_AUTO_REFRESH_MS, fetchDashboard } from '../../data/dashboardService.js';
import { getSession } from '../../auth/demoAuth.js';
import { href } from '../../router/useHashRoute.js';
import HeaderCounts from './components/HeaderCounts.jsx';
import KpiCard from './components/KpiCard.jsx';
import OperationCard from './components/OperationCard.jsx';
import { AstrologerTasksAlert, PlatformTasksAlert } from './components/AlertPanels.jsx';
import ChartCard from './components/ChartCard.jsx';
import ActivityList from './components/ActivityList.jsx';
import AnalyticsFilters from './components/AnalyticsFilters.jsx';
import CommissionBreakdown from './components/CommissionBreakdown.jsx';
import { QualityPanel, TopAstrologersPanel, useServiceSummary } from './components/QualityPanels.jsx';
import './AdminDashboard.css';

const COLORS = { new: '#d9b25c', completed: '#6b7c45', users: '#c9962e', astrologers: '#4f7c74' };
const SERVICE_SERIES = [
  { key: 'new', label: 'New', color: COLORS.new },
  { key: 'completed', label: 'Completed', color: COLORS.completed },
];
// Short axis labels for the narrow performance chart (full names stay in the tooltip).
const SHORT_LABEL = { 'Text Questions': 'Text Qs', Appointments: 'Appts', 'Instant Calls': 'Calls', 'Instant Chats': 'Chats' };
const IST_TIME = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' };

function greeting(now = new Date()) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(now));
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function Legend({ items }) {
  return (
    <div className="db-legend">
      {items.map(([label, color]) => (
        <span key={label}>
          <span className="db-legend__swatch" style={{ background: color }} />
          {label}
        </span>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [state, setState] = useState({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState('today');
  const [customRange, setCustomRange] = useState({ from: '', to: '' });
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const adminName = getSession()?.fullName || 'Admin';

  const load = useCallback(async ({ silent = false } = {}) => {
    if (inFlight.current) return;
    inFlight.current = true;
    if (silent) setRefreshing(true);
    else setState({ status: 'loading' });
    try {
      const data = await fetchDashboard({
        onPartial: (partial) => {
          if (!mounted.current) return;
          setState((prev) => (prev.status === 'ready' ? prev : { status: 'ready', data: partial }));
        },
      });
      if (!mounted.current) return;
      setState({ status: 'ready', data });
      setLastUpdated(new Date());
    } catch (error) {
      if (!mounted.current) return;
      setState((prev) => (prev.status === 'ready' ? { ...prev, refreshError: error.message } : { status: 'error', message: error.message }));
    } finally {
      inFlight.current = false;
      if (mounted.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    load();
    const id = window.setInterval(() => load({ silent: true }), DASHBOARD_AUTO_REFRESH_MS);
    return () => {
      mounted.current = false;
      window.clearInterval(id);
    };
  }, [load]);

  return (
    <div className="dashboard db">
      <header className="db-head">
        {/* Today's date/time is shown once, in the top bar; search and account stay there too. */}
        <div className="db-head__text">
          <h1 className="db-head__title">Dashboard</h1>
          <p className="db-head__greet">
            {greeting()}, {adminName} — here’s what needs you today.
          </p>
        </div>
        <div className="db-status" role="group" aria-label="Dashboard refresh">
          <span className="db-status__updated">
            Updated <strong>{lastUpdated ? `${lastUpdated.toLocaleTimeString('en-IN', IST_TIME)} IST` : '—'}</strong>
          </span>
          <span className="db-status__auto" title={`Refreshes automatically every ${Math.round(DASHBOARD_AUTO_REFRESH_MS / 1000)} seconds`}>
            <span className="db-switch" aria-hidden="true" />
            Auto-refresh
          </span>
          <button type="button" className="db-iconbtn" onClick={() => load({ silent: true })} disabled={refreshing || state.status === 'loading'} aria-label={refreshing ? 'Refreshing dashboard' : 'Refresh dashboard'}>
            <Icon name="refresh" size={17} className={refreshing ? 'db-spin' : ''} />
          </button>
        </div>
      </header>
      {state.refreshError && <p className="dashboard__inline-error" role="status">Refresh failed: {state.refreshError}</p>}

      {state.status === 'loading' && <DashboardSkeleton />}
      {state.status === 'error' && (
        <div className="dashboard__error" role="alert">
          <Icon name="alert" />
          <div>
            <p className="dashboard__error-title">Dashboard unavailable</p>
            <p className="dashboard__error-text">{state.message} Please try again.</p>
          </div>
          <button type="button" className="db-btn" onClick={() => load()}>
            <Icon name="refresh" size={16} />
            Retry
          </button>
        </div>
      )}
      {state.status === 'ready' && (
        <DashboardContent data={state.data} analyticsRange={analyticsRange} onAnalyticsRange={setAnalyticsRange} customRange={customRange} onCustomRange={setCustomRange} />
      )}
    </div>
  );
}

function SectionTitle({ id, children, meta }) {
  return (
    <div className="db-section__head">
      <h2 id={id} className="db-section__title">{children}</h2>
      {meta}
    </div>
  );
}

function DashboardContent({ data, analyticsRange, onAnalyticsRange, customRange, onCustomRange }) {
  const { kpis, operations, attention } = data;
  const services = useServiceSummary();
  const chartKey = analyticsRange === 'custom' ? '30d' : analyticsRange;
  const charts = data.analytics[chartKey] || data.analytics.today || { serviceDistribution: [], servicePerformance: [], growth: [] };
  const distributionTotal = charts.serviceDistribution.reduce((s, d) => s + (d.count ?? d.value ?? 0), 0);
  const perfNew = charts.servicePerformance.reduce((s, d) => s + (d.values?.new ?? d.new ?? 0), 0);
  const perfDone = charts.servicePerformance.reduce((s, d) => s + (d.values?.completed ?? d.completed ?? 0), 0);
  const growthUsers = charts.growth.map((d) => ({ label: d.label, fullLabel: d.fullLabel, value: d.users }));
  const growthAstro = charts.growth.map((d) => ({ label: d.label, fullLabel: d.fullLabel, value: d.astrologers }));
  const openItems = attention.astrologer.tasks.length + attention.platform.tasks.length;
  const comparison = kpis.revenueComparison;

  return (
    <>
      <section className="db-section" aria-labelledby="attention-title">
        <SectionTitle id="attention-title" meta={<span className="db-badge">{openItems} open items</span>}>
          Attention required
        </SectionTitle>
        <div className="db-grid db-grid--2">
          <AstrologerTasksAlert data={attention.astrologer} />
          <PlatformTasksAlert data={attention.platform} />
        </div>
      </section>

      <section className="db-section" aria-labelledby="overview-title">
        <SectionTitle id="overview-title">Platform overview</SectionTitle>
        <HeaderCounts counts={data.counts} />
      </section>

      <section className="db-glance" aria-labelledby="kpi-title">
        <header className="db-glance__head">
          <div>
            <h2 id="kpi-title" className="db-glance__title">Today at a glance</h2>
            <p className="db-glance__sub">Registrations, services, live consultations and platform commission for today (IST)</p>
          </div>
          <a className="db-btn db-btn--inverse" href={href('/finance/platform-commission')}>Open finance</a>
        </header>
        <div className="db-glance__grid">
          <KpiCard label="New users today" path="/people/users" caption="Registered since midnight">{formatNumber(kpis.newUsers)}</KpiCard>
          <KpiCard label="New astrologers today" path="/people/astrologers" caption="Registered since midnight">{formatNumber(kpis.newAstrologers)}</KpiCard>
          <KpiCard label="Today’s services" path="/services/overview" caption={`New · ${formatNumber(kpis.servicesCompleted)} completed`}>{formatNumber(kpis.servicesNew)}</KpiCard>
          <KpiCard label="Active consultations" path="/services/overview" caption={`${formatNumber(kpis.activeCalls)} calls · ${formatNumber(kpis.activeChats)} chats now`}>{formatNumber(kpis.activeCalls + kpis.activeChats)}</KpiCard>
          <KpiCard
            label="Today’s revenue"
            path="/finance/platform-commission"
            caption={
              <>
                {comparison && <span className={`db-delta db-delta--${comparison.tone === 'success' ? 'up' : comparison.tone === 'danger' ? 'down' : 'flat'}`}>{comparison.tone === 'danger' ? '▼ ' : comparison.tone === 'success' ? '▲ ' : ''}{comparison.label}</span>}
                <span className="db-glance__note">Platform commission only</span>
              </>
            }
          >
            {kpis.revenue === null ? <span className="db-loading-text" aria-label="Loading revenue">…</span> : formatRupees(kpis.revenue)}
          </KpiCard>
        </div>
      </section>

      <section className="db-section" aria-labelledby="ops-title">
        <SectionTitle id="ops-title">Today’s operations</SectionTitle>
        <section className="db-card db-live" aria-label="Instant calls and chats">
          <div className="db-live__lead">
            <span className="db-live__pulse" aria-hidden="true" />
            <span>
              <span className="db-live__title">Live now</span>
              <span className="db-live__sub">Instant calls &amp; chats</span>
            </span>
          </div>
          <div className="db-live__tiles">
            <a className="db-live__tile db-live__tile--ink" href={href('/services/overview')}>
              <strong>{formatNumber(operations.live.calls + operations.live.chats)}</strong>
              <span>Active consultations</span>
            </a>
            <a className="db-live__tile db-live__tile--green" href={href('/services/instant-call')}>
              <strong>{formatNumber(operations.live.calls)}</strong>
              <span>Active calls</span>
            </a>
            <a className="db-live__tile db-live__tile--plum" href={href('/services/instant-chat')}>
              <strong>{formatNumber(operations.live.chats)}</strong>
              <span>Active chats</span>
            </a>
          </div>
        </section>
        <div className="db-grid db-grid--3">
          <OperationCard
            title="Appointments today"
            count={operations.appointments.length}
            tone="gold"
            subtitle={`Scheduled for today${attention.astrologer.overdue ? ` · ${attention.astrologer.overdue} overdue flagged above` : ''}`}
            items={operations.appointments}
            emptyText="No appointments scheduled today."
            viewAll={{ path: '/services/appointments', label: 'View all appointments' }}
            renderItem={(a) => (
              <>
                <span className="db-row__time">{a.time}</span>
                <span className="db-row__main">
                  <span className="db-row__title">{a.user}</span>
                  <span className="db-row__sub">with {a.astrologer} · {a.id}</span>
                </span>
                <span className="db-pill db-pill--green">Confirmed</span>
              </>
            )}
          />
          <OperationCard
            title="Text questions pending"
            count={operations.pendingTextQuestions.count}
            tone="plum"
            subtitle="Waiting for an astrologer’s answer"
            items={operations.pendingTextQuestions.items}
            emptyText="No pending text questions."
            viewAll={{ path: '/services/text-questions', label: 'View all questions' }}
            renderItem={(q) => (
              <>
                <span className="db-row__time">TQ</span>
                <span className="db-row__main">
                  <span className="db-row__title">{q.id}</span>
                  <span className="db-row__sub">{q.astrologer}</span>
                </span>
                <span className={`db-pill db-pill--${q.status === 'Pending' ? 'plum' : 'amber'}`}>{q.status === 'New / Received' ? 'New' : q.status}</span>
              </>
            )}
          />
          <OperationCard
            title="Cancellations today"
            count={operations.cancellations.length}
            tone="rust"
            subtitle="Cancellation requests received today"
            items={operations.cancellations}
            emptyText="No cancellations today."
            viewAll={{ path: '/services/appointments', label: 'View cancellations' }}
            renderItem={(c) => (
              <>
                <span className="db-row__time">{c.receivedAt}</span>
                <span className="db-row__main">
                  <span className="db-row__title">{c.user}</span>
                  <span className="db-row__sub">{c.astrologer} · {c.id}</span>
                </span>
              </>
            )}
          />
        </div>
      </section>

      <section className="db-section" aria-labelledby="analytics-title">
        <SectionTitle id="analytics-title" meta={<AnalyticsFilters value={analyticsRange} onChange={onAnalyticsRange} customRange={customRange} onCustomRange={onCustomRange} />}>
          Analytics
        </SectionTitle>
        {analyticsRange === 'custom' && !(customRange.from && customRange.to) && <p className="db-note">Select a custom date range to filter charts. Showing last 30 days until a range is selected.</p>}
        <div className="db-grid db-grid--3">
          <ChartCard id="chart-distribution" className="db-dist" title="Service distribution" subtitle={`Share of ${formatNumber(distributionTotal)} services`} isEmpty={!distributionTotal} emptyText="No service distribution data available.">
            <PieChart data={charts.serviceDistribution} formatValue={formatNumber} ariaLabel="Service distribution pie chart" />
          </ChartCard>
          <ChartCard
            id="chart-performance"
            title="Service performance"
            subtitle={`New vs completed${perfNew ? ` · ${Math.round((perfDone / perfNew) * 100)}% completion overall` : ''}`}
            isEmpty={!charts.servicePerformance.length}
            emptyText="No service performance data available."
            legend={<Legend items={[['New', COLORS.new], ['Completed', COLORS.completed]]} />}
          >
            <BarChart data={charts.servicePerformance.map((d) => ({ ...d, label: SHORT_LABEL[d.label] ?? d.label, fullLabel: d.fullLabel ?? d.label }))} series={SERVICE_SERIES} integer formatValue={formatNumber} ariaLabel="Service performance bar chart" />
          </ChartCard>
          <ChartCard
            id="chart-growth"
            title="Growth analytics"
            subtitle="User and astrologer registrations over time"
            isEmpty={!charts.growth.length}
            emptyText="No growth data available."
            legend={<Legend items={[['Users', COLORS.users], ['Astrologers', COLORS.astrologers]]} />}
          >
            <div className="db-growth">
              <LineChart data={growthUsers} color={COLORS.users} seriesLabel="Users" integer formatValue={formatNumber} ariaLabel="User registrations growth" />
              <LineChart data={growthAstro} color={COLORS.astrologers} seriesLabel="Astrologers" integer formatValue={formatNumber} ariaLabel="Astrologer registrations growth" />
            </div>
          </ChartCard>
          <CommissionBreakdown items={data.commissionBreakdown} />
        </div>
      </section>

      <section className="db-section db-bottom" aria-label="Quality, top astrologers and recent activity">
        <div className="db-bottom__left">
          <QualityPanel state={services} />
          <TopAstrologersPanel state={services} />
        </div>
        <section className="db-card db-activity" aria-labelledby="activity-title">
          <header className="db-card__head">
            <h2 id="activity-title" className="db-card__title">Recent activity</h2>
            <a className="db-link" href={href('/recent-activity')}>View all</a>
          </header>
          {data.activity ? <ActivityList items={data.activity} /> : <p className="db-note" role="status">Loading recent activity…</p>}
        </section>
      </section>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="skeleton" role="status" aria-label="Loading dashboard">
      <div className="skeleton__row">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton__bar skeleton__bar--kpi" />)}</div>
      <div className="skeleton__row">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton__bar skeleton__bar--op" />)}</div>
      <div className="skeleton__bar skeleton__bar--chart" />
    </div>
  );
}
