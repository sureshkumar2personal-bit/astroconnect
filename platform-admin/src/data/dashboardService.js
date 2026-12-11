// Dashboard data access. Mock/static only; replace fetchDashboard() with a
// real API later without changing the screens.

import * as mock from './mock/dashboardMock.js';
import { loadDashboardQuick, loadDashboardRaw } from './dashboardLive.js';

export const DASHBOARD_AUTO_REFRESH_MS = 60_000;
export const IST_TIMEZONE = 'Asia/Kolkata';

export const SERVICE_LABELS = {
  text: 'Text Questions',
  appointment: 'Appointments',
  call: 'Instant Calls',
  chat: 'Instant Chats',
};

const EMPTY = {
  ...mock,
  accounts: {
    users: { total: 0, online: 0 },
    astrologers: { total: 0, online: 0 },
    assistants: { total: 0, online: 0 },
  },
  registrations: { users: Array(14).fill(0), astrologers: Array(14).fill(0) },
  servicesToday: mock.servicesToday.map((s) => ({ ...s, new: 0, completed: 0 })),
  previousDayRevenue: 0,
  commissionByService: mock.commissionByService.map((s) => ({ ...s, amount: 0 })),
  analytics: {
    today: { serviceDistribution: [], servicePerformance: [], growth: [] },
    '7d': { serviceDistribution: [], servicePerformance: [], growth: [] },
    '30d': { serviceDistribution: [], servicePerformance: [], growth: [] },
    month: { serviceDistribution: [], servicePerformance: [], growth: [] },
  },
  appointmentsToday: [],
  pendingTextQuestions: [],
  liveNow: { calls: [], chats: [] },
  cancellationsToday: [],
  overdueAppointmentTasks: [],
  platformTasks: [],
  recentActivity: [],
};

const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

function revenueComparison(todayRevenue, previousDayRevenue) {
  if (!Number.isFinite(previousDayRevenue) || previousDayRevenue <= 0) {
    return { label: 'No comparison available', tone: 'neutral', delta: null };
  }
  const delta = ((todayRevenue - previousDayRevenue) / previousDayRevenue) * 100;
  if (!Number.isFinite(delta)) return { label: 'No comparison available', tone: 'neutral', delta: null };
  const rounded = Math.round(delta * 10) / 10;
  const sign = rounded > 0 ? '+' : '';
  return {
    label: `${sign}${rounded}% vs previous day`,
    tone: rounded > 0 ? 'success' : rounded < 0 ? 'danger' : 'neutral',
    delta: rounded,
  };
}

function istDateLabel(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: IST_TIMEZONE,
  }).format(date);
}

function istTimestamp(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: true, timeZone: IST_TIMEZONE, timeZoneName: 'short',
  }).format(date);
}

function normalizeAnalyticsSet(set) {
  const distribution = (set?.serviceDistribution ?? []).map((s) => ({ ...s, count: s.value ?? s.count ?? 0 }));
  const performance = (set?.servicePerformance ?? []).map((s) => ({
    key: s.key,
    label: s.label,
    shortLabel: SERVICE_LABELS[s.key] ?? s.label,
    fullLabel: s.label,
    values: { new: s.new ?? 0, completed: s.completed ?? 0 },
  }));
  const growth = (set?.growth ?? []).map((d, i, arr) => ({
    label: d.label,
    fullLabel: d.fullLabel ?? d.label,
    users: d.users ?? 0,
    astrologers: d.astrologers ?? 0,
    isLast: i === arr.length - 1,
  }));
  return { serviceDistribution: distribution, servicePerformance: performance, growth };
}

