// Home dashboard helpers: sample Panchang, Astrology Updates selection and the offer / live ticker items.
// The Panchang here is an approximation computed from the date; it is not an almanac.
import { POSTS, TIER_RANK, PERK_ASTROS, OFFERS } from "../Perks/perksData";
import { FEATURED, UPCOMING } from "../Live/liveData";

const NAKSHATRA = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
const TITHI = ["Prathama", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// By weekday (Sunday = 0). Rahu Kalam and Yamagandam follow the usual fixed weekday pattern.
const RAHU = ["4:30 – 6:00 PM", "7:30 – 9:00 AM", "3:00 – 4:30 PM", "12:00 – 1:30 PM", "1:30 – 3:00 PM", "10:30 AM – 12:00 PM", "9:00 – 10:30 AM"];
const YAMA = ["12:00 – 1:30 PM", "10:30 AM – 12:00 PM", "9:00 – 10:30 AM", "7:30 – 9:00 AM", "6:00 – 7:30 AM", "3:00 – 4:30 PM", "1:30 – 3:00 PM"];
const NALLA = ["6:30 – 7:30 AM", "7:30 – 8:30 AM", "8:30 – 9:30 AM", "9:30 – 10:30 AM", "10:30 – 11:30 AM", "11:30 AM – 12:30 PM", "12:30 – 1:30 PM"];

const rad = (d) => (d * Math.PI) / 180;
const wrap = (d) => ((d % 360) + 360) % 360;

export function panchang(now) {
  const t = new Date(now);
  const at = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 6, 0, 0); // Panchang is reckoned at sunrise
  const d = at.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const m = rad(134.963 + 13.064993 * d);
  const moon = wrap(218.316 + 13.176396 * d + 6.289 * Math.sin(m));
  const g = rad(357.528 + 0.9856003 * d);
  const sun = wrap(280.46 + 0.9856474 * d + 1.915 * Math.sin(g));
  const ayan = 23.857 + 0.01397 * (d / 365.25);
  const nak = NAKSHATRA[Math.floor(wrap(moon - ayan) / (360 / 27))];
  const ti = Math.floor(wrap(moon - sun) / 12) + 1; // 1..30
  const paksha = ti <= 15 ? "Shukla" : "Krishna";
  const n = ((ti - 1) % 15) + 1;
  const name = ti === 15 ? "Pournami" : ti === 30 ? "Amavasya" : TITHI[n - 1];
  const wd = t.getDay();
  return {
    dateText: t.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }),
    dayText: DAYS[wd],
    rows: [
      ["Tithi", ti === 15 || ti === 30 ? name : paksha + " " + name],
      ["Nakshatra", nak],
      ["Nalla Neram", NALLA[wd]],
      ["Rahu Kalam", RAHU[wd]],
      ["Yamagandam", YAMA[wd]],
    ],
    rahu: RAHU[wd],
  };
}

// ---- Astrology Updates (3 cards) ----
const ageOf = (d) => {
  const day = /Yesterday/.test(d) ? 1 : /(\d+) days? ago/.test(d) ? Number(RegExp.$1) : 0;
  const tm = /(\d+):(\d+) (AM|PM)/.exec(d);
  const mins = tm ? ((Number(tm[1]) % 12) + (tm[3] === "PM" ? 12 : 0)) * 60 + Number(tm[2]) : 0;
  return day * 1440 - mins; // smaller = newer
};

// rel = { follows: [astroId], subs: { astroId: { tier, expiresAt } } } from the app state.
export function astrologyUpdates(rel, now, limit = 3) {
  const follows = new Set(rel.follows || []);
  const subs = rel.subs || {};
  const activeSub = (a) => !!subs[a] && subs[a].expiresAt > now;
  const out = [];
  POSTS.forEach((p) => {
    const sub = activeSub(p.by);
    const fol = follows.has(p.by) || sub;
    if (p.vis !== "Public" && !fol) return; // never surface exclusive content from astrologers the user has no link with
    let ok = true;
    if (p.vis === "Followers Only") ok = fol;
    else if (p.vis === "Subscribers Only") ok = sub;
    else if (TIER_RANK[p.vis]) ok = sub && TIER_RANK[subs[p.by].tier] >= TIER_RANK[p.vis];
    out.push({ p, locked: !ok, name: PERK_ASTROS[p.by].name, score: ageOf(p.d) - (sub ? 2160 : fol ? 720 : 0) });
  });
  return out.sort((a, b) => a.score - b.score).slice(0, limit);
}

// ---- Ticker items for offers and live sessions (sample data with real validity windows) ----
const LOAD = Date.now();
const OFFER_END = { o1: LOAD + 20 * 3600000, o2: LOAD + 3 * 86400000 };
const LIVE_NOW_END = LOAD + 40 * 60000;

export function extraTicker(now, go) {
  const out = [];
  OFFERS.filter((o) => OFFER_END[o.id] && OFFER_END[o.id] > now).forEach((o) => {
    const h = Math.ceil((OFFER_END[o.id] - now) / 3600000);
    out.push({ key: "offer" + o.id, icon: "🏷", text: "Offer: " + o.t + " ₹" + o.p + " · ends in " + (h < 48 ? h + " hr" : Math.ceil(h / 24) + " days"), go: go.offers });
  });
  if (FEATURED.isLive && LIVE_NOW_END > now) out.push({ key: "livenow", icon: "🔴", text: "Live now: " + FEATURED.name + " · " + FEATURED.topic, go: go.live });
  UPCOMING.forEach((u) => {
    const at = new Date(u.at[0], u.at[1], u.at[2], u.at[3], u.at[4]).getTime();
    if (at > now && at - now <= 86400000) out.push({ key: "live" + u.id, icon: "📡", text: "Live today: " + u.name + " · " + u.topic + " (" + u.when.split("·").pop().trim() + ")", go: go.live });
  });
  return out;
}
