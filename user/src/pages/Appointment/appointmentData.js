// Sample (prototype) data and date/format helpers for the Appointment page.
// These methods use `this` and are mixed into the Appointment component.
// The astrologers and the appointments that also appear on Home and in Activity come from the app's shared sample data,
// so the same booking shows the same astrologer, date, time, status and ID everywhere.
import { ASTRO, ACTS0, APPT_PRICE } from "../../data/mockData";

// One appointment ID format across the User App: AC-APT-#### (from the shared record number).
export const apptCode = (n) => 'AC-APT-' + (2000 + Number(n));
const AP_IDS = [0, 1, 2, 3, 5];
const RATINGS = { 0: '4.4', 1: '4.5', 2: '4.2', 3: '4.0', 5: '4.5' };
const AVAIL = {
  0: { days: [1, 2, 3, 4, 5, 6], start: 600, end: 1200, leave: 0 },
  1: { days: [0, 1, 2, 3, 4, 5], start: 540, end: 1140, leave: 0 },
  2: { days: [1, 3, 5], start: 660, end: 1080, leave: 0 },
  3: { days: [0, 2, 4, 6], start: 600, end: 960, leave: 0 },
  5: { days: [1, 2, 3, 4, 5], start: 720, end: 1200, leave: 0 },
};
const inits = (n) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
export const apptHelpers = {
  iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  parse(s) { const p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); },
  add(s, n) { const d = this.parse(s); d.setDate(d.getDate() + n); return this.iso(d); },
  diff(a, b) { return Math.round((this.parse(a) - this.parse(b)) / 86400000); },
  todayIso() { return this.iso(new Date()); },
  nowMin() { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); },
  dow() { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; },
  mon() { return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; },
  monFull() { return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; },
  fShort(s) { const d = this.parse(s); return d.getDate() + ' ' + this.mon()[d.getMonth()]; },
  fDate(s) { const d = this.parse(s); return this.dow()[d.getDay()] + ', ' + d.getDate() + ' ' + this.mon()[d.getMonth()]; },
  fLong(s) { const d = this.parse(s); return this.dow()[d.getDay()] + ', ' + d.getDate() + ' ' + this.mon()[d.getMonth()] + ' ' + d.getFullYear(); },
  fTime(m) { let h = Math.floor(m / 60); const mm = m % 60; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + String(mm).padStart(2, '0') + ' ' + ap; },
  money(n) { return '₹' + Number(n).toLocaleString('en-IN'); },
  hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) { h = ((h << 5) + h + str.charCodeAt(i)) | 0; } return Math.abs(h); },
  astroBase() {
    return AP_IDS.map((i) => ({
      id: 'a' + i, appId: i, name: ASTRO[i].name, init: inits(ASTRO[i].name), spec: ASTRO[i].spec, rating: RATINGS[i],
      following: i === 0 || i === 1 || i === 3,
      durations: [{ min: 15, price: APPT_PRICE[15] }, { min: 30, price: APPT_PRICE[30] }],
      days: AVAIL[i].days, start: AVAIL[i].start, end: AVAIL[i].end, leave: AVAIL[i].leave,
    }));
  },
  baseAppts() {
    const T = this.todayIso(); const o = (n) => this.add(T, n);
    const e = { notes: null, remedies: null, attach: [], payMode: 'Wallet', payRef: null, resched: [], cancel: null, refund: null };
    const mk = (x) => Object.assign({}, e, x);
    // 1) Records shared with Home and Activity (same IDs, astrologers, dates, times and statuses).
    // The live shared records (the same ones Home and Activity use); the seed list is only the fallback.
    const src = this.props && this.props.acts && this.props.acts.length ? this.props.acts : ACTS0.filter((x) => x.type === 'Appointment');
    const shared = src.map((x) => {
      const d = new Date(x.start); const b = new Date(x.bookedAt);
      const st = x.status === 'Upcoming' ? 'booked' : x.status === 'Completed' ? 'completed' : /no-show/i.test(x.status) ? 'noshow' : 'cancelled';
      return mk({
        id: apptCode(x.id), actId: x.id, astro: 'a' + x.astro, dateIso: this.iso(d), time: d.getHours() * 60 + d.getMinutes(), dur: x.dur, status: st,
        amount: x.price, bookedOn: this.iso(b), bookedAt: b.getHours() * 60 + b.getMinutes(), payMode: x.payVia || 'Wallet', payRef: x.txn || null,
        resched: x.reschedCount ? Array.from({ length: x.reschedCount }, () => ({ by: 'You', from: null, fromTime: null, reason: null })) : [],
        cancel: st === 'cancelled' ? { by: 'You', atIso: null, atTime: null, reason: null } : null,
        refund: /refunded/i.test(x.status) ? { status: 'Refunded', amount: x.price, ref: null } : null,
        rating: x.rating || null,
      });
    });
    // 2) Prototype scenario records for this screen only (not on Home): they exercise the statuses and actions under review.
    const now = this._seedMin != null ? this._seedMin : this.nowMin();
    const extra = [
      mk({ id: 'AC-APT-2021', astro: 'a0', dateIso: T, time: Math.min(now + 3, 1438), dur: 15, status: 'booked', amount: APPT_PRICE[15], bookedOn: o(-2), bookedAt: 900 }),
      mk({ id: 'AC-APT-2022', astro: 'a3', dateIso: o(2), time: 660, dur: 30, status: 'booked', underReview: true, amount: APPT_PRICE[30], bookedOn: o(-3), bookedAt: 840 }),
      mk({ id: 'AC-APT-2023', astro: 'a2', dateIso: o(4), time: 900, dur: 30, status: 'booked', amount: APPT_PRICE[30], bookedOn: o(-6), bookedAt: 600, resched: [{ by: 'You', from: o(6), fromTime: 900, reason: null }] }),
      mk({ id: 'AC-APT-2024', astro: 'a1', dateIso: o(1), time: 1020, dur: 15, status: 'cancelled', amount: APPT_PRICE[15], bookedOn: o(-4), bookedAt: 780, cancel: { by: 'Astrologer', atIso: T, atTime: 540, reason: 'Astrologer unavailable' }, refund: { status: 'Available', amount: APPT_PRICE[15], ref: null } }),
      mk({ id: 'AC-APT-2025', astro: 'a0', dateIso: o(-5), time: 600, dur: 30, status: 'cancelled', amount: APPT_PRICE[30], bookedOn: o(-9), bookedAt: 700, cancel: { by: 'Astrologer', atIso: o(-6), atTime: 480, reason: 'Astrologer unavailable' }, choice: 'refund', refund: { status: 'Refunded', amount: APPT_PRICE[30], ref: 'WLT-2025' } }),
      mk({ id: 'AC-APT-2026', astro: 'a5', dateIso: o(-9), time: 1080, dur: 15, status: 'cancelled', amount: APPT_PRICE[15], bookedOn: o(-13), bookedAt: 660, cancel: { by: 'You', atIso: o(-11), atTime: 900, reason: null } }),
      mk({ id: 'AC-APT-2027', astro: 'a3', dateIso: o(-4), time: 1140, dur: 30, status: 'completed', amount: APPT_PRICE[30], bookedOn: o(-8), bookedAt: 620 }),
    ];
    return shared.concat(extra);
  }
};
