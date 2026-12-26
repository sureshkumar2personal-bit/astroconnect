// My Activity: the user's service history, built from the app's own records (questions, appointments, calls, chats, subscriptions,
// remedies and reviews). Times are epoch milliseconds shown in IST. Notifications are a separate list (data/notifications.js):
// reading or clearing a notification never changes this history.
import { ASTRO } from "../../data/mockData";
import { HISTORY, sharedHistory } from "../Instant/instantHistoryData";
import { fmtDT, istKey, questionNo, questionLink } from "../../data/notifications";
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

const ist = (t) => fmtDT(t) + " IST";
const rated = (rating, text) => ["Your rating", "★ " + rating + (text ? " · " + text : "")];

// One row per service, showing its latest step; the earlier steps and the rating are inside the row.
// Reviews are also added as type "review": the list shows them only when the Reviews type is chosen (see MyActivityTab.jsx).
export function buildFeed({ acts, instant, cards, subs, reviews, now }) {
  const out = [];
  const add = (e) => out.push({ ...e, search: [e.text, e.rid, e.astroName, e.title || "", e.typeLabel || ""].join(" ").toLowerCase() });

  (acts || []).filter((a) => a.type === "Question").forEach((a) => {
    const st = a.cancelled ? "Cancelled" : a.answeredAt ? "Answered" : "Awaiting answer", qid = questionNo(a);
    const cxAt = Math.min(now, a.submittedAt + 30 * DAY); // an unanswered question is cancelled after 30 days (D-18)
    const at = st === "Cancelled" ? cxAt : st === "Answered" ? a.answeredAt : a.submittedAt;
    const text = st === "Cancelled" ? "Your question to " + a.who + " was cancelled" : st === "Answered" ? a.who + " answered your question" : "Question sent to " + a.who;
    const to = st === "Answered" ? questionLink(a) : "/text";
    const sum = [["Submitted", ist(a.submittedAt)]];
    if (st !== "Awaiting answer") sum.push([st, ist(at)]);
    sum.push(["Question ID", qid], ["Status", st]);
    if (a.rating) sum.push(rated(a.rating, a.review));
    add({ id: "n-" + a.id, rid: qid, type: "question", at, text, astroName: a.who, statusKey: st, to, sum });
    if (a.rating) add({ id: "n-" + a.id + "-rv", rid: qid, type: "review", at: (a.answeredAt || a.submittedAt) + HOUR, text: "You rated " + a.who + "’s answer · ★ " + a.rating, astroName: a.who, statusKey: "Submitted", to: questionLink(a), sum: [["For", "Question " + qid], ["Rating", a.rating + " / 5"], ["Feedback", a.review || "No written feedback"]] });
  });

  (acts || []).filter((a) => a.type === "Appointment" && a.start).forEach((a) => {
    const end = a.start + (a.dur || 30) * MIN, can = /^Cancelled|no-show/.test(a.status), bid = a.txn || "APT-" + a.id;
    const st = can ? "Cancelled" : a.status === "Completed" ? "Completed" : a.reschedCount ? "Rescheduled" : "Booked";
    const text = can ? "Appointment with " + a.who + (/no-show/.test(a.status) ? " — astrologer did not join" : " was cancelled") : st === "Completed" ? "Appointment with " + a.who + " completed" : st === "Rescheduled" ? "Appointment with " + a.who + " rescheduled" : "Appointment booked with " + a.who;
    const sum = [["Appointment", ist(a.start)], ["Booking ID", bid], ["Duration", (a.dur || 30) + " min"], ["Status", st]];
    if (a.rating) sum.push(rated(a.rating, a.review));
    // The appointment's own date and time tell two bookings with the same astrologer apart.
    add({ id: "n-ap-" + a.id, rid: bid, type: "appointment", at: st === "Completed" ? end : can ? a.start : a.bookedAt || a.start - DAY, text: text + " · " + fShort(a.start) + ", " + fTime(a.start), astroName: a.who, statusKey: st, to: "/appt/my", sum });
    if (a.rating) add({ id: "n-ap-" + a.id + "-rv", rid: bid, type: "review", at: end + HOUR, text: "You rated " + a.who + "’s appointment · ★ " + a.rating, astroName: a.who, statusKey: "Submitted", to: "/appt/my", sum: [["For", "Appointment " + bid], ["Rating", a.rating + " / 5"]] });
  });

  HISTORY.concat(sharedHistory(instant)).forEach((r) => {
    const who = nm(r.astro), word = r.kind === "call" ? "call" : "chat", Word = r.kind === "call" ? "Call" : "Chat";
    const ok = r.status === "Completed", st = ok ? "Completed" : r.kind === "call" ? "Not connected" : "Not accepted";
    const text = ok ? "Your " + word + " with " + who + " was completed" : "Your " + word + " with " + who + (r.kind === "call" ? " was not connected" : " was not accepted");
    const rv = r.review || (reviews || {})[r.id], to = "/services/history?h=" + r.kind + "&focus=h-" + r.id;
    const sum = [["Date & time", ist(r.startAt || r.bookedAt)], [Word + " ID", r.id], ["Duration", r.mins ? r.mins + " min" : "—"], ["Status", st]];
    if (rv) sum.push(rated(rv.rating, rv.text));
    add({ id: "n-" + r.id, rid: r.id, type: r.kind, at: r.startAt || r.bookedAt, text, astroName: who, statusKey: st, to, sum });
    if (rv) add({ id: "n-" + r.id + "-rv", rid: r.id, type: "review", at: rv.at, text: "You rated " + who + " · ★ " + rv.rating, astroName: who, statusKey: "Submitted", to, sum: [["For", Word + " " + r.id], ["Rating", rv.rating + " / 5"], ["Feedback", rv.text || "No written feedback"]] });
  });

  (subs || []).forEach((s) => {
    const who = nm(s.a), st = subStatus(s, now), ended = st === "Cancelled" || st === "Expired";
    add({ id: "n-" + s.id, rid: s.id, type: "subscription", at: ended ? s.e : s.s, text: ended ? "Your " + s.tier + " subscription with " + who + (st === "Expired" ? " expired" : " was cancelled") : "You subscribed to " + s.tier + " with " + who, astroName: who, statusKey: st, to: "/perks/plans",
      sum: [["Plan", s.tier + " · " + who], ["Started", ist(s.s)], [ended ? st : "Valid until", ist(s.e)], ["Subscription ID", s.id], ["Status", st]] });
  });

  (cards || []).forEach((c) => {
    const v = c.v, start = v.startDate + 8 * HOUR;
    const last = v.days.filter((d) => d.done && d.doneAt).reduce((x, y) => (!x || y.doneAt > x.doneAt ? y : x), null);
    const sum = [["Remedy", cut(c.title, 60)], ["Assigned", ist(v.startDate)], ["Duration", v.n + (v.n === 1 ? " day" : " days")]];
    if (last) sum.push(["Last completed", "Day " + last.n + " · " + ist(last.doneAt)]);
    sum.push(["Progress", v.doneN + " of " + v.n + " days · " + v.status]);
    const text = !last ? "New remedy assigned by " + c.who : v.status === "Successfully Completed" ? "Remedy completed: " + cut(c.title, 40) : "Day " + last.n + " of your remedy from " + c.who + " completed";
    add({ id: "n-" + c.id, rid: c.id, type: "remedy", at: last ? last.doneAt : start, text, astroName: c.who, title: c.title, statusKey: v.status, to: "/remedy/" + c.id, sum, prog: { pct: v.pct, text: v.doneN + "/" + v.n } });
  });
  return out;
}
