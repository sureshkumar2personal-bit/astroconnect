// One notification model for the header bell and Activity > Notifications.
// buildNotifications() merges three kinds of records into a single newest-first list with stable ids:
//   1. real events the app logs while it runs (notifLog), e.g. appointment reminders and confirmations;
//   2. notifications derived from the user's own records (appointments, answered questions, calls and chats, remedies);
//   3. a few stored sample notifications (security, wallet, subscriptions, general updates).
// Read/unread state is kept by id in the app state, so the bell and the Notifications tab always agree.
// Notifications are alerts. They never replace or delete the activity history they refer to.
import { ASTRO } from "./mockData";
import { HISTORY } from "../pages/Instant/instantHistoryData";
import { SEED_TXNS } from "../pages/Wallet/walletData";

const MIN = 60000, HOUR = 3600000, DAY = 86400000, IST = 19800000;
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const CATS = ["Appointments", "Questions", "Calls", "Chats", "Wallet / Payments", "Subscriptions", "Remedies", "Security", "General"];
const ist = (t) => new Date(t + IST);
// Appointment times use IST throughout, e.g. "Mon, 23 Nov, 4:00 PM".
export const fmtDT = (t) => { const d = ist(t), h = d.getUTCHours(); return DOW[d.getUTCDay()] + ", " + d.getUTCDate() + " " + MON[d.getUTCMonth()] + ", " + ((h % 12) || 12) + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM"); };
export const istKey = (t) => ist(t).toISOString().slice(0, 10);
// Question number shown to the user, and the link that opens this question in Text Questions > My Questions.
// rate: also open the optional rating box when the answer is not rated yet (D-17).
export const questionNo = (a) => "QTN-" + new Date(a.submittedAt || Date.now()).getFullYear() + "-" + String(a.id % 1000000).padStart(6, "0");
export const questionLink = (a, rate) => "/text?open=" + questionNo(a) + (rate ? "&rate=1" : "") + "&focus=" + questionNo(a);
const nm = (id) => (ASTRO[id] || { name: "Astrologer" }).name;
const cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + "…" : t);

const LEGACY_CAT = { Appointment: "Appointments", Question: "Questions", "Payment/wallet": "Wallet / Payments", Subscription: "Subscriptions", Security: "Security", Live: "General" };
const catPath = { Appointments: "/appt/my", Questions: "/text", Calls: "/services/history?h=call", Chats: "/services/history?h=chat", "Wallet / Payments": "/wallet", Subscriptions: "/perks/plans", Remedies: "/remedy", Security: "/profile/security", General: "/" };
const LEGACY_GO = { text: "/text", wallet: "/wallet", follow: "/perks/plans", profile: "/profile", astro: "/services/live" };
// Links carry ?focus=… so the target page scrolls to and highlights the matching row (keys tried in order).
const withFocus = (path, keys) => { const k = (keys || []).filter(Boolean); return k.length ? path + (path.includes("?") ? "&" : "?") + "focus=" + k.join("|") : path; };
const tKey = (ms) => { const d = new Date(ms); return "t-" + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + "-" + (d.getHours() * 60 + d.getMinutes()); };
const titleOf = (text, cat) => {
  if (/^Reminder: your appointment/.test(text)) return "Appointment reminder";
  if (/^Appointment confirmed/.test(text)) return "Appointment confirmed";
  if (/rescheduled/.test(text)) return "Appointment rescheduled";
  if (/expire in/.test(text)) return "Question slot expiring";
  if (/has ended/.test(text) && cat === "Subscriptions") return "Subscription ended";
  if (/^You subscribed/.test(text)) return "Subscription activated";
  if (/is live now/.test(text)) return "Live session";
  if (/campaign/i.test(text)) return "Offer update";
  if (cat === "Appointments") return "Appointment update";
  return cat.replace(/s$/, "").replace(" / Payments", "") + " update";
};
// Priority is shown only where it means something: Critical for security, Important for time-sensitive or money-related items.
const IMPORTANT = ["Appointment reminder", "Appointment rescheduled", "Appointment update", "Appointment cancelled", "Question slot expiring", "Subscription ended", "Refund credited", "Remedy reminder"];
const priOf = (cat, title) => (cat === "Security" ? "Critical" : IMPORTANT.includes(title) ? "Important" : "Normal");

