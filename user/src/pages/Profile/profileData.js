// Sample (prototype) data and helpers for the Profile section. Nothing here is real account data.
export const ini = (n) => (n || "?").split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
// Profile photo: allowed types and size.
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
// Starting step of the change/add contact sheet. Changing an existing mobile number or email first confirms the current one with a code
// (steps 0 and 1); adding one when none exists starts at the new value (step 2). Step 3 verifies the new value.
export const verifyStart = (s, type) => ({ modal: "verify", vType: type, vStep: (type === "mobile" ? s.mobile : s.email) ? 0 : 2, vVal: "", vCode: "", vErr: "" });
export const mobM = (m) => (m ? "+91 ••••• " + m.replace(/\D/g, "").slice(-4) : "");
export const emM = (e) => (e ? e[0] + "•••" + e.slice(e.indexOf("@")) : "");
// Linked Google accounts (sign in with one tap). Gmail ignores dots and capitals, so the same account is found in any spelling.
export const MAX_GOOGLE = 3;
const gKey = (a) => a.trim().toLowerCase().replace(/@gmail\.com$/, "").replace(/\./g, "");
export const googleErr = (list, a) => (!/^[a-z0-9][a-z0-9.]*(\+[a-z0-9.]+)?@gmail\.com$/i.test(a.trim()) ? "Enter a valid Gmail address, for example name@gmail.com." : list.some((x) => gKey(x) === gKey(a)) ? "This Google account is already added." : "");
// Opens the Change password form on Login & Security and puts the cursor in it.
export const openPassword = (set) => { set({ modal: "", pwOpen: true }); setTimeout(() => { const el = document.getElementById("pf-p1"); if (el) { el.scrollIntoView({ block: "center" }); el.focus(); } }, 60); };
export const pwScore = (p) => (p.length >= 12 ? "Strong" : p.length >= 8 && /\d/.test(p) ? "Good" : p ? "Weak" : "–");
export const pwOK = (p, q) => (p.length < 8 || !/\d/.test(p) ? "Use at least 8 characters including a number." : p !== q ? "Passwords do not match." : "");

export const LANGS = ["English", "Tamil"];
// A saved language that is no longer offered shows as English.
export const langOf = (l) => (LANGS.indexOf(l) >= 0 ? l : "English");
// Every notification source has its own switch and can be turned off by hand. warn = what you may miss when it is off.
export const SOURCES = [
  ["appt", "Appointments", "You may miss reminders for your upcoming appointments."],
  ["text", "Text Questions"],
  ["call", "Instant Call & Chat"],
  ["live", "Live Sessions"],
  ["subs", "Subscriptions"],
  ["posts", "Posts and updates from astrologers you follow"],
  ["remedy", "Remedy Tracker"],
  ["pay", "Payments & Wallet", "You may miss payment, refund and wallet alerts."],
  ["security", "Security", "You may miss alerts about new logins and your account's safety."],
  ["account", "Account alerts", "You may miss important notices about your account."],
  ["offers", "Offers and promotions"],
];
// Critical sources are always on and cannot be switched off.
export const CRITICAL = ["appt", "text", "subs", "pay", "security", "account"];
export const DEFAULT_CATS = { appt: true, text: true, call: true, live: true, subs: true, posts: true, remedy: true, pay: true, security: true, account: true, offers: false };
export const ALL_OFF = Object.fromEntries(SOURCES.map(([k]) => [k, CRITICAL.includes(k)]));
export const IMPACT = [["Active appointments", "1 upcoming: 3 Dec, 6:00 PM", 1], ["Pending text questions", "1 awaiting an answer", 1], ["Active subscriptions", "2 subscriptions", 2], ["Wallet balance", "₹240.00 remaining", 1], ["Pending refunds", "1 refund of ₹150 in progress", 1], ["Open disputes", "None", 0], ["Open support tickets", "2 tickets open", 1]];
export const DATA_LABELS = ["Not requested", "Requested", "Preparing", "Ready"];
export const DELETE_REASONS = ["I no longer need the service", "Privacy concerns", "Switching to another app", "Other"];

export const INIT = {
  photo: true, photoUrl: "", lang: "English", dailyTime: "07:00", remedyOn: true, remedyTime: "07:30", mobile: "9876543210", email: "priya.raman@example.com",
  ed: { name: "", gender: "", dob: "", place: "", lang: "English", theme: "Light", photo: true, photoUrl: "", photoErr: "" }, nameErr: false,
  onlyFirst: true, kundliPaid: false, analytics: true, personalised: true, marketing: false,
  push: true, inapp: true, cats: { ...DEFAULT_CATS }, prevCats: null,
  google: ["priya.raman@gmail.com"], gView: "list", gPick: "", out: [], outId: 0, outTip: false, pwOpen: false, pwCur: "", pwNew: "", pwConf: "", pwErr: "",
  sessions: [
    { id: 1, device: "Chrome on Pixel 8", loc: "Chennai, India", last: "Active now", cur: true, kind: "device" },
    { id: 2, device: "Safari on iPad", loc: "Bengaluru, India", last: "Yesterday, 9:12 PM", cur: false, kind: "tablet" },
    { id: 3, device: "Edge on Windows", loc: "Coimbatore, India", last: "8 days ago, 6:40 PM", cur: false, kind: "laptop" },
  ],
  blkOpen: false,
  blocked: [{ id: 1, name: "Pt. Mohan Das", type: "Astrologer" }, { id: 2, name: "user_9281", type: "User" }],
  dataStatus: 0, deactivated: false, dStep: 0, resolved: false, delReason: "", delAck: false, delDone: false,
  modal: "", vType: "mobile", vStep: 1, vVal: "", vCode: "", vErr: "", rStep: 1, rVia: "Mobile", rCode: "", rPw: "", rPw2: "", rErr: "", consentOn: false, delType: "",
};

// Devices still logged in; `out` holds the ids that were logged out.
export const activeSessions = (s) => s.sessions.filter((x) => x.cur || !s.out.includes(x.id));

// Language, reminder, Google login and logged-out device choices are kept in the browser so they survive leaving the Profile screens.
const PK = "ac-profile-prefs-v1";
export const loadPrefs = () => {
  try {
    const { googleLinked, ...p } = JSON.parse(localStorage.getItem(PK) || "{}") || {}; // googleLinked: the older single on/off choice
    if (!Array.isArray(p.google)) { delete p.google; if (googleLinked === false) p.google = []; }
    return p;
  } catch (e) { return {}; }
};
export const savePrefs = (s) => { try { localStorage.setItem(PK, JSON.stringify({ lang: s.lang, dailyTime: s.dailyTime, remedyOn: s.remedyOn, remedyTime: s.remedyTime, google: s.google, out: s.out })); } catch (e) { /* storage unavailable */ } };
