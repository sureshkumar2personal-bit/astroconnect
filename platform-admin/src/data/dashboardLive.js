// Dashboard figures built from the same records every management page uses
// (service index, wallet index, astrologer finance index, users, astrologers),
// so a number on the Dashboard matches the page it links to, and every task,
// notification and activity opens a record that exists on that page.
//
// "Today" for services, revenue and tasks follows the Service Management
// snapshot (index.snapshot), exactly like Service Overview, Text Questions,
// Appointments and Instant Call / Chat. Registrations follow the User and
// Astrologer lists (calendar day).
//
// Output has the same shape as mock/dashboardMock.js, so buildDashboard()
// and the screens are unchanged.

import { accounts } from './mock/dashboardMock.js';
import { DAY } from './mock/seed.js';
import { presentationClock } from './mock/presentationDemo.js';
import { loadActivitySources, activitiesForMonth } from './activityLog.js';
import { loadRevenueData } from './revenueData.js';
import { loadServiceIndex } from './serviceIndex.js';
import { loadUsers } from './usersStore.js';
import { allAstrologers } from './astrologerStatus.js';
import { astrologerProfilePath, userProfilePath } from '../router/navigation.js';

const startOfDay = (ms) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const ts = (v) => (v ? new Date(v).getTime() : null);
const hhmm = (ms) => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
const dayLabel = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const whenLabel = (ms, today) => (ms >= today && ms < today + DAY ? hhmm(ms) : `${dayLabel(ms)}, ${hhmm(ms)}`);

const SERVICE_KEYS = [
  { key: 'text', type: 'Text Question', label: 'Text Questions' },
  { key: 'appointment', type: 'Appointment', label: 'Appointments' },
  { key: 'call', type: 'Instant Call', label: 'Instant Calls' },
  { key: 'chat', type: 'Instant Chat', label: 'Instant Chats' },
];
const COMMISSION_NOTE = { call: '2% commission', chat: '2% commission', appointment: '3% commission', text: 'Rate not finalised (PP-09)' };

/** Every service with the Service Overview definitions of created / completed. */
function allServices(index) {
  return [
    ...index.questions.map((q) => ({ ...q, type: 'Text Question', completedAt: q.answeredAt })),
    ...index.appointments.map((a) => ({ ...a, type: 'Appointment', completedAt: a.status === 'Completed' ? a.serviceAt + a.duration * 60000 : null })),
    ...index.sessions,
  ];
}

function serviceSet(all, start, end) {
  const inRange = (t) => t !== null && t !== undefined && t >= start && t <= end;
  const rows = SERVICE_KEYS.map((s) => ({
    key: s.key,
    label: s.label,
    new: all.filter((x) => x.type === s.type && inRange(x.createdAt)).length,
    completed: all.filter((x) => x.type === s.type && inRange(x.completedAt)).length,
  }));
  return {
    serviceDistribution: rows.map((r) => ({ key: r.key, label: r.label, value: r.new })),
    servicePerformance: rows,
  };
}

function growthSeries(userTimes, astroTimes, fromDay, toDay) {
  const out = [];
  for (let t = fromDay; t <= toDay; t += DAY) {
    const end = t + DAY;
    out.push({
      label: dayLabel(t),
      users: userTimes.filter((x) => x >= t && x < end).length,
      astrologers: astroTimes.filter((x) => x >= t && x < end).length,
    });
  }
  return out;
}

function activityPath(a) {
  if (a.userId) return userProfilePath(a.userId);
  if (a.astroId) return astrologerProfilePath(a.astroId);
  return '/recent-activity';
}

const ACTIVITY_ICON = {
  'User activities': 'people',
  'Astrologer activities': 'people',
  'Assistant activities': 'people',
  'Service activities': 'calendar',
  'Payment activities': 'finance',
  'Wallet activities': 'finance',
  'Settlement activities': 'finance',
  'Refund activities': 'finance',
  'Dispute / Complaint activities': 'alert',
  'Admin actions': 'alert',
};

let pending = null;
let pendingClock = null; // rebuilt when the presentation clock moves, like the service index

/**
 * First part of the Dashboard: everything that comes from services and
 * people. Finance figures, payout tasks and Recent Activity are null until
 * loadDashboardRaw() resolves.
 */
export function loadDashboardQuick() {
  return Promise.all([loadServiceIndex(), loadUsers()]).then(([service, users]) => buildRaw({ service, users, wallet: null, astro: null }, null));
}

/** Raw Dashboard data (same shape as dashboardMock.js), cached per session. */
export function loadDashboardRaw() {
  const clock = presentationClock();
  if (pending && pendingClock === clock) return pending;
  pendingClock = clock;
  // Services first (the first part of the Dashboard needs only them), then
  // the finance indexes, so slower machines show the Dashboard sooner.
  pending = loadServiceIndex()
    .then(() => Promise.all([loadActivitySources(), loadRevenueData()]))
    .then(([src, revenue]) => buildRaw(src, revenue))
    .catch((error) => {
      pending = null;
      throw error;
    });
  return pending;
}

