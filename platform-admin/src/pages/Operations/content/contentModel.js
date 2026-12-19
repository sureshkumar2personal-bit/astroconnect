import { getAstrologerOps } from '../../../data/astrologersStore.js';
import { applyPostModeration, moderationIndex } from '../../../data/moderationStore.js';
import { presentationClock } from '../../../data/mock/presentationDemo.js';
import { d, dt } from '../../UserProfile/components/ui.jsx';

// Content Management view model. Every figure is read from the existing
// records: the content index rows (loadAstroFinanceIndex) and the Astrologer
// Profile content records (history, replies, moderation log). Admin
// moderation is applied exactly as the Astrologer Profile applies it.

export const DAY = 864e5;
export const TZ = 'Asia/Kolkata';
export const KINDS = [
  ['Text', 'var(--gold)'],
  ['Image', 'var(--accent)'],
];
export const KIND_COLOR = Object.fromEntries(KINDS);
export const AUDIENCES = ['Public', 'Followers', 'Subscribers', 'Silver', 'Gold', 'Platinum'];
export const STATUS_PARTS = [
  ['Published · visible', 'var(--success)'],
  ['Hidden by Admin', 'var(--danger)'],
  ['Scheduled', 'var(--info-ink)'],
  ['Draft', 'var(--text-faint)'],
];

export const now = () => presentationClock();
export const fmtD = (ms) => (ms ? d(new Date(ms).toISOString()) : '—');
export const fmtDT = (ms) => (ms ? dt(new Date(ms).toISOString()) : '—');
export const num = (v) => Number(v ?? 0).toLocaleString('en-IN');
export const dayKey = (ms) => new Date(ms).toLocaleDateString('en-CA', { timeZone: TZ });
export const shortDay = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: TZ });
const ms = (v) => (v ? new Date(v).getTime() : null);

export function initials(name = '') {
  const words = name.split(/\s+/).filter((w) => w && !/\.$/.test(w));
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase();
}

// History entries recorded by Platform Admin moderation; everything else is the astrologer's own action.
const actorOf = (text) => (/Platform Admin|\(Admin\)/.test(text) ? 'admin' : 'astro');

/** Seed post records (history, replies, moderation log) for every astrologer in the index. */
export function loadSeedPosts(index) {
  const seed = new Map();
  for (const id of new Set(index.posts.map((p) => p.astroId))) {
    for (const p of getAstrologerOps(id)?.content.posts ?? []) seed.set(p.id, p);
  }
  return seed;
}

/** Index rows joined with their full record and the stored Admin moderation. */
export function buildPosts(index, seed) {
  const mod = moderationIndex('post');
  return index.posts.map((row) => {
    const s = seed.get(row.id);
    const stored = mod.get(row.id) ?? [];
    const applied = s ? applyPostModeration(s, stored) : null;
    const log = [...(s?.moderationLog ?? []), ...(applied?.moderationLog ?? [])]
      .map((m) => ({ ...m, by: typeof m.by === 'string' ? { name: m.by } : m.by }))
      .sort((a, b) => String(a.at).localeCompare(String(b.at)));
    const history = (applied?.history ?? []).map((h) => ({ at: ms(h.at), text: h.text, who: actorOf(h.text) })).sort((a, b) => b.at - a.at);
    const hidden = Boolean(row.hidden || applied?.hidden || stored.some((m) => m.action === 'Hidden'));
    const last = log.at(-1) ?? null;
    return {
      ...row,
      hidden,
      log,
      history,
      replies: s?.replies?.length ?? 0,
      replyList: (s?.replies ?? []).map((r) => ({ at: ms(r.at), from: r.from, text: r.text })).sort((a, b) => b.at - a.at),
      updated: history[0]?.at ?? row.createdAt,
      modState: hidden ? 'Hidden' : last?.action ?? null,
      lastMod: last ? { at: ms(last.at), action: last.action, reason: last.reason, by: last.by?.name ?? '' } : null,
      ini: initials(row.astroName),
    };
  });
}

export const isFlagged = (p) => p.modState === 'Flagged';

export function visibility(p) {
  if (p.hidden) return 'Hidden from the User App';
  if (p.status === 'Published') return `Visible to ${p.audience === 'Public' ? 'everyone' : p.audience}`;
  if (p.status === 'Scheduled') return `Not visible until ${fmtDT(p.scheduledFor)}`;
  return 'Not visible to users';
}

/** Latest history entries across posts (Edited entries left out). */
export function recentActivity(posts, k) {
  const out = [];
  for (const p of posts) for (const e of p.history) if (e.text !== 'Edited') out.push({ ...e, post: p });
  return out.sort((a, b) => b.at - a.at).slice(0, k);
}

/** Consecutive buckets from `since` up to the clock. */
export function buckets(since, step, end = now()) {
  const out = [];
  for (let s = since; s < end; s += step) out.push({ s, e: Math.min(end, s + step), l: shortDay(s) });
  return out;
}
