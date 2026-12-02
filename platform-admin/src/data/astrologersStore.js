// Astrologers (local data). The List and the Astrologer Profile read the same
// directory and saved changes (astrologerStatus.js); a profile's services,
// followers, subscribers, remedies, disputes, reviews and earnings come from
// the linked users' own records (decision 1A), so both sides always agree.
//
// Earnings follow only the confirmed rules (decision 3a): Call / Chat 2%,
// Appointment 3% on the amount the user paid; no earnings for astrologer-
// cancelled appointments (AD-91); Held = services not yet completed;
// Appointment earnings are released on the next Tuesday / Friday at least
// 3 days after completion (AD-126). Pending Balance (PP-11), Text Question
// commission (PP-09) and the Call / Chat release date (PP-10) are shown as
// "Not finalised". Withdrawals: minimum ₹500; Bank Account or UPI; Pending /
// Processing / Paid / Failed; a failed payout returns to Available (AD-125).

import { getUser } from './usersStore.js';
import { getBaseProfile } from './profileStore.js';
import { PRESENTATION_DEMO, astroHistoryStart, presentationClock } from './mock/presentationDemo.js';
import { usersForAstrologer } from './astrologerLinks.js';
import { loadAstrologerIndex } from './astrologerIndex.js';
import { reviewFor } from './mock/reviewsMock.js';
import { DAY, HOUR, MIN, hashString, iso, rng } from './mock/seed.js';
import { SPECIALIZATIONS } from './mock/astrologersMock.js';
import {
  allAstrologers,
  getAstrologer,
  getAstrologerAudit,
  getAstrologerNotes,
  getEditLog,
  getSeedAudit,
  getSeedEdits,
  getSeedNotes,
} from './astrologerStatus.js';
import { activityForAstrologer } from './assistantsStore.js';
import { applyPostModeration, applyRemedyModeration, moderationIndex } from './moderationStore.js';

export { SPECIALIZATIONS };
export const AVAILABILITY = ['Available', 'Busy', 'Offline', 'DND'];
export const VERIFICATION = ['Not Submitted', 'Submitted', 'Approved', 'Rejected'];
export const SERVICE_KEYS = [
  ['text', 'Text'],
  ['appointment', 'Appointment'],
  ['call', 'Call'],
  ['chat', 'Chat'],
];
export const EXPERIENCE_BANDS = [
  ['0-2', '0–2 years', 0, 2],
  ['3-5', '3–5 years', 3, 5],
  ['6-10', '6–10 years', 6, 10],
  ['11+', '10+ years', 11, 99],
];
export const RATING_BANDS = [
  ['4.5', '4.5 and above', 4.5],
  ['4', '4.0 and above', 4],
  ['3', '3.0 and above', 3],
  ['below3', 'Below 3.0', 0],
  ['none', 'No published reviews', null],
];

const COMMISSION = { Appointment: 0.03, 'Instant Call': 0.02, 'Instant Chat': 0.02 };
export const NOT_FINALISED = 'Not finalised';
const round2 = (v) => Math.round(v * 100) / 100;
const CLOSED_DISPUTE = new Set(['Resolved', 'Rejected', 'Closed', 'Withdrawn by User', 'Cancelled']);
const ADMIN_DISPUTE = new Set(['Open', 'Under Investigation']);

export function subscriptionStatus(s, snapshot) {
  const start = new Date(s.startAt ?? s.purchasedAt).getTime();
  const expiry = new Date(s.expiryAt).getTime();
  const cancelled = s.cancelledAt ? new Date(s.cancelledAt).getTime() : null;
  if (cancelled !== null && Number.isFinite(cancelled) && cancelled <= snapshot && cancelled < expiry) return 'Cancelled';
  if (Number.isFinite(expiry) && expiry <= snapshot) return 'Expired';
  if (Number.isFinite(start) && start > snapshot) return 'Pending';
  return 'Active';
}

function timeOf(value) {
  if (value === null || value === undefined || value === '') return null;
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : null;
}

function eventInRange(value, joined, snapshot) {
  const t = timeOf(value);
  return t !== null && t >= joined && t <= snapshot;
}

function eventsInRange(values, joined, snapshot) {
  return values.every((v) => v === null || v === undefined || eventInRange(v, joined, snapshot));
}

function disputeMetrics(disputes, complaints) {
  const all = [...disputes, ...complaints];
  return {
    total: all.length,
    disputes: disputes.length,
    complaints: complaints.length,
    openItems: all.filter((x) => !CLOSED_DISPUTE.has(x.status)).length,
    currentlyWithAdmin: all.filter((x) => ADMIN_DISPUTE.has(x.status)).length,
    everEscalated: all.filter((x) => x.everEscalated || x.timeline?.some((t) => t.text.includes('Admin Review'))).length,
  };
}