function buildRaw(src, revenue) {
  const index = src.service;
  const S = index.snapshot;
  const today = startOfDay(S);
  const all = allServices(index);
  const nowMs = Date.now();
  const calToday = startOfDay(nowMs);

  // ---- Today's services (Service Overview: New / Completed Services Today) ----
  const servicesToday = serviceSet(all, today, S).servicePerformance;

  // ---- Live now (Instant Call / Chat: Active) ----
  const liveNow = {
    calls: index.sessions.filter((s) => s.type === 'Instant Call' && s.status === 'Active').map((s) => s.id),
    chats: index.sessions.filter((s) => s.type === 'Instant Chat' && s.status === 'Active').map((s) => s.id),
  };

  // ---- Appointments scheduled today (not cancelled), by time ----
  const todaysAppointments = index.appointments
    .filter((a) => a.serviceAt >= today && a.serviceAt < today + DAY && a.status !== 'Cancelled')
    .sort((a, b) => a.serviceAt - b.serviceAt);
  const upcoming = todaysAppointments.filter((a) => a.status === 'Confirmed' && a.serviceAt > S);
  const overdue = todaysAppointments.filter((a) => a.status === 'Confirmed' && a.serviceAt <= S);
  const apptRow = (a) => ({ id: a.id, time: hhmm(a.serviceAt), user: a.userName, astrologer: a.astroName });
  const appointmentsToday = upcoming.map(apptRow);
  const overdueAppointmentTasks = overdue.map(apptRow);

  // ---- Text Questions: Pending (same count as Text Questions → Pending) ----
  const pendingTextQuestions = index.questions
    .filter((q) => q.status === 'Pending')
    .sort((a, b) => a.deadline - b.deadline)
    .map((q) => ({ id: q.id, astrologer: q.astroName, status: q.status }));

  // ---- Cancellations today (Service Overview: Cancellation Requests Today) ----
  const cancellationsToday = index.appointments
    .filter((a) => a.cancelledAt && a.cancelledAt >= today && a.cancelledAt <= S)
    .sort((a, b) => b.cancelledAt - a.cancelledAt)
    .map((a) => ({ id: a.id, receivedAt: hhmm(a.cancelledAt), user: a.userName, astrologer: a.astroName }));

  // ---- Platform Commission (Platform Commission page records, by payment date) ----
  const commissionIn = (from, to, type) =>
    revenue.services.filter((r) => r.at >= from && r.at <= to && (!type || r.type === type)).reduce((t, r) => t + (r.commission ?? 0), 0);
  const round2 = (n) => Math.round(n * 100) / 100;
  const commissionByService = ['call', 'chat', 'appointment', 'text'].map((key) => {
    const s = SERVICE_KEYS.find((x) => x.key === key);
    const amount = !revenue ? null : key === 'text' ? 0 : round2(commissionIn(today, S, s.type));
    return { key, label: s.label, amount, note: COMMISSION_NOTE[key] };
  });
  const previousDayRevenue = revenue ? round2(commissionIn(today - DAY, today - 1)) : null;

  // ---- Registrations (User and Astrologer lists) ----
  const userTimes = src.users.map((u) => ts(u.registeredAt)).filter((t) => t !== null && t <= nowMs);
  const astroTimes = allAstrologers().map((a) => ts(a.joinedAt)).filter((t) => t !== null && t <= nowMs);
  const registrations = {
    users: growthSeries(userTimes, [], calToday - 13 * DAY, calToday).map((d) => d.users),
    astrologers: growthSeries([], astroTimes, calToday - 13 * DAY, calToday).map((d) => d.astrologers),
  };

  // ---- Analytics: same windows as Service Overview "Last N days" ----
  const monthStart = new Date(today);
  monthStart.setDate(1);
  const calMonthStart = new Date(calToday);
  calMonthStart.setDate(1);
  const analytics = {
    today: { ...serviceSet(all, today, S), growth: growthSeries(userTimes, astroTimes, calToday, calToday) },
    '7d': { ...serviceSet(all, today - 6 * DAY, S), growth: growthSeries(userTimes, astroTimes, calToday - 6 * DAY, calToday) },
    '30d': { ...serviceSet(all, today - 29 * DAY, S), growth: growthSeries(userTimes, astroTimes, calToday - 29 * DAY, calToday) },
    month: { ...serviceSet(all, monthStart.getTime(), S), growth: growthSeries(userTimes, astroTimes, calMonthStart.getTime(), calToday) },
  };

  // ---- Platform tasks: open records on Finance / Operations / Disputes ----
  const platformTasks = [];
  for (const c of index.complaints.filter((x) => x.status === 'Open').sort((a, b) => b.raisedAt - a.raisedAt)) {
    platformTasks.push({ id: `TSK-${c.id}`, category: 'Technical problems', title: `${c.category} complaint from ${c.userName} — not yet picked up`, ref: c.id, status: 'Urgent', emergency: false, path: '/operations/technical-complaints', at: c.raisedAt });
  }
  const payouts = src.astro?.payouts ?? [];
  const recentFailedPayouts = payouts.filter((p) => p.status === 'Failed' && p.requestedAt >= S - 7 * DAY && p.requestedAt <= S).sort((a, b) => b.requestedAt - a.requestedAt);
  for (const p of recentFailedPayouts) {
    platformTasks.push({ id: `TSK-${p.id}`, category: 'Payouts', title: `Payout of ₹${p.amount} to ${p.astroName} failed${p.failureReason ? ` — ${p.failureReason}` : ''}`, ref: p.id, status: 'Urgent', emergency: true, path: '/finance/payouts', at: p.requestedAt });
  }
  for (const p of payouts.filter((x) => x.status === 'Processing' && x.targetAt && x.targetAt <= S)) {
    platformTasks.push({ id: `TSK-${p.id}`, category: 'Payouts', title: `Payout of ₹${p.amount} to ${p.astroName} past its target date`, ref: p.id, status: 'Overdue', path: '/finance/payouts', at: p.requestedAt });
  }
  for (const d of index.disputes.filter((x) => x.status === 'Under Investigation').sort((a, b) => a.updatedAt - b.updatedAt)) {
    platformTasks.push({ id: `TSK-${d.id}`, category: 'Disputes / Complaints', title: `Dispute on ${d.serviceId} awaiting Admin review`, ref: d.id, status: 'Due Today', path: '/services/disputes', at: d.updatedAt });
  }

  // ---- Astrologer tasks: disputes waiting on the astrologer (PP-21: no Text Question deadlines) ----
  const astrologerDisputeTasks = index.disputes
    .filter((d) => d.status === 'Waiting for Astrologer Response')
    .map((d) => ({ id: d.id, service: 'dispute', astrologer: d.astroName, deadline: `Waiting since ${dayLabel(d.updatedAt)}`, status: S - d.updatedAt > 2 * DAY ? 'Overdue' : 'Due Today', path: '/services/disputes' }));

  // ---- Recent activity (Recent Activity page records, newest first) ----
  const month = `${new Date(S).getFullYear()}-${String(new Date(S).getMonth() + 1).padStart(2, '0')}`;
  const prev = new Date(S);
  prev.setDate(1);
  prev.setMonth(prev.getMonth() - 1);
  const prevMonth = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
  const recentActivity = !src.wallet || !src.astro ? null : [...activitiesForMonth(src, month), ...activitiesForMonth(src, prevMonth)]
    .filter((a) => a.at <= nowMs)
    .sort((a, b) => b.at - a.at)
    // Newest first, at most two of one kind, so the preview shows the mix of events.
    .filter(((seen) => (a) => (seen[a.type] = (seen[a.type] ?? 0) + 1) <= 2)({}))
    .slice(0, 8)
    .map((a) => ({
      id: a.id,
      time: whenLabel(a.at, calToday),
      at: a.at,
      category: a.type,
      description: a.description,
      actor: a.actor?.name ?? '',
      icon: ACTIVITY_ICON[a.category] ?? 'alert',
      path: activityPath(a),
    }));

  return {
    accounts,
    registrations,
    servicesToday,
    previousDayRevenue,
    commissionByService,
    analytics,
    appointmentsToday,
    pendingTextQuestions,
    liveNow,
    cancellationsToday,
    overdueAppointmentTasks,
    astrologerDisputeTasks,
    platformTasks,
    recentActivity,
    snapshot: S,
    partial: !revenue,
  };
}

/** Bell notifications: the newest open tasks (unread), then the latest activity. */
export function notificationsFrom(raw) {
  const today = startOfDay(Date.now());
  const tasks = raw.platformTasks
    .filter((t) => t.at)
    .sort((a, b) => b.at - a.at)
    .slice(0, 3)
    .map((t) => ({ id: `NTF-${t.ref}`, at: t.at, unread: true, category: t.category, title: t.title, detail: `${t.ref} needs review.`, path: t.path, ref: t.ref }));
  const activity = (raw.recentActivity ?? [])
    .slice(0, 6 - tasks.length)
    .map((a) => ({ id: `NTF-${a.id}`, at: a.at, unread: false, category: a.category, title: a.description, detail: a.actor, path: a.path }));
  return [...tasks, ...activity].map((n) => ({ ...n, time: whenLabel(n.at, today) }));
}
