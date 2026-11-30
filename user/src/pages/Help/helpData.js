// Help & Support content: ticket categories, Related ID hints, status look and FAQs.
// Tickets are for the platform support team only. Text Question disputes are a separate workflow.
export const CATEGORIES = ["Payment & Wallet", "Account & Profile", "Astrologer & Social Activities", "Service Issues", "Technical Issues"];

// Related ID per category: label, hint and sample suggestions. null = not needed for that category.
export const RELATED = {
  "Payment & Wallet": { label: "Transaction or payment ID", hint: "e.g. TXN-48213", sugg: ["TXN-48213", "TXN-48177"] },
  "Account & Profile": null,
  "Astrologer & Social Activities": { label: "Astrologer or activity reference", hint: "Astrologer name or post title", sugg: ["Meenakshi Iyer", "Arvind Nair", "Karthik Subramanian"] },
  "Service Issues": { label: "Appointment, instant call or instant chat ID", hint: "e.g. APT-2104, IC-3321", sugg: ["APT-2104", "IC-3321", "IM-1187"] },
  "Technical Issues": { label: "Related screen or service (optional)", hint: "e.g. Wallet, Kundli", sugg: ["Home", "Wallet", "Kundli", "Ask Question"] },
};

export const STATUS_TONE = { Open: "bl", "In Progress": "wn", "Waiting for User": "bd", Resolved: "ok", Closed: "nt" };

export const FAQS = [
  ["Can I dispute an answer?", "Only Text Questions can be disputed, within 7 days after you receive the answer, to ask for an additional answer. Appointments, Instant Calls and Instant Chats have no dispute option. For other problems, create a support ticket."],
  ["When do question slots expire?", "A purchased slot must be used within 7 days of purchase. Holding it does not extend this, and expired slots are not refunded."],
  ["Which notifications can I turn off?", "Appointment, question, payment and wallet, subscription, security and account alerts are always on. You can turn off the other sources in Notification Preferences. Push and in-app are the available channels."],
  ["Can I review a consultation?", "Yes. After an Appointment, Instant Call or Instant Chat you can give a 1–5 star rating and, if you like, written feedback. A submitted review cannot be edited or deleted by you; to ask for a change, create a support ticket."],
];

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtDate = (t) => { const d = new Date(t); return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); };
export const fmtDateTime = (t) => { const d = new Date(t); let h = d.getHours(); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return fmtDate(t) + ", " + h + ":" + String(d.getMinutes()).padStart(2, "0") + " " + ap; };
export const ago = (t) => {
  const s = Math.max(0, Date.now() - t), m = Math.round(s / 60000);
  if (m < 1) return "just now"; if (m < 60) return m + " min ago";
  const h = Math.round(m / 60); if (h < 24) return h + " hr ago";
  const d = Math.round(h / 24); return d + (d === 1 ? " day ago" : " days ago");
};
