// Sample (prototype) data and helpers for the Wallet page. Records are illustrative; dates are shifted so the newest sample is near the real current day.
export const MIN_BALANCE = 500; // D-32: the Wallet keeps at least ₹500 after a withdrawal.
export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const inr = (n) => "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pad = (n) => String(n).padStart(2, "0");
export const fmt = (ts) => { const d = new Date(ts); let h = d.getHours(); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return d.getDate() + " " + MON[d.getMonth()] + ", " + h + ":" + pad(d.getMinutes()) + " " + ap; };
export const fmtD = (ts) => { const d = new Date(ts); return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); };
export const parseD = (s, end) => { if (!s) return null; const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], end ? 23 : 0, end ? 59 : 0, end ? 59 : 0).getTime(); };
export const rangeOf = (kind, from, to) => {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth();
  if (kind === "this") return [new Date(y, m, 1).getTime(), new Date(y, m + 1, 1).getTime() - 1];
  if (kind === "last") return [new Date(y, m - 1, 1).getTime(), new Date(y, m, 1).getTime() - 1];
  if (kind === "custom") return [parseD(from, false), parseD(to, true)];
  return [null, null];
};
export const inRange = (ts, r) => (r[0] === null || ts >= r[0]) && (r[1] === null || ts <= r[1]);

export const ICON = {
  recharge: "M12 5v14M5 12h14",
  appointment: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  call: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  chat: "M4 5h16v11H9l-5 4z",
  question: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 16.8v.01",
  refund: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  withdraw: "M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18",
  plan: "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z",
  upi: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
};
export const ST = { Successful: "ok", Pending: "pend", Failed: "fail", Refunded: "ref" };

