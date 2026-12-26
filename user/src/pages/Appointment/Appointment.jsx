import React, { Component, Fragment } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import AppointmentSession from "./AppointmentSession";
import { apptHelpers } from "./appointmentData";
import { focusKeys } from "../../components/FocusRow/focusRow";
import { getProfiles, subscribeProfiles, placeText, addProfileFromDetails, CITIES } from "../../data/savedProfiles";
import { loadAppts, saveAppts } from "../../data/apptStore";
import WalletPay, { holdChoices, takeChoices } from "../../components/WalletPay/WalletPay";
import { docFileErr } from "../Kundli/kundliData";
import { limitText, usedText } from "../../data/uploadLimits";
import { useBlocked } from "../../data/blockStore";
import "./Appointment.css";
import { useGoBack } from "../../components/BackButton/BackButton";

const blankMember = () => ({ name: '', dob: '', tob: '', tobUnknown: false, pob: '', horo: '', horoBytes: 0, profileId: '', save: false, purpose: '', notes: '' });
const PURPOSES = ['Career', 'Marriage & relationships', 'Finance', 'Health', 'Education', 'Family', 'Other'];
// A booking can save the typed birth details only when they are complete (any place text is accepted).
const canSaveDetails = (f) => !f.profileId && !!(f.name.trim() && f.dob && (f.tob || f.tobUnknown) && f.pob.trim());

// Booking steps: Back from a finished booking skips these.
const FLOW = ['sub', 'b1', 'b2', 'bd', 'b3'];

class Appointment extends Component {
  constructor(props) {
    super(props);
    const T = this.todayIso();
    this._refunded = {};
    this._seedMin = this.nowMin(); // the sample "ready to join" call is set relative to when the screen opened
    this.state = {
      screen: props.initialScreen || 'history', view: 'list', mode: 'month', anchor: T, calDate: null, filter: 'all', expanded: {},
      astroId: null, dur: null, winIdx: 0, bDate: null, bTime: null, bTimes: [], lastBatch: [],
      join: null, rate: null, rsMode: null, pastShown: focusKeys().length ? 999 : 5,
      newId: null, error: '', dlg: null, reason: '', rsId: null, preview: null, toast: '', forms: [blankMember()], moreP: {}, openP: {}, tried: false, pickAstro: false, q: '', sortBy: 'rec',
      ...(takeChoices('appt') || {}), // the booking left open while recharging the Wallet
      ...loadAppts() // newAppts and overrides
    };
  }

  componentDidMount() {
    const from = this.props.astroId; // from an astrologer's profile: open on this astrologer's date and time
    if (this.state.screen === 'sub' && this.isSub(this.state.astroId)) this.enterB2(this.state.astroId);
    else if (from && this.state.screen === 'b1' && !this.state.astroId && this.isSub(from) && !this.isBlk(from) && this.astroBase().some((x) => x.id === from)) this.enterB2(from);
    this._unsubProfiles = subscribeProfiles(() => this.forceUpdate()); }

  // Every screen change is a step in the browser history, so Back (app or browser) retraces the screens.
  // After a paid booking (success), Back skips the finished booking steps and returns to where booking began.
  componentDidUpdate(prevProps, prevState) {
    if (prevState.newAppts !== this.state.newAppts || prevState.overrides !== this.state.overrides) saveAppts(this.state.newAppts, this.state.overrides);
    const p = this.props;
    if (p.subs !== prevProps.subs && this.state.screen === 'sub' && this.isSub(this.state.astroId)) { this.enterB2(this.state.astroId); return; }
    if (p.histKey !== prevProps.histKey) {
      const target = p.step || p.initialScreen || 'history';
      if (prevState.screen === 'success' && FLOW.includes(target) && typeof p.base === 'number') {
        const idx = (window.history.state || {}).idx;
        if (typeof idx === 'number' && p.base < idx) { window.history.go(p.base - idx); return; }
      }
      if (target !== this.state.screen) {
        this._fromHist = true;
        this.setState(target === 'history' ? { screen: target, rsId: null, rsMode: null, error: '' } : { screen: target, error: '' });
      }
      return;
    }
    if (prevState.screen !== this.state.screen) {
      if (this._fromHist) { this._fromHist = false; return; }
      const s = this.state.screen;
      const idx = (window.history.state || {}).idx || 0;
      let base = p.base;
      if (!FLOW.includes(prevState.screen)) base = idx;
      else if (typeof base !== 'number') base = idx - 1;
      if (p.onStep) p.onStep(s, { replace: s === 'success', base: FLOW.includes(s) || s === 'success' ? base : undefined });
    }
  }
  componentWillUnmount() { if (this._unsubProfiles) this._unsubProfiles(); }