export function buildDashboard(raw, now = new Date()) {
  const servicesNew = sum(raw.servicesToday, (s) => s.new);
  const servicesCompleted = sum(raw.servicesToday, (s) => s.completed);
  const financeReady = raw.commissionByService.every((s) => s.amount !== null);
  const commissionTotal = financeReady ? sum(raw.commissionByService, (s) => s.amount) : null;
  const comparison = financeReady ? revenueComparison(commissionTotal, raw.previousDayRevenue) : null;

  const astrologerTasks = [
    ...raw.appointmentsToday.map((a) => ({
      id: a.id, service: 'appointment', astrologer: a.astrologer,
      deadline: `Today ${a.time}`, status: 'Due Today', path: '/services/appointments',
    })),
    ...raw.overdueAppointmentTasks.map((a) => ({
      id: a.id, service: 'appointment', astrologer: a.astrologer,
      deadline: `Today ${a.time}`, status: 'Overdue', path: '/services/appointments',
    })),
    ...(raw.astrologerDisputeTasks ?? []),
  ];
  const taskOrder = { Emergency: 0, Urgent: 0, Overdue: 1, 'Due Today': 2, Completed: 3, Resolved: 3 };
  astrologerTasks.sort((a, b) => (taskOrder[a.status] ?? 9) - (taskOrder[b.status] ?? 9) || a.astrologer.localeCompare(b.astrologer));

  const platformTasks = [...raw.platformTasks].sort(
    (a, b) => Number(Boolean(b.emergency)) - Number(Boolean(a.emergency)) || (taskOrder[a.status] ?? 9) - (taskOrder[b.status] ?? 9)
  ).map((t) => ({ ...t, statusLabel: t.emergency ? 'Emergency' : t.status }));

  const analytics = Object.fromEntries(
    Object.entries(raw.analytics ?? {}).map(([key, value]) => [key, normalizeAnalyticsSet(value)])
  );

  return {
    dateLabel: istDateLabel(now),
    snapshotTime: istTimestamp(now),
    counts: [
      { key: 'users', label: 'Users', path: '/people/users', ...raw.accounts.users },
      { key: 'astrologers', label: 'Astrologers', path: '/people/astrologers', ...raw.accounts.astrologers },
      { key: 'assistants', label: 'Assistants', path: '/people/assistants', ...raw.accounts.assistants },
    ],
    kpis: {
      newUsers: raw.registrations.users.at(-1) ?? 0,
      newAstrologers: raw.registrations.astrologers.at(-1) ?? 0,
      servicesNew,
      servicesCompleted,
      activeCalls: raw.liveNow.calls.length,
      activeChats: raw.liveNow.chats.length,
      revenue: commissionTotal,
      revenueComparison: comparison,
    },
    operations: {
      appointments: raw.appointmentsToday,
      pendingTextQuestions: {
        count: raw.pendingTextQuestions.length,
        items: raw.pendingTextQuestions,
      },
      live: { calls: raw.liveNow.calls.length, chats: raw.liveNow.chats.length },
      cancellations: raw.cancellationsToday,
    },
    attention: {
      astrologer: {
        tasks: astrologerTasks,
        dueToday: astrologerTasks.filter((t) => t.status === 'Due Today').length,
        overdue: astrologerTasks.filter((t) => t.status === 'Overdue').length,
        emergency: astrologerTasks.filter((t) => t.status === 'Urgent' || t.status === 'Emergency').length,
      },
      platform: {
        tasks: platformTasks,
        dueToday: platformTasks.filter((t) => t.status === 'Due Today').length,
        overdue: platformTasks.filter((t) => t.status === 'Overdue').length,
        emergency: platformTasks.filter((t) => t.emergency || t.status === 'Urgent').length,
      },
    },
    analytics,
    commissionBreakdown: raw.commissionByService,
    activity: raw.recentActivity ? raw.recentActivity.slice(0, 8) : null,
    partial: Boolean(raw.partial),
  };
}

/**
 * onPartial (optional) receives the Dashboard as soon as service and people
 * figures are ready; the returned promise resolves with finance figures,
 * payout tasks and Recent Activity added.
 */
export async function fetchDashboard({ onPartial } = {}) {
  const scenario = new URLSearchParams(window.location.search).get('mock');
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (scenario === 'error') throw new Error('The dashboard data could not be loaded.');
  if (scenario === 'empty') return buildDashboard(EMPTY);
  // Same records as the management pages, so every figure and link matches them.
  const full = loadDashboardRaw();
  if (onPartial) {
    const quick = await Promise.race([loadDashboardQuick(), full]);
    if (quick.partial) onPartial(buildDashboard(quick));
  }
  return buildDashboard(await full);
}
