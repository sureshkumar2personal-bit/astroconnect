// My Activity: the user's service history, built from the app's own records (questions, appointments, calls, chats, subscriptions,
// remedies and reviews). Times are epoch milliseconds shown in IST. Notifications are a separate list (data/notifications.js):
// reading or clearing a notification never changes this history.
import { ASTRO } from "../../data/mockData";
import { HISTORY } from "../Instant/instantHistoryData";
import { fmtDT, istKey } from "../../data/notifications";
import { subStatus } from "../../data/perkStore";

const DAY = 86400000, HOUR = 3600000, MIN = 60000;
export { fmtDT, istKey };
export const dayDiff = (a, b) => Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / DAY);
export const weekStartKey = (k) => { const d = new Date(k + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fShort = (t) => { const d = new Date(t + 19800000); return d.getUTCDate() + " " + MON[d.getUTCMonth()]; };
export const fTime = (t) => { const d = new Date(t + 19800000), h = d.getUTCHours(); return ((h % 12) || 12) + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM"); };

export const TABS = [
  { key: "all", label: "All" }, { key: "question", label: "Questions" }, { key: "appointment", label: "Appointments" },
  { key: "call", label: "Calls" }, { key: "chat", label: "Chats" }, { key: "subscription", label: "Subscriptions" }, { key: "remedy", label: "Remedies" }, { key: "review", label: "Reviews" },
];
export const STATUS = {
  question: { label: "Question status", opts: ["Awaiting answer", "Answered", "Cancelled"] },
  appointment: { label: "Appointment status", opts: ["Booked", "Completed", "Rescheduled", "Cancelled"] },
  call: { label: "Call status", opts: ["Completed", "Not connected"] },
  chat: { label: "Chat status", opts: ["Completed", "Not accepted"] },
  subscription: { label: "Subscription status", opts: ["Active", "Expired", "Cancelled"] },
  remedy: { label: "Remedy status", opts: ["Pending", "In Progress", "Successfully Completed"] },
  review: { label: "Review status", opts: [] },
};
export const EMPTY = {
  all: "Your activity will appear here as you use AstroConnect services.", question: "You haven't submitted any questions yet.", appointment: "You don't have any appointments yet.",
  call: "Your call history will appear here.", chat: "Your chat history will appear here.", subscription: "Your subscriptions will appear here.",
  remedy: "Remedies assigned by your astrologer will appear here.", review: "Reviews you submit will appear here.",
};
export const EMPTY_ACT = { all: { label: "Explore astrologers", to: "/explore" }, question: { label: "Ask a question", to: "/text" }, appointment: { label: "Book an appointment", to: "/appt/book" }, call: { label: "Find an astrologer", to: "/explore" }, chat: { label: "Find an astrologer", to: "/explore" }, subscription: { label: "Browse astrologers", to: "/explore" }, remedy: null, review: null };
export const SEARCH_PH = { all: "Search astrologer, ID or activity…", question: "Search astrologer or Question ID…", appointment: "Search astrologer or Booking ID…", call: "Search astrologer or Call ID…", chat: "Search astrologer or Chat ID…", subscription: "Search astrologer, plan or ID…", remedy: "Search remedy or astrologer…", review: "Search astrologer or review…" };

const nm = (id) => (ASTRO[id] || { name: "Astrologer" }).name;
const cut = (t, n) => ((t || "").length > n ? t.slice(0, n - 1) + "…" : t || "");

export function buildFeed({ acts, cards, subs, reviews, now }) {
  const out = [];
  const add = (e) => out.push({ ...e, search: [e.text, e.rid, e.astroName, e.title || "", e.typeLabel || ""].join(" ").toLowerCase() });

  (acts || []).filter((a) => a.type === "Question").forEach((a) => {
    const st = a.cancelled ? "Cancelled" : a.answeredAt ? "Answered" : "Awaiting answer", qid = "Q-" + a.id;
    const sum = [["Submitted", fmtDT(a.submittedAt) + " IST"], ["Question ID", qid], ["Astrologer", a.who], ["Status", st]];
    add({ id: "n-" + a.id + "-s", rid: qid, type: "question", at: a.submittedAt, text: "Question sent to " + a.who, astroName: a.who, statusKey: st, to: "/text", sum });
    if (a.answeredAt && !a.cancelled) add({ id: "n-" + a.id + "-a", rid: qid, type: "question", at: a.answeredAt, text: a.who + " answered your question", astroName: a.who, statusKey: st, to: { screen: "answer", patch: { ansId: a.id } }, sum });
    if (a.rating) add({ id: "n-" + a.id + "-rv", rid: qid, type: "review", at: (a.answeredAt || a.submittedAt) + HOUR, text: "You rated " + a.who + "’s answer · ★ " + a.rating, astroName: a.who, statusKey: "Submitted", to: { screen: "answer", patch: { ansId: a.id } }, sum: [["For", "Question " + qid], ["Rating", a.rating + " / 5"], ["Feedback", a.review || "No written feedback"]] });
  });

  (acts || []).filter((a) => a.type === "Appointment" && a.start).forEach((a) => {
    const end = a.start + (a.dur || 30) * MIN, can = /^Cancelled|no-show/.test(a.status);
    const st = can ? "Cancelled" : a.status === "Completed" ? "Completed" : a.reschedCount ? "Rescheduled" : "Booked";
    const text = can ? "Appointment with " + a.who + (/no-show/.test(a.status) ? " — astrologer did not join" : " was cancelled") : st === "Completed" ? "Appointment with " + a.who + " completed" : st === "Rescheduled" ? "Appointment with " + a.who + " rescheduled" : "Appointment booked with " + a.who;
    add({ id: "n-ap-" + a.id, rid: a.txn || "APT-" + a.id, type: "appointment", at: st === "Completed" ? end : can ? a.start : a.bookedAt || a.start - DAY, text, astroName: a.who, statusKey: st, to: "/appt/my",
      sum: [["Appointment", fmtDT(a.start) + " IST"], ["Booking ID", a.txn || "APT-" + a.id], ["Duration", (a.dur || 30) + " min"], ["Status", st]] });
    if (a.rating) add({ id: "n-ap-" + a.id + "-rv", rid: a.txn || "APT-" + a.id, type: "review", at: end + HOUR, text: "You rated " + a.who + "’s appointment · ★ " + a.rating, astroName: a.who, statusKey: "Submitted", to: "/appt/my", sum: [["For", "Appointment " + (a.txn || "APT-" + a.id)], ["Rating", a.rating + " / 5"]] });
  });

  HISTORY.forEach((r) => {
    const who = nm(r.astro), word = r.kind === "call" ? "call" : "chat";
    const ok = r.status === "Completed", st = ok ? "Completed" : r.kind === "call" ? "Not connected" : "Not accepted";
    const text = ok ? "Your " + word + " with " + who + " was completed" : "Your " + word + " with " + who + (r.kind === "call" ? " was not connected" : " was not accepted");
    add({ id: "n-" + r.id, rid: r.id, type: r.kind, at: r.startAt || r.bookedAt, text, astroName: who, statusKey: st, to: "/services/history?h=" + r.kind,
      sum: [["Date & time", fmtDT(r.startAt || r.bookedAt) + " IST"], [(r.kind === "call" ? "Call" : "Chat") + " ID", r.id], ["Duration", r.mins ? r.mins + " min" : "—"], ["Status", st]] });
    const rv = r.review || (reviews || {})[r.id];
    if (rv) add({ id: "n-" + r.id + "-rv", rid: r.id, type: "review", at: rv.at, text: "You rated " + who + " · ★ " + rv.rating, astroName: who, statusKey: "Submitted", to: "/services/history?h=" + r.kind, sum: [["For", (r.kind === "call" ? "Call " : "Chat ") + r.id], ["Rating", rv.rating + " / 5"], ["Feedback", rv.text || "No written feedback"]] });
  });

  (subs || []).forEach((s) => {
    const who = nm(s.a), st = subStatus(s, now);
    const sum = [["Plan", s.tier + " · " + who], ["Period", fShort(s.s) + " – " + fShort(s.e)], ["Subscription ID", s.id], ["Status", st]];
    add({ id: "n-" + s.id + "-p", rid: s.id, type: "subscription", at: s.s, text: "You subscribed to " + s.tier + " with " + who, astroName: who, statusKey: st, to: "/perks/plans", sum });
    if (st === "Cancelled") add({ id: "n-" + s.id + "-c", rid: s.id, type: "subscription", at: s.e, text: "Your subscription with " + who + " was cancelled", astroName: who, statusKey: st, to: "/perks/plans", sum });
    if (st === "Expired") add({ id: "n-" + s.id + "-e", rid: s.id, type: "subscription", at: s.e, text: "Your subscription with " + who + " expired", astroName: who, statusKey: st, to: "/perks/plans", sum });
  });

  (cards || []).forEach((c) => {
    const v = c.v;
    const sum = [["Remedy", cut(c.title, 60)], ["Assigned", fmtDT(v.startDate) + " IST"], ["Duration", v.n + (v.n === 1 ? " day" : " days")], ["Progress", v.doneN + " of " + v.n + " days · " + v.status]];
    const prog = { pct: v.pct, text: v.doneN + "/" + v.n };
    add({ id: "n-" + c.id + "-a", rid: c.id, type: "remedy", at: v.startDate + 8 * HOUR, text: "New remedy assigned by " + c.who, astroName: c.who, title: c.title, statusKey: v.status, to: "/remedy/" + c.id, sum, prog });
    const done = v.days.filter((d) => d.done && d.doneAt);
    if (done.length) { const d = done.reduce((x, y) => (y.doneAt > x.doneAt ? y : x)); add({ id: "n-" + c.id + "-p", rid: c.id, type: "remedy", at: d.doneAt, text: v.status === "Successfully Completed" ? "Remedy completed: " + cut(c.title, 40) : "Day " + d.n + " of your remedy completed", astroName: c.who, title: c.title, statusKey: v.status, to: "/remedy/" + c.id, sum, prog }); }
  });
  return out;
}
