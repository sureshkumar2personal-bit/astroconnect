import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../components/icons.jsx';
import BarChart from '../../components/charts/BarChart.jsx';
import LineChart from '../../components/charts/LineChart.jsx';
import PieChart from '../../components/charts/PieChart.jsx';
import { formatNumber, formatRupees } from '../../components/charts/chartUtils.js';
import { DASHBOARD_AUTO_REFRESH_MS, fetchDashboard } from '../../data/dashboardService.js';
import HeaderCounts from './components/HeaderCounts.jsx';
import KpiCard from './components/KpiCard.jsx';
import OperationCard from './components/OperationCard.jsx';
import { AstrologerTasksAlert, PlatformTasksAlert } from './components/AlertPanels.jsx';
import ChartCard from './components/ChartCard.jsx';
import ActivityList from './components/ActivityList.jsx';
import AnalyticsFilters from './components/AnalyticsFilters.jsx';
import CommissionBreakdown from './components/CommissionBreakdown.jsx';
import { SectionHeading, Tag } from './components/Common.jsx';
import './AdminDashboard.css';

const COLORS = { new: '#d9b25c', completed: '#6b7c45', users: '#c9962e', astrologers: '#4f7c74' };
const SERVICE_SERIES = [
  { key: 'new', label: 'New', color: COLORS.new },
  { key: 'completed', label: 'Completed', color: COLORS.completed },
];

function revenueCaption(comparison) {
  if (!comparison) return 'Platform commission only.';
  if (comparison.tone === 'success') return <><span className="delta delta--up">{comparison.label}</span></>;
  if (comparison.tone === 'danger') return <><span className="delta delta--down">{comparison.label}</span></>;
  return <span className="delta">{comparison.label}</span>;
}

export default function AdminDashboard() {
  const [state, setState] = useState({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState('today');
  const [customRange, setCustomRange] = useState({ from: '', to: '' });
  const inFlight = useRef(false);
  const mounted = useRef(true);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (inFlight.current) return;
    inFlight.current = true;
    if (silent) setRefreshing(true);
    else setState({ status: 'loading' });
    try {
      const data = await fetchDashboard();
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
    return () => { mounted.current = false; window.clearInterval(id); };
  }, [load]);

  return (
    <div className="dashboard">
      <div className="dashboard__intro">
        <h1 className="visually-hidden">Dashboard</h1>
        <div className="dashboard__meta">
          <div className="dashboard__heading">
            <p className="dashboard__eyebrow"><span className="dashboard__eyebrow-icon" aria-hidden="true"><Icon name="dashboard" size={16} /></span>Platform Admin</p>
            <h2 className="dashboard__title">Dashboard</h2>
            {state.status === 'ready' && <p className="dashboard__date"><Icon name="calendar" size={15} className="dashboard__date-icon" /><span>{state.data.dateLabel}</span></p>}
          </div>
          <div className="dashboard__meta-right">
            {lastUpdated && <span className="dashboard__updated"><Icon name="clock" size={14} className="dashboard__updated-icon" />Last updated: {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })} IST</span>}
            <button type="button" className="btn-secondary dashboard__refresh" onClick={() => load({ silent: true })} disabled={refreshing || state.status === 'loading'}>
              <Icon name="refresh" size={16} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>
        {state.refreshError && <p className="dashboard__inline-error" role="status">Refresh failed: {state.refreshError}</p>}
      </div>

      {state.status === 'loading' && <DashboardSkeleton />}
      {state.status === 'error' && (
        <div className="dashboard__error" role="alert">
          <Icon name="alert" />
          <div>
            <p className="dashboard__error-title">Dashboard unavailable</p>
            <p className="dashboard__error-text">{state.message} Please try again.</p>
          </div>
          <button type="button" className="btn-secondary" onClick={() => load()}><Icon name="refresh" size={16} />Retry</button>
        </div>
      )}
      {state.status === 'ready' && (
        <DashboardContent
          data={state.data}
          analyticsRange={analyticsRange}
          onAnalyticsRange={setAnalyticsRange}
          customRange={customRange}
          onCustomRange={setCustomRange}
        />
      )}
    </div>
  );
}

