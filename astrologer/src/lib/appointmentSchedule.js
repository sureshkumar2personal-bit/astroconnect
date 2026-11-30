// Appointment Schedule (reference "AstroConnect – Appointment Schedule (Simplified)", AD-187).
// Date, slot and status logic ported from the reference. Bookings come from the Appointments module, the starting
// schedule from its live settings (data/mockAppointments.js). Dates are local ISO days (YYYY-MM-DD).
import { TODAY } from '@/lib/textQuestions.js';

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const WDL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const pad = (n) => String(n).padStart(2, '0');
/** The app's fixed "today" (prototype clock) as an ISO day. */
export const TODAY_ISO = `${TODAY.getFullYear()}-${pad(TODAY.getMonth() + 1)}-${pad(TODAY.getDate())}`;
/** Public holidays (the app has no holiday list of its own). */
export const HOL = { '2026-12-25': 'Christmas', '2027-01-01': 'New Year’s Day', '2027-01-26': 'Republic Day' };

// Status colours are theme tokens (styles/common/appointments.css, .asc); meanings as in the reference.
const st = (k, label) => ({ c: `var(--st-${k}-c)`, bg: `var(--st-${k}-bg)`, fg: `var(--st-${k}-fg)`, label });
export const ST = {
  available: st('av', 'Available'), modified: st('mod', 'Modified hours'), partial: st('part', 'Partially booked'), full: st('full', 'Fully booked'),
  unavailable: st('un', 'Unavailable'), holiday: st('hol', 'Public holiday'), leave: st('leave', 'Planned unavailability'),
  none: { c: 'transparent', bg: 'var(--st-none-bg)', fg: 'var(--st-none-fg)', label: 'No schedule' },
};
const pst = (k, t) => ({ bg: `var(--pst-${k}-bg)`, fg: `var(--pst-${k}-fg)`, t });
export const PST = { published: pst('pub', 'Live'), draft: pst('draft', 'Draft'), scheduled: pst('sch', 'Scheduled'), unsaved: pst('uns', 'Unsaved'), unscheduled: pst('unsch', 'Unscheduled') };

