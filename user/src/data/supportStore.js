// Support tickets for Help & Support. Saved in the browser (localStorage) so they survive leaving the page and reloading.
// Prototype data: nothing here is sent anywhere. The support team's replies and status changes are sample records;
// the user can only create tickets and reply. Tickets are never deleted.
import { useSyncExternalStore } from "react";

const KEY = "ac-support-v1";
const MIN = 60000, HOUR = 3600000, DAY = 86400000;

export const SUPPORT_STATUSES = ["Open", "In Progress", "Waiting for User", "Resolved", "Closed"];
export const USER_NAME = "You";
export const SUPPORT_NAME = "Support Team";

const m = (id, from, text, at, atts) => ({ id, from, name: from === "user" ? USER_NAME : SUPPORT_NAME, role: from === "user" ? "You" : "Platform Support", text, at, atts: atts || [] });

// First visit: one sample ticket for every status. The next new ticket is TCK-1201.
const seed = () => {
  const now = Date.now();
  return {
    v: 1,
    seq: 1201,
    tickets: [
      { id: "TCK-1200", cat: "Payment & Wallet", subject: "Wallet top-up not reflected", desc: "I added ₹500 to my wallet by UPI. The money left my bank account but my wallet balance did not change.", relId: "TXN-48213", atts: ["upi-receipt.png"], status: "Open", created: now - 25 * MIN, updated: now - 25 * MIN, reopen: false,
        msgs: [], hist: [{ status: "Open", at: now - 25 * MIN }] },
      { id: "TCK-1196", cat: "Service Issues", subject: "Instant call disconnected after 2 minutes", desc: "My instant call with the astrologer ended after 2 minutes although I had paid for 10.", relId: "IC-3321", atts: [], status: "In Progress", created: now - 2 * DAY, updated: now - 3 * HOUR, reopen: false,
        msgs: [m("a1", "support", "Thanks for reporting this. We are checking the call log and will confirm any refund due.", now - 3 * HOUR)],
        hist: [{ status: "Open", at: now - 2 * DAY }, { status: "In Progress", at: now - 3 * HOUR }] },
      { id: "TCK-1190", cat: "Account & Profile", subject: "Unable to change my mobile number", desc: "The verification code never arrives when I try to change my mobile number.", relId: "", atts: [], status: "Waiting for User", created: now - 4 * DAY, updated: now - 1 * DAY, reopen: false,
        msgs: [m("b1", "support", "Could you tell us which number you are trying to add, and whether you see any error message?", now - 1 * DAY)],
        hist: [{ status: "Open", at: now - 4 * DAY }, { status: "In Progress", at: now - 3 * DAY }, { status: "Waiting for User", at: now - 1 * DAY }] },
      { id: "TCK-1182", cat: "Technical Issues", subject: "App closes when I open my Kundli", desc: "The app closes by itself every time I open a saved Kundli.", relId: "Kundli", atts: ["crash-screen.png"], status: "Resolved", created: now - 9 * DAY, updated: now - 6 * DAY, reopen: false,
        msgs: [m("c1", "support", "We found the problem and released a fix. Please update the app and try again.", now - 7 * DAY), m("c2", "user", "It works now, thank you!", now - 6 * DAY - 2 * HOUR), m("c3", "support", "Glad to hear it. We are marking this ticket as resolved.", now - 6 * DAY)],
        hist: [{ status: "Open", at: now - 9 * DAY }, { status: "In Progress", at: now - 8 * DAY }, { status: "Resolved", at: now - 6 * DAY }] },
      { id: "TCK-1170", cat: "Astrologer & Social Activities", subject: "Inappropriate comment on an astrologer's post", desc: "A comment on a public post contained abusive language.", relId: "Karthik Subramanian", atts: [], status: "Closed", created: now - 20 * DAY, updated: now - 15 * DAY, reopen: false,
        msgs: [m("d1", "support", "The comment has been removed and the account has been warned.", now - 16 * DAY), m("d2", "support", "Closing this ticket. You can still read the full conversation here.", now - 15 * DAY)],
        hist: [{ status: "Open", at: now - 20 * DAY }, { status: "In Progress", at: now - 18 * DAY }, { status: "Resolved", at: now - 16 * DAY }, { status: "Closed", at: now - 15 * DAY }] },
    ],
  };
};
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1 && Array.isArray(s.tickets)) return s; } catch (e) { /* unreadable storage */ }
  return seed();
};
let state = load();
const listeners = new Set();
const commit = (next) => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };

export const useTickets = () => useSyncExternalStore(subscribe, () => state).tickets;
export const getTickets = () => state.tickets;

// Creates a ticket (status Open) and returns it.
export const createTicket = ({ cat, subject, desc, relId, atts }) => {
  const now = Date.now();
  const t = { id: "TCK-" + state.seq, cat, subject: subject.trim(), desc: desc.trim(), relId: (relId || "").trim(), atts: atts || [], status: "Open", created: now, updated: now, reopen: false, msgs: [], hist: [{ status: "Open", at: now }] };
  commit({ ...state, seq: state.seq + 1, tickets: [t].concat(state.tickets) });
  return t;
};

const patch = (id, fn) => commit({ ...state, tickets: state.tickets.map((t) => (t.id === id ? fn(t) : t)) });

// A reply stays inside the same ticket. It never changes the official status: only the support team does that.
export const replyToTicket = (id, text, atts) => {
  const now = Date.now();
  patch(id, (t) => ({ ...t, updated: now, msgs: t.msgs.concat([m("u" + now, "user", text.trim(), now, atts)]) }));
};

// Asks the support team to reopen a Resolved ticket. The status stays Resolved until the support team decides.
export const requestReopen = (id, reason) => {
  const now = Date.now();
  patch(id, (t) => ({ ...t, reopen: true, updated: now, msgs: t.msgs.concat([{ ...m("r" + now, "user", reason.trim() || "Please reopen this ticket.", now), reopenRequest: true }]) }));
};

export const openTicketCount = () => state.tickets.filter((t) => t.status !== "Resolved" && t.status !== "Closed").length;
export const useOpenTicketCount = () => useSyncExternalStore(subscribe, () => state.tickets.filter((t) => t.status !== "Resolved" && t.status !== "Closed").length);