function countBy(items, key) {
  return items.reduce((acc, item) => {
    const value = item[key] ?? 'Unknown';
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
}

function buildMetrics(base, a, audit, edits, notes) {
  const subscriptions = base.subscriptions;
  const publishedReviews = base.reviews.filter((r) => r.status === 'Published');
  const posts = base.content.posts;
  const replies = posts.flatMap((p) => p.replies ?? []);
  const wallet = base.wallet;
  return {
    services: {
      total: base.services.length,
      completed: base.services.filter((s) => s.completed).length,
      byType: countBy(base.services, 'type'),
      byStatus: countBy(base.services, 'status'),
    },
    subscriptions: {
      total: subscriptions.length,
      byStatus: countBy(subscriptions, 'status'),
      byPlan: countBy(subscriptions, 'plan'),
      active: subscriptions.filter((s) => s.status === 'Active').length,
      expired: subscriptions.filter((s) => s.status === 'Expired').length,
      cancelled: subscriptions.filter((s) => s.status === 'Cancelled').length,
      pending: subscriptions.filter((s) => s.status === 'Pending').length,
    },
    remedies: {
      total: base.remedies.length,
      hidden: base.remedies.filter((r) => r.visibility === 'Hidden' || r.moderation?.action === 'Hidden').length,
      byStatus: countBy(base.remedies, 'status'),
      withProof: base.remedies.filter((r) => (r.proof ?? []).length).length,
    },
    disputes: {
      ...disputeMetrics(base.disputes, base.complaints),
      byStatus: countBy([...base.disputes, ...base.complaints], 'status'),
    },
    content: {
      posts: posts.length,
      published: posts.filter((p) => (p.hidden ? 'Hidden' : p.status) === 'Published').length,
      hidden: posts.filter((p) => p.hidden).length,
      scheduled: posts.filter((p) => p.status === 'Scheduled').length,
      drafts: posts.filter((p) => p.status === 'Draft').length,
      replies: replies.length,
      predictions: base.content.predictions.length,
      deliveredPredictions: base.content.predictions.filter((p) => p.status === 'Delivered').length,
      missedPredictions: base.content.predictions.filter((p) => p.status === 'Missed').length,
    },
    reviews: {
      total: base.reviews.length,
      published: publishedReviews.length,
      pending: base.reviews.filter((r) => r.status === 'Pending Publication').length,
      hidden: base.reviews.filter((r) => r.status === 'Hidden').length,
      replied: base.reviews.filter((r) => r.replied).length,
      average: base.rating,
      distribution: [5, 4, 3, 2, 1].map((rating) => ({ rating, count: publishedReviews.filter((r) => r.rating === rating).length })),
    },
    availability: {
      current: a.availability,
      busy: base.availability.history.filter((h) => h.state === 'Busy').length,
      dnd: base.availability.history.filter((h) => h.state === 'DND').length,
      closures: base.availability.closures.length,
      confirmed: base.availability.upcoming.reduce((n, day) => n + day.booked.length, 0),
      blockedDays: base.availability.upcoming.filter((d) => d.closed).length,
      changes: base.availability.changes.length,
    },
    wallet: {
      available: wallet.available,
      held: wallet.held,
      totalEarnings: wallet.totalEarnings,
      totalWithdrawn: wallet.totalWithdrawn,
      totalRefunded: wallet.totalRefunded,
      released: wallet.earnings.filter((e) => e.state === 'Released').length,
      awaitingRelease: wallet.earnings.filter((e) => e.state === 'Awaiting release').length,
      notFinalised: wallet.earnings.filter((e) => e.state === NOT_FINALISED).length,
    },
    account: { audit: audit.length, edits: edits.length, notes: notes.length },
    integrity: base.excluded ?? { services: 0, subscriptions: 0, disputes: 0, remedies: 0, documents: 0, activity: 0 },
  };
}

// ---------- list ----------
export async function loadAstrologers() {
  const scenario = new URLSearchParams(window.location.search).get('mock');
  const index = await loadAstrologerIndex();
  await new Promise((resolve) => setTimeout(resolve, 150));
  if (scenario === 'error') throw new Error('The astrologer list could not be loaded.');
  if (scenario === 'empty') return [];
  return withIndex(allAstrologers(), index);
}

export function withIndex(list, index) {
  return list.map((a) => {
    const row = index[a.id] ?? { completed: 0, ratingSum: 0, ratingCount: 0 };
    return {
      ...a,
      totalServices: row.completed,
      rating: row.ratingCount ? Math.round((row.ratingSum / row.ratingCount) * 10) / 10 : null,
      reviewCount: row.ratingCount,
    };
  });
}

export function countAstrologers(list) {
  const c = { total: list.length, Active: 0, Suspended: 0, Blocked: 0, available: 0 };
  for (const a of list) {
    c[a.status] += 1;
    if (a.availability === 'Available') c.available += 1;
  }
  c.restricted = c.Suspended + c.Blocked;
  return c;
}

/**
 * f: { query, status ('all'|'Active'|'Suspended'|'Blocked'|'restricted'),
 *      availability, specialization, service, experience, verification,
 *      rating, from, to }
 */
export function filterAstrologers(list, f) {
  const q = (f.query ?? '').trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const fromTs = f.from ? new Date(`${f.from}T00:00:00`).getTime() : null;
  const toTs = f.to ? new Date(`${f.to}T23:59:59.999`).getTime() : null;
  const band = EXPERIENCE_BANDS.find((b) => b[0] === f.experience);
  const rate = RATING_BANDS.find((b) => b[0] === f.rating);
  return list.filter((a) => {
    if (f.status === 'restricted' ? a.status === 'Active' : f.status && f.status !== 'all' && a.status !== f.status) return false;
    if (f.availability && f.availability !== 'all' && a.availability !== f.availability) return false;
    if (f.specialization && f.specialization !== 'all' && !a.specializations.includes(f.specialization)) return false;
    if (f.service && f.service !== 'all' && !a.offers[f.service]) return false;
    if (band && (a.experience < band[2] || a.experience > band[3])) return false;
    if (f.verification && f.verification !== 'all' && a.verification.kyc !== f.verification) return false;
    if (rate) {
      if (rate[0] === 'none' ? a.rating !== null : rate[0] === 'below3' ? !(a.rating !== null && a.rating < 3) : !(a.rating !== null && a.rating >= rate[2])) return false;
    }
    const joined = new Date(a.joinedAt).getTime();
    if (fromTs !== null && joined < fromTs) return false;
    if (toTs !== null && joined > toTs) return false;
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      (digits.length >= 3 && a.mobile.replace(/\D/g, '').includes(digits))
    );
  });
}

const SORTERS = {
  joined: (a, b) => a.joinedAt.localeCompare(b.joinedAt) || a.id.localeCompare(b.id),
  name: (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  id: (a, b) => a.id.localeCompare(b.id),
  experience: (a, b) => a.experience - b.experience || a.name.localeCompare(b.name),
  rating: (a, b) => (a.rating ?? -1) - (b.rating ?? -1) || a.name.localeCompare(b.name),
  totalServices: (a, b) => a.totalServices - b.totalServices || a.name.localeCompare(b.name),
};

export function sortAstrologers(list, { key, dir }) {
  const sorted = [...list].sort(SORTERS[key] ?? SORTERS.joined);
  return dir === 'desc' ? sorted.reverse() : sorted;
}

// ---------- profile ----------
const astroStatusOf = (s, disputesByQuestion, snapshot) => {
  if (s.type !== 'Text Question') return s.status;
  if (s.status !== 'Completed') return s.status;
  const d = disputesByQuestion.get(s.id);
  if (d) return d.responses.some((r) => r.from.includes('(Astrologer)')) ? 'Dispute Answered' : 'Disputed';
  return new Date(s.answeredAt).getTime() + 7 * DAY <= snapshot ? 'Settled' : 'Completed';
};

function completionTime(s) {
  if (s.type === 'Text Question') return s.answeredAt;
  if (s.type === 'Appointment') return iso(new Date(s.serviceAt).getTime() + s.duration * MIN);
  return s.endedAt;
}

/** Next Tuesday or Friday release run (10:00) on or after `ts`. */
function nextRelease(ts) {
  const d = new Date(ts);
  if (d.getHours() >= 10) d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  while (![2, 5].includes(d.getDay())) d.setDate(d.getDate() + 1);
  return d.getTime();
}

const cache = new Map();
if (import.meta.hot) import.meta.hot.dispose(() => cache.clear());

function baseFor(astrologer) {
  const key = `${astrologer.id}:${presentationClock()}:${JSON.stringify(astrologer)}`;
  if (!cache.has(key)) cache.set(key, buildBase(astrologer));
  return cache.get(key);
}

/** Everything the Astrologer Profile needs, or null. */
export function getAstrologerProfile(id) {
  const astrologer = getAstrologer(id);
  if (!astrologer) return null;
  const base = baseFor(astrologer);
  const audit = [...getSeedAudit(id), ...getAstrologerAudit(id)].sort((x, y) => y.at.localeCompare(x.at));
  const edits = [...getSeedEdits(id), ...getEditLog(id)].sort((x, y) => y.at.localeCompare(x.at));
  const notes = [...getSeedNotes(id), ...getAstrologerNotes(id)].sort((x, y) => y.at.localeCompare(x.at));
  // Followers / subscribers show each user's current account status.
  const followers = base.followers.map((f) => ({ ...f, user: { ...f.user, status: getUser(f.user.id)?.status ?? f.user.status } }));
  // Admin moderation (Remedy / Content Management) applied at read time.
  const remedyMod = moderationIndex('remedy');
  const postMod = moderationIndex('post');
  const remedies = base.remedies.map((r) => applyRemedyModeration(r, remedyMod.get(r.id) ?? []));
  const content = {
    ...base.content,
    posts: base.content.posts.map((p) => {
      const applied = applyPostModeration(p, postMod.get(p.id) ?? []);
      return { ...applied, moderationLog: [...(p.moderationLog ?? []), ...(applied.moderationLog ?? [])] };
    }),
  };
  const moderated = { ...base, remedies, content };
  return {
    ...moderated,
    metrics: buildMetrics(moderated, astrologer, audit, edits, notes),
    astrologer,
    followers,
    audit,
    edits,
    notes,
    activity: buildActivity(moderated, astrologer, audit, edits, notes),
  };
}

/** Availability and content (raw, before moderation) — the same cached records as the profile. */
export function getAstrologerOps(id) {
  const astrologer = getAstrologer(id);
  if (!astrologer) return null;
  const base = baseFor(astrologer);
  return { astrologer, availability: base.availability, content: base.content, documents: base.documents };
}

/**
 * The astrologer's wallet only (earnings, settlements, withdrawals) — the same
 * cached records the Astrologer Profile Wallet tab shows. Used by Finance.
 */
export function getAstrologerWallet(id) {
  const astrologer = getAstrologer(id);
  if (!astrologer) return null;
  return { astrologer, wallet: baseFor(astrologer).wallet };
}

export async function loadAstrologerProfile(id) {
  const scenario = new URLSearchParams(window.location.search).get('mock');
  await new Promise((resolve) => setTimeout(resolve, 200));
  if (scenario === 'error') throw new Error('The astrologer profile could not be loaded.');
  return getAstrologerProfile(id);
}

function buildBase(a) {
  const snapshot = presentationClock();
  const todayStart = new Date(snapshot);
  todayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(todayStart);
  monthStart.setDate(1);

  // Records from the linked users: the same cached records the User Profile
  // shows (profileStore.getBaseProfile), never regenerated per astrologer.
  const linked = usersForAstrologer(a.id)
    .map((uid) => getUser(uid))
    .filter(Boolean)
    .map((user) => ({ user, rec: getBaseProfile(user) }));

  let disputes = [];
  let complaints = [];
  let services = [];
  let subscriptions = [];
  let failures = [];
  let remedies = [];
  const followers = [];
  const followHistory = [];
  for (const { user, rec } of linked) {
    const u = { id: user.id, name: user.name, status: user.status };
    const mine = rec.services.filter((s) => s.astrologer.id === a.id);
    const ids = new Set(mine.map((s) => s.id));
    for (const d of rec.disputes) if (d.astrologer.id === a.id) disputes.push({ ...d, user: u });
    for (const c of rec.complaints) if (c.serviceId && ids.has(c.serviceId)) complaints.push({ ...c, user: u });
    for (const s of mine) services.push({ ...s, user: u, userLastActive: user.lastActiveAt });
    for (const s of rec.subscriptions) if (s.astrologer.id === a.id) subscriptions.push({ ...s, user: u });
    for (const f of rec.subscriptionFailures) if (f.astrologer.id === a.id) failures.push({ ...f, user: u });
    for (const r of rec.remedies) if (r.astrologer.id === a.id) remedies.push({ ...r, user: u });
    for (const f of rec.following) if (f.astrologer.id === a.id) followers.push({ user: u, followedAt: f.followedAt });
    for (const e of rec.followEvents) if (e.astrologer.id === a.id) followHistory.push({ ...e, user: u });
  }
  const joined = astroHistoryStart(a, snapshot);
  const excluded = { services: 0, subscriptions: 0, disputes: 0, remedies: 0, documents: 0, activity: 0 };
  const validService = (s) => {
    const times = [s.createdAt, s.cancellation?.at, s.answeredAt, ...(s.reschedules ?? []).map((r) => r.at), ...(s.notifications ?? []).map((n) => n.at)];
    if (!eventsInRange(times, joined, snapshot)) return false;
    if (s.status === 'Completed' || s.status === 'Settled') {
      return eventsInRange([s.serviceAt, s.connectedAt, s.endedAt, s.completedAt], joined, snapshot);
    }
    const serviceAt = timeOf(s.serviceAt);
    return serviceAt === null || (serviceAt >= joined && serviceAt <= snapshot + 90 * DAY);
  };
  const validServices = services.filter(validService);
  excluded.services = services.length - validServices.length;
  services = validServices;
  const validSubscription = (s) => eventInRange(s.purchasedAt, joined, snapshot) && eventInRange(s.startAt, joined, snapshot) && (!s.cancelledAt || eventInRange(s.cancelledAt, joined, snapshot));
  const validSubscriptions = subscriptions.filter(validSubscription);
  excluded.subscriptions = subscriptions.length - validSubscriptions.length;
  subscriptions = validSubscriptions.map((s) => ({ ...s, status: subscriptionStatus(s, snapshot) }));
  const validFailures = failures.filter((f) => eventInRange(f.at, joined, snapshot));
  excluded.subscriptions += failures.length - validFailures.length;
  failures = validFailures;
  const validDisputes = disputes.filter((d) => eventInRange(d.raisedAt, joined, snapshot));
  excluded.disputes = disputes.length - validDisputes.length;
  disputes = validDisputes.map((d) => {
    const escalatedAt = d.escalatedAt ?? d.timeline?.find((t) => t.text.includes('Admin Review'))?.at ?? null;
    return {
      ...d,
      escalatedAt,
      everEscalated: Boolean(escalatedAt),
      currentlyWithAdmin: ADMIN_DISPUTE.has(d.status),
    };
  });
  const validComplaints = complaints.filter((c) => eventInRange(c.raisedAt, joined, snapshot));
  excluded.disputes += complaints.length - validComplaints.length;
  complaints = validComplaints.map((c) => ({ ...c, escalatedAt: c.escalatedAt ?? null, everEscalated: Boolean(c.escalatedAt), currentlyWithAdmin: ADMIN_DISPUTE.has(c.status) }));
  const validRemedies = remedies.filter((r) => {
    const times = [r.suggestedAt, r.startAt, r.completedAt, r.moderation?.at, ...(r.progress ?? []).map((p) => p.at), ...(r.reminders ?? []).map((m) => m.at), ...(r.history ?? []).map((h) => h.at), ...(r.timeline ?? []).map((h) => h.at)];
    return eventsInRange(times, joined, snapshot) && (!r.dueAt || eventInRange(r.dueAt, joined, snapshot + 90 * DAY));
  });
  excluded.remedies = remedies.length - validRemedies.length;
  remedies = validRemedies;
  const disputesByQuestion = new Map(disputes.map((d) => [d.questionId, d]));
  for (const s of services) {
    s.userStatus = s.status;
    s.status = astroStatusOf(s, disputesByQuestion, snapshot);
    s.completed = s.userStatus === 'Completed';
    s.completedAt = s.completed ? completionTime(s) : null;
  }
  services.sort((x, y) => y.createdAt.localeCompare(x.createdAt));

  // ---------- reviews ----------
  const reviews = services
    .map((s) => {
      const r = reviewFor(s.completed ? { ...s, status: 'Completed' } : s, s.userLastActive);
      return r ? { ...r, user: s.user } : null;
    })
    .filter(Boolean)
    .sort((x, y) => y.at.localeCompare(x.at));
  const published = reviews.filter((r) => r.status === 'Published');
  const rating = published.length ? Math.round((published.reduce((t, r) => t + r.rating, 0) / published.length) * 10) / 10 : null;

  // ---------- earnings ----------
  const earnings = [];
  const refunds = [];
  for (const s of [...services].reverse()) {
    if (s.type === 'Appointment' && s.cancellation) {
      refunds.push({ service: s, amount: s.refundInfo?.amount ?? s.amount, at: s.refundInfo?.at ?? s.cancellation.at, reason: 'Appointment cancelled by astrologer' });
      continue; // AD-91: no earnings for astrologer-cancelled appointments
    }
    // Fully refunded to the user, so no earnings: astrologer no-show (AD-98,
    // AD-99) and Text Questions expired after 30 days (AD-47).
    if (s.status === 'Missed / No-show' || s.status === 'Expired') {
      const reason = s.status === 'Expired' ? 'Text Question expired unanswered' : 'Astrologer did not join the appointment';
      refunds.push({ service: s, amount: s.refundInfo?.amount ?? s.amount, at: s.refundInfo?.at ?? s.noShow?.at ?? s.createdAt, reason });
      continue;
    }
    const rate = COMMISSION[s.type];
    const known = rate !== undefined;
    const commission = known ? round2(s.amount * rate) : null;
    const net = known ? round2(s.amount - commission) : null;
    let state;
    let releaseAt = null;
    if (!s.completed) state = 'Held';
    else if (s.type === 'Appointment') {
      releaseAt = nextRelease(new Date(s.completedAt).getTime() + 3 * DAY);
      state = releaseAt <= snapshot ? 'Released' : 'Awaiting release';
    } else state = NOT_FINALISED;
    earnings.push({ service: s, gross: s.amount, rate, commission, net, state, at: s.completed ? s.completedAt : s.createdAt, releaseAt });
  }

  // Settlement runs (Tuesday / Friday) for released appointment earnings.
  const runs = new Map();
  for (const e of earnings) {
    if (e.state !== 'Released') continue;
    const run = runs.get(e.releaseAt) ?? { at: e.releaseAt, items: [] };
    run.items.push(e);
    runs.set(e.releaseAt, run);
  }
  const num = a.id.replace(/\D/g, '');
  const settlements = [...runs.values()]
    .sort((x, y) => x.at - y.at)
    .map((run, i) => ({
      id: `STL-${num}-${String(i + 1).padStart(3, '0')}`,
      at: iso(run.at),
      count: run.items.length,
      gross: round2(run.items.reduce((t, e) => t + e.gross, 0)),
      commission: round2(run.items.reduce((t, e) => t + e.commission, 0)),
      net: round2(run.items.reduce((t, e) => t + e.net, 0)),
      status: 'Released',
      services: run.items.map((e) => e.service.id),
    }));
  for (const st of settlements) for (const e of earnings) if (st.services.includes(e.service.id)) e.settlementId = st.id;

  // Available-balance ledger: settlement credits and withdrawals.
  const w = rng(hashString(`${a.id}:wallet`));
  const ledger = [];
  const withdrawals = [];
  let available = 0;
  let seq = 0;
  const nextTx = () => `ATX-${num}${String(++seq).padStart(4, '0')}`;
  const aLast = new Date(a.lastActiveAt).getTime();
  const workingDaysBetween = (from, to) => {
    let n = 0;
    const d = new Date(from);
    while (d.getTime() < to) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) n += 1;
    }
    return n;
  };
  for (const st of settlements) {
    available = round2(available + st.net);
    ledger.push({ id: nextTx(), at: st.at, serviceType: 'Settlement', description: `Settlement released · ${st.id} (${st.count} appointment${st.count === 1 ? '' : 's'})`, credit: st.net, debit: null, refund: null, status: 'Released', affects: true, balanceAfter: available, ref: st.id });
    // Presentation: the first settlement leads to a withdrawal request.
    if (available >= 500 && (w.chance(0.45) || (PRESENTATION_DEMO && !withdrawals.length))) {
      const requestedAt = new Date(st.at).getTime() + w.between(4 * HOUR, 4 * DAY);
      if (requestedAt > Math.min(snapshot, aLast)) continue;
      let amount = Math.max(500, Math.floor((available * (0.5 + w.rand() * 0.5)) / 100) * 100);
      // Presentation: keep part of the balance available (minimum withdrawal ₹500 still applies).
      if (PRESENTATION_DEMO) amount = Math.min(amount, Math.floor((available - 100) / 100) * 100);
      if (amount > available || amount < 500) continue;
      const days = workingDaysBetween(requestedAt, snapshot);
      let status = days === 0 ? 'Pending' : days <= 2 ? 'Processing' : w.chance(0.9) ? 'Paid' : 'Failed';
      const method = w.chance(0.6) ? 'Bank Account' : 'UPI';
      const wid = `WDR-${num}${String(withdrawals.length + 1).padStart(3, '0')}`;
      const affects = status !== 'Failed';
      if (affects) available = round2(available - amount);
      withdrawals.push({
        id: wid,
        amount,
        method,
        requestedAt: iso(requestedAt),
        status,
        paidAt: status === 'Paid' ? iso(requestedAt + w.between(1, 3) * DAY) : null,
        reference: status === 'Paid' ? `UTR${String(Math.floor(w.rand() * 1e11)).padStart(11, '0')}` : '—',
        failureReason: status === 'Failed' ? 'Bank account verification failed; amount returned to Available Balance.' : '',
      });
      ledger.push({ id: nextTx(), at: iso(requestedAt), serviceType: 'Withdrawal', description: `Withdrawal to ${method} · ${wid}`, credit: null, debit: amount, refund: null, status, affects, balanceAfter: available, ref: wid });
    }
  }

  // Unified transaction list: earnings, refunds, settlements and withdrawals.
  const transactions = [
    ...earnings.map((e) => ({
      id: `ETX-${e.service.id}`, // keeps the service prefix so IDs stay unique across service types
      at: e.at,
      serviceType: e.service.type,
      description: `${e.state === 'Held' ? 'Earnings held' : 'Net earnings recorded'} · ${e.service.id}`,
      credit: e.net,
      debit: null,
      refund: null,
      status: e.state,
      affects: false,
      ref: e.service.id,
      gross: e.gross,
      commission: e.commission,
    })),
    ...refunds.map((r) => ({
      // Appointment IDs keep their original form; other types are prefixed so they stay unique.
      id: r.service.type === 'Appointment' ? `RTX-${r.service.id.replace(/\D/g, '')}` : `RTX-${r.service.id}`,
      at: r.at,
      serviceType: r.service.type,
      description: `${r.reason} · user refunded · ${r.service.id}`,
      credit: null,
      debit: null,
      refund: r.amount,
      status: 'No earnings',
      affects: false,
      ref: r.service.id,
    })),
    ...ledger,
  ].sort((x, y) => x.at.localeCompare(y.at));
  let running = 0;
  for (const t of transactions) {
    if (t.affects) running = t.balanceAfter;
    t.balanceAfter = running;
  }
  transactions.reverse();

  const knownNet = (pred) => round2(earnings.filter(pred).reduce((t, e) => t + (e.net ?? 0), 0));
  const wallet = {
    available,
    held: knownNet((e) => e.state === 'Held'),
    heldTextQuestions: earnings.filter((e) => e.state === 'Held' && e.rate === undefined).length,
    totalEarnings: knownNet((e) => e.service.completed && e.net !== null),
    totalWithdrawn: round2(withdrawals.filter((x) => x.status === 'Paid').reduce((t, x) => t + x.amount, 0)),
    totalRefunded: round2(refunds.reduce((t, r) => t + r.amount, 0)),
    earnings,
    settlements: [...settlements].reverse(),
    withdrawals: withdrawals.reverse(),
    transactions,
  };

  // ---------- availability & schedule ----------
  const availability = buildAvailability(a, services, snapshot);
  // ---------- content ----------
  const content = buildContent(a, snapshot);
  // ---------- documents ----------
  const documents = buildDocuments(a, snapshot, excluded);

  return {
    services,
    reviews,
    rating,
    publishedCount: published.length,
    disputes: disputes.sort((x, y) => y.raisedAt.localeCompare(x.raisedAt)),
    complaints: complaints.sort((x, y) => y.raisedAt.localeCompare(x.raisedAt)),
    subscriptions: subscriptions.sort((x, y) => y.purchasedAt.localeCompare(x.purchasedAt)),
    failures,
    remedies: remedies.sort((x, y) => y.suggestedAt.localeCompare(x.suggestedAt)),
    followers: followers.sort((x, y) => y.followedAt.localeCompare(x.followedAt)),
    followHistory: followHistory.sort((x, y) => y.at.localeCompare(x.at)),
    wallet,
    availability,
    content,
    documents,
    linkedUsers: linked.length,
    excluded,
    todayStart: todayStart.getTime(),
    monthStart: monthStart.getTime(),
  };
}