// Stored sample notifications. Times are fixed once, relative to the first load, so they never drift or read as stale.
export const makeSeeds = (base) => [
  { id: "seed-sec-1", cat: "Security", title: "New login to your account", text: "Your account was accessed from Chrome on Pixel 8 in Chennai.", at: base - 6 * DAY - 2 * HOUR, sum: [["Device", "Chrome on Pixel 8"], ["Location", "Chennai, India"], ["Not you?", "Change your password in Login & Security"]] },
  { id: "seed-sec-2", cat: "Security", title: "Mobile number verified", text: "Your mobile number was verified successfully.", at: base - 40 * DAY, sum: [["Change", "Mobile number verified"], ["Where", "Profile > Login & Security"]] },
  { id: "seed-pay-1", cat: "Wallet / Payments", title: "Wallet credit", text: "₹500 was added to your wallet.", at: base - 9 * DAY - 5 * HOUR, to: "/wallet?focus=w-recharge-500|w-recharge", sum: [["Amount", "₹500"], ["Type", "Wallet recharge"], ["Status", "Successful"]] },
  { id: "seed-pay-2", cat: "Wallet / Payments", title: "Payment successful", text: "₹499 paid for Career Clarity Pack.", at: base - 9 * DAY, to: "/perks/benefits?focus=pb-career-clarity-pack", sum: [["Amount", "₹499"], ["For", "Career Clarity Pack"], ["Status", "Successful"]] },
  { id: "seed-pay-3", cat: "Wallet / Payments", title: "Refund credited", text: "₹349 was refunded to your wallet for a cancelled appointment.", at: base - 10 * DAY + 3 * HOUR, to: "/wallet?focus=w-refund-349|w-refund", sum: [["Amount", "₹349"], ["Reason", "Appointment cancelled"], ["Credited to", "Wallet"]] },
  { id: "seed-pay-4", cat: "Wallet / Payments", title: "AutoPay debit", text: "₹149 was debited for AstroConnect Plus.", at: base - 23 * DAY, to: "/perks/plans?focus=plus", sum: [["Amount", "₹149"], ["Plan", "AstroConnect Plus"], ["Paid by", "UPI ••42"]] },
  { id: "seed-sub-1", cat: "Subscriptions", title: "Subscription activated", text: "Your Silver subscription with Meenakshi Iyer is active.", at: base - 10 * DAY, to: "/perks/plans?focus=SUB-20481|sub-0-silver", sum: [["Plan", "Silver · Meenakshi Iyer"], ["Valid", "30 days"], ["Auto-renew", "Off"]] },
  { id: "seed-sub-2", cat: "Subscriptions", title: "Subscription ended", text: "Your Gold subscription with Arvind Nair has ended.", at: base - 41 * DAY, to: "/perks/plans?focus=SUB-19876|sub-1-gold", sum: [["Plan", "Gold · Arvind Nair"], ["Status", "Expired"], ["Following", "You keep following"]] },
  { id: "seed-gen-1", cat: "General", title: "New post from Meenakshi Iyer", text: "Weekly Forecast is now available to read.", at: base - 1 * DAY - 3 * HOUR, to: "/perks/contents?focus=post-p2", sum: [["From", "Meenakshi Iyer"], ["Post", "Weekly Forecast"], ["Access", "Followers"]] },
  { id: "seed-gen-2", cat: "General", title: "Instant Call and Chat prices", text: "Each astrologer now shows their own price per minute.", at: base - 5 * DAY, to: "/services/call", sum: [["What changed", "Individual per-minute prices"], ["Minimum", "5 minutes prepaid"]] },
];

