// Presentation Demo Mode for User Profile records (approved 2026-12-01).
//
// TEMPORARY. For the presentation, every user — including users who
// registered today — gets a full record history instead of one limited by
// their registration date, last-active time and account age. The generators
// (profileMock.js, disputesStore.js, profileStore.js) still apply every
// linking rule (assigned astrologers, offered services, plan prices,
// completed-service remedies, answered-question disputes, wallet ledger);
// only the history window and the per-tab minimums come from here.
//
// When real backend behaviour is implemented, set PRESENTATION_DEMO to false
// (the original date-based rules return unchanged) or replace this module.
// The User List, its Registration dates and the Dashboard are not affected.

import { DAY, HOUR, hashString, iso, snapshotTime } from './seed.js';

export const PRESENTATION_DEMO = true;

/**
 * The clock profile records are generated against. The data snapshot is
 * 14:30 each day; in presentation mode, before 14:30 the previous day's
 * snapshot is used, so no completed record is later than the real time.
 */
export function presentationClock(now = new Date()) {
  const nowMs = new Date(now).getTime();
  const snapshot = snapshotTime(now);
  return PRESENTATION_DEMO && snapshot > nowMs ? snapshot - DAY : snapshot;
}

/** Generated history reaches back this many days before today's snapshot. */
export const PRESENTATION_HISTORY_DAYS = 180;

/** Per-tab minimums applied after the normal generation. */
export const PRESENTATION_MINIMUMS = {
  services: 6,
  following: 2,
  remedies: 2,
};

/**
 * Start of the user's record history. Normally the registration time; in
 * presentation mode at least PRESENTATION_HISTORY_DAYS (plus a stable
 * 0–29 day offset per user) before the snapshot.
 */
export function historyStart(userId, registered, snapshot) {
  if (!PRESENTATION_DEMO) return registered;
  const days = PRESENTATION_HISTORY_DAYS + (hashString(`${userId}:history`) % 30);
  return Math.min(registered, snapshot - days * DAY);
}

/**
 * Start of an astrologer's record history (services, content, documents,
 * availability, seeded Admin records). Normally the directory join date; in
 * presentation mode at least 150 days (plus a stable 0–59 day offset) before
 * the snapshot, so newly joined astrologers also show full profiles. The
 * directory's own Joined date is not changed.
 */
export function astroHistoryStart(astrologer, snapshot) {
  const joined = new Date(astrologer.joinedAt).getTime();
  if (!PRESENTATION_DEMO) return joined;
  const days = 150 + (hashString(`${astrologer.id}:history`) % 60);
  return Math.min(joined, snapshot - days * DAY);
}

/** Presentation: every astrologer offers all four services. */
export function presentationOffers(offers) {
  return PRESENTATION_DEMO ? { text: true, appointment: true, call: true, chat: true } : offers;
}

/** Presentation: share of recently active users given extra current records. */
export const PRESENTATION_SHARES = {
  upcomingAppointment: 0.35, // a confirmed appointment in the next days (Held balance)
  activeSubscription: 0.35, // a subscription bought in the last days (Active subscribers)
  activeSession: 0.01, // an Instant Call / Chat in progress at the snapshot
};

const NOTE_AUTHOR = { id: 'SA-1001', name: 'Platform Super Admin', role: 'Super Admin' };

/**
 * Internal Admin notes derived from the user's own records (presentation
 * only). Notes added by Admins in this browser are kept separately.
 */
export function presentationNotes(profile, snapshot) {
  if (!PRESENTATION_DEMO) return [];
  const notes = [];
  const add = (atMs, text) => {
    if (!Number.isFinite(atMs)) return;
    notes.push({ id: `NOTE-${profile.userId.replace(/\D/g, '')}-P${notes.length + 1}`, userId: profile.userId, text, by: NOTE_AUTHOR, at: iso(Math.min(atMs, snapshot)) });
  };
  const dispute = profile.disputes?.[0];
  if (dispute) {
    add(new Date(dispute.raisedAt).getTime() + 2 * HOUR, `Reviewed dispute ${dispute.id} for ${dispute.questionId}; the question, answer and shared birth details were checked against the dispute rules.`);
  }
  const refund = profile.wallet?.refunds?.[0];
  if (refund) {
    add(new Date(refund.processedAt).getTime() + 3 * HOUR, `Confirmed refund ${refund.id} was credited to the Wallet; the user was informed.`);
  } else if (profile.complaints?.[0]) {
    const c = profile.complaints[0];
    add(new Date(c.raisedAt).getTime() + 3 * HOUR, `Followed up on technical complaint ${c.id} (${c.category}) with the support team.`);
  }
  return notes;
}
