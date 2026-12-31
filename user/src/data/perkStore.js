// Perks & Benefits purchases and how much of each has been used. Saved in the browser (localStorage) so they
// survive leaving the page and reloading. Prototype data: nothing here is a real payment or order.
import { useSyncExternalStore } from "react";
import { ASTRO } from "./mockData";

const KEY = "ac-perks-v2";
const DAY = 86400000;
const NAMES = Object.fromEntries(ASTRO.map((a) => [a.id, a.name]));
const TIERS = { Silver: 199 };
const PLUS = 149;

// First visit: sample purchases, a subscription history (one active, one expired, one cancelled), AstroConnect Plus and its payments.
const seed = () => {
  const now = Date.now();
  return {
    v: 2, seq: 100,
    bought: [
      { id: "seed-1", n: "Quick Question", d: "Single question to " + NAMES[1] + ".", kind: "q", tot: 1, used: 1, astro: 1, link: NAMES[1], exp: now - 20 * DAY, at: now - 27 * DAY, price: 149, sent: [] },
      { id: "seed-2", n: "Career Clarity Pack", d: "Five questions to " + NAMES[0] + ".", kind: "q", tot: 5, used: 2, astro: 0, link: NAMES[0], exp: now + 2 * DAY, at: now - 5 * DAY, price: 499, sent: [] },
      { id: "seed-3", n: "Muhurtham Selection", d: "Consultation with " + NAMES[3] + ".", kind: "consult", tot: 1, used: 0, astro: 3, link: NAMES[3], exp: now - 50 * DAY, at: now - 65 * DAY, price: 699, sent: [] },
    ],
    subUsed: {},
    subs: [
      { id: "SUB-20481", a: 0, tier: "Silver", p: 199, s: now - 10 * DAY, e: now + 20 * DAY, auto: false, st: "Active" },
      { id: "SUB-19876", a: 1, tier: "Silver", p: 199, s: now - 71 * DAY, e: now - 41 * DAY, auto: false, st: "Active" },
      { id: "SUB-19211", a: 3, tier: "Silver", p: 199, s: now - 117 * DAY, e: now - 87 * DAY, auto: false, st: "Cancelled" },
    ],
    plat: { on: true, auto: true, next: now + 7 * DAY },
    pay: [
      { d: now - 10 * DAY, t: "Silver · " + NAMES[0], r: "SUB-20481", amt: 199 },
      { d: now - 9 * DAY, t: "Career Clarity Pack", r: "OFR-5521", amt: 499 },
      { d: now - 23 * DAY, t: "AstroConnect Plus", r: "PLUS-1107", amt: PLUS, pl: 1 },
      { d: now - 53 * DAY, t: "AstroConnect Plus", r: "PLUS-1007", amt: PLUS, pl: 1 },
      { d: now - 27 * DAY, t: "Quick Question", r: "OFR-5390", amt: 149 },
      { d: now - 65 * DAY, t: "Muhurtham Selection", r: "OFR-5102", amt: 699 },
      { d: now - 71 * DAY, t: "Silver · " + NAMES[1], r: "SUB-19876", amt: 199 },
      { d: now - 117 * DAY, t: "Silver · " + NAMES[3], r: "SUB-19211", amt: 199 },
    ],
    questions: [],
  };
};
// Silver is the only plan (D-31): Gold and Platinum plans saved earlier become Silver, with the same dates.
const toSilver = (s) => ({
  ...s,
  subs: (s.subs || []).map((x) => (TIERS[x.tier] ? x : { ...x, tier: "Silver", p: TIERS.Silver })),
  pay: (s.pay || []).map((x) => (/^(Gold|Platinum) · /.test(x.t) ? { ...x, t: x.t.replace(/^\w+/, "Silver"), amt: TIERS.Silver } : x)),
});
const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && s.v === 2 && Array.isArray(s.bought)) return toSilver(s);
    const old = JSON.parse(localStorage.getItem("ac-perks-v1") || "null"); // keep purchases and sent questions from the first version
    if (old && Array.isArray(old.bought)) return { ...seed(), bought: old.bought, questions: old.questions || [] };
  } catch (e) { /* unreadable storage */ }
  return seed();
};
let state = load();
const listeners = new Set();
const commit = (next) => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const usePerkStore = () => useSyncExternalStore(subscribe, () => state);

