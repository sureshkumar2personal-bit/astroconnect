// Sample (prototype) data and helpers for the Profile section. Nothing here is real account data.
export const ini = (n) => (n || "?").split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
// Profile photo: allowed types and size.
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_MB = 5;
// Starting step of the change/add contact sheet. Changing an existing mobile number or email first confirms the current one with a code
// (steps 0 and 1); adding one when none exists starts at the new value (step 2). Step 3 verifies the new value.
export const verifyStart = (s, type) => ({ modal: "verify", vType: type, vStep: (type === "mobile" ? s.mobile : s.email) ? 0 : 2, vVal: "", vCode: "", vErr: "" });
export const mobM = (m) => (m ? "+91 ••••• " + m.replace(/\D/g, "").slice(-4) : "");
export const emM = (e) => (e ? e[0] + "•••" + e.slice(e.indexOf("@")) : "");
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
export const AUDS = [["pub", "Public", "Anyone can see what you allow."], ["fol", "Followers", "Only people who follow you."], ["sub", "Subscribers", "Only your subscribers."]];
export const VIS_LABELS = ["Profile details", "Profile photo", "Following list", "Subscriptions", "Public activity / profile info"];
export const audOpts = (a) => (a.pub ? ["Everyone", "Only me"] : a.fol && a.sub ? ["Followers", "Subscribers", "Followers & Subscribers", "Only me"] : a.fol ? ["Followers", "Only me"] : ["Subscribers", "Only me"]);
export const IMPACT = [["Active appointments", "1 upcoming: 3 Dec, 6:00 PM", 1], ["Pending text questions", "1 awaiting an answer", 1], ["Active subscriptions", "2 subscriptions", 2], ["Wallet balance", "₹240.00 remaining", 1], ["Pending refunds", "1 refund of ₹150 in progress", 1], ["Open disputes", "None", 0], ["Open support tickets", "2 tickets open", 1]];
export const DATA_LABELS = ["Not requested", "Requested", "Preparing", "Ready"];
export const DELETE_REASONS = ["I no longer need the service", "Privacy concerns", "Switching to another app", "Other"];

export const INIT = {
  photo: true, photoUrl: "", lang: "English", dailyTime: "07:00", remedyOn: true, remedyTime: "07:30", mobile: "9876543210", email: "priya.raman@example.com",
  ed: { name: "", gender: "", dob: "", place: "", lang: "English", theme: "Light", photo: true, photoUrl: "", photoErr: "" }, nameErr: false,
  onlyFirst: true, kundliPaid: false, analytics: true, personalised: true, marketing: false,
  push: true, inapp: true, cats: { ...DEFAULT_CATS }, prevCats: null,
  googleLinked: true, pwOpen: false, pwCur: "", pwNew: "", pwConf: "", pwErr: "",
  sessions: [
    { id: 1, device: "Chrome on Pixel 8", loc: "Chennai, India", last: "Active now", cur: true },
    { id: 2, device: "Safari on iPad", loc: "Bengaluru, India", last: "Yesterday, 9:12 PM", cur: false },
    { id: 3, device: "Edge on Windows", loc: "Coimbatore, India", last: "8 days ago, 6:40 PM", cur: false },
  ],
  aud: { pub: false, fol: true, sub: true }, visOpen: false, blkOpen: false,
  vis: { v0: "Followers & Subscribers", v1: "Followers & Subscribers", v2: "Followers", v3: "Only me", v4: "Followers" },
  blocked: [{ id: 1, name: "Pt. Mohan Das", type: "Astrologer" }, { id: 2, name: "user_9281", type: "User" }],
  dataStatus: 0, deactivated: false, dStep: 0, resolved: false, delReason: "", delAck: false, delDone: false,
  modal: "", vType: "mobile", vStep: 1, vVal: "", vCode: "", vErr: "", rStep: 1, rVia: "Mobile", rCode: "", rPw: "", rPw2: "", rErr: "", consentOn: false, delType: "",
};

// Language and reminder choices are kept in the browser so they survive leaving the Profile screens.
const PK = "ac-profile-prefs-v1";
export const loadPrefs = () => { try { return JSON.parse(localStorage.getItem(PK) || "{}") || {}; } catch (e) { return {}; } };
export const savePrefs = (s) => { try { localStorage.setItem(PK, JSON.stringify({ lang: s.lang, dailyTime: s.dailyTime, remedyOn: s.remedyOn, remedyTime: s.remedyTime })); } catch (e) { /* storage unavailable */ } };