// Fixes laid over the stored samples, so saved demo data follows too: the page and row to highlight, and wallet alerts that match a real Wallet record.
const txn = (ref) => SEED_TXNS.find((t) => t.ref === ref), CREDIT = txn("AC47352M"), REFUND = txn("AC47190R");
const rs = (n) => "₹" + n.toLocaleString("en-IN");
const SEED_FIX = {
  "seed-sec-1": { to: "/profile/security?focus=sec-login" },
  "seed-sec-2": { to: "/profile/security?focus=sec-mobile" },
  "seed-pay-1": { text: rs(CREDIT.amt) + " was added to your wallet.", at: CREDIT.ts, to: "/wallet?focus=" + CREDIT.ref, sum: [["Amount", rs(CREDIT.amt)], ["Type", "Wallet recharge"], ["Status", "Successful"]] },
  "seed-pay-3": { text: rs(REFUND.amt) + " was refunded to your wallet for a cancelled appointment with " + REFUND.party + ".", at: REFUND.ts, to: "/wallet?focus=" + REFUND.ref, sum: [["Amount", rs(REFUND.amt)], ["Reason", "Appointment cancelled"], ["Credited to", "Wallet"]] },
  "seed-gen-2": { to: "/services/call?focus=call-prices" },
};

const REM_LABEL = { [3 * DAY]: "3 days", [2 * DAY]: "2 days", [DAY]: "1 day", [HOUR]: "1 hour", [15 * MIN]: "15 minutes" };

