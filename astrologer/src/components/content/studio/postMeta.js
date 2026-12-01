import { TYPE } from '@/data/mockStudio.js';

// Small helpers shared by the Your content list and the Post details page. They only read the existing post records.
/** Views, read from the post's `when` text ("Published 24 Nov, 6:30 PM · 3,910 views"); a dash when it has none. */
export const viewsOf = (p) => { const m = /([\d,]+)\s+views/.exec(p.when || ''); return m ? m[1] : '—'; };
/** The date part of `when` (without the views). */
export const whenOf = (p) => (p.when || '').split(' · ')[0];
export const formatOf = (p) => {
  if (p.type === 'general') return p.mode === 'image' ? 'Image' : p.mode === 'both' ? 'Text + Image' : 'Text';
  return p.format === 'rasi' ? 'Rasi-wise' : 'General';
};
export const typeLine = (p) => `${TYPE[p.type]?.label || 'Post'} · ${formatOf(p)}`;
export const audClass = (a) => (a === 'pro' ? 'platinum' : a);
const stamp = (p) => (p.status === 'scheduled' ? Date.parse(`${p.schedDate || ''}T${p.schedTime || '00:00'}`) : Date.parse(p.created || '')) || 0;
/** Scheduled first (soonest), then published (newest), then drafts (newest). */
export const sortPosts = (list) => {
  const rank = { scheduled: 0, published: 1, draft: 2 };
  return list.slice().sort((a, b) => (rank[a.status] ?? 3) - (rank[b.status] ?? 3) || (a.status === 'scheduled' ? stamp(a) - stamp(b) : stamp(b) - stamp(a)));
};
export const picIcon = (p) => (p.image ? 'image' : p.type === 'general' ? 'text' : p.type === 'daily' ? 'moon' : p.type === 'weekly' || p.type === 'monthly' ? 'calendar' : 'sparkle');