// ---------- availability ----------
function buildAvailability(a, services, snapshot) {
  const r = rng(hashString(`${a.id}:schedule`));
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const off = r.pick(['Sunday', 'Tuesday', 'Wednesday', 'Sunday']);
  const morning = r.pick([['09:00', '13:00'], ['10:00', '13:30'], ['08:30', '12:30']]);
  const evening = r.pick([['16:00', '20:00'], ['17:00', '21:00'], ['15:30', '19:30']]);
  const duration = r.pick([15, 30]);
  const buffer = r.pick([5, 10]);
  const shortDay = r.pick(['Monday', 'Thursday', 'Saturday']);
  const weekly = days.map((d) => {
    if (d === off) return { day: d, working: false, sessions: [], breaks: [] };
    const sessions = d === shortDay ? [morning] : [morning, evening];
    return {
      day: d,
      working: true,
      sessions,
      breaks: sessions.length > 1 ? [[morning[1], evening[0]]] : [],
    };
  });

  // Busy history = the astrologer's own Call / Chat sessions (last 30 days).
  const busy = services
    .filter((s) => (s.type === 'Instant Call' || s.type === 'Instant Chat') && new Date(s.connectedAt).getTime() > snapshot - 30 * DAY)
    .map((s) => ({ state: 'Busy', from: s.connectedAt, to: s.endedAt, note: `${s.type} ${s.id}` }));
  // DND periods placed outside active Call / Chat sessions (AD-74).
  const sessions = services.filter((s) => s.connectedAt).map((s) => [new Date(s.connectedAt).getTime(), new Date(s.endedAt).getTime()]);
  const clashes = (from, to) => sessions.some(([x, y]) => from < y && to > x);
  const dnd = [];
  const aLast = new Date(a.lastActiveAt).getTime();
  const joined = astroHistoryStart(a, snapshot);
  for (let i = 0; i < 4; i++) {
    const to = Math.min(snapshot, aLast, snapshot - r.between(2 * DAY, 28 * DAY) + r.between(2 * HOUR, 30 * HOUR));
    const from = to - r.between(2 * HOUR, 30 * HOUR);
    if (from < joined || from > snapshot || to <= from || clashes(from, to)) continue;
    dnd.push({ state: 'DND', from: iso(from), to: iso(to), note: r.pick(['Planned unavailability', 'Personal commitment', 'Travel']) });
  }
  if (a.availability === 'DND') {
    const from = Math.max(joined, snapshot - r.between(HOUR, 6 * HOUR));
    if (from <= snapshot) dnd.push({ state: 'DND', from: iso(from), to: null, note: 'DND Mode is ON' });
  }
  const history = [...busy, ...dnd].sort((x, y) => y.from.localeCompare(x.from));

  // Next 7 days: booked = the astrologer's confirmed appointments.
  const confirmed = services.filter((s) => s.type === 'Appointment' && s.status === 'Confirmed');
  const closures = [];
  const upcoming = [];
  const minutesOf = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  for (let i = 0; i < 7; i++) {
    const d = new Date(snapshot);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    const name = days[(d.getDay() + 6) % 7];
    const schedule = weekly.find((x) => x.day === name);
    const booked = confirmed.filter((s) => new Date(s.serviceAt).toDateString() === d.toDateString());
    const slotLen = duration + buffer;
    const capacity = schedule.working ? schedule.sessions.reduce((t, [f, to]) => t + Math.floor((minutesOf(to) - minutesOf(f)) / slotLen), 0) : 0;
    const closed = schedule.working && !booked.length && i > 1 && r.chance(0.08);
    if (closed) closures.push({ date: d.toISOString(), reason: r.pick(['Temple festival', 'Family function', 'Travel']), at: iso(snapshot - r.between(DAY, 5 * DAY)), affected: 0 });
    upcoming.push({
      date: d.toISOString(),
      day: name,
      working: schedule.working && !closed,
      closed,
      booked,
      available: schedule.working && !closed ? Math.max(0, capacity - booked.length) : 0,
      blocked: closed ? capacity : 0,
    });
  }
  // Past closures (no confirmed appointments on those dates).
  for (let i = 0; i < 2; i++) {
    // Presentation: astrologers no longer active have past closures before their last activity.
    const closureAnchor = PRESENTATION_DEMO && a.status !== 'Active' ? Math.min(snapshot, aLast) : snapshot;
    const day = closureAnchor - r.between(10 * DAY, 120 * DAY);
    if (day < astroHistoryStart(a, snapshot) || day > aLast) continue;
    const hasAppt = services.some((s) => s.type === 'Appointment' && new Date(s.serviceAt).toDateString() === new Date(day).toDateString());
    if (hasAppt) continue;
    closures.push({ date: iso(day), reason: r.pick(['Temple festival', 'Family function', 'Travel', 'Health']), at: iso(day - r.between(DAY, 6 * DAY)), affected: 0 });
  }
  const changes = [];
  changes.push({ at: iso(joined + HOUR), text: `Weekly schedule created: ${morning.join('–')} and ${evening.join('–')}, ${duration}-minute appointments, ${buffer}-minute buffer` });
  if (aLast - joined > 30 * DAY && r.chance(0.6)) changes.push({ at: iso(r.between(joined + 7 * DAY, aLast)), text: `Weekly off day set to ${off}` });
  if (aLast - joined > 60 * DAY && r.chance(0.4)) changes.push({ at: iso(r.between(joined + 30 * DAY, aLast)), text: `Buffer changed to ${buffer} minutes` });

  return {
    current: a.availability,
    weekly,
    duration,
    buffer,
    history,
    closures: closures.sort((x, y) => y.date.localeCompare(x.date)),
    upcoming,
    changes: changes.sort((x, y) => y.at.localeCompare(x.at)),
  };
}

