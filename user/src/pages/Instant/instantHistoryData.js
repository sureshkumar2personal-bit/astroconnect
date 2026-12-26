// Sample Instant Call and Instant Chat history (prototype data). Times are relative to now so the demo always looks current.
// Chat transcripts can be opened only for 24 hours after the chat ends. A real backend must enforce this on the server;
// hiding the button here is only the prototype's version of the rule.
import { useSyncExternalStore } from "react";
import { rateOf } from "../../data/instantRates";

const MIN = 60000, HOUR = 3600000, DAY = 86400000;
export const TRANSCRIPT_MS = 24 * HOUR;
const now = Date.now();
const at = (days, h, m) => { const d = new Date(now - days * DAY); d.setHours(h, m, 0, 0); return d.getTime(); };

// kind, astro (id in data/mockData ASTRO), bookedAt, startAt, mins (actual duration), pkg (prepaid minutes), status, refund, pay, files, review
const mk = (id, kind, astro, bookedAt, startAt, mins, pkg, status, extra) => {
  const rate = rateOf(astro, kind);
  const connected = status === "Completed";
  return {
    id, kind, astro, rate, pkg, status, bookedAt,
    startAt: connected ? startAt : null, endAt: connected ? startAt + mins * MIN : null, mins: connected ? mins : 0,
    amount: status === "Completed" ? rate * pkg : 0,
    paid: status === "Completed" || status === "Not Connected" ? rate * pkg : 0,
    refund: null, payVia: "Wallet", payRef: "", files: [], review: null, ...extra,
  };
};