// A purchased offer: question offers hold their questions, other offers hold one consultation.
// via: the payment method the user chose, shown in Payment details.
export const addPurchase = (o, via) => commit({ ...state, seq: state.seq + 1,
  bought: state.bought.concat([{ id: "p" + Date.now(), offerId: o.id, n: o.t, d: o.d, kind: o.q > 0 ? "q" : "consult", tot: o.q || 1, used: 0,
    astro: o.by, link: NAMES[o.by] || "", exp: Date.now() + o.days * DAY, at: Date.now(), price: o.p, sent: [] }]),
  pay: state.pay.concat([{ d: Date.now(), t: o.t, r: "OFR-" + (5600 + state.seq), amt: o.p, via }]) });

// Sends one question against a purchased pack ({kind:"pack", id}) or a subscription's benefit questions ({kind:"sub", key}).
// The question is also kept as a full record so Ask Question -> My Questions can list it. Returns the new question's ID.
export const sendQuestion = (ref, text, benefit, extra) => {
  const at = Date.now(), entry = { q: text, at };
  const qid = "BQ-" + String(at).slice(-6);
  // extra: { cat, lang, who (birth details snapshot), files } from the Ask form
  const rec = { id: qid, text, astro: ref.astro, benefit: benefit || "Benefit question", at, ...(extra || {}) };
  const questions = (state.questions || []).concat([rec]);
  if (ref.kind === "pack") {
    commit({ ...state, questions, bought: state.bought.map((b) => (b.id === ref.id ? { ...b, used: b.used + 1, sent: b.sent.concat([entry]) } : b)) });
  } else {
    const cur = state.subUsed[ref.key] || { used: 0, sent: [] };
    commit({ ...state, questions, subUsed: { ...state.subUsed, [ref.key]: { used: cur.used + 1, sent: cur.sent.concat([entry]) } } });
  }
  return qid;
};
// Questions sent from My Benefits, read by the Ask Question screen.
export const getPerkQuestions = () => state.questions || [];

// ---- Astrologer subscriptions (30-day memberships). This is the only record of them: Explore, profiles, Home and Appointments read it through AppContext.
// One live plan per astrologer; a new plan replaces the old one.
export const isLive = (s, now) => s.st === "Active" && s.e > now;
export const subStatus = (s, now) => (s.st === "Active" && s.e <= now ? "Expired" : s.st);
export const subscribeTo = (a, tier, via, auto) => {
  const now = Date.now(), seq = state.seq + 1;
  const sub = { id: "SUB-" + (20600 + seq), a: Number(a), tier, p: TIERS[tier], s: now, e: now + 30 * DAY, auto: !!auto, st: "Active" };
  const subs = state.subs.map((x) => (x.a === Number(a) && isLive(x, now) ? { ...x, st: "Cancelled", e: now, auto: false } : x));
  commit({ ...state, seq, subs: [sub].concat(subs), pay: state.pay.concat([{ d: now, t: tier + " · " + NAMES[a], r: sub.id, amt: sub.p, via }]) });
  return sub;
};
// Renews 30 days from the end date while live, or starts a fresh 30 days from today when it has expired.
export const renewSub = (id, via) => {
  const now = Date.now(), x = state.subs.find((y) => y.id === id); if (!x) return null;
  const live = isLive(x, now);
  const n = { ...x, e: (live ? x.e : now) + 30 * DAY, p: TIERS[x.tier], st: "Active", s: live ? x.s : now };
  const su = state.subUsed[id];
  commit({ ...state, subs: state.subs.map((y) => (y.id === id ? n : y)), subUsed: live || !su ? state.subUsed : { ...state.subUsed, [id]: { ...su, used: 0 } },
    pay: state.pay.concat([{ d: now, t: x.tier + " · " + NAMES[x.a], r: id, amt: n.p, via }]) });
  return n;
};
// The plan that counts for each astrologer: the live one, else the latest that ended. { astroId: subscription }
export const planByAstro = (subs, now) => {
  const by = {};
  subs.forEach((x) => { const y = by[x.a]; if (!y || (isLive(x, now) && !isLive(y, now)) || (isLive(x, now) === isLive(y, now) && x.e > y.e)) by[x.a] = x; });
  return by;
};
export const cancelSub = (id) => commit({ ...state, subs: state.subs.map((x) => (x.id === id ? { ...x, st: "Cancelled", e: Date.now(), auto: false } : x)) });
export const toggleAuto = (id) => commit({ ...state, subs: state.subs.map((x) => (x.id === id ? { ...x, auto: !x.auto } : x)) });
export const togglePlatAuto = () => commit({ ...state, plat: { ...state.plat, auto: !state.plat.auto } });
