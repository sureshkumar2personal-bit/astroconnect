import { useMemo } from 'react';
import { useStore } from '@/lib/store.js';
import { scheduleStore } from '@/hooks/useAppointments.js';
import { ME } from '@/data/mockCalls.js';
import {
  HOL, MONL, PST, ST, TODAY_ISO, WD, WDL, add, addM, bookingsFrom, byStart, clone, dn, dow, engine, fd, fdl, fdt, fr, frl, hm, isLive, mi,
  nowLabel, periodAt, rep, rng, seg, settingsFromSchedule, sumDay, t12, toM, wk, yr,
} from '@/lib/appointmentSchedule.js';
import { ConfirmModal, DeleteModal, HoursEditor, ICON, Issue, PeriodPicker, ScheduleModal, Svg, sx } from './ScheduleParts.jsx';

// Appointment Schedule (AD-187), reproduced from the reference "AstroConnect – Appointment Schedule (Simplified)":
// duration switch, Periods / Weekly availability / Price & booking rules / Holidays & time off, Month and Week
// calendar with the selected-date panel and date editor, Schedule preview (My schedule / User app), My schedules
// and the Save as draft / Schedule publication / Publish now bar. Layout as in the reference; colours are theme
// tokens. Bookings come from the Appointments module; publishing updates the live hours (apt.settings), and
// bookings on dates the astrologer closed are cancelled with a reschedule or full refund offered (AD-94).
// Routes: #/work/appointments (My Work → Appointments) and #/work/appointments/calendar. A confirmed booking in the
// day panel opens that appointment's details (Join, Cancel) over the page.

const set = (p) => scheduleStore.patch(p);
let toastTimer = null;
const W15 = { on: true, work: [['09:00', '13:00'], ['16:00', '20:00']], breaks: [], buffer: 5 };
const W30 = { on: true, work: [['10:00', '13:00'], ['17:00', '21:00']], breaks: [], buffer: 10 };