export const HISTORY = [
  mk("CL-90412", "call", 0, now - 2 * HOUR - 30 * MIN, now - 2 * HOUR - 14 * MIN, 9, 10, "Completed", { payVia: "Wallet", payRef: "AC-PAY-481207", files: [{ name: "birth-chart.pdf", size: "186 KB" }] }),
  mk("CL-90388", "call", 1, at(1, 18, 40), 0, 0, 5, "Cancelled", { payVia: "—", payRef: "", note: "Cancelled by you before the call started. No charge." }),
  mk("CL-90301", "call", 5, at(3, 12, 10), 0, 0, 5, "Missed", { payVia: "—", payRef: "", note: "The astrologer did not accept within 30 seconds. You were not charged." }),
  mk("CL-90244", "call", 7, at(5, 20, 15), 0, 0, 5, "Not Connected", { payVia: "UPI", payRef: "AC-PAY-472881", refund: { amt: 225, status: "Refunded", to: "UPI", on: at(5, 20, 40) }, note: "The call could not connect after payment." }),
  mk("CL-90190", "call", 9, at(9, 19, 30), at(9, 19, 31), 14, 15, "Completed", { payVia: "UPI", payRef: "AC-PAY-466120", review: { rating: 5, text: "Very clear guidance on my career timing.", at: at(9, 20, 5) } }),
  mk("CL-90102", "call", 3, at(15, 8, 45), at(15, 8, 46), 5, 5, "Completed", { payVia: "Wallet", payRef: "AC-PAY-455012" }),
  mk("CL-90057", "call", 10, at(22, 21, 0), 0, 0, 5, "Cancelled", { payVia: "—", payRef: "", note: "Cancelled by you before the call started. No charge." }),
  mk("CL-89980", "call", 0, at(28, 17, 20), at(28, 17, 21), 11, 15, "Completed", { payVia: "Wallet", payRef: "AC-PAY-441907", files: [{ name: "family-chart.png", size: "74 KB" }], review: { rating: 4, text: "Helpful, a little rushed at the end.", at: at(28, 18, 0) } }),
  mk("CH-60531", "chat", 12, now - 3 * HOUR - 30 * MIN, now - 3 * HOUR - 5 * MIN, 14, 15, "Completed", { payVia: "Wallet", payRef: "AC-PAY-481552", files: [{ name: "horoscope.jpg", size: "212 KB" }] }),
  mk("CH-60498", "chat", 6, at(1, 21, 10), now - 20 * HOUR - 40 * MIN, 8, 10, "Completed", { payVia: "UPI", payRef: "AC-PAY-478330" }),
  mk("CH-60420", "chat", 14, at(2, 15, 25), at(2, 15, 26), 17, 15, "Completed", { payVia: "Wallet", payRef: "AC-PAY-473905", files: [{ name: "kundli-matching.pdf", size: "320 KB" }], review: { rating: 5, text: "Detailed and patient.", at: at(2, 16, 10) } }),
  mk("CH-60377", "chat", 13, at(4, 11, 0), 0, 0, 5, "Missed", { payVia: "—", payRef: "", note: "The astrologer did not accept within 30 seconds. You were not charged." }),
  mk("CH-60310", "chat", 15, at(6, 22, 5), 0, 0, 5, "Cancelled", { payVia: "—", payRef: "", note: "Cancelled by you before the chat started. No charge." }),
  mk("CH-60255", "chat", 9, at(10, 18, 30), at(10, 18, 30), 0, 5, "Not Connected", { payVia: "Wallet", payRef: "AC-PAY-460278", refund: { amt: 200, status: "Refunded", to: "Wallet", on: at(10, 18, 50) }, note: "The chat could not start after payment." }),
  mk("CH-60141", "chat", 1, at(18, 20, 15), at(18, 20, 16), 10, 10, "Completed", { payVia: "UPI", payRef: "AC-PAY-449812" }),
  mk("CH-60044", "chat", 10, at(27, 13, 40), at(27, 13, 41), 13, 15, "Completed", { payVia: "Wallet", payRef: "AC-PAY-438120", review: { rating: 4, text: "Good remedies, easy to follow.", at: at(27, 14, 30) } }),
  mk("CL-89901", "call", 6, at(35, 19, 10), at(35, 19, 11), 8, 10, "Completed", { payVia: "Wallet", payRef: "AC-PAY-431220", review: { rating: 5, text: "Calm and clear.", at: at(35, 20, 0) } }),
  mk("CL-89850", "call", 12, at(41, 11, 20), 0, 0, 5, "Missed", { payVia: "—", payRef: "", note: "The astrologer did not accept within 30 seconds. You were not charged." }),
  mk("CL-89812", "call", 14, at(49, 16, 45), at(49, 16, 46), 15, 15, "Completed", { payVia: "UPI", payRef: "AC-PAY-424410" }),
  mk("CL-89760", "call", 0, at(58, 9, 30), 0, 0, 5, "Cancelled", { payVia: "—", payRef: "", note: "Cancelled by you before the call started. No charge." }),
  mk("CH-59980", "chat", 7, at(33, 21, 5), at(33, 21, 6), 9, 10, "Completed", { payVia: "Wallet", payRef: "AC-PAY-433318" }),
  mk("CH-59921", "chat", 3, at(40, 14, 15), at(40, 14, 15), 0, 5, "Not Connected", { payVia: "UPI", payRef: "AC-PAY-426075", refund: { amt: 160, status: "Refunded", to: "UPI", on: at(40, 14, 40) }, note: "The chat could not start after payment." }),
  mk("CH-59870", "chat", 13, at(47, 10, 0), at(47, 10, 1), 12, 15, "Completed", { payVia: "Wallet", payRef: "AC-PAY-420981", review: { rating: 4, text: "Useful tips on exam timing.", at: at(47, 11, 0) } }),
  mk("CH-59801", "chat", 5, at(56, 18, 40), 0, 0, 5, "Missed", { payVia: "—", payRef: "", note: "The astrologer did not accept within 30 seconds. You were not charged." }),
];