// ---------- content ----------
function buildContent(a, snapshot) {
  const r = rng(hashString(`${a.id}:content`));
  const joined = astroHistoryStart(a, snapshot);
  const aLast = new Date(a.lastActiveAt).getTime();
  const windowEnd = Math.min(aLast, snapshot);
  const ageDays = (windowEnd - joined) / DAY;
  const count = windowEnd <= joined ? 0 : ageDays < 1 ? 1 : Math.min(18, 2 + Math.floor(ageDays / 60) + Math.floor(r.rand() * 4));
  const titles = ['Weekly guidance for all Rasis', 'Remedies for Saturn transit', 'Choosing an auspicious date', 'Understanding your Navamsa', 'Rahu–Ketu transit and its effects', 'Vastu tips for the home office', 'Numerology of your name', 'Full moon observances'];
  const audiences = ['Public', 'Public', 'Followers', 'Subscribers', 'Silver', 'Gold', 'Platinum'];
  const posts = [];
  const num = a.id.replace(/\D/g, '');
  for (let i = 0; i < count; i++) {
    const created = r.between(joined + MIN, windowEnd);
    const kind = r.chance(0.6) ? 'Text' : 'Image';
    const x = r.rand();
    let status = x < 0.72 ? 'Published' : x < 0.86 ? 'Scheduled' : 'Draft';
    const history = [{ at: iso(created), text: status === 'Draft' ? 'Saved as draft' : 'Created' }];
    let publishedAt = null;
    let scheduledFor = null;
    if (status === 'Published') {
      publishedAt = created + r.between(0, 2 * DAY);
      if (publishedAt > snapshot) publishedAt = created;
      history.push({ at: iso(publishedAt), text: 'Published' });
      if (r.chance(0.2)) history.push({ at: iso(Math.min(snapshot, publishedAt + r.between(HOUR, 3 * DAY))), text: 'Edited' });
    }
    if (status === 'Scheduled') {
      scheduledFor = snapshot + r.between(HOUR, 10 * DAY);
      history.push({ at: iso(created + MIN), text: `Scheduled for ${new Date(scheduledFor).toLocaleString('en-IN')}` });
    }
    const hidden = status === 'Published' && r.chance(0.06);
    const hiddenAt = hidden ? Math.min(snapshot, publishedAt + r.between(HOUR, 2 * DAY)) : null;
    if (hidden) history.push({ at: iso(hiddenAt), text: 'Hidden by Platform Admin after review' });
    const comments = status === 'Published' ? r.between(0, 60) : 0;
    const replies = [];
    if (status === 'Published' && publishedAt !== null && comments > 0) {
      const replyCount = Math.min(comments, r.chance(0.5) ? 0 : 1 + Math.floor(r.rand() * 3));
      for (let n = 0; n < replyCount; n++) {
        const replyAt = Math.min(snapshot, publishedAt + r.between(HOUR, 4 * DAY) + n * MIN);
        if (replyAt <= publishedAt) continue;
        replies.push({ id: `RPL-${num}-${i + 1}-${n + 1}`, at: iso(replyAt), from: a.name, text: 'Thank you for your feedback. Please follow the guidance shared in the post.' });
      }
    }
    posts.push({
      id: `PST-${num}${String(i + 1).padStart(3, '0')}`,
      title: r.pick(titles),
      kind,
      audience: r.pick(audiences),
      status,
      hidden,
      createdAt: iso(created),
      publishedAt: publishedAt ? iso(publishedAt) : null,
      scheduledFor: scheduledFor ? iso(scheduledFor) : null,
      likes: status === 'Published' ? r.between(3, 400) : 0,
      comments,
      replies,
      moderationLog: hidden ? [{ at: iso(hiddenAt), action: 'Hidden', reason: 'Reported content reviewed and hidden from the User App.', by: 'Platform Super Admin' }] : [],
      history: history.sort((x2, y) => y.at.localeCompare(x2.at)),
    });
  }
  posts.sort((x, y) => y.createdAt.localeCompare(x.createdAt));

  // Subscriber benefit content: Daily and Weekly Predictions (AD-140).
  const predictions = [];
  // Last 14 days, or the days since joining for a newer astrologer (whose
  // subscribers also receive the benefit content).
  // Presentation: astrologers no longer active keep the deliveries made before their last activity.
  if ((a.status === 'Active' || PRESENTATION_DEMO) && ageDays >= 1) {
    const anchor = a.status === 'Active' ? snapshot : windowEnd;
    for (let d = 0; d < 14; d++) {
      const day = new Date(anchor);
      day.setHours(6, 0, 0, 0);
      day.setDate(day.getDate() - d);
      const t = day.getTime();
      if (t < joined) break;
      const status = t > snapshot ? 'Pending' : r.chance(0.92) ? 'Delivered' : 'Missed';
      predictions.push({ id: `PRD-${num}-D${d}`, type: 'Daily Predictions', for: iso(t), audience: 'Subscribers', status });
      if (day.getDay() === 1) predictions.push({ id: `PRD-${num}-W${d}`, type: 'Weekly Predictions', for: iso(t), audience: 'Subscribers', status: t > snapshot ? 'Pending' : 'Delivered' });
    }
  }
  return { posts, predictions };
}