export function buildNotifications({ log, acts, slots, cards, seed, now }) {
  const out = [];
  const add = (n) => { if (n.at <= now + MIN && !out.some((x) => x.id === n.id)) out.push(n); };
  const norm = (n) => ({ pri: priOf(n.cat, n.title), to: catPath[n.cat] || "/activity", sum: [], ...n, title: n.title, pri: n.pri || priOf(n.cat, n.title) });

  // 1. Events logged by the app. A reminder is stamped with the moment it was due (appointment time minus the interval), not when it was noticed.
  (log || []).forEach((l) => {
    const cat = l.cat ? LEGACY_CAT[l.cat] || "General" : "Appointments";
    const title = l.title || titleOf(l.text, cat);
    let to = l.go ? LEGACY_GO[l.go] : null;
    if (!to || l.go === "activity") to = catPath[cat];
    if (title === "Question slot expiring") {
      // The id ends with "-sr-astrologer|campaign|expiry|interval": open and highlight that slot.
      const k = String(l.id).split("-sr-")[1] || "", [astro, camp, exp] = k.split("|");
      const all = (slots || []).filter((x) => String(x.astro) === astro && String(x.campId) === camp);
      const sl = all.find((x) => String(x.expiresAt) === exp) || all[0];
      to = sl ? "/text/purchased?open=" + sl.pid + "&focus=" + sl.pid : "/text/purchased";
    }
    if (cat === "Subscriptions") {
      const a = ASTRO.find((x) => l.text.includes(x.name));
      if (a) to = withFocus(to, ["gold", "silver", "platinum"].filter((x) => !/\((\w+)\)/.test(l.text) || l.text.toLowerCase().includes("(" + x + ")")).map((x) => "sub-" + a.id + "-" + x));
    }
    const sum = l.kind === "apptRem"
      ? [["Appointment", fmtDT(l.start) + " IST"], ["With", l.who], ["Reminder", l.lb + " before"], ["Sent", fmtDT(l.at) + " IST"]]
      : [["Received", fmtDT(l.at) + " IST"], ["Category", cat]];
    if (cat === "Appointments" && to === catPath[cat]) {
      // Older alerts have no appointment id: use the one with this astrologer, first by the time in the text.
      const mine = (acts || []).filter((a) => a.type === "Appointment" && a.start && l.text.includes(a.who));
      const ap = l.kind === "apptRem" ? null : (acts || []).find((a) => a.id === l.act) || mine.find((a) => l.text.toLowerCase().includes(fmtDT(a.start).toLowerCase())) || mine[0];
      to = withFocus(to, [l.kind === "apptRem" ? "act-" + parseInt(l.id, 10) : ap ? "act-" + ap.id : null, l.start ? tKey(l.start) : null]);
    }
    add(norm({ id: "log-" + l.id, cat, title, text: l.text, at: l.at, to, sum }));
  });

  // 2a. Appointments: confirmation, reminders and completion/cancellation for the user's own appointments.
  const logged = new Set((log || []).map((l) => l.id));
  (acts || []).filter((a) => a.type === "Appointment" && a.start).forEach((a) => {
    const apTo = withFocus(catPath.Appointments, ["act-" + a.id, tKey(a.start)]);
    const when = fmtDT(a.start) + " IST", end = a.start + (a.dur || 30) * MIN;
    const rows = (extra) => [["Appointment", when], ["With", a.who], ["Duration", (a.dur || 30) + " min"]].concat(extra || []);
    if (a.bookedAt && !/no-show/.test(a.status) && !logged.has(a.id + "-b")) add(norm({ to: apTo, id: "ap-" + a.id + "-bk", cat: "Appointments", title: "Appointment confirmed", text: "Your appointment with " + a.who + " is confirmed for " + when + ".", at: a.bookedAt, sum: rows([["Status", "Confirmed"]]) }));
    if (a.status === "Completed") {
      // Past appointments keep the reminders they would have received, each stamped at its own interval.
      ((a.sent || []).length ? [] : (a.id % 2 ? [DAY, 15 * MIN] : [HOUR])).forEach((ms) => {
        if (a.start - ms >= (a.bookedAt || 0)) add(norm({ to: apTo, id: "ap-" + a.id + "-r" + ms, cat: "Appointments", title: "Appointment reminder", text: "Reminder: your appointment with " + a.who + " is in " + REM_LABEL[ms] + " (" + when + ").", at: a.start - ms, sum: rows([["Reminder", REM_LABEL[ms] + " before"], ["Sent", fmtDT(a.start - ms) + " IST"]]) }));
      });
      add(norm({ to: apTo, id: "ap-" + a.id + "-done", cat: "Appointments", title: "Appointment completed", text: "Your appointment with " + a.who + " was completed.", at: end, sum: rows([["Status", "Completed"]]) }));
    } else if (/^Cancelled/.test(a.status)) {
      add(norm({ to: apTo, id: "ap-" + a.id + "-cx", cat: "Appointments", title: "Appointment cancelled", text: "Your appointment with " + a.who + " on " + when + " was cancelled. ₹" + (a.price || 0) + " was refunded.", at: a.start - DAY, sum: rows([["Status", "Cancelled"], ["Refund", "₹" + (a.price || 0) + " to wallet"]]) }));
    } else if (/no-show/.test(a.status)) {
      add(norm({ to: apTo, id: "ap-" + a.id + "-ns", cat: "Appointments", title: "Astrologer did not join", text: a.who + " did not join your appointment. ₹" + (a.price || 0) + " was refunded.", at: a.start + 15 * MIN, sum: rows([["Status", "Astrologer did not join"], ["Refund", "₹" + (a.price || 0) + " to wallet"]]) }));
    }
  });

  // 2b. Questions answered (and disputes answered).
  (acts || []).filter((a) => a.type === "Question").forEach((a) => {
    const rows = [["Question", cut(a.title || "", 60)], ["Astrologer", a.who], ["Question ID", questionNo(a)]];
    if (a.answeredAt && !a.cancelled) add(norm({ id: "q-" + a.id + "-a", cat: "Questions", title: "Question answered", text: a.who + " answered your question: “" + cut(a.title || "", 48) + "”", at: a.answeredAt, to: questionLink(a, true), sum: rows.concat([["Answered", fmtDT(a.answeredAt) + " IST"]]) }));
    if (a.dispute && a.dispute.answeredAt) add(norm({ id: "q-" + a.id + "-d", cat: "Questions", title: "Dispute answered", text: a.who + " sent more detail on your question.", at: a.dispute.answeredAt, to: questionLink(a), sum: rows }));
  });

  // 2c. Instant calls and chats: only the things you may need to know (not connected, refunds, transcript window).
  HISTORY.forEach((r) => {
    const kind = r.kind === "call" ? "Calls" : "Chats", word = r.kind, who = nm(r.astro), t = r.endAt || r.bookedAt;
    const rows = [["With", who], ["ID", r.id], ["Status", r.status]];
    if (r.status === "Completed" && r.kind === "chat" && now - r.endAt < DAY) add(norm({ to: withFocus(catPath[kind], ["h-" + r.id]), id: "h-" + r.id + "-tr", cat: kind, title: "Chat transcript available", text: "Your chat with " + who + " ended. You can read the transcript for 24 hours.", at: r.endAt, sum: rows.concat([["Transcript until", fmtDT(r.endAt + DAY) + " IST"]]) }));
    if (now - t > 14 * DAY) return;
    if (r.status === "Missed") add(norm({ to: withFocus(catPath[kind], ["h-" + r.id]), id: "h-" + r.id + "-ms", cat: kind, title: "Request not accepted", text: who + " did not accept your " + word + " request in time. You were not charged.", at: r.bookedAt + 30000, sum: rows }));
    if (r.status === "Not Connected") add(norm({ to: withFocus(catPath[kind], ["h-" + r.id]), id: "h-" + r.id + "-nc", cat: kind, title: "Refund credited", text: "Your " + word + " with " + who + " could not connect. ₹" + ((r.refund || {}).amt || 0) + " was refunded.", at: (r.refund || {}).on || r.bookedAt, sum: rows.concat([["Refund", "₹" + ((r.refund || {}).amt || 0)]]) }));
  });

  // 2d. Remedies: new remedy, today's reminder, completion. Day-by-day actions stay on the remedy page.
  (cards || []).forEach((c) => {
    const v = c.v, rows = [["Remedy", cut(c.title, 60)], ["Astrologer", c.who], ["Duration", v.n + (v.n === 1 ? " day" : " days")], ["Progress", v.doneN + " of " + v.n + " days"]];
    add(norm({ id: "rm-" + c.id + "-new", cat: "Remedies", title: "New remedy assigned", text: c.who + " assigned you a " + v.n + "-day remedy.", at: v.startDate + 8 * HOUR, to: "/remedy/" + c.id + "?focus=remedy", sum: rows }));
    if (v.dueI >= 0 && v.status !== "Successfully Completed") add(norm({ id: "rm-" + c.id + "-due-" + v.dueI, cat: "Remedies", title: "Remedy reminder", text: "Day " + (v.dueI + 1) + " of your remedy is due today: " + cut(c.title, 44), at: v.days[v.dueI].dt + 7.5 * HOUR, to: withFocus("/remedy/" + c.id, ["day-" + (v.dueI + 1)]), sum: rows.concat([["Today", "Day " + (v.dueI + 1) + " · Due Today"]]) }));
    if (v.status === "Successfully Completed") { const last = Math.max(...v.days.map((d) => d.doneAt || 0), v.endDate + 12 * HOUR); add(norm({ id: "rm-" + c.id + "-done", cat: "Remedies", title: "Remedy completed", text: "You completed your " + v.n + "-day remedy from " + c.who + ".", at: last, to: "/remedy/" + c.id + "?focus=remedy", sum: rows })); }
  });

  // 3. Stored sample notifications.
  (seed || []).forEach((s) => add(norm({ ...s, ...SEED_FIX[s.id], sum: ((SEED_FIX[s.id] || {}).sum || s.sum).map((r) => (Array.isArray(r) ? r : [r.k, r.v])) })));
  return out.sort((a, b) => b.at - a.at);
}