  /* Layout preview only (off by default, toggled in Tweaks): fills the completed-details areas so the layout can be reviewed. */
  previewFill(list) {
    if (!this.props.previewData) return list;
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#F6F0DF"/><text x="160" y="105" font-size="16" text-anchor="middle" fill="#12303F" font-family="sans-serif">Layout preview image</text></svg>';
    const img = { name: 'Layout-preview.svg', type: 'Image', url: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) };
    const pdf = { name: 'Layout-preview.pdf', type: 'PDF document', url: null };
    let n = 0;
    return list.map((a) => { if (a.status !== 'completed') return a; n++; return Object.assign({}, a, { notes: '[Layout preview] Astrologer notes appear here.', remedies: '[Layout preview] Remedies and guidance appear here.', attach: n === 1 ? [img, pdf] : [] }); });
  }
  allAppts() {
    const ov = this.state.overrides;
    return this.previewFill(this.baseAppts().concat(this.state.newAppts)).map((a) => ov[a.id] ? Object.assign({}, a, ov[a.id]) : a);
  }

  /* ---------- availability (prototype-generated) ---------- */
  bookedKeys() {
    const k = {}; this.allAppts().forEach((a) => { if (a.status === 'booked') k[a.astro + a.dateIso + a.time] = true; });
    return k;
  }
  slotsFor(astro, iso, dur, keys) {
    const T = this.todayIso(); const off = this.diff(iso, T);
    if (off < 0 || off > 90 || off < astro.leave) return [];
    if (astro.days.indexOf(this.parse(iso).getDay()) < 0) return [];
    const out = []; const now = this.nowMin();
    for (let t = astro.start; t + dur <= astro.end; t += dur) {
      if (off === 0 && t <= now + 30) continue;
      const taken = this.hash(astro.id + iso + t) % 100 < 32 || !!keys[astro.id + iso + t];
      out.push({ t: t, taken: taken });
    }
    return out;
  }
  firstAvail(astro) {
    const T = this.todayIso(); const keys = this.bookedKeys();
    for (let off = 0; off <= 90; off++) {
      const iso = this.add(T, off);
      for (let i = 0; i < astro.durations.length; i++) {
        if (this.slotsFor(astro, iso, astro.durations[i].min, keys).some((s) => !s.taken)) return iso;
      }
    }
    return null;
  }

  /* ---------- actions ---------- */
  // One member form per selected slot (never fewer than one).
  formsFor(st, n) { return Array.from({ length: Math.max(1, n) }, (_, i) => st.forms[i] || blankMember()); }
  // Open slots across the astrologer's published booking window (shortest duration), excluding booked and unavailable ones.
  totalSlots(a, keys) {
    const T = this.todayIso(); let n = 0; const d0 = a.durations[0].min;
    for (let off = a.leave; off <= 90; off++) n += this.slotsFor(a, this.add(T, off), d0, keys).filter((x) => !x.taken).length;
    return n;
  }
  // An appointment the astrologer cancelled, where the user has not yet chosen a refund or a new time.
  awaiting(a) { return a.status === 'cancelled' && !!a.cancel && a.cancel.by === 'Astrologer' && !a.choice; }
  // Saved bookings stay after their day has passed, so an earlier date counts as past.
  isAhead(a) { return a.status === 'booked' && this.diff(a.dateIso, this.todayIso()) >= 0; }
  isUpcoming(a) { return this.isAhead(a) || this.awaiting(a); }
  // Primary statuses only. Rescheduled and Refund are secondary attributes shown as notes and extra filters.
  matches(a, f) {
    if (f === 'all') return true;
    if (f === 'upcoming') return this.isAhead(a);
    if (f === 'review') return a.status === 'booked' && !!a.underReview;
    if (f === 'completed') return a.status === 'completed';
    if (f === 'cancelled') return a.status === 'cancelled';
    if (f === 'noshow') return a.status === 'noshow';
    if (f === 'rescheduled') return a.resched.length > 0 || !!a.replacesId || a.choice === 'reschedule';
    if (f === 'refund') return !!a.refund;
    return true;
  }
  // Calendar colour: blue booked, green completed, red cancelled / missed, purple rescheduled, amber under review.
  colorKey(a) {
    if (a.status === 'completed') return 'done';
    if (a.status === 'cancelled' || a.status === 'noshow') return 'cancel';
    if (a.underReview) return 'review';
    return a.resched.length > 0 || !!a.replacesId ? 'resched' : 'booked';
  }
  primaryStatus(a) {
    if (a.status === 'booked') return a.underReview ? { label: 'Under Review', cls: 'badge b-review' } : { label: 'Confirmed', cls: 'badge b-booked' };
    if (a.status === 'completed') return { label: 'Completed', cls: 'badge b-done' };
    if (a.status === 'noshow') return { label: 'Missed / No-show', cls: 'badge b-miss' };
    return { label: 'Cancelled', cls: 'badge b-cancel' };
  }
  // The refund outcome exactly as recorded. A missing record is shown as missing, never assumed.
  refundLabel(a) {
    const r = a.refund; if (!r) return 'Refund information not recorded';
    return { Refunded: 'Refunded', Initiated: 'Refund processing', Processing: 'Refund processing', Available: 'Refund available', Pending: 'Refund to be confirmed', None: 'No refund' }[r.status] || r.status;
  }
  noteFor(a, byId) {
    const last = a.resched.length ? a.resched[a.resched.length - 1] : null;
    if (a.status === 'booked') return a.replacesId ? 'Replaces ' + a.replacesId + ' · No extra charge' : last ? 'Rescheduled by ' + last.by : '';
    if (a.status === 'completed') return a.replacesId ? 'Replaces ' + a.replacesId : last ? 'Previously rescheduled' : '';
    if (a.status === 'noshow') return 'Astrologer no-show · ' + this.refundLabel(a);
    const by = a.cancel && a.cancel.by ? 'Cancelled by ' + a.cancel.by : 'Cancelled';
    if (a.choice === 'reschedule' && a.replacedBy) { const n = byId[a.replacedBy]; return by + ' · Rescheduled to ' + a.replacedBy + (n ? ' on ' + this.fDate(n.dateIso) + ', ' + this.fTime(n.time) : ''); }
    if (this.awaiting(a)) return by + ' · Refund or reschedule: your choice';
    return by + ' · ' + this.refundLabel(a);
  }
  // Voice call joining: 5 minutes before the start until the 5-minute grace period ends (D-42).
  joinState(a, T) {
    if (a.status !== 'booked') return null;
    const off = this.diff(a.dateIso, T); const now = this.nowMin();
    const from = this.fTime(a.time - 5);
    if (off > 0) return { open: false, text: 'Voice call connects at ' + this.fTime(a.time) + '. You can join from ' + from + '.' };
    if (off < 0 || now > a.time + 5) return { open: false, text: 'The join window has closed.' };
    if (now < a.time - 5) return { open: false, text: 'Voice call connects at ' + this.fTime(a.time) + '. Joining opens at ' + from + '.' };
    return { open: true, text: 'Your voice call is ready. Join now.' };
  }
  firstSlotT(astro, iso, dur) {
    if (!iso) return null;
    const s = this.slotsFor(astro, iso, dur, this.bookedKeys()).find((x) => !x.taken);
    return s ? s.t : null;
  }
  isSub(id) { return this.props.subs.includes(Number(String(id).slice(1))); } // the same plans as My Plans
  isBlk(id) { return this.props.blocked.includes(Number(String(id).slice(1))); } // blocked: no new booking; booked appointments go on (D-53)
  enterB2(id) {
    const astro = this.astroBase().find((x) => x.id === id);
    this.setState({ pickAstro: false, screen: 'b1', rsId: null, astroId: id, dur: astro.durations[0].min, winIdx: 0, bDate: this.firstAvail(astro), bTime: null, bTimes: [], error: '' });
  }

  renderVals() {
    const st = this.state; const T = this.todayIso(); const set = (o) => this.setState(o);
    const all = this.allAppts(); const astros = this.astroBase();
    const astroOf = (id) => astros.find((x) => x.id === id);
    const filtered = all.filter((a) => this.matches(a, st.filter));
    const key = (a) => a.dateIso + String(a.time).padStart(5, '0');
    const sc = st.screen;
    if (sc === 'b1' || sc === 'history') this._paying = false;

    /* ===== HISTORY ===== */
    const fl = [['all', 'All'], ['upcoming', 'Upcoming'], ['completed', 'Completed'], ['cancelled', 'Cancelled'], ['noshow', 'Missed / No-show'], ['review', 'Under Review']];
    const fl2 = [['rescheduled', 'Rescheduled'], ['refund', 'Refund']];
    const mkF = (f) => ({ key: f[0], label: f[1], count: all.filter((a) => this.matches(a, f[0])).length, on: st.filter === f[0], pick: () => set({ filter: f[0], pastShown: 5 }) });
    const filters = fl.map(mkF); const filters2 = fl2.map(mkF);
    const mode = st.mode; const anchor = st.anchor;
    const modes = [['month', 'Month'], ['week', 'Week'], ['day', 'Day']].map((m) => ({
      label: m[1], on: mode === m[0],
      pick: () => { const na = m[0] === 'day' ? (st.calDate || anchor) : anchor; set({ mode: m[0], anchor: na, calDate: m[0] === 'day' ? na : st.calDate }); }
    }));
    const nav = (dir) => {
      let a = anchor;
      if (mode === 'month') { const d = this.parse(anchor); d.setDate(1); d.setMonth(d.getMonth() + dir); a = this.iso(d); }
      else if (mode === 'week') { a = this.add(anchor, 7 * dir); } else { a = this.add(anchor, dir); }
      set({ anchor: a, calDate: mode === 'day' ? a : null });
    };
    const ad = this.parse(anchor);
    let pStart, pEnd, periodLabel;
    if (mode === 'month') { pStart = this.iso(new Date(ad.getFullYear(), ad.getMonth(), 1)); pEnd = this.iso(new Date(ad.getFullYear(), ad.getMonth() + 1, 0)); periodLabel = this.monFull()[ad.getMonth()] + ' ' + ad.getFullYear(); }
    else if (mode === 'week') { pStart = this.add(anchor, -ad.getDay()); pEnd = this.add(pStart, 6); periodLabel = this.fShort(pStart) + ' – ' + this.fShort(pEnd) + ' ' + this.parse(pEnd).getFullYear(); }
    else { pStart = anchor; pEnd = anchor; periodLabel = this.fLong(anchor); }
    const inPeriod = filtered.filter((a) => a.dateIso >= pStart && a.dateIso <= pEnd).length;
    const countLabel = inPeriod + ' appointment' + (inPeriod === 1 ? '' : 's') + ' this ' + mode;

    const byDate = {}; filtered.forEach((a) => { (byDate[a.dateIso] = byDate[a.dateIso] || []).push(a); });
    const agDate = mode === 'day' && st.view === 'cal' ? anchor : st.calDate;

    const monthCells = [];
    if (mode === 'month') {
      const first = new Date(ad.getFullYear(), ad.getMonth(), 1); const sd = first.getDay();
      const dim = new Date(ad.getFullYear(), ad.getMonth() + 1, 0).getDate(); const weeks = Math.ceil((sd + dim) / 7);
      const gs = this.add(this.iso(first), -sd);
      for (let i = 0; i < weeks * 7; i++) {
        const iso = this.add(gs, i); const d = this.parse(iso); const list = byDate[iso] || []; const out = d.getMonth() !== ad.getMonth();
        monthCells.push({
          num: d.getDate(), count: list.length, hasAppt: list.length > 0, dots: list.slice().sort((x, y) => x.time - y.time).map((a) => this.colorKey(a) + (((this.joinState(a, T) || {}).open) ? ' joinring' : '')),
          sel: agDate === iso,
          cls: 'mc' + (out ? ' out' : '') + (iso === T ? ' today' : '') + (agDate === iso ? ' sel' : ''),
          aria: this.fLong(iso) + ', ' + (list.length ? list.map((a) => this.primaryStatus(a).label).join(', ') : 'no appointments'),
          pick: () => set(out ? { calDate: iso, anchor: iso } : { calDate: iso })
        });
      }
    }
    const weekRows = [];
    if (mode === 'week') {
      for (let i = 0; i < 7; i++) {
        const iso = this.add(pStart, i); const list = (byDate[iso] || []).slice().sort((x, y) => x.time - y.time);
        weekRows.push({
          dow: this.dow()[this.parse(iso).getDay()], date: this.fShort(iso), sel: agDate === iso,
          cls: 'wr' + (list.length ? ' has' : '') + (iso === T ? ' today' : '') + (agDate === iso ? ' sel' : ''),
          none: list.length === 0,
          chips: list.map((a) => ({ label: this.fTime(a.time) + ' · ' + astroOf(a.astro).name.split(' ').slice(-1)[0] + ' · ' + this.primaryStatus(a).label + (((this.joinState(a, T) || {}).open) ? ' · Join now' : ''), cls: 'wchip sd-' + this.colorKey(a) })),
          aria: this.fLong(iso) + ', ' + list.length + ' appointment' + (list.length === 1 ? '' : 's'),
          pick: () => set({ calDate: iso })
        });
      }
    }

    const byId = {}; all.forEach((x) => { byId[x.id] = x; });
    const ratings = this.props.ratings || {};
    const startResched = (a) => { const as = astroOf(a.astro); set({ screen: 'b2', rsId: a.id, rsMode: 'user', astroId: a.astro, dur: a.dur, winIdx: 0, bDate: this.firstAvail(as), bTime: this.firstSlotT(as, this.firstAvail(as), a.dur), error: '' }); };
    // After an astrologer cancellation the user alone picks a new time: same astrologer, within the next 7 days.
    const startAstroResched = (a) => {
      const as = astroOf(a.astro); const k = this.bookedKeys(); let d0 = null;
      for (let i = 0; i < 7 && !d0; i++) { const iso = this.add(T, i); if (this.slotsFor(as, iso, a.dur, k).some((x) => !x.taken)) d0 = iso; }
      set({ screen: 'b2', rsId: a.id, rsMode: 'astro', astroId: a.astro, dur: a.dur, winIdx: 0, bDate: d0, bTime: this.firstSlotT(as, d0, a.dur), error: '' });
    };
    const startBook = (id) => { if (this.isSub(id)) { this.enterB2(id); } else { set({ screen: 'sub', astroId: id }); } };
    const cardFor = (a) => {
      const as = astroOf(a.astro); const off = this.diff(a.dateIso, T); const exp = !!st.expanded[a.id];
      const booked = a.status === 'booked'; const upcoming = booked && off >= 0; const awaiting = this.awaiting(a);
      const rel = (upcoming || awaiting) ? (off <= 0 ? 'Today' : off === 1 ? 'Tomorrow' : 'In ' + off + ' days') : '';
      const R = a.resched; const last = R.length ? R[R.length - 1] : null;
      const isCancel = a.status === 'cancelled' || a.status === 'noshow';
      const js = booked ? this.joinState(a, T) : null;
      const stars = a.rating || (a.actId ? ratings[a.actId] : 0) || 0; const rated = stars > 0;
      const pv = st.preview && st.preview.id === a.id ? a.attach[st.preview.idx] : null;
      const cn = a.cancel; const rf = a.refund;
      const rep = a.replacedBy ? byId[a.replacedBy] : null; const orig = a.replacesId ? byId[a.replacesId] : null;
      return {
        focus: [a.actId ? 'act-' + a.actId : '', 't-' + a.dateIso + '-' + a.time, a.id].filter(Boolean).join(' '),
        id: a.id, appId: as.appId, name: as.name, spec: as.spec, status: this.primaryStatus(a), note: this.noteFor(a, byId),
        when: this.fDate(a.dateIso) + ' · ' + this.fTime(a.time), whenLabel: isCancel ? 'Original date & time' : 'Date & time',
        dur: a.dur + ' min', amount: this.money(a.amount), paidText: a.noCharge ? 'No extra charge' : 'Paid ' + this.money(a.amount),
        cls: 'acard sd-' + this.colorKey(a) + (upcoming ? ' up' : '') + (awaiting ? ' await' : '') + (st.newId === a.id ? ' new' : ''),
        showResched: R.length > 0,
        reschedLine: last ? 'Rescheduled by ' + last.by + (last.from ? ' · was ' + this.fDate(last.from) + ', ' + this.fTime(last.fromTime) : '') : '',
        reschedHist: R.map((r, i) => ({ by: r.by, prev: r.from ? this.fDate(r.from) + ', ' + this.fTime(r.fromTime) : 'Not recorded', next: i + 1 < R.length && R[i + 1].from ? this.fDate(R[i + 1].from) + ', ' + this.fTime(R[i + 1].fromTime) : this.fDate(a.dateIso) + ', ' + this.fTime(a.time), hasReason: !!r.reason, reason: r.reason || '' })),
        showRel: !!rel, rel: rel,
        awaiting: awaiting, awaitText: 'Your astrologer cancelled this appointment. You can choose a refund or select another convenient time with the same astrologer.',
        chooseRefund: () => set({ dlg: { type: 'refund', id: a.id } }), chooseResched: () => startAstroResched(a),
        hasJoin: !!js && upcoming, joinText: js ? js.text : '', joinOpen: !!(js && js.open), join: () => set({ join: a.id }),
        canResched: upcoming && R.length === 0 && !(js && js.open), reschedHint: upcoming && R.length > 0 ? 'Already rescheduled once' : '',
        canCancel: upcoming, cancelPolicy: 'Cancellation policy: 12 hours before the appointment. Charges for later cancellations are not decided yet, so none are shown here.',
        canRate: a.status === 'completed' && !rated, isRated: a.status === 'completed' && rated, ratedText: stars ? 'You rated ' + stars + ' out of 5' : 'Rated',
        canBookAgain: (a.status === 'completed' || isCancel) && !awaiting,
        rate: () => (a.actId && this.props.onRate ? this.props.onRate(a.actId) : set({ rate: { id: a.id, stars: 0 } })),
        astroId: a.astro, bookAgain: () => startBook(a.astro),
        reschedule: () => startResched(a),
        cancel: () => set({ dlg: { type: 'cancel', id: a.id }, reason: '' }),
        expanded: exp, toggle: () => set({ expanded: Object.assign({}, st.expanded, { [a.id]: !st.expanded[a.id] }) }),
        bookedOn: this.fDate(a.bookedOn) + ', ' + this.fTime(a.bookedAt), payMode: a.payMode, hasPayRef: !!a.payRef, payRef: a.payRef || '',
        hasForm: !!a.form, formName: a.form ? a.form.name.trim() : '', formDob: a.form && a.form.dob ? this.fLong(a.form.dob) : '', formPurpose: a.form ? a.form.purpose : '',
        isBooked: upcoming, isDone: a.status === 'completed', isCancel: isCancel,
        cancelStatus: a.status === 'noshow' ? 'Astrologer no-show' : 'Cancelled',
        hasCancelBy: !!(cn && cn.by), cancelBy: cn ? cn.by : '', hasCancelOn: !!(cn && cn.atIso), cancelOn: cn && cn.atIso ? this.fDate(cn.atIso) + ', ' + this.fTime(cn.atTime) : '',
        hasCancelReason: !!(cn && cn.reason), cancelReason: cn && cn.reason ? cn.reason : '',
        showRefundBox: isCancel && !a.replacedBy, refundLabel: this.refundLabel(a), refundMissing: isCancel && !rf && !a.replacedBy,
        hasRefundAmt: !!(rf && rf.amount), refundAmount: rf && rf.amount ? this.money(rf.amount) : '', hasRefundRef: !!(rf && rf.ref), refundRef: rf && rf.ref ? rf.ref : '',
        hasLink: !!(rep || orig), linkLabel: rep ? 'Replaced by' : 'Replaces', linkId: rep ? rep.id : orig ? orig.id : '',
        linkWhen: rep ? this.fDate(rep.dateIso) + ', ' + this.fTime(rep.time) : orig ? this.fDate(orig.dateIso) + ', ' + this.fTime(orig.time) : '',
        hasNotes: !!a.notes, noNotes: !a.notes, notes: a.notes || '',
        hasRemedies: !!a.remedies, noRemedies: !a.remedies, remedies: a.remedies || '',
        noAttach: a.attach.length === 0,
        attach: a.attach.map((x, i) => { const open = !!(st.preview && st.preview.id === a.id && st.preview.idx === i); return { name: x.name, type: x.type, url: x.url || '', hasUrl: !!x.url, noUrl: !x.url, open: open, viewLabel: open ? 'Close preview' : 'View', view: () => set({ preview: open ? null : { id: a.id, idx: i } }) }; }),
        hasPreview: !!pv, prevName: pv ? pv.name : '', prevUrl: pv && pv.url ? pv.url : '', prevImage: !!(pv && pv.url && pv.type === 'Image'), prevOther: !!(pv && !(pv.url && pv.type === 'Image'))
      };
    };

    const sections = []; let noResults = false;
    const monthOf = (a) => this.monFull()[this.parse(a.dateIso).getMonth()] + ' ' + this.parse(a.dateIso).getFullYear();
    if (st.view === 'list') {
      const list = filtered;
      const up = list.filter((a) => this.isUpcoming(a)).sort((x, y) => key(x).localeCompare(key(y)));
      const past = list.filter((a) => !this.isUpcoming(a)).sort((x, y) => key(y).localeCompare(key(x)));
      if (up.length) sections.push({ title: 'Upcoming Appointments', count: up.length, cards: up.map(cardFor), isEmpty: false, emptyMsg: '', more: false });
      if (past.length) {
        const shown = past.slice(0, st.pastShown); let lastM = '';
        const cards = shown.map((a) => { const c = cardFor(a); const m = monthOf(a); c.monthHead = m !== lastM ? m : ''; lastM = m; return c; });
        const left = past.length - shown.length;
        sections.push({ title: 'Past Appointments', count: past.length, cards: cards, isEmpty: false, emptyMsg: '', more: left > 0, moreLabel: 'Show more (' + left + ' more)', showMore: () => set({ pastShown: st.pastShown + 5 }) });
      }
      noResults = list.length === 0;
    } else if (agDate) {
      const list = (byDate[agDate] || []).slice().sort((x, y) => x.time - y.time);
      sections.push({ title: this.fLong(agDate), count: list.length, cards: list.map(cardFor), isEmpty: list.length === 0, emptyMsg: 'No appointments on this date' + (st.filter === 'all' ? '.' : ' for this status.'), more: false });
    }
    const listN = filtered.length;

    /* ===== BOOKING ===== */
    const selA = astroOf(st.astroId) || astros[0];
    const curDur = selA.durations.find((d) => d.min === st.dur) || selA.durations[0];
    const keys = this.bookedKeys();
    const rsAstro = st.rsMode === 'astro' && !!st.rsId;
    const first = rsAstro ? T : (this.firstAvail(selA) || T);
    const maxDate = this.add(T, rsAstro ? 7 : 90);
    const winStart = this.add(first, 7 * st.winIdx);
    const availCount = (iso) => this.slotsFor(selA, iso, curDur.min, keys).filter((s) => !s.taken).length;
    const firstWithSlots = (from) => { for (let i = 0; i < 7; i++) { const iso = this.add(from, i); if (iso > maxDate) break; if (availCount(iso) > 0) return iso; } return null; };
    const moveWin = (dir) => {
      const ni = st.winIdx + dir; const ws = this.add(first, 7 * ni);
      const nd = firstWithSlots(ws); set({ winIdx: ni, bDate: nd, bTime: st.rsId ? this.firstSlotT(selA, nd, curDur.min) : null, bTimes: [] });
    };
    const days = [];
    for (let i = 0; i < 7; i++) {
      const iso = this.add(winStart, i); if (iso > maxDate) break;
      const c = availCount(iso); const d = this.parse(iso);
      days.push({
        dow: this.dow()[d.getDay()], num: d.getDate(), count: c ? c + ' slots' : 'None', disabled: c === 0, sel: st.bDate === iso,
        cls: 'day' + (st.bDate === iso ? ' sel' : ''),
        aria: this.fLong(iso) + ', ' + (c ? c + ' slots available' : 'no slots'),
        pick: () => set({ bDate: iso, bTime: st.rsId ? this.firstSlotT(selA, iso, curDur.min) : null, bTimes: [] })
      });
    }
    const winEnd = days.length ? this.add(winStart, days.length - 1) : winStart;
    const MAXD = 4;
    const exN = st.rsId || !st.bDate ? 0 : this.allAppts().filter((a) => a.status === 'booked' && a.dateIso === st.bDate).length;
    const selTimes = st.rsId ? (st.bTime !== null ? [st.bTime] : []) : st.bTimes.slice().sort((x, y) => x - y);
    const hasSel = !!st.bDate && selTimes.length > 0;
    const limitReached = !st.rsId && exN + selTimes.length >= MAXD;
    const toggleSlot = (t) => {
      if (st.rsId) { set({ bTime: t }); return; }
      if (st.bTimes.indexOf(t) >= 0) { set({ bTimes: st.bTimes.filter((x) => x !== t) }); return; }
      if (exN + st.bTimes.length >= MAXD) return;
      set({ bTimes: st.bTimes.concat([t]) });
    };
    const quotaBoxes = [0, 1, 2, 3].map((i) => ({ cls: 'qb' + (i < exN + selTimes.length ? ' on' : '') }));
    const quotaText = (exN + selTimes.length) + ' of ' + MAXD + ' slots used on ' + (st.bDate ? this.fShort(st.bDate) : 'this day') + (exN ? ' (' + exN + ' already booked)' : '') + (limitReached ? ' · Daily limit reached' : '');
    const slotList = st.bDate ? this.slotsFor(selA, st.bDate, curDur.min, keys) : [];
    const slots = slotList.map((s) => ({
      label: this.fTime(s.t), disabled: s.taken || (limitReached && selTimes.indexOf(s.t) < 0), sel: selTimes.indexOf(s.t) >= 0,
      cls: 'slot' + (selTimes.indexOf(s.t) >= 0 ? ' sel' : ''),
      aria: this.fTime(s.t) + (s.taken ? ', unavailable' : selTimes.indexOf(s.t) >= 0 ? ', selected' : limitReached ? ', daily limit reached' : ', available'),
      pick: () => toggleSlot(s.t)
    }));
    const durOpts = selA.durations.map((d) => ({
      min: d.min + ' min', price: this.money(d.price), on: d.min === curDur.min,
      pick: () => { const ok = st.bDate && this.slotsFor(selA, st.bDate, d.min, keys).some((s) => !s.taken); const nd = ok ? st.bDate : firstWithSlotsFor(d.min); set({ dur: d.min, bDate: nd, bTime: st.rsId ? this.firstSlotT(selA, nd, d.min) : null, bTimes: [] }); }
    }));
    const firstWithSlotsFor = (m) => { for (let i = 0; i < 7; i++) { const iso = this.add(winStart, i); if (iso > maxDate) break; if (this.slotsFor(selA, iso, m, keys).some((s) => !s.taken)) return iso; } return null; };


    const info = this.props.astroInfo || {};
    const mkCard = (a) => {
      const sub = this.isSub(a.id); const inf = info[a.appId] || {}; const n = this.totalSlots(a, keys);
      const rate = inf.avg && inf.avg !== '–' ? inf.avg : a.rating;
      return {
        id: a.id, appId: a.appId, name: a.name, init: a.init, spec: a.spec,
        langs: inf.langs || '', ratingText: '★ ' + rate + (inf.n ? ' (' + inf.n + ')' : ''), expText: inf.yrs ? inf.yrs + ' yrs exp · ' : '',
        cardCls: 'apcard acc' + (sub && st.astroId === a.id ? ' selpick' : ''),
        tier: sub ? (this.props.planInfo[a.appId] || {}).tier : '', following: this.props.follows.includes(a.appId),
        durs: a.durations.map((d) => ({ label: d.min + ' min · ' + this.money(d.price) })), availText: n > 0 ? n + ' Slots Available' : 'Currently Unavailable', noAvail: n === 0,
        btnLabel: sub ? (st.astroId === a.id && !st.pickAstro ? 'Selected' : st.astroId === a.id ? 'Keep this astrologer' : 'Select astrologer') : 'Subscribe to book', btnCls: sub ? 'btn btn-primary' : 'btn btn-gold',
        pick: () => { if (!sub) { set({ screen: 'sub', astroId: a.id, pickAstro: false }); } else if (st.astroId === a.id) { set({ pickAstro: false }); } else { this.enterB2(a.id); set({ pickAstro: false }); } },
        _rate: parseFloat(rate) || 0, _yrs: inf.yrs || 0, _price: a.durations[0].price, _sub: sub
      };
    };
    const needle = st.q.trim().toLowerCase();
    const sorters = { rec: null, rating: (x, y) => y._rate - x._rate, exp: (x, y) => y._yrs - x._yrs, low: (x, y) => x._price - y._price, high: (x, y) => y._price - x._price };
    const cardsAll = astros.filter((a) => !this.isBlk(a.id)).filter((a) => !needle || a.name.toLowerCase().includes(needle)).map(mkCard);
    const astroCards = cardsAll.sort(sorters[st.sortBy] || ((x, y) => y._sub - x._sub)); // Recommended: subscribed astrologers first

    const unit = curDur.price; const price = unit * Math.max(1, selTimes.length); const wallet = this.props.wallet;
    const confirm = () => {
      if (this._paying) return;
      const keysNow = this.bookedKeys(); const fm = this.formsFor(st, selTimes.length);
      if (!fm.every((f) => f.name.trim() && f.dob && f.purpose)) { set({ screen: 'bd', tried: true, error: '' }); return; }
      const ok = st.bDate && selTimes.length > 0 && selTimes.every((t) => this.slotsFor(selA, st.bDate, curDur.min, keysNow).some((x) => x.t === t && !x.taken));
      if (!ok) { set({ error: 'A selected slot is no longer available.' }); return; }
      if (exN + selTimes.length > MAXD) { set({ error: 'You can book a maximum of 4 slots per day.' }); return; }
      const paidRef = this.props.onPay(price, 'Appointment · ' + selA.name, 'wallet', [{ n: curDur.min + ' min appointment, ' + this.fDate(st.bDate), q: selTimes.length, p: unit }]);
      if (!paidRef) return;
      this._paying = true;
      const made = selTimes.map((t, i) => ({ id: 'AC-APT-' + (2100 + st.newAppts.length + i + 1), astro: selA.id, dateIso: st.bDate, time: t, dur: curDur.min, status: 'booked', resched: [], cancel: null, refund: null, amount: unit, bookedOn: T, bookedAt: this.nowMin(), payMode: 'Wallet', payRef: paidRef, notes: null, remedies: null, attach: [], slotNo: i + 1, form: Object.assign({}, fm[i]) }));
      let saved = 0, already = 0; // a person who is already in the birth profiles is not saved again
      fm.forEach((f) => { if (f.save && canSaveDetails(f)) { if (addProfileFromDetails({ name: f.name, dob: f.dob, time: f.tob, unk: f.tobUnknown, pob: f.pob })) saved++; else already++; } });
      set(Object.assign({ screen: 'success', newAppts: st.newAppts.concat(made), newId: made[0].id, lastBatch: made.map((m) => m.id), error: '', tried: false }, saved ? { toast: 'Birth details saved to your birth profiles' } : already ? { toast: 'Already in your birth profiles, so not saved again' } : {}));
    };
    const dlgType = st.dlg ? st.dlg.type : '';
    const dlgA = st.dlg ? (dlgType === 'cancel' || dlgType === 'refund' ? all.find((x) => x.id === st.dlg.id) : all.find((x) => x.id === st.rsId)) : null;
    const dlgIsCancel = dlgType === 'cancel';
    const dlgRows = dlgA ? (dlgIsCancel
      ? [{ k: 'Astrologer', v: astroOf(dlgA.astro).name }, { k: 'Date & time', v: this.fDate(dlgA.dateIso) + ', ' + this.fTime(dlgA.time) }, { k: 'Duration', v: dlgA.dur + ' min' }]
      : dlgType === 'refund'
        ? [{ k: 'Astrologer', v: astroOf(dlgA.astro).name }, { k: 'Cancelled appointment', v: this.fDate(dlgA.dateIso) + ', ' + this.fTime(dlgA.time) }, { k: 'Refund to your Wallet', v: this.money(dlgA.amount) + ' (full amount)' }]
        : [{ k: 'Astrologer', v: astroOf(dlgA.astro).name }, { k: rsAstro ? 'Cancelled appointment' : 'Previous', v: this.fDate(dlgA.dateIso) + ', ' + this.fTime(dlgA.time) }, { k: 'New', v: st.bDate && st.bTime !== null ? this.fDate(st.bDate) + ', ' + this.fTime(st.bTime) : '' }, { k: 'Duration', v: dlgA.dur + ' min' }].concat(rsAstro ? [{ k: 'Charge', v: 'No extra charge' }] : [])) : [];
    const patch = (id, p) => Object.assign({}, st.overrides, { [id]: Object.assign({}, st.overrides[id] || {}, p) });
    const dlgConfirm = () => {
      if (!dlgA) return; const reason = st.reason.trim() || null;
      const open = Object.assign({}, st.expanded, { [dlgA.id]: true });
      if (dlgIsCancel) {
        // The refund amount for a user cancellation follows a policy that is not final, so it is recorded as "to be confirmed".
        set({ overrides: patch(dlgA.id, { status: 'cancelled', cancel: { by: 'You', atIso: T, atTime: this.nowMin(), reason: reason }, refund: { status: 'Pending', amount: dlgA.amount, ref: null } }), dlg: null, reason: '', toast: 'Appointment cancelled.', expanded: open });
      } else if (dlgType === 'refund') {
        if (!this.awaiting(dlgA) || this._refunded[dlgA.id]) return; // a double tap must not refund twice
        this._refunded[dlgA.id] = true;
        this.props.onRefund(dlgA.amount, 'Refund · astrologer cancelled · ' + astroOf(dlgA.astro).name);
        set({ overrides: patch(dlgA.id, { choice: 'refund', refund: { status: 'Refunded', amount: dlgA.amount, ref: 'WLT-' + dlgA.id.slice(-4) } }), dlg: null, toast: this.money(dlgA.amount) + ' refunded to your Wallet.', expanded: open });
      } else if (rsAstro) {
        // Replacement booked by the user, linked to the original; the original stays in history; no new payment is taken.
        const newId = 'AC-APT-' + (2100 + st.newAppts.length + 1);
        const made = { id: newId, astro: dlgA.astro, dateIso: st.bDate, time: st.bTime, dur: dlgA.dur, status: 'booked', resched: [], cancel: null, refund: null, amount: dlgA.amount, noCharge: true, replacesId: dlgA.id, bookedOn: T, bookedAt: this.nowMin(), payMode: 'Original booking', payRef: dlgA.id, notes: null, remedies: null, attach: [] };
        set({ newAppts: st.newAppts.concat([made]), overrides: patch(dlgA.id, { choice: 'reschedule', replacedBy: newId, refund: null }), dlg: null, reason: '', screen: 'history', rsId: null, rsMode: null, newId: newId, toast: 'New time confirmed with no extra charge.', expanded: Object.assign({}, open, { [newId]: true }) });
      } else {
        set({ overrides: patch(dlgA.id, { dateIso: st.bDate, time: st.bTime, resched: dlgA.resched.concat([{ by: 'You', from: dlgA.dateIso, fromTime: dlgA.time, reason: reason }]) }), dlg: null, reason: '', screen: 'history', rsId: null, rsMode: null, newId: dlgA.id, toast: 'Appointment rescheduled.', expanded: open });
      }
    };
    const forms = this.formsFor(st, selTimes.length);
    const setM = (i, o) => { const arr = st.forms.slice(); while (arr.length <= i) arr.push(blankMember()); arr[i] = Object.assign({}, arr[i], o); set({ forms: arr }); };
    // Editing a filled-in detail means it no longer matches the saved horoscope that was picked.
    const editM = (i, o) => setM(i, Object.assign({}, o, forms[i].profileId ? { profileId: '', horo: '' } : {}));
    const savedProfiles = getProfiles();
    const memberOk = (f) => !!(f.name.trim() && f.dob && f.purpose);
    const allOk = forms.every(memberOk);
    const members = forms.map((f, i) => {
      const t = selTimes[i]; const bad = st.tried && !memberOk(f);
      const open = bad || (st.openP[i] === undefined ? i === 0 : !!st.openP[i]);
      const more = !!st.moreP[i] || !!(f.tob || f.tobUnknown || f.pob || f.horo);
      return {
        i: i, title: 'Person ' + (i + 1) + ' – Slot ' + (i + 1), slotLabel: t != null ? this.fDate(st.bDate) + ' · ' + this.fTime(t) : '',
        open: open, bad: bad, done: memberOk(f), summary: f.name.trim() ? f.name.trim() + (f.purpose ? ' · ' + f.purpose : '') : 'Not filled in yet',
        toggle: () => set({ openP: Object.assign({}, st.openP, { [i]: !open }) }),
        profileId: f.profileId,
        onPick: (e) => {
          const p = savedProfiles.find((x) => x.id === e.target.value);
          if (!p) { setM(i, { profileId: '', horo: '' }); return; }
          setM(i, { profileId: p.id, name: p.name, dob: p.dob, tob: p.unk ? '' : (p.time || ''), tobUnknown: !!p.unk, pob: placeText(p), horo: 'Saved horoscope · ' + p.name, horoErr: '' });
        },
        name: f.name, dob: f.dob, tob: f.tob, pob: f.pob, tobUnknown: f.tobUnknown, notes: f.notes, hasHoro: !!f.horo, horoName: f.horo,
        onName: (e) => editM(i, { name: e.target.value }), onDob: (e) => editM(i, { dob: e.target.value }), onTob: (e) => editM(i, { tob: e.target.value }),
        onPob: (e) => editM(i, { pob: e.target.value }), onNotes: (e) => setM(i, { notes: e.target.value }),
        onTobUnknown: (e) => editM(i, { tobUnknown: e.target.checked, tob: e.target.checked ? '' : f.tob }),
        onHoro: (e) => { const fl = e.target.files && e.target.files[0]; const used = forms.reduce((n, g, k) => n + (k === i ? 0 : g.horoBytes || 0), 0); const err = fl ? docFileErr(fl, used) : ''; if (err) { e.target.value = ''; setM(i, { horoErr: err }); return; } setM(i, { horo: fl ? fl.name : '', horoBytes: fl ? fl.size : 0, profileId: '', horoErr: '' }); }, horoErr: f.horoErr, horoUsed: usedText(forms.reduce((n, g) => n + (g.horoBytes || 0), 0)), clearHoro: () => setM(i, { horo: '', horoBytes: 0, profileId: '', horoErr: '' }),
        showMore: more, toggleMore: () => set({ moreP: Object.assign({}, st.moreP, { [i]: !more }) }), moreLabel: more ? 'Hide birth time, place and horoscope' : '+ Add birth time, place or horoscope (optional)',
        purposes: PURPOSES.map((l) => ({ label: l, on: f.purpose === l, pick: () => setM(i, { purpose: l }) })),
        errName: bad && !f.name.trim(), errDob: bad && !f.dob, errPurpose: bad && !f.purpose,
        showSave: !f.profileId && !!(f.name.trim() && f.dob), canSave: canSaveDetails(f), save: !!f.save && canSaveDetails(f), onSave: (e) => setM(i, { save: e.target.checked }),
      };
    });
    const rvPeople = forms.map((f, i) => ({ slot: 'Slot ' + (i + 1), time: selTimes[i] != null ? this.fTime(selTimes[i]) : '', person: 'Person ' + (i + 1), name: f.name.trim(), purpose: f.purpose, dob: f.dob ? this.fLong(f.dob) : '', tob: f.tobUnknown ? 'Time not known' : (f.tob || ''), pob: f.pob.trim(), birth: [f.dob ? this.fLong(f.dob) : '', f.tobUnknown ? 'time not known' : f.tob, f.pob.trim()].filter(Boolean).join(' · '), saved: f.profileId ? 'Saved horoscope' : f.horo ? f.horo : '' }));
    // Four-step progress: completed steps can be reopened; later steps unlock only when the earlier ones are complete.
    const s1ok = !!st.astroId && (!!st.rsId || this.isSub(st.astroId)); const s2ok = s1ok && !!st.bDate && selTimes.length > 0; const s3ok = s2ok && allOk;
    const stepDone = [s1ok, s2ok, s3ok, false];
    const stepCur = sc === 'b3' ? 4 : sc === 'bd' ? 3 : (s1ok && !st.pickAstro ? 2 : 1);
    const stepGo = [
      () => set({ screen: 'b1', pickAstro: true, error: '' }), () => set({ screen: 'b1', pickAstro: false, error: '' }),
      () => set({ screen: 'bd', error: '', tried: false }), () => set({ screen: 'b3', error: '' }),
    ];
    const bookSteps = ['Select astrologer', 'Date & time', 'Your details', 'Review & pay'].map((l, i) => {
      const can = i + 1 <= stepCur || stepDone.slice(0, i).every(Boolean);
      return { n: i + 1, label: l, cur: i + 1 === stepCur, can: can, cls: 'step' + (i + 1 === stepCur ? ' on' : stepDone[i] && i + 1 < stepCur ? ' done' : ''), go: stepGo[i] };
    });
    const batch = st.newAppts.filter((a) => st.lastBatch.indexOf(a.id) >= 0);
    const lastNew = batch.length ? batch[0] : null;
    const lastAs = lastNew ? astroOf(lastNew.astro) : selA;

    return {
      isHistory: sc === 'history', wrapCls: (sc === 'b1' || sc === 'b2' || sc === 'bd' || sc === 'b3') ? 'wrap wide' : 'wrap', twoCls: '', expCls: st.rsId ? '' : 'apcard exp', chooseAnother: () => set({ pickAstro: true, error: '' }), noAstro: !(!!st.astroId && (!!st.rsId || this.isSub(st.astroId))) || st.pickAstro, isBook: sc === 'b1' || sc === 'b2', isDet: sc === 'bd', isReview: sc === 'b3', isFlow: sc === 'bd' || sc === 'b3',
      bookSteps: bookSteps, astroCards: astroCards, q: st.q, onQ: (e) => set({ q: e.target.value }), sortBy: st.sortBy, onSort: (e) => set({ sortBy: e.target.value }),
      backFlow: () => this.props.onBack(), backFlowLabel: sc === 'b3' ? 'Back to your details' : 'Back to astrologer, date and time', isResched: !!st.rsId, hasAstro: !!st.astroId && (!!st.rsId || this.isSub(st.astroId)) && !st.pickAstro, isSuccess: sc === 'success', isSub: sc === 'sub',
      filters: filters, filters2: filters2, statusVal: fl2.some((f) => f[0] === st.filter) ? 'all' : st.filter, extraVal: fl2.some((f) => f[0] === st.filter) ? st.filter : '', onStatus: (e) => set({ filter: e.target.value, pastShown: 5 }), onExtra: (e) => set({ filter: e.target.value || 'all', pastShown: 5 }), modes: modes,
      calOn: st.view === 'cal', listOn: st.view === 'list', showCal: st.view === 'cal', showList: st.view === 'list',
      setCal: () => set({ view: 'cal', calDate: st.mode === 'day' ? anchor : st.calDate }),
      setList: () => set({ view: 'list' }),
      showMonth: mode === 'month', showWeek: mode === 'week',
      prevPeriod: () => nav(-1), nextPeriod: () => nav(1),
      goToday: () => set({ anchor: T, calDate: T }),
      periodLabel: periodLabel, countLabel: countLabel, listCount: listN + ' appointment' + (listN === 1 ? '' : 's'),
      dowNames: this.dow().map((n) => ({ n: n })), monthCells: monthCells, weekRows: weekRows,
      showDateChip: false, dateChipLabel: st.calDate ? this.fLong(st.calDate) : '', clearDate: () => set({ calDate: null }),
      calHint: st.view === 'cal' && !agDate, sections: sections, noResults: noResults,
      resetFilters: () => set({ filter: 'all', calDate: null }),

      toHistory: () => set({ screen: 'history' }),
      toB1: () => set({ screen: 'b1' }),
      toB2: () => set({ screen: 'b2', error: '' }),
      toB3: () => { if (!allOk) { set({ tried: true, error: '' }); } else { set({ screen: 'b3', tried: false, error: '' }); } }, toDet: () => set({ screen: 'bd', error: '' }),
      selName: selA.name, selInit: selA.init, selSpec: selA.spec,
      durOpts: durOpts, days: days,
      winLabel: this.fDate(winStart) + ' – ' + this.fDate(winEnd),
      prevDisabled: st.winIdx === 0, nextDisabled: rsAstro || this.add(winStart, 7) > maxDate,
      prevWin: () => moveWin(-1), nextWin: () => moveWin(1),
      rangeNote: rsAstro ? 'Choose a time within the next 7 days (up to ' + this.fLong(this.add(T, 6)) + '). No extra charge.' : '7-day window · bookable up to ' + this.fLong(maxDate) + ' (90 days)',
      rsAstro: rsAstro, astroBanner: 'Your astrologer cancelled this appointment. Choose another time with ' + selA.name + ' within the next 7 days. There is no extra charge.', selAppId: selA.appId,
      hasSlots: slots.length > 0, noSlots: !!st.bDate && slots.length === 0 || !st.bDate,
      slots: slots,
      slotNote: st.bDate ? 'Slots for ' + selA.name + ' · ' + curDur.min + ' min · ' + this.fLong(st.bDate) : 'Select an available date.',
      pickSummary: hasSel ? this.fDate(st.bDate) + ' · ' + selTimes.map((t) => this.fTime(t)).join(', ') + ' · ' + curDur.min + ' min' + (st.rsId ? '' : ' · ' + this.money(price)) : 'Select a date and time slot',
      contDisabled: !hasSel,

      rvDate: st.bDate ? this.fLong(st.bDate) : '', rvTime: selTimes.map((t) => this.fTime(t)).join(', '), rvDur: curDur.min + ' min', rvPrice: this.money(price),
      rvTotal: price, keep: () => holdChoices('appt', { ...st, preview: null, toast: '' }),
      okPayMode: lastNew ? lastNew.payMode : '',
      hasError: !!st.error, errorText: st.error, confirm: confirm,

      okPeople: batch.map((a) => 'Slot ' + (a.slotNo || 1) + ' – ' + this.fTime(a.time) + ' – ' + (a.form ? a.form.name.trim() + (a.form.purpose ? ' (' + a.form.purpose + ')' : '') : '')).join('; '), okName: lastAs.name, okWhen: lastNew ? this.fDate(lastNew.dateIso) + ' · ' + batch.map((a) => this.fTime(a.time)).join(', ') : '', okDur: lastNew ? lastNew.dur + ' min' + (batch.length > 1 ? ' × ' + batch.length : '') : '', okAmount: lastNew ? this.money(batch.reduce((n, a) => n + a.amount, 0)) : '', okId: lastNew ? batch.map((a) => a.id).join(', ') : '',
      viewAppointments: () => set({ forms: [blankMember()], moreP: {}, openP: {}, tried: false, screen: 'history', view: 'list', filter: 'all', calDate: null, expanded: Object.assign({}, st.expanded, { [st.newId]: true }) }),
      // The app's Subscribe window takes the payment; booking continues when the plan is active (componentDidUpdate).
      completeSub: () => { holdChoices('appt', { ...st, preview: null, toast: '' }); this.props.onSubscribe(selA.appId); },

      todayIso: T, members: members, places: CITIES.map((c) => c + ', India'), hasProfiles: savedProfiles.length > 0, profileOpts: savedProfiles.map((p) => ({ id: p.id, label: p.name + ' · ' + (p.type === 'Self' ? 'Self' : p.rel || p.type) })),
      detMsg: st.tried && !allOk ? 'Please complete: ' + forms.map((f, i) => (memberOk(f) ? '' : 'Person ' + (i + 1))).filter(Boolean).join(', ') + '. Each person needs a name, date of birth and one consultation purpose.' : '',
      rvPeople: rvPeople, rvAstroName: selA.name, rvAstroSpec: selA.spec, rvDate: st.bDate ? this.fLong(st.bDate) : '', rvTimes: selTimes.map((t) => this.fTime(t)).join(', '), rvDur: curDur.min + ' min', rvCount: selTimes.length + (selTimes.length === 1 ? ' slot' : ' slots'), rvUnit: this.money(unit), rvPrice: this.money(price),
      editAstro: stepGo[0], editTime: stepGo[1], editPeople: stepGo[2],
      showBack: sc !== 'b2' && sc !== 'sub', // b2 and sub have their own back arrow; from success, Back skips the paid booking steps
      showTabs: sc === 'history' || ((sc === 'b1' || sc === 'bd' || sc === 'b3' || sc === 'success' || sc === 'sub') && !st.rsId),
      tabHist: sc === 'history', tabBook: sc !== 'history',
      tabToBook: () => { if (st.screen === 'history') set({ forms: [blankMember()], moreP: {}, openP: {}, tried: false, pickAstro: false, screen: 'b1', rsId: null, astroId: null, dur: null, winIdx: 0, bDate: null, bTime: null, bTimes: [], error: '' }); },
      hasToast: !!st.toast, toast: st.toast, clearToast: () => set({ toast: '' }),
      notResched: !st.rsId, b2Title: st.rsId ? 'Reschedule appointment' : 'Book an Appointment',
      backB2: () => this.props.onBack(),
      stepBack: () => this.props.onBack(),
      footLabel: st.rsId ? (rsAstro ? 'Review new time' : 'Review reschedule') : 'Continue',
      footDisabled: !hasSel,
      footAction: () => { if (st.rsId) { set({ dlg: { type: 'resched' }, reason: '' }); } else { set({ screen: 'bd', error: '' }); } },
      footHint: hasSel ? this.fDate(st.bDate) + ' · ' + selTimes.map((t) => this.fTime(t)).join(', ') + ' · ' + curDur.min + ' min' + (st.rsId ? '' : ' · ' + this.money(price)) : 'Select a date and time slot',
      payLabel: 'Confirm & Pay ' + this.money(price), payDisabled: !allOk || wallet < price,
      payHint: st.error ? st.error : 'Slot availability is re-checked when you confirm.',
      quotaBoxes: quotaBoxes, quotaText: quotaText,
      contLabel: st.rsId ? (rsAstro ? 'Review new time' : 'Review reschedule') : 'Continue to Your Details',
      contAction: () => { if (st.rsId) { set({ dlg: { type: 'resched' }, reason: '' }); } else { set({ screen: 'bd', error: '' }); } },
      joinRec: st.join ? byId[st.join] || null : null, joinStart: st.join && byId[st.join] ? this.parse(byId[st.join].dateIso).getTime() + byId[st.join].time * 60000 : 0,
      showJoin: !!st.join, joinName: st.join && byId[st.join] ? astroOf(byId[st.join].astro).name : '', joinAppId: st.join && byId[st.join] ? astroOf(byId[st.join].astro).appId : 0, joinClose: () => set({ join: null }),
      showRate: !!st.rate, rateName: st.rate && byId[st.rate.id] ? astroOf(byId[st.rate.id].astro).name : '',
      rateStars: [1, 2, 3, 4, 5].map((n) => ({ n: n, on: !!st.rate && st.rate.stars >= n, pick: () => set({ rate: Object.assign({}, st.rate, { stars: n }) }) })),
      rateDisabled: !st.rate || st.rate.stars < 1, rateClose: () => set({ rate: null }),
      rateSubmit: () => { if (!st.rate || st.rate.stars < 1) return; const id = st.rate.id; set({ overrides: patch(id, { rating: st.rate.stars }), rate: null, toast: 'Thanks for rating ' + astroOf(byId[id].astro).name + '.' }); },
      showDlg: !!st.dlg, reason: st.reason, onReason: (e) => set({ reason: e.target.value }),
      dlgClose: () => set({ dlg: null }),
      dlgTitle: dlgIsCancel ? 'Cancel this appointment?' : dlgType === 'refund' ? 'Refund to your Wallet?' : rsAstro ? 'Confirm your new time' : 'Confirm reschedule',
      dlgRows: dlgRows,
      dlgNote: dlgIsCancel ? 'Refund, if applicable, follows the existing cancellation policy.' : dlgType === 'refund' ? 'The full amount goes back to your Wallet. This appointment stays in your history.' : rsAstro ? 'No extra charge. Your original payment covers the new appointment, and the cancelled one stays in your history, linked to it.' : 'Your astrologer is notified of the new time.',
      dlgShowReason: dlgIsCancel || (dlgType !== 'refund' && !rsAstro),
      dlgReasonLabel: dlgIsCancel ? 'Reason for cancelling (optional)' : 'Reason for rescheduling (optional)',
      dlgKeep: dlgIsCancel ? 'Keep appointment' : dlgType === 'refund' ? 'Not now' : 'Go back',
      dlgBtnCls: dlgIsCancel ? 'btn btn-danger' : 'btn btn-gold',
      dlgConfirmLabel: dlgIsCancel ? 'Yes, cancel appointment' : dlgType === 'refund' ? 'Refund to Wallet' : rsAstro ? 'Confirm new time' : 'Confirm reschedule',
      dlgConfirm: dlgConfirm
    };
  }
}