// ---------- documents ----------
function buildDocuments(a, snapshot, excluded) {
  const r = rng(hashString(`${a.id}:documents`));
  const joined = astroHistoryStart(a, snapshot);
  const upper = Math.min(snapshot, new Date(a.lastActiveAt).getTime());
  const docs = [];
  const span = Math.max(upper - joined, 0);
  const bounded = (offset, minimum = 0) => Math.min(upper, joined + minimum + Math.floor(r.rand() * Math.max(0, span - minimum)) + offset);
  const add = (doc) => {
    docs.push({
      id: `DOC-${a.id.replace(/\D/g, '')}${String(docs.length + 1).padStart(2, '0')}`,
      uploadedAt: null,
      submittedAt: null,
      reviewedAt: null,
      expiryAt: null,
      reviewedBy: '—',
      rejectionReason: '',
      history: [],
      ...doc,
    });
  };
  const addVerified = (name, type, related, status) => {
    if (status === 'Not Submitted') {
      add({
        name,
        type,
        related,
        status,
        uploadedBy: '—',
        size: '—',
        history: [{ at: iso(joined), text: 'Not submitted' }],
      });
      return;
    }
    if (span < HOUR) {
      if (excluded) excluded.documents += 1;
      return;
    }
    const uploadedAt = bounded(0, HOUR);
    const submittedAt = Math.min(upper, uploadedAt + Math.floor(r.rand() * Math.min(DAY, span / 4)));
    const history = [
      { at: iso(uploadedAt), text: 'Uploaded by astrologer' },
      { at: iso(submittedAt), text: 'Submitted for verification' },
    ];
    let reviewedAt = null;
    let expiryAt = null;
    let rejectionReason = '';
    if (status === 'Approved' || status === 'Rejected') {
      reviewedAt = Math.min(upper, submittedAt + Math.floor(r.rand() * Math.min(2 * DAY, span / 3)));
      history.push({ at: iso(reviewedAt), text: `Verification ${status.toLowerCase()}` });
      if (status === 'Approved' && related !== '—') expiryAt = iso(Math.min(new Date(reviewedAt).getTime() + 365 * DAY, upper + 365 * DAY));
      if (status === 'Rejected') rejectionReason = 'Document was unclear; a clearer copy is required.';
    }
    add({
      name,
      type,
      related,
      status,
      uploadedAt: iso(uploadedAt),
      submittedAt: iso(submittedAt),
      reviewedAt: reviewedAt ? iso(reviewedAt) : null,
      expiryAt,
      reviewedBy: reviewedAt ? 'Platform Verification Team' : '—',
      rejectionReason,
      uploadedBy: 'Astrologer',
      size: `${r.between(200, 2400)} KB`,
      history: history.sort((x, y) => y.at.localeCompare(x.at)),
    });
  };

  addVerified('profile-photo.jpg', 'Profile Photo', '—', 'Approved');
  addVerified('kyc-document.pdf', 'KYC document', 'KYC', a.verification.kyc);
  addVerified('identity-proof.pdf', 'Identity document', 'Identity', a.verification.identity);
  for (const q of a.qualifications) addVerified(`${q.toLowerCase().replace(/[^a-z]+/g, '-')}.pdf`, 'Certificate / Qualification', 'Certificate', a.verification.certificate);
  if (span > 3 * DAY && r.chance(0.35)) addVerified('supporting-document.pdf', 'Supporting Document', '—', 'Approved');
  return docs;
}

