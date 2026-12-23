// Sample data for the Perks & Benefits page. Every figure here is an illustrative sample.
// Tiers and benefit-question counts follow D-31 (Silver 1 / Gold 3 / Platinum 4); prices reuse the sample TIERS.
import { ASTRO, TIERS } from "../../data/mockData";

export const DAY = 86400000;

export const TIER_ORDER = ["Silver", "Gold", "Platinum"];
export const TIER_RANK = { Silver: 1, Gold: 2, Platinum: 3 };
export const TIER_QUESTIONS = Object.fromEntries(TIERS.map((t) => [t.name, t.benefit]));
export const TIER_PRICE = Object.fromEntries(TIERS.map((t) => [t.name, t.price]));
export const PLAN_DAYS = 30;
export const BENEFIT_DAYS = 7;

// Astrologers with offers, posts and plan cards on this page (ids match data/mockData.js ASTRO).
export const PERK_ASTROS = {
  0: { name: "Meenakshi Iyer" },
  1: { name: "Arvind Nair" },
  3: { name: "Karthik Subramanian" },
};

export const fmtDate = (t) =>
  new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const RASI = ["Mesha", "Rishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
export const RASI_GLYPH = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const RASI_TEXT = [
  "Steady progress at work; a pending payment may clear.",
  "Good day for family talks. Avoid impulsive spending.",
  "New contacts bring useful ideas; keep documents ready.",
  "Health improves with routine. Evening favours short travel.",
  "Recognition from seniors; stay humble in discussions.",
  "Be careful with money; review commitments before signing.",
  "Friendships glow. Express feelings gently.",
  "Focus on learning; a mentor’s advice proves valuable.",
];
export const rasiLines = (seed) => RASI.map((_, i) => RASI_TEXT[(i * 3 + seed) % 8]);

// Decorative post artwork (inline SVG, no external images).
function art(k, glyph, c1, c2) {
  let stars = "";
  let x = k * 97;
  for (let i = 0; i < 34; i++) {
    x = (x * 73 + 41) % 997;
    const y = (x * 31) % 450;
    stars += `<circle cx='${x % 800}' cy='${y}' r='${1 + (x % 3)}' fill='#fff' opacity='.${3 + (x % 6)}'/>`;
  }
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'><defs><radialGradient id='g' cx='.72' cy='.3' r='1'>` +
    `<stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/></radialGradient></defs>` +
    `<rect width='800' height='450' fill='url(#g)'/>${stars}` +
    `<circle cx='560' cy='190' r='100' fill='none' stroke='#fff' stroke-opacity='.3' stroke-width='2'/>` +
    `<circle cx='560' cy='190' r='150' fill='none' stroke='#fff' stroke-opacity='.15'/>` +
    `<text x='560' y='235' font-size='130' text-anchor='middle' fill='#fff' fill-opacity='.92'>${glyph}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

export const CATEGORIES = ["All", "Daily Predictions", "Weekly Predictions", "Monthly Predictions", "Special Events"];

// vis: Public | Followers Only | Subscribers Only | Silver | Gold | Platinum
export const POSTS = [
  { id: "p1", by: 0, cat: "Daily Predictions", vis: "Public", t: "Today’s Rasi Palan", d: "Today, 6:00 AM", pv: "The Moon moves through Kataka with supportive aspects, a gentle day for settling pending tasks.", img: art(1, "☾", "#7a3b8f", "#1b1030"), rs: 1, l: 248, cb: 32, body: "The Moon moves through Kataka with supportive aspects from Jupiter. Morning hours favour calm decisions, while the afternoon suits meetings and paperwork.\nBest hours: 9:15–10:45 AM and 4:30–6:00 PM. Avoid important starts during Rahu Kalam (9:00–10:30 AM)." },
  { id: "p2", by: 0, cat: "Weekly Predictions", vis: "Followers Only", t: "Weekly Forecast", d: "Yesterday, 8:30 PM", pv: "Mercury and Venus bring a communicative week; Tuesday and Thursday look strongest.", rs: 2, l: 176, cb: 21, body: "Mercury and Venus together make this a communicative week. Messages, negotiations and small travel go well. Tuesday and Thursday are the strongest days; keep Saturday light." },
  { id: "p3", by: 0, cat: "Monthly Predictions", vis: "Subscribers Only", t: "Monthly Predictions for all Rasis", d: "Yesterday, 5:00 PM", pv: "A month of consolidation. Jupiter’s direct motion steadies career and finance for most Rasis.", img: art(3, "✦", "#E59A12", "#4A2257"), rs: 3, l: 312, cb: 44, body: "The month opens with Jupiter steady and strong, favouring consolidation over risk. Career movement is likely after the 12th; family matters ease by the third week." },
  { id: "p4", by: 0, cat: "Special Events", vis: "Silver", t: "Pournami Special · Full Moon", d: "2 days ago, 7:15 PM", pv: "What the full moon means for your Rasi, with simple remedies and timings.", img: art(4, "○", "#c9d4ff", "#2b2a6b"), ev: { date: "Full Moon evening", det: ["Full Moon in Mithuna–Kataka axis", "Best observed: sunset to midnight", "Remedy: light a ghee lamp, chant the Chandra mantra"] }, l: 141, cb: 18, body: "The Pournami highlights emotional clarity and closure. Those with the Moon in Mithuna or Kataka should avoid heated conversations, while Dhanus and Meena can expect fresh support." },
  { id: "p5", by: 1, cat: "Daily Predictions", vis: "Public", t: "Daily Guidance", d: "Today, 5:45 AM", pv: "A relationship-focused reading for each Rasi, with one small action for the day.", rs: 5, l: 97, cb: 9, body: "Today’s focus is listening. Each Rasi has one small action below that keeps relationships steady." },
  { id: "p6", by: 1, cat: "Special Events", vis: "Gold", t: "Year-End Planetary Alignment", d: "3 days ago, 9:00 PM", pv: "Detailed Rasi-wise outlook for the year-end alignment, with personal muhurat windows.", img: art(6, "✺", "#f4c14a", "#3a1b4a"), ev: { date: "Year-end", det: ["Multiple planets in close relationship", "Personal muhurat windows by Lagna", "Gold members receive remedies by Rasi"] }, l: 203, cb: 27, body: "This alignment concentrates energy around new beginnings. Detailed windows for each Lagna are listed below for members." },
  { id: "p7", by: 1, cat: "Monthly Predictions", vis: "Followers Only", t: "Love & Relationships Outlook", d: "4 days ago, 6:30 PM", pv: "Venus brings warmth to partnerships. See what the month holds for your Rasi.", img: art(7, "♡", "#d9558a", "#2f2a6b"), rs: 7, l: 268, cb: 39, body: "Venus supports partnerships through the month. Singles may meet someone through family or work; couples benefit from honest planning conversations." },
  { id: "p8", by: 3, cat: "Weekly Predictions", vis: "Subscribers Only", t: "Weekly Money Watch", d: "Yesterday, 10:00 AM", pv: "Which days favour financial decisions, and which Rasis should wait.", rs: 4, l: 88, cb: 12, body: "Wednesday and Friday favour financial discussions. Avoid large commitments on Saturday." },
  { id: "p9", by: 3, cat: "Daily Predictions", vis: "Platinum", t: "Platinum Brief · Auspicious Windows", d: "Today, 7:00 AM", pv: "Lagna-wise auspicious windows for signing, buying and starting new work.", img: art(9, "☉", "#e59a12", "#1f6f6b"), rs: 6, l: 64, cb: 7, body: "Platinum members get Lagna-wise windows. Choose the window that matches your Lagna for signing or starting something new." },
  { id: "p10", by: 3, cat: "Special Events", vis: "Public", t: "Amavasya · Rituals and Remedies", d: "2 days ago, 4:00 PM", pv: "A simple guide to observing the new moon.", ev: { date: "New Moon", det: ["New Moon in Vrischika", "Tarpanam after sunrise", "Charity favours Saturn-ruled items"] }, l: 152, cb: 15, body: "Amavasya is a day for remembrance and renewal. Perform tarpanam after sunrise and keep the evening quiet." },
];

export const COMMENTS_SEED = [
  { n: "Lakshmi Narayanan", t: "Very accurate last time, thank you!", r: [{ n: "Astrologer", t: "Glad it helped. Blessings 🙏" }] },
  { n: "Karthik S.", t: "Please share remedies for Simha too.", r: [] },
];

// Question offers are valid 7 days from purchase (D-07). Muhurtham Selection is a consultation, not a question slot, so it keeps 15 days.
export const OFFERS = [
  { id: "o1", by: 0, t: "Career Clarity Pack", ty: "Question pack", d: "Five focused questions on job change, promotion or business timing.", inc: "5 written questions", q: 5, orig: 599, p: 499, days: 7, badge: "Popular" },
  { id: "o2", by: 1, t: "Marriage Compatibility Reading", ty: "Detailed report", d: "Kundli matching with a written report and two follow-up questions.", inc: "Written report + 2 follow-up questions", q: 2, orig: 999, p: 899, days: 7, badge: "Limited offer" },
  { id: "o3", by: 3, t: "Muhurtham Selection", ty: "Consultation", d: "A 20-minute call and a shortlist of auspicious dates for your event.", inc: "One 20-minute call + date shortlist", q: 0, orig: 699, p: 699, days: 15 },
  { id: "o4", by: 1, t: "Quick Question", ty: "Single question", d: "One question answered within 24 hours.", inc: "1 written question", q: 1, orig: 149, p: 149, days: 7 },
];

// One plan per astrologer and tier.
export const PLANS = ASTRO.flatMap(({ id: a }) =>
  TIER_ORDER.map((tier) => ({ astro: Number(a), tier, price: TIER_PRICE[tier], days: PLAN_DAYS, q: TIER_QUESTIONS[tier] }))
);

export const PLATFORM_PERKS = [
  { n: "Ad-free reading", d: "Read all public content without interruptions.", tot: 0, used: 0 },
  { n: "Free horoscope report", d: "One personal horoscope summary each month.", tot: 1, used: 0 },
];
export const PLATFORM_PRICE = 149;