Object.assign(Appointment.prototype, apptHelpers);

Appointment.prototype.render = function render() {
  const v = this.renderVals();
  return (
<>


<div className="apx">

<main className={v.wrapCls}>
{v.showBack ? (<div className="apback"><button className="btn-g u-16" onClick={this.props.onBack}>← Back</button></div>) : null}

{v.showTabs ? (<>
  <div className="tabs" role="tablist" aria-label="Appointment sections">
    <button className="tab" role="tab" aria-selected={v.tabHist} onClick={v.toHistory}>Appointments</button>
    <button className="tab" role="tab" aria-selected={v.tabBook} onClick={v.tabToBook}>Book an Appointment</button>
  </div>
</>) : null}


{v.isHistory ? (<>
<section aria-label="Appointments">
  <h1 className="vh">Appointments</h1>
  {v.hasToast ? (<><div className="toast" role="status"><span>{v.toast}</span><button className="clr" aria-label="Dismiss" onClick={v.clearToast}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div></>) : null}

  <div className="toolbar">
    <div className="seg" role="group" aria-label="Calendar or list view">
      <button aria-pressed={v.calOn} onClick={v.setCal}>Calendar</button>
      <button aria-pressed={v.listOn} onClick={v.setList}>List</button>
    </div>
    <select className="ta fsel" aria-label="Filter by status" value={v.statusVal} onChange={v.onStatus}>
      {v.filters.map((f, f_i) => (<option key={f_i} value={f.key}>{f.label} ({f.count})</option>))}
    </select>
    <select className="ta fsel" aria-label="Also show" title="Extra details, not statuses, so counts can overlap and need not add up to the total." value={v.extraVal} onChange={v.onExtra}>
      <option value="">Also show: None</option>
      {v.filters2.map((f, f_i) => (<option key={f_i} value={f.key}>{f.label} ({f.count})</option>))}
    </select>
    {v.showCal ? (<>
      <div className="seg" role="group" aria-label="Calendar range">
        {v.modes.map((m, m_i) => (<Fragment key={m_i}>
          <button aria-pressed={m.on} onClick={m.pick}>{m.label}</button>
        </Fragment>))}
      </div>
    </>) : null}
    {v.showList ? (<>
      <span className="muted sm">{v.listCount}</span>
    </>) : null}
  </div>

  {v.showCal ? (<>
    <div className="calnav">
      <button className="iconbtn" aria-label="Previous" onClick={v.prevPeriod}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"></path></svg></button>
      <div className="calnav-label"><strong>{v.periodLabel}</strong><span className="muted sm">{v.countLabel}</span></div>
      <button className="iconbtn" aria-label="Next" onClick={v.nextPeriod}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"></path></svg></button>
      <button className="btn btn-ghost" onClick={v.goToday}>Today</button>
    </div>

    <div className="sdlegend" role="group" aria-label="Status colours">
      <span><i className="sdot sd-booked"></i>Booked</span><span><i className="sdot sd-done"></i>Completed</span><span><i className="sdot sd-cancel"></i>Cancelled</span><span><i className="sdot sd-resched"></i>Rescheduled</span><span><i className="sdot sd-review"></i>Under Review</span>
    </div>

    {v.showMonth ? (<>
      <div className="apcard">
        <div className="mgrid mhead">{v.dowNames.map((d, d_i) => (<Fragment key={d_i}><div>{d.n}</div></Fragment>))}</div>
        <div className="mgrid">
          {v.monthCells.map((cell, cell_i) => (<Fragment key={cell_i}>
            <button className={cell.cls} aria-label={cell.aria} aria-pressed={cell.sel} onClick={cell.pick}><span>{cell.num}</span>{cell.hasAppt ? (<span className="dots" aria-hidden="true">{cell.dots.map((k, k_i) => (<i key={k_i} className={"sdot sd-" + k}></i>))}</span>) : null}</button>
          </Fragment>))}
        </div>
        <div className="legend"><span>Gold outline: today</span></div>
      </div>
    </>) : null}

    {v.showWeek ? (<>
      <div className="week">
        {v.weekRows.map((w, w_i) => (<Fragment key={w_i}>
          <button className={w.cls} aria-label={w.aria} aria-pressed={w.sel} onClick={w.pick}>
            <span className="wday"><b>{w.dow}</b><span>{w.date}</span></span>
            <span className="wchips">
              {w.chips.map((ch, ch_i) => (<Fragment key={ch_i}><span className={ch.cls}>{ch.label}</span></Fragment>))}
              {w.none ? (<><span className="muted">No appointments</span></>) : null}
            </span>
          </button>
        </Fragment>))}
      </div>
    </>) : null}
    <div className="sticky-gap"></div>
  </>) : null}

  {v.showDateChip ? (<>
    <div className="datechip"><span>Date: {v.dateChipLabel}</span><button className="clr" aria-label="Clear date filter" onClick={v.clearDate}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>
  </>) : null}
  {v.calHint ? (<><p className="hint">Select a date to see its appointments.</p></>) : null}

  {v.sections.map((sec, sec_i) => (<Fragment key={sec_i}>
    <div className="sec">
      <h2 className="sec-title">{sec.title}<span className="cnt">{sec.count}</span></h2>
      {sec.isEmpty ? (<><p className="hint">{sec.emptyMsg}</p></>) : null}
      <div className="cards">
        {sec.cards.map((c, c_i) => (<Fragment key={c_i}>
          {c.monthHead ? (<h3 className="month-h">{c.monthHead}</h3>) : null}
          <article className={c.cls} data-focus={c.focus}>
            <div className="c-top c-tap" role="button" tabIndex={0} aria-expanded={c.expanded} aria-label={c.name + ", " + c.status.label + ". " + (c.expanded ? "Hide" : "Show") + " details"} onClick={c.toggle} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.toggle(); } }}>
              <AstroAvatar id={c.appId} size={46} name={c.name} />
              <div className="c-id"><div className="c-name">{c.name}</div><div className="muted sm">{c.spec}</div></div>
              <div className="c-badges"><span className={c.status.cls}>{c.status.label}</span></div>
              <svg className={"c-chev" + (c.expanded ? " open" : "")} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"></path></svg>
            </div>
            <div className="meta">
              <span><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M3 10h18M8 3v4M16 3v4"></path></svg>{c.when}</span>
              <span><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>{c.dur}</span>
              <span><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"></path></svg>Audio Call</span>
              <span>ID {c.id}</span>
              <span><b>{c.paidText}</b></span>
            </div>
            {c.note ? (<div className="cnote">{c.note}</div>) : null}
            {c.awaiting ? (<div className="await-box" role="group" aria-label="Choose what happens next"><p>{c.awaitText}</p>
              <div className="await-acts"><button className="btn btn-primary sm" onClick={c.chooseRefund}>Refund to Wallet</button><button className="btn btn-ghost sm" onClick={c.chooseResched}>Reschedule</button></div></div>) : null}
            {c.hasJoin ? (<div className={"joinline" + (c.joinOpen ? " ready" : "")}><span>{c.joinText}</span>{c.joinOpen ? (<button className="btn btn-primary sm" onClick={c.join}>Join call</button>) : null}</div>) : null}
            <div className="c-foot">
              {c.showRel ? (<><span className="rel">{c.rel}</span></>) : null}
              <div className="cacts">
                {c.canResched ? (<button className="btn btn-ghost sm" onClick={c.reschedule}>Reschedule</button>) : null}
                {c.reschedHint ? (<span className="muted sm">{c.reschedHint}</span>) : null}
                {c.canRate ? (<button className="btn btn-primary sm" onClick={c.rate}>Rate astrologer</button>) : null}
                {c.isRated ? (<span className="muted sm">{c.ratedText}</span>) : null}
                {c.canBookAgain && !this.isBlk(c.astroId) ? (<button className="btn btn-ghost sm" onClick={c.bookAgain}>Book again</button>) : null}
              </div>
            </div>
            {c.expanded ? (<>
              <div className="detail">
                <dl className="dl">
                  <div><dt>Appointment ID</dt><dd>{c.id}</dd></div>
                  <div><dt>Astrologer</dt><dd>{c.name} · {c.spec}</dd></div>
                  <div><dt>{c.whenLabel}</dt><dd>{c.when}</dd></div>
                  <div><dt>Duration</dt><dd>{c.dur}</dd></div>
                  <div><dt>Consultation mode</dt><dd>Audio / Voice Call</dd></div>
                  <div><dt>Booked on</dt><dd>{c.bookedOn}</dd></div>
                  <div><dt>Payment mode</dt><dd>{c.payMode}</dd></div>
                  {c.hasPayRef ? (<><div><dt>Payment reference ID</dt><dd>{c.payRef}</dd></div></>) : null}
                  {c.hasForm ? (<><div><dt>Booked for</dt><dd>{c.formName}</dd></div><div><dt>Date of birth</dt><dd>{c.formDob}</dd></div><div><dt>Purpose</dt><dd>{c.formPurpose}</dd></div></>) : null}
                </dl>

                {c.isBooked ? (<>
                  <div className="infobox"><div className="notes-h">Voice call</div><div className="sm">{c.joinText}</div>{c.joinOpen ? (<div style={{ marginTop: "8px" }}><button className="btn btn-primary sm" onClick={c.join}>Join call</button></div>) : null}</div>
                  {c.canCancel ? (<div className="infobox"><div className="notes-h">Cancel appointment</div><div className="sm">{c.cancelPolicy}</div><div style={{ marginTop: "8px" }}><button className="btn btn-danger sm" onClick={c.cancel}>Cancel appointment</button></div></div>) : null}
                </>) : null}

                {c.showResched ? (<>
                  <div className="infobox">
                    <div className="notes-h">Reschedule</div>
                    {c.reschedHist.map((h, h_i) => (<Fragment key={h_i}>
                      <dl className="dl">
                        <div><dt>Rescheduled by</dt><dd>{h.by}</dd></div>
                        <div><dt>Previous date &amp; time</dt><dd>{h.prev}</dd></div>
                        <div><dt>Updated date &amp; time</dt><dd>{h.next}</dd></div>
                        {h.hasReason ? (<><div><dt>Reason</dt><dd>{h.reason}</dd></div></>) : null}
                      </dl>
                    </Fragment>))}
                  </div>
                </>) : null}

                {c.isCancel ? (<>
                  <div className="infobox">
                    <div className="notes-h">Cancellation</div>
                    <dl className="dl">
                      <div><dt>Status</dt><dd>{c.cancelStatus}</dd></div>
                      {c.hasCancelBy ? (<><div><dt>Cancelled by</dt><dd>{c.cancelBy}</dd></div></>) : null}
                      {c.hasCancelOn ? (<><div><dt>Cancelled on</dt><dd>{c.cancelOn}</dd></div></>) : null}
                      {c.hasCancelReason ? (<><div><dt>Reason</dt><dd>{c.cancelReason}</dd></div></>) : null}
                    </dl>
                    {c.showRefundBox ? (<dl className="dl">
                      <div><dt>Refund</dt><dd>{c.refundLabel}</dd></div>
                      {c.hasRefundAmt ? (<div><dt>Refund amount</dt><dd>{c.refundAmount}</dd></div>) : null}
                      {c.hasRefundRef ? (<div><dt>Refund reference</dt><dd>{c.refundRef}</dd></div>) : null}
                    </dl>) : null}
                    {c.refundMissing ? (<p className="sm warnline">No refund information is recorded for this appointment. This looks like missing data, not a refund decision.</p>) : null}
                  </div>
                </>) : null}

                {c.hasLink ? (<div className="infobox"><div className="notes-h">Linked appointment</div><dl className="dl"><div><dt>{c.linkLabel}</dt><dd>{c.linkId} · {c.linkWhen}</dd></div></dl></div>) : null}

                {c.isDone ? (<>
                  <div className="notes">
                    <div className="notes-h"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 018 0v3"></path></svg>Astrologer Consultation Notes</div>
                    <div className="muted sm">Notes, remedies and guidance shared by your astrologer. Only you can see them.</div>
                    {c.hasNotes ? (<><p className="notes-body">{c.notes}</p></>) : null}
                    {c.noNotes ? (<><p className="empty">No consultation notes were shared for this appointment.</p></>) : null}
                  </div>
                  <div className="notes">
                    <div className="notes-h">Remedies / Guidance</div>
                    {c.hasRemedies ? (<><p className="notes-body">{c.remedies}</p></>) : null}
                    {c.noRemedies ? (<><p className="empty">No remedies or guidance were shared for this appointment.</p></>) : null}
                  </div>
                  <div className="notes">
                    <div className="notes-h"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.5l-8.5 8.5a5.5 5.5 0 01-8-7.5L13 5a3.7 3.7 0 015.3 5.2L9.8 18.7a1.8 1.8 0 01-2.6-2.5L15 8.4"></path></svg>Attachments</div>
                    {c.noAttach ? (<><p className="empty">No attachments were shared for this appointment.</p></>) : null}
                    {c.attach.map((at, at_i) => (<Fragment key={at_i}>
                      <div className="att2">
                        <span className="t"><b>{at.name}</b><i>{at.type}</i></span>
                        <button className="btn btn-ghost sm" aria-expanded={at.open} onClick={at.view}>{at.viewLabel}</button>
                        {at.hasUrl ? (<><a className="btn btn-primary sm" href={at.url} download={at.name}>Download</a></>) : null}
                        {at.noUrl ? (<><button className="btn btn-primary sm" disabled={true}>Download unavailable</button></>) : null}
                      </div>
                    </Fragment>))}
                    {c.hasPreview ? (<>
                      <div className="prev">
                        {c.prevImage ? (<><img src={c.prevUrl} alt={c.prevName} /></>) : null}
                        {c.prevOther ? (<><div className="placeholder" style={{ minHeight: "200px" }}>{c.prevName}: the existing viewer renders this file here.</div></>) : null}
                      </div>
                    </>) : null}
                  </div>
                </>) : null}
              </div>
            </>) : null}
          </article>
        </Fragment>))}
      </div>
      {sec.more ? (<div className="morewrap"><button className="btn btn-ghost" onClick={sec.showMore}>{sec.moreLabel}</button></div>) : null}
    </div>
  </Fragment>))}

  {v.noResults ? (<>
    <div className="apcard center"><p style={{ margin: "0 0 10px" }}><b>No appointments match.</b></p><p className="muted" style={{ margin: "0 0 12px" }}>Try another status or clear the date.</p><button className="btn btn-ghost" onClick={v.resetFilters}>Show all appointments</button></div>
  </>) : null}
</section>
</>) : null}