// Calls and chats kept in the shared app state: the ones the user finished here, and the two samples that have remedies.
// A sample has no saved start time, so it is placed on the morning its remedy starts.
const SAMPLE_ID = { 3: "CL-90211", 4: "CH-60402" };
export const sharedHistory = (acts) => (acts || []).map((a) => {
  const rem = a.rem || {}, astro = a.astro != null ? a.astro : rem.astro;
  const startAt = a.startedAt || (rem.startDate ? rem.startDate + 6.5 * HOUR : 0);
  if (astro == null || !startAt) return null;
  const kind = a.type === "Chat" ? "chat" : "call", said = Number((/(\d+) min/.exec(a.title || "") || [])[1]) || 5;
  const mins = a.endedAt ? Math.max(1, Math.ceil((a.endedAt - startAt) / MIN)) : said;
  const pkg = a.mins || Math.ceil(said / 5) * 5;
  const paid = a.price != null ? a.price : rateOf(astro, kind) * pkg;
  return {
    ...mk(SAMPLE_ID[a.id] || (kind === "chat" ? "CH-" : "CL-") + String(a.id).slice(-6), kind, astro, startAt, startAt, mins, pkg, "Completed", {}),
    act: a.id, endAt: a.endedAt || startAt + mins * MIN, amount: paid, paid, msgs: a.msgs || null,
    files: (a.msgs || []).filter((m) => m.att).map((m) => ({ name: m.att.name, size: m.att.size })),
    review: a.rating ? { rating: a.rating, text: a.review || "", at: a.ratedAt || a.endedAt || startAt } : null,
  };
}).filter(Boolean);

// Short sample conversation for a completed chat.
const TALK = [
  ["Namaste! I have your birth details. What would you like to know today?", "I am worried about a possible job change this year.", "Your chart shows a supportive period after the coming month. Avoid signing anything in haste before then.", "Is there any remedy I should follow?", "Light a lamp on Thursdays and keep a steady routine. I have also added this to your notes.", "Thank you, that really helps."],
  ["Hello! Please tell me your question.", "When is a good time for family discussions about marriage?", "The next two months look favourable. Plan the first meeting in the bright half of the month.", "Thank you. Anything to avoid?", "Avoid starting talks on days of heavy stress. Keep the first conversation simple.", "Understood, thank you."],
];
export const transcriptOf = (r) => {
  if (r.msgs) return r.msgs.map((m) => ({ ...m, t: [m.att ? "Attachment: " + m.att.name : "", m.t].filter(Boolean).join(" · ") })).concat([{ sys: true, t: "Chat ended.", at: r.endAt }]);
  const t = TALK[r.astro % TALK.length], start = r.startAt || r.bookedAt;
  return [{ sys: true, t: "Chat started. " + r.pkg + " min prepaid.", at: start }].concat(t.map((x, i) => ({ me: i % 2 === 1, t: x, at: start + (i + 1) * Math.max(1, Math.floor((r.mins * MIN) / 8)) }))).concat([{ sys: true, t: "Chat ended.", at: r.endAt }]);
};
// Transcript access: only while less than 24 hours have passed since the chat ended. Attachments are separate.
export const transcriptLeft = (r, nowMs) => (r.kind === "chat" && r.endAt ? Math.max(0, r.endAt + TRANSCRIPT_MS - nowMs) : 0);

// Reviews submitted in the prototype, saved in the browser.
const KEY = "ac-instant-reviews-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
let reviews = load();
const ls = new Set();
export const useInstantReviews = () => useSyncExternalStore((f) => { ls.add(f); return () => ls.delete(f); }, () => reviews);
export const submitInstantReview = (id, rating, text) => {
  reviews = { ...reviews, [id]: { rating, text: (text || "").trim(), at: Date.now() } };
  try { localStorage.setItem(KEY, JSON.stringify(reviews)); } catch (e) { /* storage unavailable */ }
  ls.forEach((f) => f());
};
export const consultedBefore = (astroId) => HISTORY.some((r) => r.astro === astroId && r.status === "Completed");