export function D(s) { const a = s.split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2])); }
export const ISO = (t) => t.toISOString().slice(0, 10);
export function add(s, n) { const t = D(s); t.setUTCDate(t.getUTCDate() + n); return ISO(t); }
export function addM(s, n) { const t = D(s); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + n); return ISO(t); }
export const dow = (s) => (D(s).getUTCDay() + 6) % 7;
export const dn = (s) => +s.slice(8, 10);
export const mi = (s) => +s.slice(5, 7) - 1;
export const yr = (s) => +s.slice(0, 4);
export const fd = (s) => `${dn(s)} ${MON[mi(s)]}`;
export function fr(a, b) { if (mi(a) === mi(b) && yr(a) === yr(b)) return `${dn(a)}–${dn(b)} ${MON[mi(a)]}`; return `${fd(a)} – ${fd(b)}`; }
export function toM(h) { const a = (h || '0:0').split(':'); return (+a[0]) * 60 + (+a[1] || 0); }
export function hm(m) { m = Math.max(0, Math.min(1439, m)); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; }
export function t12(m) { let h = Math.floor(m / 60); const mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${pad(mm)} ${ap}`; }
export const rng = (r) => `${t12(toM(r[0]))} – ${t12(toM(r[1]))}`;
export const clone = (o) => JSON.parse(JSON.stringify(o));
export function nowLabel() { const n = new Date(); return 'Today, ' + t12(n.getHours() * 60 + n.getMinutes()); }
export function fdt(at) { if (!at) return ''; const p = at.split('T'); return `${fd(p[0])}, ${t12(toM(p[1]))}`; }
export const frl = (a, b) => `${dn(a)} ${MONL[mi(a)]}${yr(a) !== yr(b) ? ' ' + yr(a) : ''} – ${dn(b)} ${MONL[mi(b)]} ${yr(b)}`;
export const fdl = (s) => `${WD[dow(s)]}, ${dn(s)} ${MON[mi(s)]} ${yr(s)}`;
export const byStart = (a, b) => (a.start < b.start ? -1 : 1);
export const isLive = (p) => p.status === 'published' || p.status === 'scheduled';
export function rep(w) { const a = []; for (let i = 0; i < 7; i++) a.push(clone(w)); return a; }
export function sumDay(w) { if (!w.on) return 'Day off'; let s = w.work.map(rng).join(', '); if (w.breaks.length) s += ` · ${w.breaks.length}${w.breaks.length > 1 ? ' breaks' : ' break'}`; return s; }
/** Segmented-control colours (reference seg()). */
export const seg = (active) => ({ bg: active ? 'var(--c-card)' : 'transparent', fg: active ? 'var(--c-ink)' : 'var(--c-soft)', shadow: active ? 'var(--c-segsh)' : 'none' });

/** Confirmed bookings for the schedule, from the Appointments module (cancelled ones free their slot). */
export const bookingsFrom = (list) => list.filter((a) => a.status !== 'Cancelled').map((a) => ({
  id: a.id, dur: String(a.dur), iso: a.at.slice(0, 10), time: a.at.slice(11, 16), name: a.user, price: a.amt, status: a.status,
}));

const KEYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
/** Starting schedule from the app's live appointment settings: the current hours become the first Live period of the
 *  selected duration (rolling 90-day horizon, AD-92); the other duration starts with one Draft period after it. */
export function seedSchedule(s) {
  const weekly = KEYS.map((k) => { const r = s.week[k] || []; return { on: r.length > 0, work: r.length ? clone(r) : [['09:00', '12:00']], breaks: clone(s.breaks || []), buffer: s.buffer }; });
  const overrides = {};
  (s.closed || []).forEach((d) => { overrides[d] = { closed: true }; });
  (s.overrides || []).forEach((o) => {
    const m = /(\d{1,2}):(\d{2})\s*(AM|PM)\s*[–-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(o.note || '');
    const to24 = (h, mm, ap) => hm(((+h % 12) + (/pm/i.test(ap) ? 12 : 0)) * 60 + +mm);
    const work = o.ranges && o.ranges.length ? clone(o.ranges) : m ? [[to24(m[1], m[2], m[3]), to24(m[4], m[5], m[6])]] : null;
    if (work) overrides[o.date] = { custom: true, work, breaks: clone(s.breaks || []), buffer: s.buffer };
  });
  const liveK = String(s.dur || 30), otherK = liveK === '15' ? '30' : '15';
  const start = TODAY_ISO.slice(0, 8) + '01', end = add(TODAY_ISO, 89), dStart = add(end, 1), dEnd = add(end, 28);
  const per = (id, a, b, status, ver) => ({ id, start: a, end: b, status, ver, updated: '—', applyAll: false, weekly: clone(weekly) });
  const data = {};
  data[liveK] = { price: +s[`p${liveK}`], notice: liveK === '15' ? 4 : 12, overrides, weekClosed: {}, holidayOpen: {}, periods: [per(`p${liveK}a`, start, end, 'published', 1)] };
  data[otherK] = { price: +s[`p${otherK}`], notice: otherK === '15' ? 4 : 12, overrides: {}, weekClosed: {}, holidayOpen: {}, periods: [per(`p${otherK}a`, dStart, dEnd, 'draft', 1)] };
  return { data, liveK };
}

export function periodAt(dk, iso) { for (const p of dk.periods) if (iso >= p.start && iso <= p.end) return p; return null; }
export const wk = (p, i) => (p.applyAll ? p.weekly[0] : p.weekly[i]);

/** Schedule helpers bound to the current bookings (BOOK). */
export function engine(BOOK) {
  const otherLive = (data, k, iso) => { const o = k === '15' ? '30' : '15'; return data[o].periods.some((p) => isLive(p) && iso >= p.start && iso <= p.end) || BOOK.some((b) => b.dur === o && b.iso === iso); };
  function blockReason(data, k, iso, exceptId) {
    if (iso < TODAY_ISO) return { t: 'This date has already passed.', kind: 'past' };
    const o = k === '15' ? '30' : '15';
    if (otherLive(data, k, iso)) return { t: `These dates are already assigned to your ${o}-minute appointments.`, kind: 'other' };
    let own = null; data[k].periods.forEach((p) => { if (p.id !== exceptId && iso >= p.start && iso <= p.end) own = p; });
    if (own) return { t: `These dates are already in your ${frl(own.start, own.end)} period.`, kind: 'own' };
    return null;
  }
  const bookingsIn = (k, a, b) => BOOK.filter((x) => x.dur === k && x.iso >= a && x.iso <= b);
  function cfg(dk, leave, iso) {
    const p = periodAt(dk, iso); if (!p) return { kind: 'none', closed: true, p: null };
    const pi = dk.periods.indexOf(p);
    let lv = null; leave.forEach((l) => { if (iso >= l.start && iso <= l.end) lv = l; });
    if (lv) return { kind: 'leave', closed: true, p, pi, leave: lv };
    const ws = add(iso, -dow(iso));
    if (dk.weekClosed[ws]) return { kind: 'week', closed: true, p, pi, ws };
    const ov = dk.overrides[iso];
    if (ov && ov.closed) return { kind: 'closed', closed: true, p, pi };
    if (HOL[iso]) { const ho = dk.holidayOpen[iso]; if (!ho) return { kind: 'holiday', closed: true, p, pi, hol: HOL[iso] }; return { kind: 'openhol', closed: false, p, pi, hol: HOL[iso], c: ho, modified: true }; }
    if (ov && ov.custom) return { kind: 'custom', closed: false, p, pi, c: ov, modified: true };
    const w = wk(p, dow(iso)); if (!w.on) return { kind: 'off', closed: true, p, pi };
    return { kind: 'normal', closed: false, p, pi, c: w };
  }
  function slotsFor(c, dur) {
    const out = []; const br = c.breaks.map((b) => [toM(b[0]), toM(b[1])]).filter((b) => b[1] > b[0]);
    c.work.forEach((r) => { let t = toM(r[0]); const e = toM(r[1]); let g = 0; while (t + dur <= e && g++ < 300) { let hit = null; br.forEach((b) => { if (t < b[1] && t + dur > b[0]) hit = b; }); if (hit) { t = hit[1]; continue; } if (out.indexOf(t) < 0) out.push(t); t += dur + (+c.buffer || 0); } });
    return out.sort((a, b) => a - b);
  }
  function dayInfo(k, dk, leave, iso) {
    const dur = +k, c = cfg(dk, leave, iso);
    const own = BOOK.filter((b) => b.dur === k && b.iso === iso);
    const other = BOOK.filter((b) => b.dur !== k && b.iso === iso);
    let slots = [];
    if (!c.closed) {
      slots = slotsFor(c.c, dur).map((t) => {
        let bk = null; own.forEach((b) => { if (toM(b.time) === t) bk = b; }); if (bk) return { t, st: 'booked', b: bk };
        let ob = null; other.forEach((b) => { const s = toM(b.time); if (t < s + (+b.dur) && t + dur > s) ob = b; }); if (ob) return { t, st: 'blocked', b: ob };
        return { t, st: 'open' };
      });
    }
    let booked = 0, open = 0, blocked = 0; slots.forEach((s) => { if (s.st === 'booked') booked++; else if (s.st === 'open') open++; else blocked++; });
    const conflicts = own.filter((b) => !slots.some((s) => s.b === b));
    let status;
    if (c.kind === 'none') status = 'none'; else if (c.kind === 'leave') status = 'leave'; else if (c.kind === 'holiday') status = 'holiday'; else if (c.closed) status = 'unavailable';
    else if (open === 0 && booked + blocked > 0) status = 'full'; else if (open === 0) status = 'unavailable'; else if (booked + blocked > 0) status = 'partial'; else status = c.modified ? 'modified' : 'available';
    return { iso, c, slots, booked, open, blocked, conflicts, own, status, total: booked + open };
  }
  return { otherLive, blockReason, bookingsIn, cfg, slotsFor, dayInfo };
}

/** Live hours for the Appointments bookings calendar (apt.settings) from the published schedule covering today. */
export function settingsFromSchedule(data, base) {
  const pick = ['15', '30'].map((k) => [k, data[k].periods.find((p) => p.status === 'published' && TODAY_ISO >= p.start && TODAY_ISO <= p.end)]).find((x) => x[1])
    || ['15', '30'].map((k) => [k, data[k].periods.find((p) => p.status === 'published')]).find((x) => x[1]);
  if (!pick) return base;
  const [k, p] = pick, dk = data[k];
  const week = Object.fromEntries(KEYS.map((d, i) => { const w = wk(p, i); return [d, w.on ? clone(w.work) : []]; }));
  const m = wk(p, 0);
  const closed = Object.keys(dk.overrides).filter((d) => dk.overrides[d].closed);
  Object.keys(dk.weekClosed).forEach((ws) => { for (let j = 0; j < 7; j++) closed.push(add(ws, j)); });
  Object.keys(HOL).forEach((d) => { if (!dk.holidayOpen[d]) closed.push(d); });
  const overrides = Object.keys(dk.overrides).filter((d) => dk.overrides[d].custom).map((d) => ({ date: d, note: '', ranges: clone(dk.overrides[d].work) }))
    .concat(Object.keys(dk.holidayOpen).map((d) => ({ date: d, note: HOL[d] || '', ranges: clone(dk.holidayOpen[d].work) })));
  return { ...base, dur: +k, p15: +data['15'].price, p30: +data['30'].price, buffer: +m.buffer || 0, week, breaks: clone(m.breaks), breakNames: m.breaks.map(() => 'Break'), closed: [...new Set(closed)], closedNotes: {}, overrides };
}