export default function AppointmentSchedule({ apt, onOpenBooking }) {
  const S0 = useStore(scheduleStore);
  const BOOK = useMemo(() => bookingsFrom(apt.list), [apt.list]);
  const E = useMemo(() => engine(BOOK), [BOOK]);
  const k = S0.dur;
  // First open: start on the selected duration's current period and today.
  const S = {
    ...S0,
    leave: S0.leave || [],
    sel: S0.sel || TODAY_ISO,
    calMonth: S0.calMonth || TODAY_ISO.slice(0, 8) + '01',
    schedDate: S0.schedDate || add(TODAY_ISO, 1),
    lvS: S0.lvS ?? add(TODAY_ISO, 14), lvE: S0.lvE ?? add(TODAY_ISO, 15),
  };
  const dk = S.data[k];
  const ap = (d, kk) => { const id = S.act[kk || k]; return d.periods.find((x) => x.id === id) || d.periods[0]; };
  const p = ap(dk), pi = dk.periods.indexOf(p), dur = +k, other = k === '15' ? '30' : '15';
  const info = (iso) => E.dayInfo(k, dk, S.leave, iso);

  const mut = (fn, extra) => { const data = clone(S.data); fn(data[k], data); set({ data, dirty: { ...S.dirty, [k]: true }, ...(extra || {}) }); };
  const flash = (msg, extra) => { clearTimeout(toastTimer); set({ toast: msg, ...(extra || {}) }); toastTimer = setTimeout(() => set({ toast: null }), 7000); };
  const log = (text) => [{ when: nowLabel(), text }, ...S.activity].slice(0, 5);

  // ---- period picker ----
  const pkReason = (iso, P) => {
    const r = E.blockReason(S.data, k, iso, P.id); if (r) return r.t;
    if (P.live && P.lastBk && iso < P.lastBk) return `You have confirmed appointments up to ${fdl(P.lastBk)}. Keep those dates so the appointments stay safe.`;
    return null;
  };
  const pkGap = (a, b, P) => { for (let x = a; x <= b; x = add(x, 1)) { const r = E.blockReason(S.data, k, x, P.id); if (r) return r.t; } return null; };
  const openPicker = (mode, pp) => {
    if (mode === 'add') {
      const lp = dk.periods[dk.periods.length - 1];
      let t = lp && !E.blockReason(S.data, k, add(lp.end, 1), null) ? add(lp.end, 1) : TODAY_ISO, g = 0;
      while (E.blockReason(S.data, k, t, null) && g++ < 500) t = add(t, 1);
      set({ pk: { mode: 'add', id: null, from: null, to: null, active: 'from', month: t.slice(0, 8) + '01', msg: null } });
      return;
    }
    const live = isLive(pp), bk = E.bookingsIn(k, pp.start, pp.end).map((b) => b.iso).sort();
    set({ act: { ...S.act, [k]: pp.id }, pk: { mode: 'edit', id: pp.id, from: pp.start, to: pp.end, active: live ? 'to' : 'from', month: (live ? pp.end : pp.start).slice(0, 8) + '01', msg: null, live, lastBk: bk.length ? bk[bk.length - 1] : null } });
  };
  const pickDate = (iso) => {
    const P = { ...S.pk };
    if (P.active === 'from' || !P.from) {
      const r = pkReason(iso, P); if (r) { P.msg = { lvl: 'warn', text: r }; set({ pk: P }); return; }
      P.from = iso; P.msg = null; if (P.to && (P.to < iso || pkGap(iso, P.to, P))) P.to = null; P.active = 'to'; set({ pk: P }); return;
    }
    if (iso < P.from) { P.msg = { lvl: 'err', text: `The To date can’t be before the From date (${fdl(P.from)}). Choose a later date${P.live ? '.' : ', or tap From date to change it.'}` }; set({ pk: P }); return; }
    const r2 = pkReason(iso, P) || pkGap(P.from, iso, P); if (r2) { P.msg = { lvl: 'warn', text: r2 }; set({ pk: P }); return; }
    P.to = iso; P.msg = null; set({ pk: P });
  };
  const savePicker = () => {
    const pk = S.pk; if (!pk.from || !pk.to) return;
    const data = clone(S.data), saved = clone(S.saved), rl = frl(pk.from, pk.to), act = { ...S.act }, nav = { calMonth: pk.from.slice(0, 8) + '01', sel: pk.from, pk: null, step: 'period' };
    if (pk.mode === 'add') {
      const d = data[k], src = d.periods[d.periods.length - 1], id = 'p' + k + Date.now();
      const np = { id, start: pk.from, end: pk.to, status: 'draft', ver: 1, updated: nowLabel(), applyAll: src ? src.applyAll : true, weekly: src ? clone(src.weekly) : rep(k === '15' ? W15 : W30) };
      d.periods.push(np); d.periods.sort(byStart); saved[k].periods.push(clone(np)); saved[k].periods.sort(byStart); act[k] = id;
      flash(`${rl} added as a draft. Check the weekly hours, then publish when ready.`, { ...nav, data, saved, act, tab: 'drafts', activity: log(`${k} min · ${rl} added as draft`) });
      return;
    }
    const upd = (arr) => { arr.forEach((q) => { if (q.id === pk.id) { q.start = pk.from; q.end = pk.to; } }); arr.sort(byStart); };
    upd(data[k].periods);
    if (!pk.live) { upd(saved[k].periods); flash(`Dates updated to ${rl}.`, { ...nav, data, saved, activity: log(`${k} min · dates changed to ${rl}`) }); return; }
    flash(`New dates ${rl} are ready. Publish to update what customers see — confirmed appointments stay as they are.`, { ...nav, data, dirty: { ...S.dirty, [k]: true } });
  };
  const confirmDel = () => {
    const id = S.del, data = clone(S.data), saved = clone(S.saved), pp = dk.periods.find((x) => x.id === id); if (!pp) return;
    data[k].periods = data[k].periods.filter((x) => x.id !== id); saved[k].periods = saved[k].periods.filter((x) => x.id !== id);
    const act = { ...S.act }; if (act[k] === id) act[k] = data[k].periods[0].id; const rl = frl(pp.start, pp.end);
    flash(`${rl} deleted.`, { data, saved, act, del: null, activity: log(`${k} min · ${rl} deleted`) });
  };

  // ---- hours editor ----
  const rangeEd = (get, cur) => {
    const ed = (fn) => mut((d) => { fn(get(d)); });
    const many = cur.work.length > 1;
    return {
      work: cur.work.map((r, i) => ({ start: r[0], end: r[1], noRemove: !many, op: many ? 1 : 0.35,
        setStart: (e) => { const v = e.target.value; ed((t) => { t.work[i][0] = v; }); }, setEnd: (e) => { const v = e.target.value; ed((t) => { t.work[i][1] = v; }); },
        remove: () => { if (many) ed((t) => { t.work.splice(i, 1); }); } })),
      breaks: cur.breaks.map((r, i) => ({ start: r[0], end: r[1],
        setStart: (e) => { const v = e.target.value; ed((t) => { t.breaks[i][0] = v; }); }, setEnd: (e) => { const v = e.target.value; ed((t) => { t.breaks[i][1] = v; }); },
        remove: () => ed((t) => { t.breaks.splice(i, 1); }) })),
      noBreaks: cur.breaks.length === 0,
      addWork: () => ed((t) => { const l = t.work[t.work.length - 1]; let s = l ? toM(l[1]) + 60 : 540; s = Math.min(s, 1260); t.work.push([hm(s), hm(Math.min(s + 120, 1439))]); }),
      addBreak: () => ed((t) => { const w = t.work[0] || ['09:00', '13:00']; const s = Math.min(toM(w[0]) + 120, toM(w[1]) - 30); t.breaks.push([hm(s), hm(s + 15)]); }),
      buffers: [0, 5, 10, 15].map((b) => { const a = (+cur.buffer || 0) === b, sg = seg(a); return { label: b ? `${b} min` : 'None', active: a, bg: sg.bg, fg: sg.fg, shadow: sg.shadow, pick: () => ed((t) => { t.buffer = b; }) }; }),
      slotNote: cur.on === false ? 'Day off — no slots.' : `${E.slotsFor(cur, dur).length} slots of ${dur} min on this day.`,
    };
  };

  // ---- validation and saving ----
  /** Confirmed bookings of this duration on dates the astrologer closed (single date or whole week) in the period. */
  const closedConflicts = (d, pp) => BOOK.filter((b) => b.dur === k && b.iso >= pp.start && b.iso <= pp.end && b.iso >= TODAY_ISO && ['Confirmed', 'Under Review'].includes(b.status)
    && ((d.overrides[b.iso] && d.overrides[b.iso].closed) || d.weekClosed[add(b.iso, -dow(b.iso))]));
  const validate = (mode, at) => {
    const out = [];
    const Er = (t) => out.push({ lvl: 'err', text: t }), Wn = (t) => out.push({ lvl: 'warn', text: t }), In = (t) => out.push({ lvl: 'info', text: t });
    if (!(+dk.price > 0)) Er(`Enter a price for ${k}-minute sessions.`);
    if (p.end < p.start) Er('The period ends before it starts.');
    const chk = (label, c) => {
      const ws = c.work.map((r) => [toM(r[0]), toM(r[1])]);
      ws.forEach((r, i) => { if (r[1] <= r[0]) Er(`${label}: working range ${rng(c.work[i])} ends before it starts.`); });
      const srt = ws.slice().sort((a, b) => a[0] - b[0]); for (let i = 1; i < srt.length; i++) if (srt[i][0] < srt[i - 1][1]) Er(`${label}: working ranges overlap.`);
      c.breaks.forEach((b) => { const s = toM(b[0]), e = toM(b[1]); if (e <= s) Er(`${label}: break ${rng(b)} ends before it starts.`); else if (!ws.some((r) => s >= r[0] && e <= r[1])) Wn(`${label}: break ${rng(b)} is outside working hours, so it has no effect.`); });
    };
    const days = p.applyAll ? [0] : [0, 1, 2, 3, 4, 5, 6]; let anyOn = false;
    days.forEach((i) => { const w = p.weekly[i]; if (w.on) { anyOn = true; chk(p.applyAll ? 'Mon–Sun' : WDL[i], w); } });
    if (!anyOn) Er('Turn on at least one weekday in Weekly availability.');
    Object.keys(dk.overrides).forEach((iso) => { const o = dk.overrides[iso]; if (o.custom && iso >= p.start && iso <= p.end) chk(fd(iso), o); });
    let tot = 0, blk = 0, lvKept = 0; const confl = [];
    const closedIds = new Set(closedConflicts(dk, p).map((b) => b.id));
    for (let iso = p.start; iso <= p.end; iso = add(iso, 1)) {
      const di = info(iso); tot += di.total; blk += di.blocked;
      di.conflicts.forEach((b) => { if (di.c.kind === 'leave') lvKept++; else if (!closedIds.has(b.id) && b.iso >= TODAY_ISO) confl.push(b); });
    }
    if (tot === 0 && anyOn) Er('This period has no bookable slots. Check working hours and closed dates.');
    if (confl.length) Wn(`${confl.length} confirmed booking${confl.length > 1 ? 's fall' : ' falls'} outside the new hours (e.g. ${fd(confl[0].iso)}, ${t12(toM(confl[0].time))}). ${confl.length > 1 ? 'They stay' : 'It stays'} confirmed — nothing is cancelled.`);
    if (closedIds.size) Wn(`${closedIds.size} confirmed booking${closedIds.size > 1 ? 's are' : ' is'} on dates you closed. When you publish, each client is offered a reschedule or a full refund to their Wallet, and you receive no earnings for ${closedIds.size > 1 ? 'them' : 'it'}.`);
    if (lvKept) In(`${lvKept} confirmed booking${lvKept > 1 ? 's' : ''} on planned-unavailability days ${lvKept > 1 ? 'are' : 'is'} kept.`);
    const orphan = BOOK.filter((b) => b.dur === k && b.iso >= TODAY_ISO && !periodAt(dk, b.iso));
    if (orphan.length) Wn(`${orphan.length} confirmed booking${orphan.length > 1 ? 's are' : ' is'} no longer inside any period (e.g. ${fd(orphan[0].iso)}). Kept as confirmed.`);
    if (blk) In(`${blk} slot${blk > 1 ? 's are' : ' is'} held because ${blk > 1 ? 'they overlap' : 'it overlaps'} your ${other}-minute bookings — no double-booking.`);
    if (+dk.price !== +S.saved[k].price && +dk.price > 0) In(`New price ₹${dk.price} applies to new bookings only; confirmed appointments keep their original price.`);
    if (mode !== 'draft') S.data[other].periods.forEach((q) => { if ((q.status === 'published' || q.status === 'scheduled') && q.start <= p.end && q.end >= p.start) Er(`Some of these dates are already assigned to your ${other}-minute appointments (${frl(q.start, q.end)}). Change the dates before publishing.`); });
    if (mode === 'schedule' && (!at || at <= `${TODAY_ISO}T${hm(new Date().getHours() * 60 + new Date().getMinutes())}`)) Er('Choose a publication time in the future.');
    return out;
  };
  const commit = (kind, at) => {
    const data = clone(S.data), d = data[k], id = S.act[k], q = d.periods.find((x) => x.id === id), now = nowLabel(); let v, msg, tab;
    delete q.isNew; const range = fr(q.start, q.end), durT = `${k} min`;
    if (kind === 'draft') {
      if (q.status === 'published') { v = q.pending ? q.pending.ver : q.ver + 1; q.pending = { kind: 'draft', ver: v, updated: now }; msg = `Saved as draft v${v}. Live v${q.ver} stays active for users until you publish.`; }
      else { if (q.status === 'scheduled') q.schedAt = null; q.status = 'draft'; q.updated = now; msg = `Saved as draft — ${durT} · ${range} is in My schedules › Drafts. Not visible to users.`; }
      tab = 'drafts';
    }
    if (kind === 'schedule') {
      if (q.status === 'published') { v = q.pending ? q.pending.ver : q.ver + 1; q.pending = { kind: 'scheduled', ver: v, updated: now, at }; msg = `Scheduled — v${v} replaces live v${q.ver} on ${fdt(at)}. Until then users see v${q.ver}.`; }
      else { q.status = 'scheduled'; q.schedAt = at; q.updated = now; msg = `Scheduled — ${durT} · ${range} goes live ${fdt(at)}. Find it in My schedules › Scheduled.`; }
      tab = 'scheduled';
    }
    let closeIds = [];
    if (kind === 'publish') {
      v = q.pending ? q.pending.ver : (q.status === 'published' ? q.ver + 1 : q.ver); q.status = 'published'; q.ver = v; q.pending = null; q.schedAt = null; q.updated = now;
      closeIds = closedConflicts(d, q).map((b) => b.id);
      msg = `Published — ${durT} · ${range} is live in the User App (v${v}). ${closeIds.length ? `${closeIds.length} booking${closeIds.length > 1 ? 's' : ''} on closed dates ${closeIds.length > 1 ? 'were' : 'was'} cancelled with a reschedule or full refund offered; other confirmed bookings were kept.` : 'Confirmed bookings were kept.'}`;
      tab = 'published';
      apt.applySchedule(settingsFromSchedule(data, apt.settings), closeIds);
    }
    const saved = clone(S.saved); saved[k] = clone(d);
    const verb = kind === 'draft' ? 'saved as draft' : kind === 'schedule' ? `scheduled for ${fdt(at)}` : 'published';
    flash(msg, { data, saved, dirty: { ...S.dirty, [k]: false }, tab, modal: null, modalIssues: [], issues: null, activity: log(`${durT} · ${range} ${verb}${v ? ` (v${v})` : ''}${closeIds.length ? ` · ${closeIds.length} closed-date booking(s) offered reschedule or refund` : ''}`) });
  };
  const nothingTo = (kind) => {
    if (S.dirty[k] || p.isNew) return false;
    if (kind === 'draft' && (p.status === 'draft' || (p.pending && p.pending.kind === 'draft'))) return 'No changes since the last save.';
    if (kind === 'publish' && p.status === 'published' && !p.pending) return `No changes to publish — v${p.ver} is already live.`;
    return false;
  };

  // ---- view model (reference renderVals) ----
  const stOf = (pp) => (pp.isNew ? PST.unsaved : PST[pp.status]);
  const pst = stOf(p);
  const stText = p.isNew ? 'Unsaved new period' : `${pst.t} v${p.ver}${p.pending ? ` · draft v${p.pending.ver}${p.pending.kind === 'scheduled' ? ' scheduled' : ''}` : ''}`;
  const dirtyK = S.dirty[k] || !!p.isNew;
  const ctx = {
    durText: `${k} min`, range: frl(p.start, p.end), stText, stBg: pst.bg, stFg: pst.fg, dirty: dirtyK,
    barNote: dirtyK ? (p.status === 'published' && !p.isNew ? `Unsaved changes · live v${p.ver} stays active until you publish` : 'Unsaved changes') : (p.status === 'published' ? 'Live in the User App · edits create a new version' : p.status === 'scheduled' ? `Scheduled · goes live ${fdt(p.schedAt)}` : 'Draft · not visible to users'),
  };
  const durTabs = ['15', '30'].map((kk) => {
    const a = kk === k, d = S.data[kk];
    return { kk, label: `${kk} minutes`, sub: `₹${d.price} per session${S.dirty[kk] ? ' · unsaved' : ''}`, active: a, bg: a ? 'var(--c-card)' : 'transparent', fg: a ? 'var(--c-pritext)' : 'var(--c-soft)', shadow: a ? 'var(--c-tabsh)' : 'none',
      pick: () => { if (kk === k) return; const pp = ap(S.data[kk], kk); set({ dur: kk, calMonth: pp.start.slice(0, 8) + '01', sel: pp.start, wmsg: null, editDate: null, appDate: null, appSlot: null, actMsg: null, issues: null }); } };
  });

  const mon = wk(p, 0); const onCount = [0, 1, 2, 3, 4, 5, 6].filter((i) => wk(p, i).on).length;
  const stepDefs = [
    { id: 'period', title: 'Periods', summary: `${dk.periods.length} period${dk.periods.length === 1 ? '' : 's'} · ${dk.periods.filter((x) => x.status === 'published').length} live` },
    { id: 'weekly', title: 'Weekly availability', summary: p.applyAll ? `Same hours Mon–Sun · ${sumDay(mon)}` : `${onCount} days open · customised per day` },
    { id: 'pricing', title: 'Price & booking rules', summary: `₹${dk.price} per session · ${dk.notice} h minimum notice` },
    { id: 'timeoff', title: 'Holidays & time off', summary: `${Object.keys(HOL).length} public holidays · ${S.leave.length} planned` },
  ];
  const steps = stepDefs.map((s, i) => { const o = S.step === s.id; return { ...s, n: i + 1, open: o, bg: o ? 'var(--c-sub)' : 'var(--c-card)', numBg: o ? 'var(--c-pri)' : 'var(--c-num)', numFg: o ? 'var(--c-onpri)' : 'var(--c-soft)', rot: o ? 'rotate(180deg)' : 'none', toggle: () => set({ step: o ? null : s.id }) }; });

  const periods = dk.periods.map((pp) => {
    const a = pp.id === p.id, st = stOf(pp), nb = E.bookingsIn(k, pp.start, pp.end).length, rl = frl(pp.start, pp.end);
    const note = pp.status === 'published' ? (nb ? `${nb} confirmed appointment${nb > 1 ? 's' : ''}` : 'Open for booking') : pp.status === 'scheduled' ? `Goes live ${fdt(pp.schedAt)}` : pp.status === 'draft' ? 'Not visible to customers yet' : 'Dates saved · hours not set up yet';
    const selAct = { ...S.act, [k]: pp.id };
    return { id: pp.id, range: rl, stText: st.t, stBg: st.bg, stFg: st.fg, note, active: a, bd: a ? 'var(--c-pri)' : 'var(--c-line)', bg: a ? 'var(--c-ptint)' : 'var(--c-card)', delFg: isLive(pp) && nb ? 'var(--c-dis)' : 'var(--c-danger)',
      pick: () => set({ act: selAct, calMonth: pp.start.slice(0, 8) + '01', sel: pp.start, appDate: null }), edit: () => openPicker('edit', pp), del: () => set({ act: selAct, del: pp.id }) };
  });

  // date picker
  const pk = S.pk; let pkv = null;
  if (pk) {
    const pm = pk.month, pf = add(pm, -dow(pm)), cells = [];
    for (let i = 0; i < 42; i++) {
      const iso = add(pf, i); const inM = mi(iso) === mi(pm); if (i >= 35 && !inM && i % 7 === 0) break;
      let r = pkReason(iso, pk); const inR = pk.from && iso >= pk.from && iso <= (pk.to || pk.from), ep = iso === pk.from || iso === pk.to;
      if (r && pk.live && inR) r = null;
      let bg = 'transparent', fg = 'var(--c-ink)', rad = '10px', fw = '500', td = 'none', cur = 'pointer';
      if (r) { fg = 'var(--c-dis)'; td = 'line-through'; cur = 'not-allowed'; const rb = E.blockReason(S.data, k, iso, pk.id); if (rb && rb.kind !== 'past') bg = 'var(--st-none-bg)'; }
      else if (inR) { bg = ep ? 'var(--c-pri)' : 'var(--c-ptint2)'; fg = ep ? 'var(--c-onpri)' : 'var(--c-pritext)'; fw = '600'; rad = (!pk.to || pk.from === pk.to) ? '10px' : iso === pk.from ? '10px 0 0 10px' : iso === pk.to ? '0 10px 10px 0' : '0'; }
      cells.push({ day: dn(iso), bg, fg, radius: rad, fw, td, cur, vis: inM ? 'visible' : 'hidden', dis: !!r, aria: fdl(iso) + (r ? ', not available' : inR ? ', selected' : ''), pick: () => pickDate(iso) });
    }
    const F = (key, label, val, locked) => { const a = pk.active === key && !locked; return { label, value: val ? fdl(val) : 'Select a date', active: a, locked: !!locked, lockNote: 'Already open for booking', bd: a ? 'var(--c-pri)' : 'var(--c-line4)', bg: locked ? 'var(--c-sub2)' : a ? 'var(--c-ptint)' : 'var(--c-card)', fg: val ? 'var(--c-ink)' : 'var(--c-mut2)', pick: () => { if (!locked) set({ pk: { ...S.pk, active: key, msg: null } }); } }; };
    const ok = !!(pk.from && pk.to), err = pk.msg && pk.msg.lvl === 'err';
    pkv = {
      title: pk.mode === 'add' ? 'Add new period' : 'Change dates', durLabel: `${k}-minute appointments`, fields: [F('from', 'From date', pk.from, pk.live), F('to', 'To date', pk.to, false)], cells, monthTitle: `${MONL[mi(pm)]} ${yr(pm)}`,
      prev: () => set({ pk: { ...S.pk, month: addM(S.pk.month, -1) } }), next: () => set({ pk: { ...S.pk, month: addM(S.pk.month, 1) } }),
      msg: pk.msg ? { show: true, text: pk.msg.text, bg: err ? 'var(--tq-badS)' : 'var(--tq-warnS)', fg: err ? 'var(--tq-badT)' : 'var(--tq-warnT)' } : { show: false },
      hasSummary: ok, summary: ok ? frl(pk.from, pk.to) : '', hasNote: !!pk.live, note: 'Changes reach customers when you publish. Confirmed appointments keep their time and price.',
      saveDisabled: !ok, saveLabel: pk.mode === 'add' ? 'Save period' : 'Save dates', saveBg: ok ? 'var(--c-pri)' : 'var(--c-line)', saveFg: ok ? 'var(--c-onpri)' : 'var(--c-mut)',
      close: () => set({ pk: null }), save: savePicker,
    };
  }
  // delete dialog
  let dmv = null;
  if (S.del) {
    const dp = dk.periods.find((x) => x.id === S.del);
    if (dp) {
      const dst = stOf(dp), nbk = E.bookingsIn(k, dp.start, dp.end), lastB = nbk.map((b) => b.iso).sort().pop(), only = dk.periods.length === 1, prot = isLive(dp) && nbk.length > 0;
      let body, title, canDel = true, alt = null;
      if (only) { title = 'Keep at least one period'; body = `This is your only period for ${k}-minute appointments. Add another period before deleting this one.`; canDel = false; }
      else if (prot) { title = 'This period can’t be deleted'; canDel = false; body = `It has ${nbk.length} confirmed appointment${nbk.length > 1 ? 's' : ''}. To keep them safe at the price they were booked, the period stays. You can end it earlier (after ${fdl(lastB)}) or mark single days unavailable on the calendar.`; alt = 'Change end date'; }
      else if (isLive(dp)) { title = 'Stop taking bookings for these dates?'; body = 'No one has booked these dates yet. Customers will no longer see them in the app.'; }
      else { title = 'Delete this period?'; body = 'Customers can’t see this period, so no appointments are affected. This can’t be undone.'; }
      dmv = { title, range: frl(dp.start, dp.end), stText: dst.t, stBg: dst.bg, stFg: dst.fg, body, canDelete: canDel, cancelLabel: canDel ? 'Keep it' : 'Close', hasAlt: !!alt, altLabel: alt || '',
        alt: () => { set({ del: null }); openPicker('edit', dp); }, close: () => set({ del: null }), confirm: confirmDel };
    }
  }

  // weekly
  const days = WD.map((nm, i) => {
    const w = wk(p, i), exp = S.expDay === i && (i === 0 || !p.applyAll);
    return { i, short: nm, on: w.on, onAria: `Open on ${WDL[i]}`, summary: sumDay(w), sumFg: w.on ? 'var(--c-soft)' : 'var(--c-mut2)', expanded: exp, rot: exp ? 'rotate(180deg)' : 'none', visible: i === 0 || !p.applyAll, showApply: i === 0,
      toggle: () => set({ expDay: S.expDay === i ? -1 : i }),
      toggleOn: () => mut((d) => { const q = d.periods[pi]; const t = q.applyAll ? q.weekly[0] : q.weekly[i]; t.on = !t.on; }),
      ed: exp ? rangeEd((d) => { const q = d.periods[pi]; return q.applyAll ? q.weekly[0] : q.weekly[i]; }, w) : null };
  });
  const customiseDays = WD.slice(1).map((nm, j) => { const i = j + 1; return { label: nm, pick: () => mut((d) => { const q = d.periods[pi]; const m = clone(q.weekly[0]); q.applyAll = false; for (let x = 0; x < 7; x++) q.weekly[x] = clone(m); }, { expDay: i, wmsg: { text: `${WDL[i]} is now separate. Other days keep Monday’s hours until you change them.` } }) }; });
  const toggleApply = () => {
    const on = !p.applyAll; const differ = on ? p.weekly.some((w) => JSON.stringify(w) !== JSON.stringify(p.weekly[0])) : false;
    mut((d) => { const q = d.periods[pi]; q.applyAll = on; q.weekly = rep(q.weekly[0]); }, { expDay: 0, wmsg: { text: on ? `Monday’s hours, breaks and buffer now apply Monday–Sunday.${differ ? ' Earlier per-day changes were replaced.' : ''}` : 'Each day can now be set separately. All days start with Monday’s hours.' } });
  };

  // holidays & leave
  const holidays = Object.keys(HOL).map((iso) => {
    const ho = dk.holidayOpen[iso], inP = !!periodAt(dk, iso);
    return { iso, name: HOL[iso], date: `${fd(iso)} ${yr(iso)}`, status: !inP ? `Outside your ${k}-min periods` : ho ? `Reopened · ${ho.work.map(rng).join(', ')}` : 'Closed (default)', fg: ho ? 'var(--tq-infoT)' : 'var(--c-soft)', btn: ho ? 'Close' : 'Reopen',
      select: () => set({ sel: iso, calMonth: iso.slice(0, 8) + '01' }),
      toggle: () => { const b = wk(p, dow(iso)); mut((d) => { if (d.holidayOpen[iso]) delete d.holidayOpen[iso]; else d.holidayOpen[iso] = { work: [['10:00', '13:00']], breaks: [], buffer: b.buffer }; }, { sel: iso, calMonth: iso.slice(0, 8) + '01', editDate: ho ? null : iso }); } };
  });
  const removeLeave = (l) => flash(`Planned unavailability ${fr(l.start, l.end)} removed. Those dates are bookable again in both schedules.`, { leave: S.leave.filter((x) => x.id !== l.id), activity: log(`Planned unavailability ${fr(l.start, l.end)} removed`) });
  const addLeave = () => {
    const s = S.lvS, e = S.lvE;
    if (!s || !e || e < s) { set({ issues: [{ lvl: 'err', text: 'Planned unavailability: choose an end date on or after the start date.' }] }); return; }
    const kept = BOOK.filter((b) => b.iso >= s && b.iso <= e && ['Confirmed', 'Under Review'].includes(b.status)).length;
    flash(`Planned unavailability added: ${fr(s, e)}. New bookings are blocked in both schedules${kept ? `; ${kept} confirmed booking${kept > 1 ? 's' : ''} kept.` : '.'}`, { leave: S.leave.concat([{ id: 'l' + Date.now(), start: s, end: e, note: S.lvN }]), lvN: '', issues: null, sel: s, calMonth: s.slice(0, 8) + '01', activity: log(`Planned unavailability added: ${fr(s, e)}`) });
  };

  // calendar
  const isMonth = S.view === 'month', cm = S.calMonth, cf = add(cm, -dow(cm)), cells = [];
  const weeksN = Math.ceil((dow(cm) + new Date(Date.UTC(yr(cm), mi(cm) + 1, 0)).getUTCDate()) / 7);
  for (let c2 = 0; c2 < weeksN * 7; c2++) {
    const iso = add(cf, c2), di = info(iso), inM = mi(iso) === mi(cm), inA = iso >= p.start && iso <= p.end, s = ST[di.status], sel = iso === S.sel;
    let cnt = '', suf = '', cntFg = 'var(--c-soft)';
    if (di.status === 'none') cnt = E.otherLive(S.data, k, iso) ? `${other}-min dates` : '';
    else if (di.status === 'leave') cnt = 'Leave'; else if (di.status === 'holiday') { cnt = 'Holiday'; cntFg = s.fg; }
    else if (di.c.closed) cnt = 'Closed'; else if (di.status === 'full') { cnt = 'Full'; cntFg = s.fg; }
    else { cnt = String(di.open); suf = ` open${di.booked ? ` · ${di.booked} booked` : ''}`; cntFg = 'var(--st-av-fg)'; }
    const tag = di.c.kind === 'custom' ? 'Custom' : di.c.kind === 'openhol' ? 'Reopened' : '';
    cells.push({ iso, day: dn(iso), aria: `${fd(iso)}, ${s.label}${cnt ? `, ${cnt}${suf}` : ''}`, selected: sel, bg: !inM ? 'var(--c-sub2)' : di.status === 'none' ? 'var(--c-sub2)' : inA ? 'var(--c-card)' : 'var(--c-sub3)',
      ring: sel ? 'inset 0 0 0 2px var(--c-pri)' : 'none', band: inA && inM ? 'var(--c-pri)' : (di.c.p && inM ? 'var(--c-pline)' : 'transparent'), fw: sel ? '700' : '500', fg: inM ? (di.status === 'none' ? 'var(--c-mut2)' : 'var(--c-ink)') : 'var(--c-dis)', todayBg: iso === TODAY_ISO ? 'var(--c-ptint2)' : 'transparent',
      dot: inM ? s.c : 'transparent', tag: tag || '·', tagVis: tag && inM ? 'visible' : 'hidden', cnt: inM ? cnt : '', cntSuffix: inM ? suf : '', cntFg,
      pick: () => set({ sel: iso, editDate: S.editDate === iso ? iso : null, actMsg: null, calMonth: inM ? S.calMonth : iso.slice(0, 8) + '01' }) });
  }
  const ws0 = add(S.sel, -dow(S.sel));
  const chipOf = (sl, withName) => { const b = sl.st === 'booked', bl = sl.st === 'blocked'; return { label: t12(sl.t) + (withName && b ? ` · ${sl.b.name.split(' ')[0]}` : ''), title: b ? `Confirmed: ${sl.b.name}` : bl ? `Held by ${sl.b.dur}-min booking` : 'Open', bg: b ? 'var(--c-pri)' : bl ? 'var(--c-held)' : 'var(--st-av-bg)', fg: b ? 'var(--c-onpri)' : bl ? 'var(--c-mut)' : 'var(--st-av-fg)', td: bl ? 'line-through' : 'none' }; };
  const weekDays = [0, 1, 2, 3, 4, 5, 6].map((j) => {
    const iso = add(ws0, j), di = info(iso), s = ST[di.status];
    return { iso, wd: WD[j], dnum: dn(iso), dot: s.c, sub: di.c.closed ? s.label : `${di.open} open · ${di.booked} booked`, bg: iso >= p.start && iso <= p.end ? 'var(--c-card)' : 'var(--c-sub2)', ring: iso === S.sel ? 'inset 0 -2px 0 var(--c-pri)' : 'none', chips: di.slots.map((sl) => chipOf(sl, true)), emptyText: di.status === 'none' ? 'Not in a period' : s.label, pick: () => set({ sel: iso, actMsg: null }) };
  });
  const calTitle = isMonth ? `${MONL[mi(cm)]} ${yr(cm)}` : `${fr(ws0, add(ws0, 6))} ${yr(add(ws0, 6))}`;
  const viewTabs = [['month', 'Month'], ['week', 'Week']].map(([id, label]) => { const a = S.view === id, sg = seg(a); return { id, label, active: a, bg: sg.bg, shadow: sg.shadow, pick: () => set({ view: id }) }; });
  const legend = ['available', 'modified', 'partial', 'full', 'unavailable', 'holiday', 'leave'].map((x) => ({ c: ST[x].c, label: ST[x].label }));
  const calPrev = () => { if (S.view === 'month') set({ calMonth: addM(S.calMonth, -1) }); else { const n = add(S.sel, -7); set({ sel: n, calMonth: n.slice(0, 8) + '01' }); } };
  const calNext = () => { if (S.view === 'month') set({ calMonth: addM(S.calMonth, 1) }); else { const n = add(S.sel, 7); set({ sel: n, calMonth: n.slice(0, 8) + '01' }); } };

  // selected date
  const sd = info(S.sel), sc = sd.c, sst = ST[sd.status], editing = S.editDate === S.sel && (sc.kind === 'custom' || sc.kind === 'openhol');
  const upBk = (a, b) => BOOK.filter((x) => x.iso >= a && x.iso <= b && x.dur === k && ['Confirmed', 'Under Review'].includes(x.status)).length;
  const closeNote = (what, n) => `${what} marked unavailable.${n ? ` When you publish, the ${n} client${n > 1 ? 's' : ''} booked ${n > 1 ? 'are' : 'is'} offered a reschedule or a full refund to their Wallet.` : ''}`;
  const notes = {
    none: E.otherLive(S.data, k, S.sel) ? `This date is assigned to your ${other}-minute appointments.` : `This date isn’t in any ${k}-minute period. Add a new period to open it.`,
    leave: `Planned unavailability${sc.leave && sc.leave.note ? ` — ${sc.leave.note}` : ''}. New bookings are blocked in both the 15- and 30-minute schedules.`,
    week: `The whole week of ${fr(sc.ws || S.sel, add(sc.ws || S.sel, 6))} is marked unavailable for the ${k}-minute schedule.`, closed: 'Marked unavailable for this date only. Weekly hours are unchanged.',
    holiday: `${sc.hol || ''} — public holidays are closed by default. Reopen it to set custom hours.`, off: 'Day off in your weekly hours.', openhol: `${sc.hol || ''} — reopened with custom hours.`, custom: 'Custom hours for this date only. Your weekly hours are unchanged.',
  };
  const prim = [], secd = []; const A = (label, run, primary) => (primary ? prim : secd).push({ label, run });
  const iso0 = S.sel;
  if (sc.p) {
    if (sc.kind === 'normal' || sc.kind === 'off') A(sc.kind === 'off' ? 'Open this date' : 'Edit hours for this date', () => { const base = sc.c || wk(sc.p, 0); mut((d) => { d.overrides[iso0] = { custom: true, work: clone(base.work), breaks: clone(base.breaks), buffer: base.buffer }; }, { editDate: iso0, actMsg: null }); }, true);
    if ((sc.kind === 'custom' || sc.kind === 'openhol') && !editing) A('Edit hours', () => set({ editDate: iso0 }), true);
    if (sc.kind === 'custom') A('Reset to weekly hours', () => mut((d) => { delete d.overrides[iso0]; }, { editDate: null, actMsg: `Reset — ${fd(iso0)} follows your weekly hours again.` }));
    if (sc.kind === 'normal' || sc.kind === 'custom') A('Mark this day unavailable', () => mut((d) => { d.overrides[iso0] = { closed: true }; }, { editDate: null, actMsg: closeNote(fd(iso0), upBk(iso0, iso0)) }));
    if (sc.kind === 'closed') A('Reopen date', () => mut((d) => { delete d.overrides[iso0]; }, { actMsg: `${fd(iso0)} reopened with weekly hours.` }), true);
    if (sc.kind === 'holiday') A('Reopen holiday', () => { const b = wk(sc.p, dow(iso0)); mut((d) => { d.holidayOpen[iso0] = { work: [['10:00', '13:00']], breaks: [], buffer: b.buffer }; }, { editDate: iso0 }); }, true);
    if (sc.kind === 'openhol') A('Close holiday', () => mut((d) => { delete d.holidayOpen[iso0]; }, { editDate: null, actMsg: `${sc.hol || 'Holiday'} closed again.` }));
    if (sc.kind === 'week') A('Reopen this week', () => mut((d) => { delete d.weekClosed[sc.ws]; }, { actMsg: `Week of ${fd(sc.ws)} reopened.` }), true);
    else if (sc.kind !== 'leave') { const wsx = add(iso0, -dow(iso0)); A('Mark whole week unavailable', () => mut((d) => { d.weekClosed[wsx] = true; }, { editDate: null, actMsg: `${closeNote(`Week of ${fr(wsx, add(wsx, 6))}`, upBk(wsx, add(wsx, 6)))} Other weeks are unchanged.` })); }
    if (sc.kind === 'leave') A('Remove planned leave', () => removeLeave(sc.leave));
  }
  const bookingsAll = BOOK.filter((b) => b.iso === S.sel).sort((a, b) => toM(a.time) - toM(b.time));
  const dt = {
    title: `${WDL[dow(S.sel)]}, ${dn(S.sel)} ${MONL[mi(S.sel)]}`, stLabel: sst.label, stBg: sst.bg, stFg: sst.fg, hasTag: !!sc.modified, tag: sc.kind === 'openhol' ? 'Reopened holiday' : 'Custom date',
    periodLabel: sc.p ? frl(sc.p.start, sc.p.end) : '', note: notes[sc.kind] || '', isOpen: !sc.closed, total: sd.total, booked: sd.booked, open: sd.open,
    work: sc.c ? sc.c.work.map(rng) : [], breaks: sc.c && sc.c.breaks.length ? sc.c.breaks.map(rng) : ['None'], buffer: sc.c ? (+sc.c.buffer ? `${sc.c.buffer} min after each session` : 'None') : '',
    blockedText: `${sd.blocked} slot${sd.blocked > 1 ? 's' : ''} held by ${other}-min bookings`, editTitle: sc.kind === 'openhol' ? `Hours for ${sc.hol || 'holiday'}` : `Hours for ${fd(S.sel)} only`, canWeekApply: sc.kind === 'custom',
    bookings: bookingsAll.map((b) => ({ id: b.id, time: t12(toM(b.time)), name: b.name, dur: `${b.dur} min`, price: `₹${b.price}`, kept: b.dur === k && sd.conflicts.indexOf(b) >= 0 && !sc.closed, closedOffer: b.dur === k && (sc.kind === 'closed' || sc.kind === 'week') && ['Confirmed', 'Under Review'].includes(b.status), bg: b.dur === k ? 'var(--c-ptint)' : 'var(--c-sub2)' })),
  };
  const de = editing ? rangeEd((d) => (sc.kind === 'openhol' ? d.holidayOpen[iso0] : d.overrides[iso0]), sc.c) : null;
  const doneEdit = () => set({ editDate: null, actMsg: `Custom hours saved for ${fd(iso0)} (unsaved until you save the schedule).` });
  const applyWeek = () => { const o = dk.overrides[iso0]; const wsx = add(iso0, -dow(iso0)); mut((d) => { for (let j = 0; j < 7; j++) { const x = add(wsx, j); if (x === iso0) continue; const c = E.cfg(d, S.leave, x); if (c.kind === 'normal' || c.kind === 'custom') d.overrides[x] = clone(o); } }, { editDate: null, actMsg: `These hours now apply to the open days of ${fr(wsx, add(wsx, 6))}. Other weeks are unchanged.` }); };

  // preview
  const pStart = p.start > TODAY_ISO ? p.start : add(TODAY_ISO, 1), pdays = []; for (let q = 0; q < S.prange; q++) pdays.push(add(pStart, q));
  const pinfo = pdays.map(info); let mAv = 0, mBk = 0, mOp = 0, mCl = 0;
  pinfo.forEach((d) => { if (d.status === 'none') return; mAv += d.total; mBk += d.booked; mOp += d.open; if (d.c.closed) mCl++; });
  const metrics = [{ v: mAv, label: 'Available slots', c: 'var(--c-ink)' }, { v: mBk, label: 'Confirmed', c: 'var(--c-pritext)' }, { v: mOp, label: 'Remaining', c: 'var(--st-av-c)' }, { v: mCl, label: 'Closed days', c: 'var(--c-mut)' }];
  const pmodes = [['mine', 'My schedule'], ['user', 'User app']].map(([id, label]) => { const a = S.pmode === id, sg = seg(a); return { id, label, active: a, bg: sg.bg, shadow: sg.shadow, pick: () => set({ pmode: id }) }; });
  const pranges = [[7, '7 days'], [30, '30 days']].map(([id, label]) => { const a = S.prange === id, sg = seg(a); return { id, label, active: a, bg: sg.bg, shadow: sg.shadow, pick: () => set({ prange: id, appDate: null, appSlot: null }) }; });
  const prevRows = pinfo.map((d) => { const s = ST[d.status]; return { iso: d.iso, label: `${WD[dow(d.iso)]} ${fd(d.iso)}`, dot: s.c, stLabel: s.label + (d.c.modified ? ' · custom' : ''), chips: d.slots.map((sl) => chipOf(sl, false)), emptyText: d.c.kind === 'none' ? `Not in a ${k}-min period` : s.label + (d.conflicts.length ? ` · ${d.conflicts.length} confirmed booking kept` : ''), pick: () => set({ sel: d.iso, calMonth: d.iso.slice(0, 8) + '01' }) }; });
  const prevTiles = pinfo.map((d) => { const s = ST[d.status]; return { iso: d.iso, wd: WD[dow(d.iso)], dlabel: fd(d.iso), dot: s.c, sub: d.c.closed ? s.label : d.status === 'full' ? 'Full' : `${d.open} open · ${d.booked} bkd`, bg: d.c.closed ? 'var(--c-sub2)' : 'var(--c-card)', aria: `${fd(d.iso)} ${s.label}`, pick: () => set({ sel: d.iso, calMonth: d.iso.slice(0, 8) + '01' }) }; });
  let firstOpen = null; pinfo.forEach((d) => { if (!firstOpen && d.open > 0) firstOpen = d.iso; });
  const aDate = S.appDate && pdays.indexOf(S.appDate) >= 0 ? S.appDate : firstOpen;
  const appDates = pinfo.map((d) => { const dis = d.open === 0, a = d.iso === aDate; return { iso: d.iso, wd: WD[dow(d.iso)].slice(0, 3), dnum: dn(d.iso), sub: dis ? (d.status === 'full' ? 'Full' : '—') : `${d.open} left`, disabled: dis, op: dis ? 0.45 : 1, bd: a ? 'var(--c-pri)' : 'var(--c-line)', bg: a ? 'var(--c-pri)' : 'var(--c-card)', fg: a ? 'var(--c-onpri)' : 'var(--c-ink)', pick: () => set({ appDate: d.iso, appSlot: null }) }; });
  const ad = aDate ? info(aDate) : null, groups = [];
  if (ad) [['Morning', 0, 720], ['Afternoon', 720, 1020], ['Evening', 1020, 1440]].forEach(([label, a0, a1]) => { const sl = ad.slots.filter((s) => s.st === 'open' && s.t >= a0 && s.t < a1); if (sl.length) groups.push({ label, slots: sl.map((s) => { const a = S.appSlot === s.t; return { t: s.t, label: t12(s.t), bd: a ? 'var(--c-pri)' : 'var(--c-line4)', bg: a ? 'var(--c-pri)' : 'var(--c-card)', fg: a ? 'var(--c-onpri)' : 'var(--c-ink)', pick: () => set({ appSlot: s.t }) }; }) }); });
  const appDurs = durTabs.map((t) => ({ kk: t.kk, label: `${t.kk} min call`, price: `₹${S.data[t.kk].price}`, bd: t.active ? 'var(--c-pri)' : 'var(--c-line)', bg: t.active ? 'var(--c-ptint)' : 'var(--c-card)', pick: t.pick }));
  const hasSlot = S.appSlot !== null && ad && ad.slots.some((s) => s.t === S.appSlot && s.st === 'open');
  const appNote = `Showing the schedule you’re editing${S.dirty[k] || p.isNew || p.status !== 'published' ? ' — users see it only after it’s published.' : ' — this matches what is live now.'}`;

  // records
  const recs = { drafts: [], scheduled: [], published: [] };
  ['15', '30'].forEach((kk) => {
    S.saved[kk].periods.forEach((pp) => {
      const base = { key: kk + pp.id, dur: `${kk} min`, range: frl(pp.start, pp.end), open: () => set({ dur: kk, act: { ...S.act, [kk]: pp.id }, step: 'period', calMonth: pp.start.slice(0, 8) + '01', sel: pp.start, appDate: null }) };
      const R = (o) => ({ ...base, ...o });
      if (pp.status === 'draft') recs.drafts.push(R({ ver: `v${pp.ver}`, updated: pp.updated, note: 'Not visible to users', st: 'Draft', stBg: PST.draft.bg, stFg: PST.draft.fg, action: 'Continue editing' }));
      if (pp.status === 'unscheduled') recs.drafts.push(R({ ver: `v${pp.ver}`, updated: pp.updated, note: 'Dates saved · hours not set up yet', st: 'Unscheduled', stBg: PST.unscheduled.bg, stFg: PST.unscheduled.fg, action: 'Continue editing' }));
      if (pp.status === 'scheduled') recs.scheduled.push(R({ ver: `v${pp.ver}`, updated: pp.updated, note: `Goes live ${fdt(pp.schedAt)} · hidden from users until then`, st: 'Scheduled', stBg: PST.scheduled.bg, stFg: PST.scheduled.fg, action: 'Review' }));
      if (pp.status === 'published') {
        recs.published.push(R({ ver: `v${pp.ver}`, updated: pp.updated, note: 'Live · the User App books from this version', st: 'Live', stBg: PST.published.bg, stFg: PST.published.fg, action: 'View or edit' }));
        if (pp.pending) { const sch = pp.pending.kind === 'scheduled'; (sch ? recs.scheduled : recs.drafts).push(R({ key: kk + pp.id + 'pend', ver: `v${pp.pending.ver} (edit of live v${pp.ver})`, updated: pp.pending.updated, note: sch ? `Replaces live v${pp.ver} on ${fdt(pp.pending.at)}` : `Live v${pp.ver} stays active until you publish this`, st: sch ? 'Scheduled' : 'Draft', stBg: sch ? PST.scheduled.bg : PST.draft.bg, stFg: sch ? PST.scheduled.fg : PST.draft.fg, action: sch ? 'Review' : 'Continue editing' })); }
      }
    });
  });
  const recTabs = [['drafts', 'Drafts'], ['scheduled', 'Scheduled'], ['published', 'Published']].map(([id, label]) => { const a = S.tab === id; return { id, label, count: recs[id].length, active: a, fg: a ? 'var(--c-pritext)' : 'var(--c-mut)', line: a ? 'var(--c-pri)' : 'transparent', cBg: a ? 'var(--c-pri)' : 'var(--c-num)', cFg: a ? 'var(--c-onpri)' : 'var(--c-soft)', pick: () => set({ tab: id }) }; });
  const recRows = recs[S.tab];
  const tagOf = (is) => (is.lvl === 'err' ? { tag: 'Fix', bg: 'var(--tq-badS)', fg: 'var(--tq-badT)' } : is.lvl === 'warn' ? { tag: 'Check', bg: 'var(--tq-warnS)', fg: 'var(--tq-warnT)' } : { tag: 'Info', bg: 'var(--tq-infoS)', fg: 'var(--tq-infoT)' });
  const mapIs = (arr) => (arr || []).map((is) => ({ text: is.text, ...tagOf(is) }));
  const issues = mapIs(S.issues); const nErr = (S.issues || []).filter((x) => x.lvl === 'err').length;

  // bar actions
  const cancel = () => {
    if (!S.dirty[k] && !p.isNew) { flash(`Nothing to discard — the ${k}-minute schedule has no unsaved changes.`); return; }
    const data = clone(S.data); data[k] = clone(S.saved[k]); const act = { ...S.act }; if (!data[k].periods.some((x) => x.id === act[k])) act[k] = data[k].periods[0].id;
    flash(`Unsaved changes to the ${k}-minute schedule were discarded.`, { data, dirty: { ...S.dirty, [k]: false }, act, editDate: null, wmsg: null, actMsg: null, issues: null });
  };
  const saveDraft = () => { const n = nothingTo('draft'); if (n) { flash(n); return; } const is = validate('draft'); commit('draft'); if (is.some((x) => x.lvl === 'err')) set({ issues: is }); };
  const openSchedule = () => { const n = nothingTo('publish'); if (n && p.status === 'published') { flash(n); return; } set({ modal: 'schedule', modalIssues: [] }); };
  const confirmSchedule = () => { const at = `${S.schedDate}T${S.schedTime}`; const is = validate('schedule', at); if (is.some((x) => x.lvl === 'err')) { set({ modalIssues: is }); return; } commit('schedule', at); };
  const publishNow = () => { const n = nothingTo('publish'); if (n) { flash(n); return; } const is = validate('publish'); if (is.some((x) => x.lvl === 'err')) { set({ issues: is }); return; } if (is.some((x) => x.lvl === 'warn')) { set({ modal: 'confirm', modalIssues: is }); return; } commit('publish'); };
  const closeCount = closedConflicts(dk, p).length;
  const recCountsText = `${recs.drafts.length} draft · ${recs.scheduled.length} scheduled · ${recs.published.length} live`;
  const toMine = (e) => { e.preventDefault(); document.getElementById('my-schedules')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const segBtn = (v, extra = '') => ({ ...sx(`border: 0; border-radius: 7px; padding: 0 14px; height: 34px; font-weight: 500; font-size: 13px; color: var(--c-ink)${extra}`), background: v.bg, boxShadow: v.shadow });

  return (
    <div className="asc">
      <main style={sx('display: flex; flex-direction: column; gap: 20px; padding: 4px 0 24px')}>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px')}>
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
          </div>
          <a href="#my-schedules" onClick={toMine} style={sx('display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--c-ink); background: var(--c-card); border: 1px solid var(--c-line4); border-radius: 10px; padding: 0 14px; min-height: 44px; font-weight: 500')}>
            <Svg stroke="var(--c-pri)" sw="1.8"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></Svg>
            My schedules
            <span style={sx('font-size: 12px; color: var(--c-mut); font-weight: 400')}>{recCountsText}</span>
          </a>
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px')}>
          <div role="tablist" aria-label="Appointment duration" style={sx('display: flex; gap: 4px; background: var(--c-seg); padding: 4px; border-radius: 14px')}>
            {durTabs.map((t) => (
              <button key={t.kk} type="button" role="tab" aria-selected={t.active} onClick={t.pick} style={{ ...sx('border: 0; border-radius: 11px; padding: 8px 22px; min-height: 52px; text-align: left; display: flex; flex-direction: column; gap: 1px'), background: t.bg, boxShadow: t.shadow }}>
                <span style={{ ...sx('font-weight: 600; font-size: 15px'), color: t.fg }}>{t.label}</span>
                <span style={sx('font-size: 12px; color: var(--c-mut)')}>{t.sub}</span>
              </button>
            ))}
          </div>
          <div style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 13px')}>
            <span style={sx('color: var(--c-mut)')}>Selected dates</span>
            <span style={sx('font-weight: 600')}>{ctx.range}</span>
            <span style={{ ...sx('font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 99px'), background: ctx.stBg, color: ctx.stFg }}>{ctx.stText}</span>
            {ctx.dirty && <span style={sx('display: flex; align-items: center; gap: 6px; color: var(--tq-warnT); font-weight: 500')}><span style={sx('width: 7px; height: 7px; border-radius: 50%; background: var(--st-part-c)')} />Unsaved changes</span>}
          </div>
        </div>

        <div style={sx('display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start')}>
          {/* SETUP COLUMN */}
          <section aria-label="Schedule setup" style={sx('flex: 1 1 340px; min-width: 0; background: var(--c-card); border: 1px solid var(--c-line); border-radius: 16px; overflow: hidden')}>
            {steps.map((s) => (
              <div key={s.id} style={sx('border-bottom: 1px solid var(--c-line2)')}>
                <button type="button" onClick={s.toggle} aria-expanded={s.open} style={{ ...sx('width: 100%; display: flex; align-items: center; gap: 12px; border: 0; padding: 14px 18px; min-height: 64px; text-align: left; color: var(--c-ink)'), background: s.bg }}>
                  <span style={{ ...sx('width: 26px; height: 26px; border-radius: 50%; flex: none; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700'), background: s.numBg, color: s.numFg }}>{s.n}</span>
                  <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column')}>
                    <span style={sx('font-weight: 600; font-size: 15px')}>{s.title}</span>
                    <span style={sx('font-size: 12.5px; color: var(--c-mut); white-space: nowrap; overflow: hidden; text-overflow: ellipsis')}>{s.summary}</span>
                  </span>
                  <Svg stroke="var(--c-mut)" d={ICON.chev} style={{ transform: s.rot }} />
                </button>
                {s.open && s.id === 'period' && (
                  <div style={sx('padding: 4px 18px 18px; display: flex; flex-direction: column; gap: 8px')}>
                    {periods.map((pp) => (
                      <div key={pp.id} style={{ ...sx('display: flex; align-items: center; gap: 2px; border-radius: 12px; padding-right: 4px'), border: `1px solid ${pp.bd}`, background: pp.bg }}>
                        <button type="button" onClick={pp.pick} aria-pressed={pp.active} style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; border: 0; background: none; padding: 10px 12px; min-height: 56px; text-align: left; border-radius: 12px; color: var(--c-ink)')}>
                          <span style={sx('display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px')}><span style={sx('font-weight: 600; font-size: 14.5px')}>{pp.range}</span><span style={{ ...sx('font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 99px'), background: pp.stBg, color: pp.stFg }}>{pp.stText}</span></span>
                          <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>{pp.note}</span>
                        </button>
                        <button type="button" onClick={pp.edit} aria-label={`Change dates for ${pp.range}`} title="Change dates" style={sx('width: 40px; height: 40px; flex: none; border: 0; background: none; border-radius: 8px; display: flex; align-items: center; justify-content: center')}><Svg w={17} stroke="var(--c-pri)" sw="1.8" d={ICON.edit} /></button>
                        <button type="button" onClick={pp.del} aria-label={`Delete ${pp.range}`} title="Delete" style={sx('width: 40px; height: 40px; flex: none; border: 0; background: none; border-radius: 8px; display: flex; align-items: center; justify-content: center')}><Svg w={17} stroke={pp.delFg} sw="1.8" d={ICON.del} /></button>
                      </div>
                    ))}
                    <button type="button" onClick={() => openPicker('add')} style={sx('margin-top: 4px; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1.5px solid var(--c-pri); background: var(--c-card); border-radius: 10px; min-height: 44px; font-weight: 600; color: var(--c-pritext)')}>
                      <Svg stroke="var(--c-pri)" sw="2.2" d={ICON.plus} />Add New Period
                    </button>
                  </div>
                )}
                {s.open && s.id === 'weekly' && (
                  <div style={sx('padding: 0 18px 16px; display: flex; flex-direction: column')}>
                    {days.filter((d) => d.visible).map((d) => (
                      <div key={d.i} style={sx('border-bottom: 1px solid var(--c-line3)')}>
                        <div style={sx('display: flex; align-items: center; gap: 10px')}>
                          <button type="button" onClick={d.toggle} aria-expanded={d.expanded} style={sx('flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: none; border: 0; padding: 8px 0; min-height: 48px; text-align: left; color: var(--c-ink)')}>
                            <span style={sx('width: 38px; font-weight: 600')}>{d.short}</span>
                            <span style={{ ...sx('flex: 1; min-width: 0; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis'), color: d.sumFg }}>{d.summary}</span>
                            <Svg w={14} stroke="var(--c-mut)" d={ICON.chev} style={{ transform: d.rot }} />
                          </button>
                          <input type="checkbox" className="sw" checked={d.on} onChange={d.toggleOn} aria-label={d.onAria} />
                        </div>
                        {d.expanded && (
                          <div style={sx('display: flex; flex-direction: column; gap: 14px; padding: 14px; margin-bottom: 12px; background: var(--c-sub); border: 1px solid var(--c-line2); border-radius: 12px')}>
                            <HoursEditor ed={d.ed} />
                            <div style={sx('font-size: 12.5px; color: var(--c-soft)')}>{d.ed.slotNote}</div>
                          </div>
                        )}
                        {d.showApply && (
                          <label style={sx('display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin-bottom: 10px; border-radius: 10px; background: var(--c-ptint); cursor: pointer; min-height: 44px; box-sizing: border-box')}>
                            <input type="checkbox" className="cb" checked={!!p.applyAll} onChange={toggleApply} />
                            <span style={sx('font-weight: 500; color: var(--c-pritext)')}>Apply these settings to Monday–Sunday</span>
                          </label>
                        )}
                      </div>
                    ))}
                    {p.applyAll && (
                      <div style={sx('padding: 12px 0 2px; display: flex; flex-direction: column; gap: 10px')}>
                        <div style={sx('display: flex; align-items: center; gap: 8px; font-size: 13px')}>
                          <Svg stroke="var(--st-av-c)" sw="2.2" d={ICON.check} />
                          <span><b style={sx('font-weight: 600')}>Tue – Sun</b> use the same hours, breaks and buffer as Monday.</span>
                        </div>
                        <div style={sx('display: flex; flex-wrap: wrap; gap: 6px; align-items: center')}>
                          <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>Customise a day:</span>
                          {customiseDays.map((cd) => <button type="button" key={cd.label} onClick={cd.pick} style={sx('border: 1px solid var(--c-line4); background: var(--c-card); border-radius: 8px; height: 32px; padding: 0 10px; font-size: 12.5px; color: var(--c-ink)')}>{cd.label}</button>)}
                        </div>
                      </div>
                    )}
                    {S.wmsg && <div role="status" style={sx('margin-top: 10px; font-size: 13px; border-radius: 10px; padding: 10px 12px; background: var(--tq-infoS); color: var(--tq-infoT)')}>{S.wmsg.text}</div>}
                  </div>
                )}
                {s.open && s.id === 'pricing' && (
                  <div style={sx('padding: 4px 18px 18px; display: flex; flex-direction: column; gap: 16px')}>
                    <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
                      <span className="lbl">Price per {ctx.durText} session</span>
                      <span style={sx('display: flex; align-items: center; border: 1px solid var(--c-line4); border-radius: 8px; background: var(--c-card); height: 44px; padding-left: 12px; max-width: 220px')}>
                        <span style={sx('color: var(--c-mut); font-size: 15px')}>₹</span>
                        <input type="number" min="0" step="10" value={String(dk.price)} onChange={(e) => { const v = e.target.value; mut((d) => { d.price = v === '' ? '' : +v; }); }} style={sx('border: 0; font: inherit; font-size: 16px; font-weight: 600; width: 100%; height: 42px; padding: 0 8px; background: transparent; color: var(--c-ink)')} />
                      </span>
                    </label>
                    <label style={sx('display: flex; flex-direction: column; gap: 6px')}>
                      <span className="lbl">Minimum booking notice</span>
                      <select className="sel" value={String(dk.notice)} onChange={(e) => { const v = +e.target.value; mut((d) => { d.notice = v; }); }} style={sx('height: 44px; max-width: 220px')}>
                        <option value="1">1 hour</option><option value="2">2 hours</option><option value="4">4 hours</option><option value="12">12 hours</option><option value="24">24 hours</option>
                      </select>
                      <span style={sx('font-size: 13px; color: var(--c-soft)')}>Customers must book at least {dk.notice} hour{+dk.notice > 1 ? 's' : ''} before the appointment.</span>
                    </label>
                    <div style={sx('display: flex; gap: 8px; align-items: flex-start; font-size: 12.5px; color: var(--c-ptext); background: var(--c-ptint); border-radius: 10px; padding: 9px 11px')}>
                      <Svg w={15} stroke="var(--c-pri)" style={sx('flex: none; margin-top: 1px')}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Svg>
                      <span>Confirmed appointments keep the price they were booked at.</span>
                    </div>
                  </div>
                )}
                {s.open && s.id === 'timeoff' && (
                  <div style={sx('padding: 4px 18px 18px; display: flex; flex-direction: column; gap: 16px')}>
                    <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
                      <span className="lbl">Public holidays · {ctx.durText} schedule</span>
                      {holidays.map((h) => (
                        <div key={h.iso} style={sx('display: flex; align-items: center; gap: 10px; padding: 6px 0; border-bottom: 1px solid var(--c-line3)')}>
                          <button type="button" onClick={h.select} style={sx('flex: 1; min-width: 0; text-align: left; border: 0; background: none; padding: 0; min-height: 40px; display: flex; flex-direction: column; justify-content: center; color: var(--c-ink)')}>
                            <span style={sx('font-weight: 500')}>{h.name} <span style={sx('color: var(--c-mut); font-weight: 400')}>· {h.date}</span></span>
                            <span style={{ ...sx('font-size: 12.5px'), color: h.fg }}>{h.status}</span>
                          </button>
                          <button type="button" onClick={h.toggle} style={sx('border: 1px solid var(--c-line4); background: var(--c-card); border-radius: 8px; height: 34px; padding: 0 12px; font-size: 13px; font-weight: 500; color: var(--c-ink)')}>{h.btn}</button>
                        </div>
                      ))}
                    </div>
                    <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
                      <span className="lbl">Planned unavailability · both schedules</span>
                      {S.leave.map((l) => (
                        <div key={l.id} style={sx('display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 10px; background: var(--st-leave-bg)')}>
                          <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column')}>
                            <span style={sx('font-weight: 500')}>{fr(l.start, l.end)} {yr(l.end)}</span>
                            <span style={sx('font-size: 12.5px; color: var(--c-soft)')}>{l.note || 'No reason added'}</span>
                          </span>
                          <button type="button" onClick={() => removeLeave(l)} style={sx('border: 0; background: none; color: var(--c-danger); font-size: 13px; font-weight: 500; min-height: 36px')}>Remove</button>
                        </div>
                      ))}
                      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                        <input type="date" className="tin" value={S.lvS} onChange={(e) => set({ lvS: e.target.value })} aria-label="Leave start" style={sx('flex: 1 1 120px')} />
                        <input type="date" className="tin" value={S.lvE} onChange={(e) => set({ lvE: e.target.value })} aria-label="Leave end" style={sx('flex: 1 1 120px')} />
                      </div>
                      <div style={sx('display: flex; gap: 8px')}>
                        <input type="text" className="tin" placeholder="Reason (only you see this)" value={S.lvN} onChange={(e) => set({ lvN: e.target.value })} aria-label="Reason" />
                        <button type="button" onClick={addLeave} style={sx('border: 0; background: var(--c-pri); color: var(--c-onpri); border-radius: 8px; height: 40px; padding: 0 14px; font-weight: 600; flex: none')}>Add</button>
                      </div>
                      <p style={sx('margin: 0; font-size: 12.5px; color: var(--c-soft)')}>Blocks new bookings in the 15- and 30-minute schedules straight away. Confirmed appointments are never cancelled automatically.</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* MAIN COLUMN */}
          <div style={sx('flex: 999 1 620px; min-width: 0; display: flex; flex-direction: column; gap: 20px')}>
            <section aria-label="Availability calendar" style={sx('background: var(--c-card); border: 1px solid var(--c-line); border-radius: 16px; overflow: hidden')}>
              <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--c-line2)')}>
                <div style={sx('display: flex; align-items: center; gap: 4px')}>
                  <button type="button" onClick={calPrev} aria-label="Previous" style={sx('width: 40px; height: 40px; border: 0; background: none; border-radius: 8px')}><Svg w={18} stroke="var(--c-ink)" d={ICON.left} /></button>
                  <button type="button" onClick={calNext} aria-label="Next" style={sx('width: 40px; height: 40px; border: 0; background: none; border-radius: 8px')}><Svg w={18} stroke="var(--c-ink)" d={ICON.right} /></button>
                  <h2 style={sx('margin: 0 0 0 6px; font-family: var(--c-serif); font-weight: 500; font-size: 22px; color: var(--c-ink)')}>{calTitle}</h2>
                </div>
                <div style={sx('display: flex; align-items: center; gap: 10px')}>
                  <span className="hide-sm" style={sx('font-size: 12.5px; color: var(--c-mut)')}>{ctx.durText} schedule</span>
                  <div role="group" aria-label="Calendar view" style={sx('display: flex; background: var(--c-seg); border-radius: 9px; padding: 3px')}>
                    {viewTabs.map((v) => <button type="button" key={v.id} onClick={v.pick} aria-pressed={v.active} style={segBtn(v)}>{v.label}</button>)}
                  </div>
                </div>
              </div>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 6px 16px; padding: 10px 18px; border-bottom: 1px solid var(--c-line2); font-size: 12px; color: var(--c-soft)')}>
                {legend.map((lg) => <span key={lg.label} style={sx('display: flex; align-items: center; gap: 6px')}><span style={{ ...sx('width: 8px; height: 8px; border-radius: 50%'), background: lg.c }} />{lg.label}</span>)}
                <span style={sx('display: flex; align-items: center; gap: 6px')}><span style={sx('width: 14px; height: 3px; border-radius: 2px; background: var(--c-pri)')} />Selected period</span>
              </div>
              <div style={sx('display: flex; flex-wrap: wrap')}>
                <div style={sx('flex: 999 1 480px; min-width: 0')}>
                  {isMonth && (
                    <div style={sx('display: grid; grid-template-columns: repeat(7, minmax(0, 1fr))')}>
                      {WD.map((w) => <span key={w} style={sx('font-size: 11.5px; font-weight: 600; color: var(--c-mut); padding: 8px 10px; border-bottom: 1px solid var(--c-line2)')}>{w}</span>)}
                      {cells.map((c) => (
                        <button type="button" key={c.iso} onClick={c.pick} aria-label={c.aria} aria-pressed={c.selected} style={{ ...sx('position: relative; min-height: 86px; border: 0; border-right: 1px solid var(--c-line3); border-bottom: 1px solid var(--c-line3); padding: 8px 8px 6px; text-align: left; display: flex; flex-direction: column; justify-content: space-between; gap: 4px; min-width: 0'), background: c.bg, boxShadow: c.ring }}>
                          <span style={{ ...sx('position: absolute; left: 0; right: 0; top: 0; height: 3px'), background: c.band }} />
                          <span style={sx('display: flex; align-items: center; justify-content: space-between; gap: 4px')}>
                            <span style={{ ...sx('font-size: 13.5px; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center'), fontWeight: c.fw, color: c.fg, background: c.todayBg }}>{c.day}</span>
                            <span style={{ ...sx('width: 8px; height: 8px; border-radius: 50%; flex: none'), background: c.dot }} />
                          </span>
                          <span style={sx('display: flex; flex-direction: column; gap: 1px; min-width: 0')}>
                            <span style={{ ...sx('font-size: 11px; font-weight: 600; color: var(--c-pritext)'), visibility: c.tagVis }}>{c.tag}</span>
                            <span style={{ ...sx('font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis'), color: c.cntFg }}>{c.cnt}<span className="hide-sm">{c.cntSuffix}</span></span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {!isMonth && (
                    <>
                      <div style={sx('overflow-x: auto')}>
                        <div style={sx('display: grid; grid-template-columns: repeat(7, minmax(84px, 1fr)); min-width: 600px')}>
                          {weekDays.map((wd) => (
                            <div key={wd.iso} style={{ ...sx('border-right: 1px solid var(--c-line3); display: flex; flex-direction: column; min-width: 0'), background: wd.bg }}>
                              <button type="button" onClick={wd.pick} style={{ ...sx('border: 0; border-bottom: 1px solid var(--c-line2); background: none; padding: 10px 8px; text-align: left; color: var(--c-ink)'), boxShadow: wd.ring }}>
                                <span style={sx('display: block; font-size: 11.5px; color: var(--c-mut); font-weight: 600')}>{wd.wd}</span>
                                <span style={sx('display: flex; align-items: center; gap: 6px')}><span style={sx('font-size: 18px; font-weight: 600')}>{wd.dnum}</span><span style={{ ...sx('width: 8px; height: 8px; border-radius: 50%'), background: wd.dot }} /></span>
                                <span style={sx('display: block; font-size: 11.5px; color: var(--c-soft)')}>{wd.sub}</span>
                              </button>
                              <div style={sx('display: flex; flex-direction: column; gap: 4px; padding: 8px 6px; max-height: 420px; overflow-y: auto')}>
                                {wd.chips.map((ch, i) => <span key={i} title={ch.title} style={{ ...sx('font-size: 11.5px; border-radius: 6px; padding: 4px 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis'), background: ch.bg, color: ch.fg, textDecoration: ch.td }}>{ch.label}</span>)}
                                {!wd.chips.length && <span style={sx('font-size: 12px; color: var(--c-mut); padding: 4px 2px')}>{wd.emptyText}</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div style={sx('display: flex; flex-wrap: wrap; gap: 12px; padding: 10px 18px; font-size: 12px; color: var(--c-soft); border-top: 1px solid var(--c-line2)')}>
                        <span style={sx('display: flex; align-items: center; gap: 6px')}><span style={sx('width: 14px; height: 10px; border-radius: 3px; background: var(--st-av-bg)')} />Open slot</span>
                        <span style={sx('display: flex; align-items: center; gap: 6px')}><span style={sx('width: 14px; height: 10px; border-radius: 3px; background: var(--c-pri)')} />Confirmed booking</span>
                        <span style={sx('display: flex; align-items: center; gap: 6px')}><span style={sx('width: 14px; height: 10px; border-radius: 3px; background: var(--c-held)')} />Held by other-duration booking</span>
                      </div>
                    </>
                  )}
                </div>
                {/* SELECTED DATE PANEL */}
                <aside aria-label="Selected date" style={sx('flex: 1 1 290px; min-width: 0; border-left: 1px solid var(--c-line2); border-top: 1px solid var(--c-line2); margin-top: -1px; padding: 18px; display: flex; flex-direction: column; gap: 14px; background: var(--c-sub)')}>
                  <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
                    <span style={sx('font-family: var(--c-serif); font-size: 19px; font-weight: 500')}>{dt.title}</span>
                    <span style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>
                      <span style={{ ...sx('font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 99px'), background: dt.stBg, color: dt.stFg }}>{dt.stLabel}</span>
                      {dt.hasTag && <span style={sx('font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 99px; background: var(--tq-infoS); color: var(--tq-infoT)')}>{dt.tag}</span>}
                      {dt.periodLabel && <span style={sx('font-size: 12px; padding: 3px 9px; border-radius: 99px; background: var(--st-none-bg); color: var(--c-soft)')}>{dt.periodLabel}</span>}
                    </span>
                  </div>
                  {dt.note && <p style={sx('margin: 0; font-size: 13px; color: var(--c-soft)')}>{dt.note}</p>}
                  {dt.isOpen && (
                    <>
                      <div style={sx('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 1px solid var(--c-line2); border-radius: 12px; background: var(--c-card)')}>
                        <div style={sx('padding: 10px 12px; display: flex; flex-direction: column')}><span style={sx('font-size: 20px; font-weight: 600')}>{dt.total}</span><span style={sx('font-size: 11.5px; color: var(--c-mut)')}>Total slots</span></div>
                        <div style={sx('padding: 10px 12px; display: flex; flex-direction: column; border-left: 1px solid var(--c-line2)')}><span style={sx('font-size: 20px; font-weight: 600; color: var(--c-pritext)')}>{dt.booked}</span><span style={sx('font-size: 11.5px; color: var(--c-mut)')}>Confirmed</span></div>
                        <div style={sx('padding: 10px 12px; display: flex; flex-direction: column; border-left: 1px solid var(--c-line2)')}><span style={sx('font-size: 20px; font-weight: 600; color: var(--st-av-c)')}>{dt.open}</span><span style={sx('font-size: 11.5px; color: var(--c-mut)')}>Bookable</span></div>
                      </div>
                      <div style={sx('display: flex; flex-direction: column; gap: 8px; font-size: 13px')}>
                        <div style={sx('display: flex; gap: 10px')}><span style={sx('width: 70px; flex: none; color: var(--c-mut)')}>Hours</span><span style={sx('display: flex; flex-direction: column')}>{dt.work.map((x) => <span key={x}>{x}</span>)}</span></div>
                        <div style={sx('display: flex; gap: 10px')}><span style={sx('width: 70px; flex: none; color: var(--c-mut)')}>Breaks</span><span style={sx('display: flex; flex-direction: column')}>{dt.breaks.map((x) => <span key={x}>{x}</span>)}</span></div>
                        <div style={sx('display: flex; gap: 10px')}><span style={sx('width: 70px; flex: none; color: var(--c-mut)')}>Buffer</span><span>{dt.buffer}</span></div>
                        {sd.blocked > 0 && <div style={sx('display: flex; gap: 10px')}><span style={sx('width: 70px; flex: none; color: var(--c-mut)')}>Held</span><span>{dt.blockedText}</span></div>}
                      </div>
                    </>
                  )}
                  {editing && (
                    <div style={sx('display: flex; flex-direction: column; gap: 14px; padding: 14px; background: var(--c-card); border: 1px solid var(--c-pline); border-radius: 12px')}>
                      <span style={sx('font-size: 13px; font-weight: 600; color: var(--tq-infoT)')}>{dt.editTitle}</span>
                      <HoursEditor ed={de} bufferLabel="Buffer" bufPad="0 9px" />
                      <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                        <button type="button" onClick={doneEdit} style={sx('border: 0; background: var(--c-pri); color: var(--c-onpri); border-radius: 8px; height: 36px; padding: 0 14px; font-weight: 600; font-size: 13px')}>Done</button>
                        {dt.canWeekApply && <button type="button" onClick={applyWeek} style={sx('border: 1px solid var(--c-line4); background: var(--c-card); border-radius: 8px; height: 36px; padding: 0 12px; font-size: 13px; font-weight: 500; color: var(--c-ink)')}>Use for this whole week</button>}
                      </div>
                    </div>
                  )}
                  {dt.bookings.length > 0 && (
                    <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
                      <span className="lbl">Confirmed bookings</span>
                      {dt.bookings.map((bk) => (
                        <div key={bk.id}>
                          <button type="button" onClick={() => onOpenBooking?.(bk.id)} aria-label={`Open ${bk.name}'s appointment at ${bk.time}`} style={{ ...sx('width: 100%; display: flex; align-items: center; gap: 10px; font-size: 13px; padding: 7px 10px; border-radius: 9px; border: 0; text-align: left; color: var(--c-ink)'), background: bk.bg }}>
                            <span style={sx('font-weight: 600; width: 70px; flex: none')}>{bk.time}</span>
                            <span style={sx('flex: 1; min-width: 0')}>{bk.name}<span style={sx('color: var(--c-mut)')}> · {bk.dur}</span></span>
                            <span style={sx('color: var(--c-soft)')}>{bk.price}</span>
                          </button>
                          {bk.kept && <span style={sx('display: block; font-size: 12px; color: var(--tq-warnT); padding: 4px 0 0 10px')}>Outside the current hours — kept as confirmed, not cancelled.</span>}
                          {bk.closedOffer && <span style={sx('display: block; font-size: 12px; color: var(--tq-warnT); padding: 4px 0 0 10px')}>Date closed — when you publish, this client is offered a reschedule or a full Wallet refund.</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={sx('display: flex; flex-direction: column; gap: 10px; margin-top: auto; padding-top: 14px; border-top: 1px solid var(--c-line2)')}>
                    {prim.map((ac) => <button type="button" key={ac.label} onClick={ac.run} style={sx('border: 0; border-radius: 10px; height: 44px; padding: 0 14px; font-size: 14px; font-weight: 600; background: var(--c-pri); color: var(--c-onpri)')}>{ac.label}</button>)}
                    {secd.length > 0 && (
                      <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
                        <span className="lbl">Other options</span>
                        <div style={sx('display: flex; flex-direction: column; border: 1px solid var(--c-line2); border-radius: 10px; background: var(--c-card); overflow: hidden')}>
                          {secd.map((ac) => <button type="button" key={ac.label} onClick={ac.run} style={sx('border: 0; border-bottom: 1px solid var(--c-line3); background: none; min-height: 42px; padding: 0 12px; text-align: left; font-size: 13.5px; font-weight: 500; color: var(--c-ink)')}>{ac.label}</button>)}
                        </div>
                      </div>
                    )}
                  </div>
                  {S.actMsg && <p role="status" style={sx('margin: 0; font-size: 12.5px; color: var(--tq-infoT)')}>{S.actMsg}</p>}
                </aside>
              </div>
            </section>

            {/* PREVIEW */}
            <section aria-label="Schedule preview" style={sx('background: var(--c-card); border: 1px solid var(--c-line); border-radius: 16px')}>
              <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--c-line2)')}>
                <div style={sx('display: flex; flex-direction: column')}>
                  <h2 style={sx('margin: 0; font-family: var(--c-serif); font-weight: 500; font-size: 20px; color: var(--c-ink)')}>Schedule preview</h2>
                  <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>{S.pmode === 'mine' ? 'Your internal view' : 'What clients see when booking'} · {k} min · from {fd(pStart)}</span>
                </div>
                <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                  <div role="group" aria-label="Preview mode" style={sx('display: flex; background: var(--c-seg); border-radius: 9px; padding: 3px')}>{pmodes.map((v) => <button type="button" key={v.id} onClick={v.pick} aria-pressed={v.active} style={segBtn(v)}>{v.label}</button>)}</div>
                  <div role="group" aria-label="Preview range" style={sx('display: flex; background: var(--c-seg); border-radius: 9px; padding: 3px')}>{pranges.map((v) => <button type="button" key={v.id} onClick={v.pick} aria-pressed={v.active} style={segBtn(v)}>{v.label}</button>)}</div>
                </div>
              </div>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 0; border-bottom: 1px solid var(--c-line2)')}>
                {metrics.map((mt) => (
                  <div key={mt.label} style={sx('flex: 1 1 120px; padding: 12px 18px; display: flex; align-items: baseline; gap: 8px; border-right: 1px solid var(--c-line3)')}>
                    <span style={{ ...sx('font-size: 22px; font-weight: 600'), color: mt.c }}>{mt.v}</span>
                    <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>{mt.label}</span>
                  </div>
                ))}
              </div>
              {S.pmode === 'mine' && S.prange === 7 && (
                <div style={sx('display: flex; flex-direction: column')}>
                  {prevRows.map((pr) => (
                    <div key={pr.iso} style={sx('display: flex; flex-wrap: wrap; gap: 8px 16px; padding: 12px 18px; border-bottom: 1px solid var(--c-line3); align-items: flex-start')}>
                      <button type="button" onClick={pr.pick} style={sx('width: 130px; flex: none; border: 0; background: none; padding: 0; text-align: left; display: flex; flex-direction: column; min-height: 40px; color: var(--c-ink)')}>
                        <span style={sx('font-weight: 600')}>{pr.label}</span>
                        <span style={sx('display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--c-soft)')}><span style={{ ...sx('width: 7px; height: 7px; border-radius: 50%'), background: pr.dot }} />{pr.stLabel}</span>
                      </button>
                      <div style={sx('flex: 1 1 300px; min-width: 0; display: flex; flex-wrap: wrap; gap: 5px')}>
                        {pr.chips.map((ch, i) => <span key={i} title={ch.title} style={{ ...sx('font-size: 12px; border-radius: 6px; padding: 3px 7px'), background: ch.bg, color: ch.fg, textDecoration: ch.td }}>{ch.label}</span>)}
                        {!pr.chips.length && <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>{pr.emptyText}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {S.pmode === 'mine' && S.prange === 30 && (
                <div className="asc-tiles" style={sx('padding: 16px 18px; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px')}>
                  {prevTiles.map((pt) => (
                    <button type="button" key={pt.iso} onClick={pt.pick} aria-label={pt.aria} style={{ ...sx('border: 1px solid var(--c-line2); border-radius: 10px; padding: 8px; text-align: left; display: flex; flex-direction: column; gap: 2px; min-height: 64px; min-width: 0; color: var(--c-ink)'), background: pt.bg }}>
                      <span style={sx('display: flex; justify-content: space-between; align-items: center')}><span style={sx('font-size: 11px; color: var(--c-mut)')}>{pt.wd}</span><span style={{ ...sx('width: 7px; height: 7px; border-radius: 50%'), background: pt.dot }} /></span>
                      <span style={sx('font-weight: 600')}>{pt.dlabel}</span>
                      <span style={sx('font-size: 11.5px; color: var(--c-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis')}>{pt.sub}</span>
                    </button>
                  ))}
                </div>
              )}
              {S.pmode === 'user' && (
                <div style={sx('display: flex; flex-wrap: wrap; gap: 28px; padding: 22px 18px; align-items: flex-start; justify-content: center; background: var(--c-userbg); border-radius: 0 0 16px 16px')}>
                  <div style={sx('width: 360px; max-width: 100%; background: var(--c-card); border-radius: 32px; border: 8px solid var(--c-frame); overflow: hidden; box-shadow: 0 18px 40px rgba(30,27,46,.18); display: flex; flex-direction: column')}>
                    <div style={sx('padding: 16px 18px 12px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid var(--c-line3)')}>
                      <Svg w={18} stroke="var(--c-ink)" d={ICON.left} />
                      <span style={sx('font-weight: 600; font-size: 15px')}>Book a consultation</span>
                    </div>
                    <div style={sx('padding: 14px 18px; display: flex; align-items: center; gap: 12px')}>
                      <div style={sx('width: 48px; height: 48px; border-radius: 50%; background: var(--c-avgrad); color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 600')}>{ME.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
                      <div style={sx('display: flex; flex-direction: column')}>
                        <span style={sx('font-weight: 600')}>{ME.name}</span>
                        <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>Voice consultation</span>
                      </div>
                    </div>
                    <div style={sx('padding: 0 18px 12px; display: flex; gap: 8px')}>
                      {appDurs.map((d) => (
                        <button type="button" key={d.kk} onClick={d.pick} style={{ ...sx('flex: 1; border-radius: 12px; padding: 8px 10px; text-align: left; display: flex; flex-direction: column; color: var(--c-ink)'), border: `1.5px solid ${d.bd}`, background: d.bg }}>
                          <span style={sx('font-size: 13px; font-weight: 600')}>{d.label}</span>
                          <span style={sx('font-size: 12.5px; color: var(--c-soft)')}>{d.price}</span>
                        </button>
                      ))}
                    </div>
                    <div style={sx('padding: 4px 18px 6px; display: flex; justify-content: space-between; align-items: baseline')}>
                      <span style={sx('font-weight: 600')}>Choose a date</span>
                      <span style={sx('font-size: 12px; color: var(--c-mut)')}>{MONL[mi(pStart)]} {yr(pStart)}</span>
                    </div>
                    <div style={sx('padding: 4px 14px 10px; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px')}>
                      {appDates.map((a) => (
                        <button type="button" key={a.iso} onClick={a.pick} disabled={a.disabled} style={{ ...sx('border-radius: 10px; padding: 6px 0; display: flex; flex-direction: column; align-items: center; gap: 0'), border: `1px solid ${a.bd}`, background: a.bg, color: a.fg, opacity: a.op }}>
                          <span style={sx('font-size: 10px')}>{a.wd}</span>
                          <span style={sx('font-size: 15px; font-weight: 600')}>{a.dnum}</span>
                          <span style={sx('font-size: 9.5px')}>{a.sub}</span>
                        </button>
                      ))}
                    </div>
                    <div style={sx('padding: 6px 18px 12px; display: flex; flex-direction: column; gap: 10px; min-height: 200px')}>
                      <span style={sx('font-weight: 600')}>{ad ? `Available times · ${WD[dow(aDate)]}, ${fd(aDate)}` : 'No dates available in this range'}</span>
                      {groups.map((g) => (
                        <div key={g.label} style={sx('display: flex; flex-direction: column; gap: 6px')}>
                          <span style={sx('font-size: 12px; color: var(--c-mut)')}>{g.label}</span>
                          <div style={sx('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px')}>
                            {g.slots.map((sl) => <button type="button" key={sl.t} onClick={sl.pick} style={{ ...sx('border-radius: 9px; height: 36px; font-size: 13px; font-weight: 500'), border: `1px solid ${sl.bd}`, background: sl.bg, color: sl.fg }}>{sl.label}</button>)}
                          </div>
                        </div>
                      ))}
                      {!!ad && groups.length === 0 && <span style={sx('font-size: 13px; color: var(--c-mut)')}>No times available on this date.</span>}
                    </div>
                    <div style={sx('padding: 12px 18px 18px; border-top: 1px solid var(--c-line3)')}>
                      <button type="button" disabled={!hasSlot} style={{ ...sx('width: 100%; height: 48px; border: 0; border-radius: 12px; font-weight: 600; font-size: 15px'), background: hasSlot ? 'var(--c-pri)' : 'var(--c-line)', color: hasSlot ? 'var(--c-onpri)' : 'var(--c-mut)' }}>{hasSlot ? `Continue · ${t12(S.appSlot)} · ₹${dk.price}` : 'Select a time'}</button>
                    </div>
                  </div>
                  <div style={sx('flex: 1 1 260px; max-width: 380px; display: flex; flex-direction: column; gap: 14px; font-size: 13px; color: var(--c-soft)')}>
                    <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
                      <span style={sx('font-weight: 600; color: var(--c-ink); font-size: 14px')}>What clients see</span>
                      <span>Bookable dates and times for the selected duration, and its price. Fully booked or closed dates are greyed out.</span>
                    </div>
                    <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
                      <span style={sx('font-weight: 600; color: var(--c-ink); font-size: 14px')}>What stays private</span>
                      <span>Buffers, breaks, draft status, reasons for time off and other clients' bookings.</span>
                    </div>
                    <div style={sx('padding: 10px 12px; border-radius: 10px; background: var(--c-card); border: 1px solid var(--c-line)')}>{appNote}</div>
                  </div>
                </div>
              )}
            </section>

            {/* MY SCHEDULES */}
            <section id="my-schedules" aria-label="My schedules" style={sx('background: var(--c-card); border: 1px solid var(--c-line); border-radius: 16px; scroll-margin-top: 90px')}>
              <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px 0')}>
                <h2 style={sx('margin: 0; font-family: var(--c-serif); font-weight: 500; font-size: 20px; color: var(--c-ink)')}>My schedules</h2>
                <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>Both durations · saved versions only</span>
              </div>
              <div role="tablist" aria-label="Schedule status" style={sx('display: flex; gap: 4px; padding: 10px 18px 0; border-bottom: 1px solid var(--c-line2)')}>
                {recTabs.map((rt) => (
                  <button type="button" key={rt.id} role="tab" aria-selected={rt.active} onClick={rt.pick} style={{ ...sx('border: 0; background: none; padding: 10px 12px; min-height: 44px; font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 8px; margin-bottom: -1px'), color: rt.fg, borderBottom: `2px solid ${rt.line}` }}>
                    {rt.label}<span style={{ ...sx('font-size: 12px; min-width: 20px; height: 20px; padding: 0 6px; box-sizing: border-box; border-radius: 99px; display: flex; align-items: center; justify-content: center'), background: rt.cBg, color: rt.cFg }}>{rt.count}</span>
                  </button>
                ))}
              </div>
              <div style={sx('display: flex; flex-direction: column')}>
                {recRows.map((rr) => (
                  <div key={rr.key} style={sx('display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; padding: 14px 18px; border-bottom: 1px solid var(--c-line3)')}>
                    <span style={sx('font-size: 12px; font-weight: 700; padding: 4px 9px; border-radius: 8px; background: var(--c-ptint2); color: var(--c-pritext); flex: none')}>{rr.dur}</span>
                    <div style={sx('flex: 1 1 220px; min-width: 0; display: flex; flex-direction: column')}>
                      <span style={sx('font-weight: 600')}>{rr.range} <span style={sx('font-weight: 400; color: var(--c-mut)')}>· {rr.ver}</span></span>
                      <span style={sx('font-size: 12.5px; color: var(--c-soft)')}>{rr.note}</span>
                    </div>
                    <span style={sx('font-size: 12.5px; color: var(--c-mut); flex: none')}>Updated {rr.updated}</span>
                    <span style={{ ...sx('font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 99px; flex: none'), background: rr.stBg, color: rr.stFg }}>{rr.st}</span>
                    <button type="button" onClick={rr.open} style={sx('border: 1px solid var(--c-line4); background: var(--c-card); border-radius: 9px; height: 36px; padding: 0 12px; font-size: 13px; font-weight: 500; flex: none; color: var(--c-ink)')}>{rr.action}</button>
                  </div>
                ))}
                {!recRows.length && <p style={sx('margin: 0; padding: 22px 18px; color: var(--c-mut)')}>{S.tab === 'drafts' ? 'No drafts. Use “Save as draft” to keep work in progress.' : S.tab === 'scheduled' ? 'Nothing scheduled.' : 'Nothing published yet.'}</p>}
              </div>
              <div style={sx('padding: 14px 18px 16px; display: flex; flex-direction: column; gap: 6px; background: var(--c-sub); border-radius: 0 0 16px 16px')}>
                <span className="lbl">Recent activity</span>
                {S.activity.map((av, i) => <div key={i} style={sx('display: flex; gap: 12px; font-size: 13px')}><span style={sx('width: 120px; flex: none; color: var(--c-mut)')}>{av.when}</span><span>{av.text}</span></div>)}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* ACTION BAR */}
      <div className="asc-bar" style={sx('position: sticky; z-index: 5; background: var(--c-bar); border-top: 1px solid var(--c-line4); box-shadow: 0 -6px 20px rgba(33,28,24,.06)')}>
        {issues.length > 0 && (
          <div role="alert" style={sx('padding: 12px 20px 0; box-sizing: border-box')}>
            <div style={sx('border: 1px solid var(--c-issueln); background: var(--c-issuebg); border-radius: 12px; padding: 12px 14px; display: flex; gap: 12px; align-items: flex-start')}>
              <div style={sx('flex: 1; display: flex; flex-direction: column; gap: 6px')}>
                <span style={sx('font-weight: 600')}>{nErr ? `Fix ${nErr} issue${nErr > 1 ? 's' : ''} before publishing` : 'Notes on this schedule'}</span>
                {issues.map((is, i) => <Issue key={i} is={is} />)}
              </div>
              <button type="button" onClick={() => set({ issues: null })} aria-label="Dismiss" style={sx('width: 32px; height: 32px; border: 0; background: none; flex: none')}><Svg w={14} stroke="var(--c-mut)" d={ICON.x} /></button>
            </div>
          </div>
        )}
        {S.toast && (
          <div role="status" style={sx('padding: 12px 20px 0; box-sizing: border-box')}>
            <div style={sx('display: flex; align-items: center; gap: 10px; background: var(--c-toast); color: #FFFFFF; border-radius: 12px; padding: 10px 14px; font-size: 13.5px')}>
              <Svg stroke="var(--c-toastic)" sw="2.4" d={ICON.check} />
              <span style={sx('flex: 1')}>{S.toast}</span>
              <button type="button" onClick={() => set({ toast: null })} aria-label="Dismiss" style={sx('width: 28px; height: 28px; border: 0; background: none; color: #FFFFFF; flex: none')}>×</button>
            </div>
          </div>
        )}
        <div style={sx('padding: 12px 20px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px')}>
          <div style={sx('display: flex; flex-direction: column; min-width: 0')}>
            <span style={sx('font-weight: 600; font-size: 13.5px')}>{ctx.durText} appointments · {ctx.range}</span>
            <span style={sx('font-size: 12.5px; color: var(--c-mut)')}>{ctx.barNote}</span>
          </div>
          <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
            <button type="button" onClick={cancel} style={sx('border: 0; background: none; height: 44px; padding: 0 14px; font-weight: 500; color: var(--c-soft)')}>Cancel</button>
            <button type="button" onClick={saveDraft} style={sx('border: 1px solid var(--c-line5); background: var(--c-card); border-radius: 10px; height: 44px; padding: 0 16px; font-weight: 600; color: var(--c-ink)')}>Save as draft</button>
            <button type="button" onClick={openSchedule} style={sx('border: 1px solid var(--c-line5); background: var(--c-card); border-radius: 10px; height: 44px; padding: 0 16px; font-weight: 600; color: var(--c-ink)')}>Schedule publication</button>
            <button type="button" onClick={publishNow} style={sx('border: 0; background: var(--c-pri); color: var(--c-onpri); border-radius: 10px; height: 44px; padding: 0 20px; font-weight: 600')}>Publish now</button>
          </div>
        </div>
      </div>

      {S.modal === 'schedule' && <ScheduleModal v={{ ctx, schedDate: S.schedDate, schedTime: S.schedTime, setSchedDate: (e) => set({ schedDate: e.target.value }), setSchedTime: (e) => set({ schedTime: e.target.value }), modalIssues: mapIs(S.modalIssues), closeModal: () => set({ modal: null, modalIssues: [] }), confirmSchedule }} />}
      {S.modal === 'confirm' && <ConfirmModal v={{ ctx, closeCount, modalIssues: mapIs(S.modalIssues), closeModal: () => set({ modal: null, modalIssues: [] }), confirmPublish: () => commit('publish') }} />}
      {pkv && <PeriodPicker pk={pkv} wdShort={WD} />}
      {dmv && <DeleteModal dm={dmv} />}
    </div>
  );
}
