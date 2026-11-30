// Perks & Benefits purchases and how much of each has been used. Saved in the browser (localStorage) so they
// survive leaving the page and reloading. Prototype data: nothing here is a real payment or order.
import { useSyncExternalStore } from "react";

const KEY = "ac-perks-v1";
const DAY = 86400000;
const NAMES = { 0: "Meenakshi Iyer", 1: "Arvind Nair", 3: "Karthik Subramanian" };

// First visit: the same sample purchases the page always started with.
const seed = () => {
  const now = Date.now();
  return {
    v: 1,
    bought: [
      { id: "seed-1", n: "Quick Question", d: "Single question to " + NAMES[1] + ".", kind: "q", tot: 1, used: 1, astro: 1, link: NAMES[1], exp: now - 20 * DAY, sent: [] },
      { id: "seed-2", n: "Career Clarity Pack", d: "Five questions to " + NAMES[0] + ".", kind: "q", tot: 5, used: 2, astro: 0, link: NAMES[0], exp: now + 21 * DAY, sent: [] },
      { id: "seed-3", n: "Muhurtham Selection", d: "Consultation with " + NAMES[3] + ".", kind: "consult", tot: 1, used: 0, astro: 3, link: NAMES[3], exp: now - 50 * DAY, sent: [] },
    ],
    subUsed: {},
  };
};
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1 && Array.isArray(s.bought)) return s; } catch (e) { /* unreadable storage */ }
  return seed();
};
let state = load();
const listeners = new Set();
const commit = (next) => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const usePerkStore = () => useSyncExternalStore(subscribe, () => state);

// A purchased offer: question offers hold their questions, other offers hold one consultation.
export const addPurchase = (o) => commit({ ...state, bought: state.bought.concat([{
  id: "p" + Date.now(), offerId: o.id, n: o.t, d: o.d, kind: o.q > 0 ? "q" : "consult", tot: o.q || 1, used: 0,
  astro: o.by, link: NAMES[o.by] || "", exp: Date.now() + o.days * DAY, sent: [],
}]) });

// Sends one question against a purchased pack ({kind:"pack", id}) or a subscription's benefit questions ({kind:"sub", key}).
// The question is also kept as a full record so Ask Question -> My Questions can list it. Returns the new question's ID.
export const sendQuestion = (ref, text, benefit) => {
  const at = Date.now(), entry = { q: text, at };
  const qid = "BQ-" + String(at).slice(-6);
  const rec = { id: qid, text, astro: ref.astro, benefit: benefit || "Benefit question", at };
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