{v.isBook ? (<>
<section aria-label="Book an appointment">
  <h1 className="vh">Appointments</h1>
  {v.isResched ? (<>
  <div className="pagehead">
    <button className="iconbtn" aria-label="Back" onClick={v.backB2}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"></path></svg></button>
    <h2 className="pt">{v.rsAstro ? "Choose a new time" : "Reschedule appointment"}</h2>
  </div>
  {v.rsAstro ? (<div className="astrobanner" role="note">{v.astroBanner}</div>) : null}
    <div className="apcard block">
    <div className="c-top">
      <AstroAvatar id={v.selAppId} size={44} name={v.selName} />
      <div className="c-id"><div className="c-name">{v.selName}</div><div className="muted sm">{v.selSpec}</div></div>
      <span className="badge b-sub">Subscribed</span>
      {v.notResched ? (<><button className="btn btn-ghost sm" onClick={v.toB1}>Change</button></>) : null}
    </div>
  </div>

  </>) : null}

  {v.notResched ? (<><ol className="steps" aria-label="Booking steps">
    {v.bookSteps.map((s, s_i) => (<Fragment key={s_i}><li className={s.cls}><button type="button" className="stepb" disabled={!s.can} aria-current={s.cur ? "step" : undefined} onClick={s.go}><i>{s.n}</i>{s.label}</button></li></Fragment>))}
  </ol></>) : null}
  <div className={v.twoCls}>
  {v.noAstro ? (<>
  <div className="block">
    <h2 className="h2">Step 1 – Select Astrologer</h2>
  <div className="note"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", marginTop: "1px" }}><circle cx="12" cy="12" r="9"></circle><path d="M12 8h.01M11 12h1v5h1"></path></svg><span>Appointments can be booked only with astrologers you have subscribed to. Following an astrologer does not unlock booking.</span></div>
  <div className="astrotools">
    <input className="ta" type="search" placeholder="Search astrologer by name" aria-label="Search astrologers by name" value={v.q} onChange={v.onQ} />
    <select className="ta" aria-label="Sort astrologers" value={v.sortBy} onChange={v.onSort}>
      <option value="rec">Recommended</option><option value="rating">Highest Rated</option><option value="exp">Most Experienced</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option>
    </select>
  </div>
  {v.astroCards.length === 0 ? (<p className="muted sm">No astrologers match your search.</p>) : null}
  <div className="agrid">
    {v.astroCards.map((a, a_i) => (<Fragment key={a_i}>
      <article className={a.cardCls}>
        <AstroRibbons tier={a.tier} following={a.following} />
        <div className="c-top">
          <AstroAvatar id={a.appId} size={48} name={a.name} />
          <div className="c-id"><div className="c-name">{a.name}</div><div className="muted sm">{a.spec}</div><div className="muted sm">{a.langs}</div><div className="sm">{a.expText}<b>{a.ratingText}</b></div></div>
        </div>
        <div className="rowflex" aria-label="Appointment durations and prices">
          {a.durs.map((d, d_i) => (<Fragment key={d_i}><span className="dur-chip">{d.label}</span></Fragment>))}
        </div>
        <div className={"avail" + (a.noAvail ? " na" : "")}>{a.availText}</div>
        <button className={a.btnCls} onClick={a.pick}>{a.btnLabel}</button>
      </article>
    </Fragment>))}
  </div>
  <div className="legend"><span>Following and subscription are separate. Prices and durations shown are each astrologer's own.</span></div>
  </div>
  </>) : null}

  {v.hasAstro ? (<>
  <div className={v.expCls}>
  {v.notResched ? (<>
  <div className="c-top" style={{ marginBottom: "14px" }}>
    <AstroAvatar id={v.selAppId} size={44} name={v.selName} />
    <div className="c-id"><div className="c-name">{v.selName}</div><div className="muted sm">{v.selSpec}</div></div>
    <span className="badge b-sub">Subscribed</span>
    <button className="btn btn-ghost sm" onClick={v.chooseAnother}>Choose another astrologer</button>
  </div>
  </>) : null}
  <div className="block">
    <h2 className="h2">Step 2 – Date &amp; Time</h2>
  {v.notResched ? (<>
  <div className="block">
    <h3 className="h3">Duration</h3>
    <div className="opts" role="group" aria-label="Appointment duration">
      {v.durOpts.map((o, o_i) => (<Fragment key={o_i}><button className="opt" aria-pressed={o.on} onClick={o.pick}>{o.min}<span>{o.price}</span></button></Fragment>))}
    </div>
  </div>
  </>) : null}

  <div className="block">
    <h3 className="h3">Date</h3>
    <div className="winnav">
      <button className="iconbtn" aria-label="Previous 7 days" disabled={v.prevDisabled} onClick={v.prevWin}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"></path></svg></button>
      <div className="winlabel">{v.winLabel}</div>
      <button className="iconbtn" aria-label="Next 7 days" disabled={v.nextDisabled} onClick={v.nextWin}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"></path></svg></button>
    </div>
    <div className="days" role="group" aria-label="Dates in this 7-day window">
      {v.days.map((d, d_i) => (<Fragment key={d_i}>
        <button className={d.cls} aria-label={d.aria} aria-pressed={d.sel} disabled={d.disabled} onClick={d.pick}><small>{d.dow}</small><b>{d.num}</b><em>{d.count}</em></button>
      </Fragment>))}
    </div>
    <div className="legend"><span>{v.rangeNote}</span></div>
  </div>

  <div className="block">
    <h3 className="h3">Time</h3>
    <p className="muted sm" style={{ margin: "0 0 8px" }}>{v.slotNote}</p>
    {v.notResched ? (<>
    <div className="quota">
      <div className="qwarn"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d="M12 3l10 18H2z"></path><path d="M12 10v4M12 17.5h.01"></path></svg><span>You can book a maximum of 4 slots per day.</span>
        <span className="qrow" role="img" aria-label={v.quotaText}>{v.quotaBoxes.map((q, q_i) => (<Fragment key={q_i}><span className={q.cls}><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></span></Fragment>))}</span>
      </div>
    </div>
    </>) : null}
    {v.hasSlots ? (<>
      <div className="slots" role="group" aria-label="Available time slots">
        {v.slots.map((s, s_i) => (<Fragment key={s_i}><button className={s.cls} aria-label={s.aria} aria-pressed={s.sel} disabled={s.disabled} onClick={s.pick}>{s.label}</button></Fragment>))}
      </div>
      <div className="legend">
        <span><i className="sw sw-av"></i> Available</span>
        <span><i className="sw sw-sel"></i> Selected</span>
        <span><i className="sw sw-un"></i> Unavailable</span>
      </div>
    </>) : null}
    {v.noSlots ? (<><div className="apcard"><p className="muted" style={{ margin: "0" }}>No time slots on this date for this duration. Pick another date or duration.</p></div></>) : null}
  </div>

  </div>
  </div>
  </>) : null}
  </div>

  {v.hasAstro ? (<>
  <div className="footbar">
    <span>{v.footHint}</span>
    <button className="btn btn-gold" disabled={v.footDisabled} onClick={v.footAction}>{v.footLabel}</button>
  </div>
  </>) : null}
</section>
</>) : null}