// Seed transactions are written for 28 Nov 2026 and shifted so the newest one is yesterday, never later than a real transaction made now.
const DELTA = Math.round((new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) - new Date(2026, 10, 29)) / 86400000);
// Each record says who the money went to or came from (party), what it was for (purpose) and how it was paid (method).
const T = (ref, kind, title, amt, status, mo, d, h, mi, x) => ({ ref, kind, svc: kind, title, amt, status, ts: new Date(2026, mo, d + DELTA, h, mi).getTime(), ...x });
const UPI = { party: "Your UPI ID", method: "UPI" };
const NETB = { party: "HDFC Bank account •••• 4821", method: "Net banking" };
const W = "Wallet balance";
export const SEED_TXNS = [
  T("AC47381K", "chat", "Instant Chat Payment", -180, "Successful", 10, 28, 10, 15, { party: "Arvind Nair", purpose: "Instant Chat session", method: W }),
  T("AC47352M", "recharge", "Wallet Recharge", 1000, "Successful", 10, 27, 19, 42, { ...UPI, purpose: "Wallet recharge" }),
  T("AC47310P", "appointment", "Appointment Payment", -500, "Pending", 10, 26, 16, 30, { party: "Meenakshi Iyer", purpose: "Appointment booking · held until the appointment", method: W }),
  T("AC47288T", "call", "Instant Call Payment", -360, "Successful", 10, 25, 20, 5, { party: "Meenakshi Iyer", purpose: "Instant Call session", method: W }),
  T("AC47245Q", "question", "Text Question Payment", -99, "Successful", 10, 24, 9, 20, { party: "Karthik Subramanian", purpose: "Text Question · General", method: W }),
  T("AC47190R", "refund", "Refund", 500, "Refunded", 10, 22, 12, 10, { party: "Arvind Nair", purpose: "Refund · cancelled appointment", method: "Back to wallet balance", refOf: "AC47118V" }),
  T("AC47118V", "appointment", "Appointment Payment", -500, "Refunded", 10, 21, 17, 0, { party: "Arvind Nair", purpose: "Appointment booking · cancelled", method: W }),
  T("AC47144W", "withdraw", "Withdrawal", -1000, "Successful", 10, 20, 15, 0, { ...NETB, purpose: "Withdrawal to your bank account", method: "Bank transfer" }),
  T("AC47103B", "recharge", "Wallet Recharge", 2000, "Failed", 10, 18, 11, 48, { ...UPI, purpose: "Wallet recharge · payment not completed" }),
  T("AC47062D", "appointment", "Appointment Payment", -1200, "Successful", 10, 15, 18, 0, { party: "Lakshmi Varma", purpose: "Appointment · voice consultation", method: W }),
  T("AC46990H", "recharge", "Wallet Recharge", 5000, "Successful", 10, 10, 8, 55, { ...UPI, purpose: "Wallet recharge" }),
  T("AC46931L", "chat", "Instant Chat Payment", -240, "Successful", 10, 6, 21, 10, { party: "Karthik Subramanian", purpose: "Instant Chat session", method: W }),
  T("AC46822N", "call", "Instant Call Payment", -420, "Successful", 9, 29, 19, 25, { party: "Arvind Nair", purpose: "Instant Call session", method: W }),
  T("AC46777C", "question", "Text Question Payment", -99, "Successful", 9, 21, 13, 40, { party: "Meenakshi Iyer", purpose: "Text Question · General", method: W }),
  T("AC46701G", "recharge", "Wallet Recharge", 2000, "Successful", 9, 14, 10, 5, { ...NETB, purpose: "Wallet recharge" }),
];
// Real Wallet records saved by the app (label "What · details · who"), as history rows. Records without a time (old samples) and direct payments (sign 0) are left out.
export const SETTLE_MS = 5000; // a withdrawal stays Pending this long
const KINDS = [
  [/^Refund/, "refund", "Refund"], [/^Money added/, "recharge", "Wallet Recharge"], [/^Withdrawal/, "withdraw", "Withdrawal"],
  [/^Appointment/, "appointment", "Appointment Payment"], [/Instant Call/, "call", "Instant Call Payment"], [/Instant Chat/, "chat", "Instant Chat Payment"],
  [/subscription/i, "plan", "Subscription Payment"], [/^Offer/, "plan", "Offer Payment"], [/question/i, "question", "Text Question Payment"],
];
const PURPOSE = { recharge: "Wallet recharge", withdraw: "Withdrawal to your account" };
// svc: the service it belongs to on the Receipts page. An offer looks like a plan here but has its own place there.
const svcOf = (kind, title) => (title === "Offer Payment" ? "offer" : kind);
export const fromLog = (log, now) => log.filter((x) => x.at && x.sign && x.amt > 0).map((x) => {
  const [, kind, title] = KINDS.find((k) => k[0].test(x.label)) || [null, "plan", "Wallet Payment"];
  const parts = x.label.split(" · ");
  const who = x.party || (parts.length > 1 && !/^\d+ min$/.test(parts[parts.length - 1]) ? parts.pop() : "");
  return {
    ref: x.ref, kind, svc: svcOf(kind, title), items: x.items, title, amt: x.amt * x.sign, ts: x.at, party: who, purpose: PURPOSE[kind] || parts.join(" · "),
    method: x.method || (kind === "refund" ? "Back to wallet balance" : W),
    status: kind === "refund" ? "Refunded" : kind === "withdraw" && now - x.at < SETTLE_MS ? "Pending" : "Successful",
  };
});
// Services on the Receipts page. Refunds, withdrawals and failed payments have no receipt.
export const SERVICES = [
  { k: "question", name: "Text Questions" }, { k: "appointment", name: "Appointments" }, { k: "call", name: "Instant Call" }, { k: "chat", name: "Instant Chat" },
  { k: "plan", name: "Subscriptions" }, { k: "offer", name: "Offers", icon: "plan" }, { k: "recharge", name: "Add Money" },
];
export const isReceipt = (t) => t.status !== "Failed" && SERVICES.some((s) => s.k === t.svc);
// "To Arvind Nair · Instant Chat session" / "From Your UPI ID · Wallet recharge"
export const txWho = (t) => (t.party ? (t.amt > 0 ? "From " : "To ") + t.party : "");
export const txLine = (t) => [txWho(t), t.purpose].filter(Boolean).join(" · ");
export const PARTY_LABEL = { recharge: "Added from", withdraw: "Sent to", refund: "Refunded by" };
export const SEED_BANK = { holder: "Aarav Mehta", bankName: "HDFC Bank", acct: "50100234564821", ifsc: "HDFC0001234" };