// ---------- activity (§15: includes Admin actions) ----------
export const ASTRO_ACTIVITY_CATEGORIES = [
  'Account',
  'Login / Device',
  'Professional Profile',
  'Services',
  'Wallet',
  'Subscriptions',
  'Content',
  'Reviews',
  'Remedies',
  'Disputes',
  'Availability',
  'Documents',
  'Assistants',
  'Admin Actions',
];

function buildActivity(base, a, audit, edits, notes) {
  const out = [];
  const add = (at, category, title, ref = '', admin = null) => at && out.push({ id: `${category}-${out.length}`, at, category, title, ref, admin });
  const joined = a.joinedAt;
  add(joined, 'Account', `Registered via ${a.registrationMethod.toLowerCase()}`);
  add(a.lastLoginAt, 'Login / Device', 'Signed in to the Astrologer App');
  add(a.lastActiveAt, 'Login / Device', 'Last active');
  for (const d of base.documents) add(d.uploadedAt, 'Documents', `Uploaded ${d.type.toLowerCase()}`, d.id);
  for (const s of base.services) {
    if (s.type === 'Text Question') {
      add(s.createdAt, 'Services', `Text Question received from ${s.user.name}`, s.id);
      if (s.answeredAt) add(s.answeredAt, 'Services', 'Answer submitted', s.id);
      if (s.status === 'Expired') add(s.refundInfo?.at, 'Services', 'Text Question expired unanswered — user refunded', s.id);
    } else if (s.type === 'Appointment') {
      add(s.createdAt, 'Services', `Appointment booked by ${s.user.name}`, s.id);
      if (s.noShow) add(s.noShow.at, 'Services', 'Missed appointment — astrologer did not join; user refunded', s.id);
      if (s.cancellation) add(s.cancellation.at, 'Services', 'Appointment cancelled by astrologer', s.id);
      else if (s.completed) add(s.completedAt, 'Services', 'Appointment completed', s.id);
    } else {
      add(s.connectedAt, 'Services', `${s.type} with ${s.user.name}`, s.id);
    }
  }
  for (const st of base.wallet.settlements) add(st.at, 'Wallet', `Settlement released (${st.count} appointments)`, st.id);
  for (const w of base.wallet.withdrawals) add(w.requestedAt, 'Wallet', `Withdrawal requested · ${w.status}`, w.id);
  for (const s of base.subscriptions) add(s.purchasedAt, 'Subscriptions', `${s.renewalOf ? 'Subscription renewed' : 'New subscriber'} · ${s.plan} · ${s.user.name}`, s.id);
  for (const p of base.content.posts) for (const h of p.history) add(h.at, 'Content', `${h.text} · ${p.title}`, p.id);
  for (const rv of base.reviews) for (const h of rv.replyHistory) add(h.at, 'Reviews', `${h.action} to a review by ${rv.user.name}`, rv.id);
  for (const r of base.remedies) add(r.suggestedAt, 'Remedies', `Remedy suggested · ${r.title}`, r.id);
  for (const d of base.disputes) for (const resp of d.responses) if (resp.from.includes('(Astrologer)')) add(resp.at, 'Disputes', `Dispute answered for ${d.questionId}`, d.id);
  for (const h of base.availability.history) if (h.state === 'DND') add(h.from, 'Availability', `DND turned on (${h.note})`, '');
  for (const c of base.availability.changes) add(c.at, 'Professional Profile', c.text);
  for (const e of audit) add(e.at, 'Admin Actions', `${e.action}: ${e.previousStatus} → ${e.newStatus} · Reason: ${e.reason}`, e.id, { id: e.adminId, name: e.adminName });
  for (const e of edits) add(e.at, 'Admin Actions', `Profile details edited (${e.changes.map((c) => c.label).join(', ')}) · Reason: ${e.reason}`, e.id, { id: e.adminId, name: e.adminName });
  for (const n of notes) add(n.at, 'Admin Actions', 'Internal note added', n.id, { id: n.by.id, name: n.by.name });
  // Astrologer Assistant activity — the same records shown in the Assistant
  // Profile (assistant-management.md §6).
  for (const e of activityForAstrologer(a.id)) {
    out.push({ id: e.id, at: e.at, category: 'Assistants', title: `${e.assistant.name} (${e.assistant.id}) · ${e.action} · ${e.module}: ${e.description}`, ref: e.assistant.id, admin: null });
  }
  return out.sort((x, y) => y.at.localeCompare(x.at));
}