{v.isFlow ? (<>
<section aria-label="Your details and payment">
  <ol className="steps" aria-label="Booking steps">
    {v.bookSteps.map((s, s_i) => (<Fragment key={s_i}><li className={s.cls}><button type="button" className="stepb" disabled={!s.can} aria-current={s.cur ? "step" : undefined} onClick={s.go}><i>{s.n}</i>{s.label}</button></li></Fragment>))}
  </ol>
  {v.isDet ? (<>
  <h2 className="h2">Step 3 – Your Details</h2>
  <div className="members">
  {v.members.map((m, m_i) => (<Fragment key={m_i}>
    <div className={"member" + (m.open ? " open" : "") + (m.bad ? " bad" : "")}>
      <button type="button" className="mhead" aria-expanded={m.open} onClick={m.toggle}>
        <b>{m.title}</b><span className="muted sm">{m.slotLabel}</span><span className={"mstat" + (m.done ? " ok" : "")}>{m.done ? "✓ " : ""}{m.summary}</span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"></path></svg>
      </button>
      {m.open ? (<div className="mbody">
        {v.hasProfiles ? (<div className="f"><label htmlFor={"saved" + m.i}>Saved horoscope</label>
          <select id={"saved" + m.i} className="ta" value={m.profileId} onChange={m.onPick}>
            <option value="">Enter details manually</option>
            {v.profileOpts.map((o) => (<option key={o.id} value={o.id}>{o.label}</option>))}
          </select></div>) : null}
        <div className="fgrid">
          <div className="f"><label htmlFor={"name" + m.i}>Full name <span className="req">*</span></label><input id={"name" + m.i} className="ta" type="text" autoComplete="off" value={m.name} onChange={m.onName} />{m.errName ? (<div className="ferr">Enter a name.</div>) : null}</div>
          <div className="f"><label htmlFor={"dob" + m.i}>Date of birth <span className="req">*</span></label><input id={"dob" + m.i} className="ta" type="date" max={v.todayIso} value={m.dob} onChange={m.onDob} />{m.errDob ? (<div className="ferr">Enter a date of birth.</div>) : null}</div>
        </div>
        <button type="button" className="link" style={{ marginLeft: "0" }} aria-expanded={m.showMore} onClick={m.toggleMore}>{m.moreLabel}</button>
        {m.showMore ? (<>
          <div className="fgrid">
            <div className="f"><label htmlFor={"tob" + m.i}>Time of birth</label><input id={"tob" + m.i} className="ta" type="time" disabled={m.tobUnknown} value={m.tob} onChange={m.onTob} /><label className="chk"><input type="checkbox" checked={m.tobUnknown} onChange={m.onTobUnknown} /> I don't know my exact birth time</label></div>
            <div className="f"><label htmlFor={"pob" + m.i}>Place of birth</label><input id={"pob" + m.i} className="ta" type="text" placeholder="City, state, country" list="f-places" value={m.pob} onChange={m.onPob} /></div>
          </div>
          <div className="f"><span className="lbl">Horoscope</span>
            <input className="ta" type="file" accept=".jpg,.jpeg,.png,.pdf" aria-label="Upload horoscope" onChange={m.onHoro} />
            {m.horoErr ? (<div className="ferr" role="alert">{m.horoErr}</div>) : null}
            <div className="fhint">{"JPG, PNG or PDF. " + limitText + " " + m.horoUsed + " across this booking."}</div>
            {m.hasHoro ? (<div className="fhint">Attached: {m.horoName} <button type="button" className="link" style={{ minHeight: "44px" }} onClick={m.clearHoro}>Remove</button></div>) : null}</div>
        </>) : null}
        <div className="f"><span className="lbl">Consultation purpose <span className="req">*</span></span>
          <div className="chips" role="radiogroup" aria-label={"Consultation purpose for " + m.title}>
            {m.purposes.map((pu, pu_i) => (<Fragment key={pu_i}><button type="button" role="radio" aria-checked={pu.on} className="apchip" aria-pressed={pu.on} onClick={pu.pick}>{pu.label}</button></Fragment>))}
          </div>{m.errPurpose ? (<div className="ferr">Select one purpose.</div>) : null}</div>
        <div className="f"><label htmlFor={"notes" + m.i}>What would you like to discuss? (optional)</label><textarea id={"notes" + m.i} className="ta" rows="2" value={m.notes} onChange={m.onNotes}></textarea></div>
        {m.showSave ? (<><label className="chk"><input type="checkbox" checked={m.save} disabled={!m.canSave} onChange={m.onSave} /> Save these details to my birth profiles</label>
          {!m.canSave ? (<div className="fhint">To save, add the time of birth (or mark it unknown) and choose the place from the list.</div>) : null}</>) : null}
      </div>) : null}
    </div>
  </Fragment>))}
  </div>
  <datalist id="f-places">{v.places.map((x) => (<option key={x} value={x} />))}</datalist>
  {v.detMsg ? (<div className="warn" role="alert"><span>{v.detMsg}</span></div>) : null}
  <div className="controw"><button className="btn btn-gold" onClick={v.toB3}>Continue and Review &amp; Pay</button></div>
  </>) : null}
  {v.isReview ? (<>
  <h2 className="h2">Step 4 – Review &amp; Pay</h2>
  <div className="apcard review">
    <div className="rvsec"><div className="c-top"><AstroAvatar id={v.selAppId} size={48} name={v.rvAstroName} /><div className="c-id"><div className="c-name">{v.rvAstroName}</div><div className="muted sm">{v.rvAstroSpec}</div></div><button type="button" className="link" onClick={v.editAstro}>Edit</button></div></div>
    <div className="rvsec">
      <div className="rvh"><b>Appointment</b><button type="button" className="link" onClick={v.editTime}>Edit</button></div>
      <dl className="rows"><div><dt>Date</dt><dd>{v.rvDate}</dd></div><div><dt>Time</dt><dd>{v.rvTimes}</dd></div><div><dt>Duration</dt><dd>{v.rvDur}</dd></div><div><dt>Slots</dt><dd>{v.rvCount}</dd></div><div><dt>Type</dt><dd>Audio / Voice Call</dd></div></dl>
    </div>
    <div className="rvsec">
      <div className="rvh"><b>People</b><button type="button" className="link" onClick={v.editPeople}>Edit</button></div>
      <ul className="rvppl" style={{ "--cols": Math.min(Math.max(v.rvPeople.length, 1), 4) }}>{v.rvPeople.map((p, p_i) => (<li key={p_i} className="rvslot">
        <div className="rvs-h"><span className="rvs-n">{p.slot.toUpperCase()}</span>{p.time ? <span className="rvs-t"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{p.time}</span> : null}</div>
        <div className="rvs-b">
          <div className="rvs-who"><span className="rvs-av" aria-hidden="true">{(p.name || "?").charAt(0).toUpperCase()}</span><div className="rvs-id"><div className="rvs-nm">{p.name}</div><div className="muted sm">{p.person}</div></div>{p.purpose ? <span className="rvs-pur">{p.purpose}</span> : null}</div>
          <div className="rvs-chips">
            {p.dob ? <span className="rvs-chip"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>{p.dob}</span> : null}
            {p.tob ? <span className="rvs-chip"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{p.tob}</span> : null}
            {p.pob ? <span className="rvs-chip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>{p.pob}</span> : null}
            {p.saved ? <span className="rvs-ok">✓ {p.saved}</span> : null}
          </div>
        </div>
      </li>))}</ul>
    </div>
    <div className="rvsec">
      <dl className="rows">
        <div><dt>Price per slot</dt><dd>{v.rvUnit}</dd></div>
        <div className="tot"><dt>Final payable amount</dt><dd>{v.rvPrice}</dd></div>
      </dl>
      <b>Pay with</b>
      <WalletPay price={v.rvTotal} onLeave={v.keep} />
      {v.hasError ? (<div className="warn" role="alert"><span>{v.errorText}</span></div>) : null}
      <div className="controw"><button className="btn btn-gold" disabled={v.payDisabled} onClick={v.confirm}>{v.payLabel}</button></div>
    </div>
  </div>
  </>) : null}
</section>
</>) : null}


{v.isSuccess ? (<>
<section aria-label="Booking confirmed" className="narrow">
  <div className="apcard center">
    <div className="okmark"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></div>
    <h1 style={{ fontFamily: "var(--font-head)", fontSize: "24px", margin: "0 0 4px", color: "var(--em)" }}>Booking confirmed</h1>
    <p className="muted" style={{ margin: "0 0 12px" }}>Your audio consultation is booked.</p>
    <dl className="rows" style={{ textAlign: "left" }}>
      <div><dt>Astrologer</dt><dd>{v.okName}</dd></div>
      <div><dt>Date &amp; time</dt><dd>{v.okWhen}</dd></div>
      <div><dt>Duration</dt><dd>{v.okDur}</dd></div>
      <div><dt>People</dt><dd>{v.okPeople}</dd></div>
      <div><dt>Consultation mode</dt><dd>Audio / Voice Call</dd></div>
      <div><dt>Paid amount</dt><dd>{v.okAmount}</dd></div>
      <div><dt>Paid with</dt><dd>{v.okPayMode}</dd></div>
      <div><dt>Booking ID</dt><dd>{v.okId}</dd></div>
      <div><dt>Status</dt><dd><span className="badge b-booked">Booked</span></dd></div>
    </dl>
    <div style={{ marginTop: "16px" }}><button className="btn btn-primary" style={{ width: "100%" }} onClick={v.viewAppointments}>View My Appointments</button></div>
  </div>
</section>
</>) : null}


{v.isSub ? (<>
<section aria-label="Subscription" className="narrow">
  <div className="pagehead">
    <button className="iconbtn" aria-label="Back" onClick={v.stepBack}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"></path></svg></button>
    <h1>Subscribe to {v.selName}</h1>
  </div>
  <div className="apcard stack">
    <div className="c-top">
      <AstroAvatar id={v.selAppId} size={44} name={v.selName} />
      <div className="c-id"><div className="c-name">{v.selName}</div><div className="muted sm">{v.selSpec}</div></div>
    </div>
    <p className="muted" style={{ margin: "0" }}>Choose a Silver, Gold or Platinum plan for 30 days. It is paid from your Wallet.</p>
    <p className="muted sm" style={{ margin: "0" }}>After subscribing you return to your booking with {v.selName} still selected.</p>
    <button className="btn btn-gold" onClick={v.completeSub}>Choose a plan</button>
    <button className="btn btn-ghost" onClick={v.toB1}>Not now</button>
  </div>
</section>
</>) : null}

</main>
{v.showJoin && v.joinRec ? (<AppointmentSession rec={v.joinRec} appId={v.joinAppId} name={v.joinName} startMs={v.joinStart} onClose={v.joinClose} />) : null}
{v.showRate ? (<>
  <div className="overlay">
    <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="ratet">
      <h2 className="h2" id="ratet">Rate {v.rateName}</h2>
      <div className="starrow" role="group" aria-label="Rating">{v.rateStars.map((st2) => (<button key={st2.n} className={"starbtn" + (st2.on ? " on" : "")} aria-label={st2.n + " star" + (st2.n > 1 ? "s" : "")} aria-pressed={st2.on} onClick={st2.pick}>★</button>))}</div>
      <div className="actions" style={{ justifyContent: "flex-end" }}><button className="btn btn-ghost" onClick={v.rateClose}>Cancel</button><button className="btn btn-gold" disabled={v.rateDisabled} onClick={v.rateSubmit}>Submit rating</button></div>
    </div>
  </div>
</>) : null}
{v.showDlg ? (<>
  <div className="overlay">
    <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dlgt">
      <h2 className="h2" id="dlgt">{v.dlgTitle}</h2>
      <dl className="rows">
        {v.dlgRows.map((r, r_i) => (<Fragment key={r_i}><div><dt>{r.k}</dt><dd>{r.v}</dd></div></Fragment>))}
      </dl>
      <p className="muted sm">{v.dlgNote}</p>
      {v.dlgShowReason ? (<><label className="sm" htmlFor="reason">{v.dlgReasonLabel}</label>
      <textarea id="reason" className="ta" rows="2" value={v.reason} onChange={v.onReason}></textarea></>) : null}
      <div className="actions" style={{ justifyContent: "flex-end" }}>
        <button className="btn btn-ghost" onClick={v.dlgClose}>{v.dlgKeep}</button>
        <button className={v.dlgBtnCls} onClick={v.dlgConfirm}>{v.dlgConfirmLabel}</button>
      </div>
    </div>
  </div>
</>) : null}
</div>
</>
  );
};

export default function AppointmentPage() {
  const { tab } = useParams();
  const app = useApp();
  const blocked = useBlocked().map((b) => b.astro);
  const goBack = useGoBack("/services");
  const navigate = useNavigate();
  const loc = useLocation();
  const hs = loc.state || {};
  const from = new URLSearchParams(loc.search).get("astro");
  const onStep = (screen, o) => navigate(loc.pathname + loc.search, { state: { apScreen: screen, apBase: o.base }, replace: !!o.replace });
  return <Appointment key={tab || "my"} astroId={from ? "a" + from : null} initialScreen={tab === "book" ? "b1" : "history"} onBack={goBack} histKey={loc.key} step={hs.apScreen} base={hs.apBase} onStep={onStep} astroInfo={app.apptAstroInfo} acts={app.apptActs} ratings={app.apptRatings} onRate={app.apptRate} subs={app.subIds} planInfo={app.planInfo} follows={app.homeRel.follows} blocked={blocked} onSubscribe={app.subscribeAstro}
    wallet={app.walletNow} onPay={app.instantPay} onRefund={(amt, label) => app.instantRefund(amt, label, 'wallet')} />;
}