function DashboardContent({ data, analyticsRange, onAnalyticsRange, customRange, onCustomRange }) {
  const { kpis, operations, attention } = data;
  const chartKey = analyticsRange === 'custom' ? '30d' : analyticsRange;
  const charts = data.analytics[chartKey] || data.analytics.today || { serviceDistribution: [], servicePerformance: [], growth: [] };
  const distributionTotal = charts.serviceDistribution.reduce((s, d) => s + (d.count ?? d.value ?? 0), 0);
  const growthUsers = charts.growth.map((d) => ({ label: d.label, fullLabel: d.fullLabel, value: d.users }));
  const growthAstro = charts.growth.map((d) => ({ label: d.label, fullLabel: d.fullLabel, value: d.astrologers }));

  return (
    <>
      <section className="dash-section" aria-labelledby="attention-title">
        <SectionHeading id="attention-title" title="Attention Required" icon="alert" tone="attention" />
        <div className="alerts-grid">
          <AstrologerTasksAlert data={attention.astrologer} />
          <PlatformTasksAlert data={attention.platform} />
        </div>
      </section>

      <section className="dash-section" aria-labelledby="overview-title">
        <SectionHeading id="overview-title" title="Platform Overview" icon="people" />
        <HeaderCounts counts={data.counts} />
      </section>

      <section className="dash-section" aria-labelledby="kpi-title">
        <SectionHeading id="kpi-title" title="Today at a Glance" icon="dashboard" />
        <div className="kpi-grid">
          <KpiCard icon="people" label="New Users Today" path="/people/users" caption="Registered today">{formatNumber(kpis.newUsers)}</KpiCard>
          <KpiCard icon="services" label="New Astrologers Today" path="/people/astrologers" caption="Registered today">{formatNumber(kpis.newAstrologers)}</KpiCard>
          <KpiCard icon="chart" label="Today's Services" path="/services/overview" caption="New and completed today">
            <span className="kpi__split"><span><strong>{formatNumber(kpis.servicesNew)}</strong><small>New</small></span><span><strong>{formatNumber(kpis.servicesCompleted)}</strong><small>Completed</small></span></span>
          </KpiCard>
          <KpiCard icon="activity" label="Active Consultations" path="/services/overview" caption="Live now">
            <span className="kpi__split"><span><strong>{formatNumber(kpis.activeCalls)}</strong><small>Active Calls</small></span><span><strong>{formatNumber(kpis.activeChats)}</strong><small>Active Chats</small></span></span>
          </KpiCard>
          <KpiCard icon="finance" label="Today's Revenue" path="/finance/platform-commission" caption={revenueCaption(kpis.revenueComparison)} className="kpi--revenue">
            <span className="kpi__revenue">{formatRupees(kpis.revenue)}</span>
            <span className="kpi__revenue-note">Platform Commission only</span>
          </KpiCard>
        </div>
      </section>

      <section className="dash-section" aria-labelledby="ops-title">
        <SectionHeading id="ops-title" title="Today's Operations" icon="operations" />
        <div className="ops-grid">
          <OperationCard icon="calendar" title="Appointments Today" count={operations.appointments.length} countLabel="appointments scheduled today" items={operations.appointments} emptyText="No appointments scheduled today." viewAll={{ path: '/services/appointments', label: 'View All' }} renderItem={(a) => (
            <span className="rec"><span className="rec__time">{a.time}</span><span className="rec__main"><span className="rec__title">{a.user}</span><span className="rec__sub">with {a.astrologer} · {a.id}</span></span><Tag tone="success">Confirmed</Tag></span>
          )} />
          <OperationCard icon="question" title="Questions Pending" count={operations.pendingTextQuestions.count} countLabel="pending text questions" items={operations.pendingTextQuestions.items} emptyText="No pending text questions." viewAll={{ path: '/services/text-questions', label: 'View All' }} renderItem={(q) => (
            <span className="rec"><span className="rec__main"><span className="rec__title">{q.id}</span><span className="rec__sub">{q.astrologer}</span></span><Tag tone={q.status === 'Pending' ? 'gold' : 'neutral'}>{q.status}</Tag></span>
          )} />
          <OperationCard icon="phone" title="Instant Calls & Chats" count={operations.live.calls + operations.live.chats} countLabel="active consultations now" viewAll={{ path: '/services/overview', label: 'View All' }}>
            <dl className="live"><div><dt>Active Calls</dt><dd>{operations.live.calls}</dd></div><div><dt>Active Chats</dt><dd>{operations.live.chats}</dd></div></dl>
          </OperationCard>
          <OperationCard icon="cancel" title="Today's Cancellations" count={operations.cancellations.length} countLabel="cancellations today" items={operations.cancellations} emptyText="No cancellations today." viewAll={{ path: '/services/appointments', label: 'View All' }} renderItem={(c) => (
            <span className="rec"><span className="rec__time">{c.receivedAt}</span><span className="rec__main"><span className="rec__title">{c.id}</span><span className="rec__sub">{c.user} · {c.astrologer}</span></span></span>
          )} />
        </div>
      </section>

      <section className="dash-section" aria-labelledby="analytics-title">
        <SectionHeading id="analytics-title" title="Analytics" icon="chart" meta={<AnalyticsFilters value={analyticsRange} onChange={onAnalyticsRange} customRange={customRange} onCustomRange={onCustomRange} />} />
        {analyticsRange === 'custom' && !(customRange.from && customRange.to) && <p className="chart-card__subtitle">Select a custom date range to filter charts. Showing last 30 days until a range is selected.</p>}
        <div className="analytics-layout">
          <div className="charts-grid">
            <ChartCard id="chart-distribution" title="Service Distribution" subtitle="Distribution by service type" isEmpty={!distributionTotal} emptyText="No service distribution data available.">
              <PieChart data={charts.serviceDistribution} formatValue={formatNumber} ariaLabel="Service distribution pie chart" />
            </ChartCard>
            <ChartCard id="chart-performance" title="Service Performance" subtitle="New vs completed by service" isEmpty={!charts.servicePerformance.length} emptyText="No service performance data available." legend={<div className="chart-legend"><span><span className="chart-swatch" style={{ background: COLORS.new }} />New</span><span><span className="chart-swatch" style={{ background: COLORS.completed }} />Completed</span></div>}>
              <BarChart data={charts.servicePerformance} series={SERVICE_SERIES} integer formatValue={formatNumber} ariaLabel="Service performance bar chart" />
            </ChartCard>
            <ChartCard id="chart-growth" title="Growth Analytics" subtitle="User and astrologer registrations over time" isEmpty={!charts.growth.length} emptyText="No growth data available." legend={<div className="chart-legend"><span><span className="chart-swatch" style={{ background: COLORS.users }} />Users</span><span><span className="chart-swatch" style={{ background: COLORS.astrologers }} />Astrologers</span></div>}>
              <div className="growth-chart">
                <LineChart data={growthUsers} color={COLORS.users} seriesLabel="Users" integer formatValue={formatNumber} ariaLabel="User registrations growth" />
                <LineChart data={growthAstro} color={COLORS.astrologers} seriesLabel="Astrologers" integer formatValue={formatNumber} ariaLabel="Astrologer registrations growth" />
              </div>
            </ChartCard>
          </div>
          <CommissionBreakdown items={data.commissionBreakdown} />
        </div>
      </section>

      <section className="dash-section" aria-labelledby="activity-title">
        <SectionHeading id="activity-title" title="Recent Activity" icon="clock" />
        <div className="chart-card activity-card">
          <ActivityList items={data.activity} />
        </div>
      </section>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="skeleton" role="status" aria-label="Loading dashboard">
      <div className="skeleton__row">{[0,1,2,3].map((i) => <div key={i} className="skeleton__bar skeleton__bar--kpi" />)}</div>
      <div className="skeleton__row">{[0,1,2,3].map((i) => <div key={i} className="skeleton__bar skeleton__bar--op" />)}</div>
      <div className="skeleton__bar skeleton__bar--chart" />
    </div>
  );
}
