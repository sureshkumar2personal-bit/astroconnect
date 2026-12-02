// Per-user profile records (local data). Every record set is generated from
// a fixed seed derived from the User ID, so a profile always shows the same
// records. All dates fall between the user's registration and their Last
// Active time (user actions) or the data snapshot (system events).
//
// Rules followed (docs/03-platform-admin/04-people-management/user-management.md):
// - Wallet: balance = completed transactions only; Pending / Failed / Reversed
//   never change it; one refund credit per refund; withdrawals keep ₹500 (D-32).
// - Text Questions: 30-day deadline (D-18); user-facing statuses (D-25).
// - Appointments: voice-only, 15 / 30 minutes (D-40); one user reschedule;
//   astrologer cancellation → full refund to Wallet (D-41).
// - Calls / Chats: prepaid packages (min 5 min), extensions, no early-end
//   refund (D-45). No per-minute billing.
// - Subscriptions: Silver / Gold / Platinum benefit questions 1 / 3 / 4
//   (D-31); auto-renewal off by default (D-36); failed payments are not
//   subscriptions. Amounts and periods are per-record values (PP-16 on hold).
// - Remedies: statuses and daily progress per 08-remedy-management.md.

import { DAY, HOUR, MIN, hashString, iso, mulberry32, pad, snapshotTime } from './seed.js';
import { favouritesFor } from '../astrologerLinks.js';
import { KAVYA_ID, generateAssistants } from './assistantsMock.js';
import { PRESENTATION_DEMO, PRESENTATION_MINIMUMS, PRESENTATION_SHARES, astroHistoryStart, historyStart, presentationClock } from './presentationDemo.js';

// Re-exported for existing importers.
export { hashString, mulberry32, snapshotTime };

/**
 * The time range a user's records are generated in. `registered` is the
 * real registration time; `reg` is the start of the record history, which
 * presentation mode (presentationDemo.js) can place earlier.
 */
// Assistants allowed to create wallet adjustment requests (Create on Wallet
// Overview or User Wallet Deposits), cached per presentation clock.
let requesterCache = null;
function walletRequesters(now) {
  const key = presentationClock(now);
  if (requesterCache?.key !== key) {
    const can = (a) => (a.permissions['Wallet Overview'] ?? []).includes('Create') || (a.permissions['User Wallet Deposits'] ?? []).includes('Create');
    requesterCache = { key, list: generateAssistants(now).filter((a) => a.status === 'Active' && a.acceptedAt && can(a)) };
  }
  return requesterCache.list;
}

export function profileWindow(user, now = new Date()) {
  const snapshot = presentationClock(now);
  const registered = Math.min(new Date(user.registeredAt).getTime(), snapshot);
  const reg = historyStart(user.id, registered, snapshot);
  let last = Math.max(registered, Math.min(new Date(user.lastActiveAt).getTime(), snapshot));
  if (PRESENTATION_DEMO) {
    // Presentation only: when none of the user's assigned astrologers was
    // active during the user's own window, extend the window to the snapshot.
    const ts = (v) => new Date(v).getTime();
    const overlaps = favouritesFor(user.id).some((a) => Math.min(last, ts(a.lastActiveAt)) > Math.max(reg, astroHistoryStart(a, snapshot)) + DAY);
    if (!overlaps) last = snapshot;
  }
  const span = Math.max(last - reg, 1000);
  return {
    reg,
    registered,
    last,
    span,
    snapshot,
    at: (fraction) => reg + Math.floor(span * Math.min(Math.max(fraction, 0), 1)),
  };
}

// ---------- reference lists ----------
// Astrologers come from the shared directory (astrologersMock.js) through the
// reversible assignment in astrologerLinks.js (decision 1A).

const FEMALE = new Set([
  'Aditi', 'Ananya', 'Anitha', 'Bhavana', 'Deepa', 'Divya', 'Gayathri', 'Harini', 'Janani', 'Kavya',
  'Keerthana', 'Lakshmi', 'Lavanya', 'Meera', 'Meena', 'Nandini', 'Nisha', 'Pooja', 'Priya', 'Ramya',
  'Saranya', 'Shalini', 'Shreya', 'Sneha', 'Sowmya', 'Swathi', 'Uma', 'Vidya', 'Yamini', 'Zoya',
  'Farah', 'Mary', 'Ayesha', 'Neha', 'Tanvi', 'Pallavi', 'Rekha',
]);

const PLACES = [
  ['Anna Nagar', 'Chennai', 'Tamil Nadu'],
  ['Indiranagar', 'Bengaluru', 'Karnataka'],
  ['Banjara Hills', 'Hyderabad', 'Telangana'],
  ['Andheri West', 'Mumbai', 'Maharashtra'],
  ['Kothrud', 'Pune', 'Maharashtra'],
  ['Kakkanad', 'Kochi', 'Kerala'],
  ['RS Puram', 'Coimbatore', 'Tamil Nadu'],
  ['KK Nagar', 'Madurai', 'Tamil Nadu'],
  ['Malviya Nagar', 'New Delhi', 'Delhi'],
  ['Salt Lake', 'Kolkata', 'West Bengal'],
  ['Navrangpura', 'Ahmedabad', 'Gujarat'],
  ['Vaishali Nagar', 'Jaipur', 'Rajasthan'],
];

const LANGUAGES = ['English', 'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Malayalam'];
const DEVICES = [
  'Android 14 · Samsung Galaxy A54',
  'Android 13 · Redmi Note 12',
  'iOS 17 · iPhone 13',
  'Android 14 · OnePlus Nord CE 3',
  'iOS 18 · iPhone 15',
];
const APP_VERSIONS = ['2.3.1', '2.4.0', '2.4.2', '2.5.0'];

const QUESTIONS = [
  'When is a favourable period to change my job this year?',
  'Will my business partnership with my friend be successful?',
  'What does my chart say about marriage timing?',
  'Is it a good time to buy a house in the next twelve months?',
  'My son is preparing for exams. Which period is supportive for him?',
  'I have frequent health worries. What does Saturn’s transit indicate for me?',
  'Should I accept the overseas job offer I received?',
  'When will my financial situation become more stable?',
];

const ANSWERS = [
  'Based on your birth chart, the period after the Jupiter transit into your tenth house is supportive. Plan the change after mid-year and avoid signing during the retrograde phase.',
  'The seventh house is well placed and the partnership shows promise. Formalise roles and responsibilities in writing before you begin.',
  'Venus and the seventh lord are strong in the coming dasha. A favourable window opens within the next eighteen months.',
  'Your fourth house is activated by Jupiter. Property decisions are supported, preferably after careful document checks.',
  'Mercury’s position supports focused study. The months ahead are favourable; a steady routine will help.',
  'Saturn’s transit asks for discipline rather than worry. Regular routines and the suggested remedy will bring steadiness.',
];

const REMEDIES = [
  {
    title: 'Hanuman Chalisa recitation',
    instructions: 'Recite the Hanuman Chalisa every morning after bathing, facing east.',
    steps: ['Light a lamp', 'Recite the Hanuman Chalisa once', 'Offer jaggery and roasted gram'],
  },
  {
    title: 'Saturday sesame oil lamp',
    instructions: 'Light a sesame oil lamp near a peepal tree in the evening.',
    steps: ['Prepare the sesame oil lamp', 'Light it at sunset', 'Sit quietly for five minutes'],
  },
  {
    title: 'Surya Arghya at sunrise',
    instructions: 'Offer water to the rising sun from a copper vessel.',
    steps: ['Fill a copper vessel with water', 'Offer water while facing the sun', 'Chant the Gayatri mantra three times'],
  },
  {
    title: 'Feeding birds on Wednesdays',
    instructions: 'Feed green gram to birds every Wednesday morning.',
    steps: ['Soak green gram overnight', 'Offer it to birds in the morning'],
  },
  {
    title: 'Lakshmi mantra meditation',
    instructions: 'Chant the Mahalakshmi mantra 108 times on a lotus-seed mala.',
    steps: ['Sit facing north', 'Chant the mantra 108 times', 'Close with a short prayer'],
  },
  {
    title: 'Donation of rice on Mondays',
    instructions: 'Donate a small measure of rice to someone in need every Monday.',
    steps: ['Set aside one measure of rice', 'Donate it before noon'],
  },
];

const COMPLAINTS = {
  Appointment: 'The astrologer joined the appointment late and the call disconnected twice.',
  Call: 'The call audio was unclear for several minutes during my session.',
  Chat: 'Messages were delayed and the chat showed a reconnecting banner repeatedly.',
  Subscription: 'My subscription benefit question was not shown after renewal.',
  Payment: 'Payment was deducted from my bank account but the app showed a failure.',
  Wallet: 'My wallet top-up is not reflected in the balance.',
  Login: 'I am unable to sign in on my new phone with my registered mobile number.',
  'Technical problem': 'The app closes when I open the Remedy Tracker.',
};

const DISPUTE_REASONS = [
  'The answer did not address the timing I asked about.',
  'The answer seems general and does not refer to my birth details.',
  'I asked about my career, but the answer focuses on marriage.',
];

// ---------- generator ----------

/** Full record set for one user (memoise in the caller). */
export function generateProfile(user, now = new Date(), focusAstrologerId = null) {
  const rand = mulberry32(hashString(user.id));
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const chance = (p) => rand() < p;
  const between = (a, b) => a + Math.floor(rand() * Math.max(0, b - a));
  const num = user.id.replace(/\D/g, '');

  const activity = profileWindow(user, now);
  const { reg, registered, last, snapshot } = activity;
  const at = activity.at;
  const ageDays = (last - reg) / DAY;
  // Records added only by presentation mode use their own stream, so the
  // normally generated records stay the same.
  const prand = mulberry32(hashString(`${user.id}:presentation`));
  const pbetween = (a, b) => a + Math.floor(prand() * Math.max(0, b - a));
  const userTime = (t) => Math.min(Math.max(t, reg), last);

  const seq = {};
  const nextId = (prefix) => {
    seq[prefix] = (seq[prefix] ?? 0) + 1;
    return `${prefix}-${num}${pad(seq[prefix])}`;
  };

  // ---------- personal ----------
  const [given] = user.name.split(' ');
  const gender = FEMALE.has(given) ? 'Female' : 'Male';
  const age = 21 + Math.floor(rand() * 38);
  const dob = new Date(reg);
  dob.setFullYear(dob.getFullYear() - age);
  dob.setMonth(Math.floor(rand() * 12), 1 + Math.floor(rand() * 28));
  const [locality, city, state] = pick(PLACES);
  const birthPlace = pick(PLACES);
  const birthHour = Math.floor(rand() * 24);
  const birthMinute = Math.floor(rand() * 60);
  const registrationMethod = pick(['Mobile number', 'Mobile number', 'Email', 'Google']);
  const device = pick(DEVICES);

  const personal = {
    gender,
    dateOfBirth: dob.toISOString().slice(0, 10),
    location: `${locality}, ${city}, ${state}`,
    birth: {
      date: dob.toISOString().slice(0, 10),
      time: `${pad(birthHour, 2)}:${pad(birthMinute, 2)}`,
      place: `${birthPlace[1]}, ${birthPlace[2]}`,
    },
  };

  // ---------- preferences, consent, referral ----------
  const marketingAtReg = chance(0.6);
  const consentHistory = [
    { at: iso(registered), item: 'Terms of Service', action: 'Accepted', version: 'v3.1' },
    { at: iso(registered + 2000), item: 'Privacy Policy', action: 'Accepted', version: 'v2.4' },
    { at: iso(registered + 4000), item: 'Marketing notifications', action: marketingAtReg ? 'Granted' : 'Declined', version: '—' },
  ];
  let marketing = marketingAtReg;
  if (ageDays > 20 && chance(0.25)) {
    marketing = !marketing;
    consentHistory.push({
      at: iso(between(reg + 5 * DAY, last)),
      item: 'Marketing notifications',
      action: marketing ? 'Granted' : 'Withdrawn',
      version: '—',
    });
  }
  const referred = chance(0.28);
  const referrerNum = 100001 + Math.floor(rand() * Math.max(1, Number(num) - 100001));
  const preferences = {
    language: pick(LANGUAGES),
    notifications: { push: true, email: chance(0.7), sms: chance(0.45) },
    communication: pick(['Push notification', 'Email', 'SMS']),
    termsAcceptedAt: consentHistory[0].at,
    privacyAcceptedAt: consentHistory[1].at,
    marketingConsent: marketing,
    consentHistory: consentHistory.sort((a, b) => a.at.localeCompare(b.at)),
  };
  const ownCode = `${given.toUpperCase().slice(0, 5)}${num.slice(-3)}`;
  const referral = {
    referredBy: referred ? { id: `USR-${referrerNum}`, code: `AC${(referrerNum % 9000) + 1000}R` } : null,
    referralCodeUsed: referred ? `AC${(referrerNum % 9000) + 1000}R` : null,
    ownCode,
  };

  // ---------- services ----------
  const favs = favouritesFor(user.id);
  const ref = (a) => ({ id: a.id, name: a.name, status: a.status });
  const astroLast = (a) => new Date(a.lastActiveAt).getTime();
  // A service can only happen while both the user and the astrologer are active.
  // The astrologer's active period starts at its history start (presentationDemo.js).
  const windowOf = (a) => [Math.max(reg, astroHistoryStart(a, snapshot)) + MIN, Math.min(last, astroLast(a))];
  const windowedFavs = favs.filter((a) => {
    const [from, to] = windowOf(a);
    return to > from;
  });
  const targetFav = windowedFavs.find((a) => a.id === focusAstrologerId);
  const shortFocusWindow = targetFav ? windowOf(targetFav)[1] - windowOf(targetFav)[0] < HOUR : false;
  let forceTargetService = Boolean(targetFav);
  const pickFav = () => {
    if (forceTargetService) {
      forceTargetService = false;
      return targetFav;
    }
    return windowedFavs.length ? pick(windowedFavs) : pick(favs);
  };
  const SERVICE_WEIGHTS = [['text', 0.32], ['appointment', 0.2], ['call', 0.24], ['chat', 0.24]];
  const serviceCount = Math.min(28, Math.floor(ageDays / 18) + (ageDays > 2 ? Math.floor(rand() * 4) : 0));
  // Demo: established registered users should have visible service history.
  const minServices = ageDays > 120 ? 8 : ageDays > 60 ? 6 : ageDays > 14 ? 3 : ageDays > 2 ? 1 : 0;
  const eligibleMinutes = favs.reduce((total, fav) => {
    const [from, to] = windowOf(fav);
    return total + Math.max(0, (to - from) / MIN);
  }, 0);
  const windowCap = eligibleMinutes < HOUR ? 2 : eligibleMinutes < 6 * HOUR ? 4 : Infinity;
  const targetServiceCount = Math.max(Math.min(Math.max(serviceCount, minServices), windowCap), PRESENTATION_DEMO ? PRESENTATION_MINIMUMS.services : 0);
  const services = [];
  const payments = []; // wallet / direct payments for the ledger
  const refunds = [];

  for (let attempt = 0; attempt < targetServiceCount * 8 && services.length < targetServiceCount; attempt++) {
    const fav = pickFav();
    const [from, to] = windowOf(fav);
    if (to <= from) continue;
    const createdAt = between(from, to);
    const a = ref(fav);
    const method = chance(0.62) ? 'Wallet' : pick(['UPI', 'UPI', 'Card', 'Net Banking']);
    // Only services the astrologer offers (Service Information, AD-84).
    let offered = SERVICE_WEIGHTS.filter(([k]) => fav.offers[k]);
    if (shortFocusWindow && offered.some(([k]) => k === 'text')) offered = offered.filter(([k]) => k === 'text');
    let roll = rand() * offered.reduce((t, [, w]) => t + w, 0);
    let kind = offered[offered.length - 1][0];
    for (const [k, w] of offered) {
      if (roll < w) {
        kind = k;
        break;
      }
      roll -= w;
    }

    if (kind === 'text') {
      // Text Question
      const price = fav.charges.text;
      const id = nextId('TQ');
      const answeredAt = createdAt + between(6 * HOUR, 9 * DAY);
      const openedAt = createdAt + between(HOUR, Math.max(2 * HOUR, answeredAt - createdAt));
      const status = answeredAt <= snapshot ? 'Completed' : openedAt <= snapshot ? 'Pending' : 'New / Received';
      const attachments = chance(0.35)
        ? [{ name: 'horoscope-chart.pdf', type: 'PDF', size: '1.8 MB', sender: 'User', at: iso(createdAt) }]
        : [];
      if (status === 'Completed' && chance(0.3)) {
        attachments.push({ name: 'remedy-guidance.jpg', type: 'JPEG', size: '640 KB', sender: 'Astrologer', at: iso(answeredAt) });
      }
      services.push({
        id,
        type: 'Text Question',
        astrologer: a,
        createdAt: iso(createdAt),
        serviceAt: null,
        amount: price,
        paymentStatus: 'Success',
        method,
        status,
        question: pick(QUESTIONS),
        attachments,
        birthDetailsUsed: attachments.some((f) => f.sender === 'User')
          ? 'Horoscope file attached by the user'
          : `Profile birth details, shared with consent on ${new Date(createdAt).toLocaleDateString('en-IN')}`,
        answer: status === 'Completed' ? pick(ANSWERS) : null,
        answeredAt: status === 'Completed' ? iso(answeredAt) : null,
        deadline: iso(createdAt + 30 * DAY),
      });
      payments.push({ at: createdAt, serviceId: id, type: 'Text Question', amount: price, method });
      // Presentation: a few questions are never answered; after the 30-day
      // deadline they expire and are refunded automatically (AD-47, D-18).
      if (PRESENTATION_DEMO && createdAt + 30 * DAY + HOUR <= snapshot && prand() < 0.03) {
        const q = services.at(-1);
        q.status = 'Expired';
        q.answer = null;
        q.answeredAt = null;
        q.attachments = q.attachments.filter((f) => f.sender === 'User');
        q.paymentStatus = 'Refunded';
        refunds.push({ at: createdAt + 30 * DAY + 5 * MIN, amount: price, serviceId: id, serviceType: 'Text Question', reason: 'Not answered within 30 days — automatic refund' });
      }
    } else if (kind === 'appointment') {
      // Appointment
      const duration = chance(0.5) ? 15 : 30;
      const price = duration === 15 ? fav.charges.appointment15 : fav.charges.appointment30;
      const slot = (t) => {
        const d = new Date(t);
        d.setHours(9 + Math.floor(rand() * 11), chance(0.5) ? 0 : 30, 0, 0);
        return d.getTime();
      };
      let start = slot(createdAt + between(DAY, 15 * DAY));
      const reschedules = [];
      if (chance(0.2)) {
        const at = userTime(createdAt + between(HOUR, Math.max(2 * HOUR, start - createdAt - 12 * HOUR)));
        if (at < start - 12 * HOUR) {
          const to = slot(start + between(DAY, 5 * DAY));
          reschedules.push({ at: iso(at), from: iso(start), to: iso(to), by: 'User' });
          start = to;
        }
      }
      // No appointment after an astrologer's account stopped being active.
      if (fav.status !== 'Active' && start > astroLast(fav)) continue;
      const id = nextId('APT');
      let status = start > snapshot ? 'Confirmed' : 'Completed';
      let cancellation = null;
      let refund = null;
      if (status === 'Completed' && chance(0.15)) {
        const cancelAt = Math.max(createdAt + HOUR, start - between(2 * HOUR, 30 * HOUR));
        status = 'Cancelled';
        cancellation = { at: iso(cancelAt), by: 'Astrologer', reason: 'Astrologer cancelled the appointment; user chose a full refund to the Wallet.' };
        refund = { at: cancelAt + 20 * MIN, amount: price };
      }
      const notifications = [{ at: iso(createdAt + MIN), text: 'Booking confirmation sent' }];
      if (reschedules.length) notifications.push({ at: reschedules[0].at, text: 'Reschedule confirmation sent' });
      if (cancellation) notifications.push({ at: cancellation.at, text: 'Cancellation notice sent' });
      else if (start - HOUR <= snapshot) notifications.push({ at: iso(start - HOUR), text: 'Appointment reminder sent' });
      services.push({
        id,
        type: 'Appointment',
        astrologer: a,
        createdAt: iso(createdAt),
        serviceAt: iso(start),
        amount: price,
        paymentStatus: refund ? 'Refunded' : 'Success',
        method,
        status,
        duration,
        reschedules,
        cancellation,
        refundInfo: null,
        notifications: notifications.sort((x, y) => x.at.localeCompare(y.at)),
      });
      payments.push({ at: createdAt, serviceId: id, type: 'Appointment', amount: price, method });
      if (refund) refunds.push({ ...refund, serviceId: id, serviceType: 'Appointment', reason: 'Appointment cancelled by astrologer' });
      // Presentation: a few past appointments where the astrologer did not
      // join — Missed / No-show with a full Wallet refund (AD-98, AD-99, D-41).
      if (PRESENTATION_DEMO && status === 'Completed' && start + 2 * HOUR <= snapshot && prand() < 0.04) {
        const apt = services.at(-1);
        apt.status = 'Missed / No-show';
        apt.paymentStatus = 'Refunded';
        apt.noShow = { by: 'Astrologer', at: iso(start + 10 * MIN) };
        apt.notifications = [...apt.notifications, { at: iso(start + 15 * MIN), text: 'Missed appointment notice sent' }].sort((x, y) => x.at.localeCompare(y.at));
        refunds.push({ at: start + 30 * MIN, amount: price, serviceId: id, serviceType: 'Appointment', reason: 'Astrologer did not join the appointment' });
      }
    } else {
      // Instant Call or Chat (prepaid packages)
      const isCall = kind === 'call';
      const pkg = pick(fav.charges.packages);
      const minutes = pkg.minutes;
      const price = pkg.price;
      const extensions = chance(0.7) ? 0 : chance(0.65) ? 1 : 2;
      const id = nextId(isCall ? 'CL' : 'CH');
      // Accepted within the 30-second acceptance window (AD-104).
      const connectedAt = createdAt + between(8 * 1000, 30 * 1000);
      const total = minutes * (1 + extensions);
      const termination = pick(['Package time completed', 'Package time completed', 'Ended early by user', 'Ended early by astrologer']);
      const used = termination === 'Package time completed' ? total : Math.max(2, total - between(1, minutes));
      // The user's own session must end before their Last Active time.
      const shift = Math.max(0, connectedAt + used * MIN + MIN - Math.min(last, astroLast(fav)));
      const earliest = Math.max(reg, astroHistoryStart(fav, snapshot)) + MIN;
      const boundedShift = Math.min(shift, Math.max(0, createdAt - earliest));
      const startAt = createdAt - boundedShift;
      const connectedAtFinal = connectedAt - boundedShift;
      const endedAt = connectedAtFinal + used * MIN;
      services.push({
        id,
        type: isCall ? 'Instant Call' : 'Instant Chat',
        astrologer: a,
        createdAt: iso(startAt),
        serviceAt: iso(connectedAtFinal),
        amount: price * (1 + extensions),
        paymentStatus: 'Success',
        method,
        status: 'Completed',
        requestedAt: iso(startAt),
        connectedAt: iso(connectedAtFinal),
        endedAt: iso(endedAt),
        usedMinutes: used,
        termination,
        package: { minutes, price },
        extensions,
      });
      payments.push({ at: startAt, serviceId: id, type: isCall ? 'Instant Call' : 'Instant Chat', amount: price, method });
      for (let e = 1; e <= extensions; e++) {
        payments.push({
          at: connectedAtFinal + (minutes * e - 1) * MIN,
          serviceId: id,
          type: isCall ? 'Instant Call' : 'Instant Chat',
          amount: price,
          method,
          extension: e,
        });
      }
    }
  }
  const windowIncludes = (a, t) => {
    const [from, to] = windowOf(a);
    return t >= from && t <= to;
  };
  const eligibleFavs = (t) => favs.filter((a) => windowIncludes(a, t));
  const serviceFav = (kind, t) => {
    const key = { 'Text Question': 'text', Appointment: 'appointment', 'Instant Call': 'call', 'Instant Chat': 'chat' }[kind];
    const candidates = eligibleFavs(t).filter((a) => a.offers?.[key]);
    return candidates.find((a) => a.status === 'Active') ?? candidates[0] ?? null;
  };
  const deriveSubStatus = (start, expiry, cancelledAt) => {
    if (cancelledAt && cancelledAt <= snapshot && cancelledAt < expiry) return 'Cancelled';
    if (expiry <= snapshot) return 'Expired';
    if (start > snapshot) return 'Pending';
    return 'Active';
  };

  // Presentation only: when no astrologer is active at the usual fallback
  // time, use an assigned astrologer offering this service inside their window.
  const presentationFallback = (kind, t, minSpan) => {
    const found = serviceFav(kind, t);
    if (found || !PRESENTATION_DEMO) return [found, t];
    const key = { 'Text Question': 'text', Appointment: 'appointment', 'Instant Call': 'call', 'Instant Chat': 'chat' }[kind];
    const alt = favs.find((a) => a.offers?.[key] && windowOf(a)[1] - windowOf(a)[0] > minSpan);
    if (!alt) return [null, t];
    const [from, to] = windowOf(alt);
    return [alt, from + Math.floor((to - from) * 0.2)];
  };
  if (!services.some((s) => s.type === 'Text Question' && s.answeredAt)) {
    const [fav, createdAt] = presentationFallback('Text Question', at(0.04), DAY);
    const answeredAt = fav ? Math.min(last, astroLast(fav), snapshot, createdAt + Math.max(1000, Math.floor(activity.span * 0.06))) : createdAt;
    if (fav && answeredAt > createdAt) {
      const id = nextId('TQ');
      const attachments = [{ name: 'horoscope-chart.pdf', type: 'PDF', size: '1.8 MB', sender: 'User', at: iso(createdAt) }];
      services.push({
        id,
        type: 'Text Question',
        astrologer: ref(fav),
        createdAt: iso(createdAt),
        serviceAt: null,
        amount: fav.charges.text,
        paymentStatus: 'Success',
        method: 'Wallet',
        status: 'Completed',
        question: pick(QUESTIONS),
        attachments,
        birthDetailsUsed: `Profile birth details, shared with consent on ${new Date(createdAt).toLocaleDateString('en-IN')}`,
        answer: pick(ANSWERS),
        answeredAt: iso(answeredAt),
        deadline: iso(createdAt + 30 * DAY),
      });
      payments.push({ at: createdAt, serviceId: id, type: 'Text Question', amount: fav.charges.text, method: 'Wallet' });
    }
  } else if (!services.some((s) => (s.attachments ?? []).length)) {
    const q = services.find((s) => s.type === 'Text Question');
    if (q) q.attachments = [{ name: 'horoscope-chart.pdf', type: 'PDF', size: '1.8 MB', sender: 'User', at: q.createdAt }];
  }

  for (const q of services) {
    if (q.type === 'Text Question' && q.answeredAt) {
      const fav = favs.find((f) => f.id === q.astrologer.id);
      const limit = Math.min(last, fav ? astroLast(fav) : last, snapshot);
      const answeredAt = new Date(q.answeredAt).getTime();
      if (answeredAt > limit) q.answeredAt = iso(limit);
    }
  }

  if (!services.some((s) => s.type === 'Appointment')) {
    const createdAt = at(0.12);
    const fav = serviceFav('Appointment', createdAt);
    if (fav) {
      const limit = Math.min(last, astroLast(fav), snapshot + 90 * DAY);
      let start = Math.max(createdAt + MIN, Math.min(at(0.88), limit));
      if (start > limit || start <= createdAt) start = Math.min(limit, createdAt + MIN);
      if (start > createdAt + MIN) {
        const id = nextId('APT');
        const notificationAt = iso(Math.min(userTime(createdAt + MIN), snapshot));
        services.push({
          id,
          type: 'Appointment',
          astrologer: ref(fav),
          createdAt: iso(createdAt),
          serviceAt: iso(start),
          amount: fav.charges.appointment15,
          paymentStatus: 'Success',
          method: 'Wallet',
          status: start > snapshot ? 'Confirmed' : 'Completed',
          duration: 15,
          reschedules: [],
          cancellation: null,
          refundInfo: null,
          notifications: [{ at: notificationAt, text: 'Booking confirmation sent' }],
        });
        payments.push({ at: createdAt, serviceId: id, type: 'Appointment', amount: fav.charges.appointment15, method: 'Wallet' });
      }
    }
  }

  for (const [kind, prefix] of [['Instant Call', 'CL'], ['Instant Chat', 'CH']]) {
    if (services.some((s) => s.type === kind)) continue;
    const createdAt = at(kind === 'Instant Call' ? 0.24 : 0.34);
    const fav = serviceFav(kind, createdAt);
    if (!fav) continue;
    const pkg = fav.charges.packages?.[0] ?? { minutes: 5, price: 199 };
    const limit = Math.min(last, astroLast(fav), snapshot);
    const connectedAt = Math.min(limit, createdAt + 8000);
    const endedAt = Math.min(limit, connectedAt + 2 * MIN);
    if (endedAt <= connectedAt) continue;
    const usedMinutes = Math.max(1, Math.round((endedAt - connectedAt) / MIN));
    const id = nextId(prefix);
    services.push({
      id,
      type: kind,
      astrologer: ref(fav),
      createdAt: iso(createdAt),
      serviceAt: iso(connectedAt),
      amount: pkg.price,
      paymentStatus: 'Success',
      method: 'Wallet',
      status: 'Completed',
      requestedAt: iso(createdAt),
      connectedAt: iso(connectedAt),
      endedAt: iso(endedAt),
      usedMinutes,
      termination: 'Ended early by user',
      package: { minutes: pkg.minutes, price: pkg.price },
      extensions: 0,
    });
    payments.push({ at: createdAt, serviceId: id, type: kind, amount: pkg.price, method: 'Wallet' });
  }

  // ---------- presentation: current records for recently active users ----------
  const pfav = (key) => {
    const c = favs.filter((a) => a.status === 'Active' && a.offers?.[key] && windowOf(a)[1] - windowOf(a)[0] > DAY);
    return c.length ? c[Math.floor(prand() * c.length)] : null;
  };
  if (PRESENTATION_DEMO && last >= snapshot - 7 * DAY && prand() < PRESENTATION_SHARES.upcomingAppointment) {
    // A confirmed appointment booked in the last days for the coming days.
    const fav = pfav('appointment');
    if (fav) {
      const [from, to] = windowOf(fav);
      const createdAt = Math.max(from, to - pbetween(HOUR, 3 * DAY));
      const slot = new Date(snapshot + pbetween(DAY, 9 * DAY));
      slot.setHours(9 + Math.floor(prand() * 11), prand() < 0.5 ? 0 : 30, 0, 0);
      const duration = prand() < 0.5 ? 15 : 30;
      const price = duration === 15 ? fav.charges.appointment15 : fav.charges.appointment30;
      const id = nextId('APT');
      services.push({
        id,
        type: 'Appointment',
        astrologer: ref(fav),
        createdAt: iso(createdAt),
        serviceAt: iso(slot.getTime()),
        amount: price,
        paymentStatus: 'Success',
        method: 'Wallet',
        status: 'Confirmed',
        duration,
        reschedules: [],
        cancellation: null,
        refundInfo: null,
        notifications: [{ at: iso(createdAt + MIN), text: 'Booking confirmation sent' }],
      });
      payments.push({ at: createdAt, serviceId: id, type: 'Appointment', amount: price, method: 'Wallet' });
    }
  }
  if (PRESENTATION_DEMO && last >= snapshot - 5 * MIN && prand() < PRESENTATION_SHARES.activeSession) {
    // An Instant Call / Chat in progress at the snapshot (prepaid package, AD-106).
    const isCall = prand() < 0.5;
    const fav = pfav(isCall ? 'call' : 'chat');
    if (fav && windowOf(fav)[1] >= snapshot - MIN) {
      const pkg = fav.charges.packages[Math.floor(prand() * fav.charges.packages.length)];
      const connectedAt = snapshot - pbetween(MIN, Math.max(2 * MIN, (pkg.minutes - 1) * MIN));
      const createdAt = connectedAt - pbetween(8000, 30000);
      const kind = isCall ? 'Instant Call' : 'Instant Chat';
      const id = nextId(isCall ? 'CL' : 'CH');
      services.push({
        id,
        type: kind,
        astrologer: ref(fav),
        createdAt: iso(createdAt),
        serviceAt: iso(connectedAt),
        amount: pkg.price,
        paymentStatus: 'Success',
        method: 'Wallet',
        status: 'Active',
        requestedAt: iso(createdAt),
        connectedAt: iso(connectedAt),
        endedAt: null,
        usedMinutes: Math.max(1, Math.round((snapshot - connectedAt) / MIN)),
        termination: 'In progress',
        package: { minutes: pkg.minutes, price: pkg.price },
        extensions: 0,
      });
      payments.push({ at: createdAt, serviceId: id, type: kind, amount: pkg.price, method: 'Wallet' });
    }
  }

  services.sort((x, y) => y.createdAt.localeCompare(x.createdAt));

  // ---------- subscriptions ----------
  const subscriptions = [];
  const subscriptionFailures = [];
  const BENEFITS = { Silver: 1, Gold: 3, Platinum: 4 };
  const subscriptionEligible = ageDays > 30;
  const subscriptionChance = subscriptionEligible ? (ageDays > 120 ? 0.45 : 0.32) : 0;
  const forceSubscription = subscriptionEligible && services.length >= 4 && hashString(`${user.id}:sub`) % 3 === 0;
  if (subscriptionEligible && (chance(subscriptionChance) || forceSubscription)) {
    const count = 1 + Math.floor(rand() * 2);
    for (let attempt = 0; attempt < 8 && subscriptions.length < count; attempt++) {
      const plan = pick(['Silver', 'Silver', 'Gold', 'Gold', 'Platinum']);
      const fav = pickFav();
      const [from, to] = windowOf(fav);
      if (to - 2 * DAY <= from + DAY) continue;
      const amount = fav.plans[plan];
      const benefits = BENEFITS[plan];
      const a = ref(fav);
      const purchasedAt = between(from + DAY, to - 2 * DAY);
      const method = chance(0.55) ? 'Wallet' : 'UPI';
      if (chance(0.3)) {
        subscriptionFailures.push({
          txId: null,
          at: iso(purchasedAt - between(10 * MIN, 3 * HOUR)),
          astrologer: a,
          plan,
          amount,
          method: 'UPI',
          status: 'Failed',
          reason: 'Payment declined by the bank',
        });
      }
      const autoRenew = chance(0.3);
      let start = purchasedAt;
      let renewalOf = null;
      for (let r = 0; r < (autoRenew ? 2 : 1); r++) {
        const id = nextId('SUB');
        // Automatic renewals are charged to the user's UPI autopay, not the Wallet.
        const payMethod = r === 0 ? method : 'UPI';
        const expiry = start + 30 * DAY;
        let cancelledAt = null;
        if (!autoRenew && chance(0.2)) cancelledAt = userTime(start + between(DAY, 20 * DAY));
        const status = deriveSubStatus(start, expiry, cancelledAt);
        subscriptions.push({
          id,
          astrologer: a,
          plan,
          amount,
          benefits,
          purchasedAt: iso(start),
          startAt: iso(start),
          expiryAt: iso(expiry),
          status,
          autoRenew,
          renewalOf,
          cancelledAt: cancelledAt ? iso(cancelledAt) : null,
          method: payMethod,
        });
        payments.push({ at: start, serviceId: id, type: 'Subscription', amount, method: payMethod });
        if (!autoRenew || expiry > snapshot) break;
        renewalOf = id;
        start = expiry;
      }
    }
  }
  const needsFocusSubscription = focusAstrologerId ? !subscriptions.some((s) => s.astrologer.id === focusAstrologerId) : !subscriptions.length;
  if (needsFocusSubscription) {
    let purchasedAt = at(0.5);
    let fav = eligibleFavs(purchasedAt).find((a) => a.status === 'Active') ?? eligibleFavs(purchasedAt)[0];
    if (focusAstrologerId && targetFav) {
      const [from, to] = windowOf(targetFav);
      purchasedAt = between(from, Math.max(from, to - MIN));
      fav = eligibleFavs(purchasedAt).find((a) => a.id === focusAstrologerId) ?? null;
    }
    if (!fav && PRESENTATION_DEMO) {
      // Presentation only: an assigned astrologer active long enough for a plan.
      const alt = favs.find((a) => windowOf(a)[1] - windowOf(a)[0] > 3 * DAY);
      if (alt) {
        const [from, to] = windowOf(alt);
        fav = alt;
        purchasedAt = from + Math.floor((to - from) * 0.4);
      }
    }
    if (fav) {
      const id = nextId('SUB');
      const plan = 'Silver';
      const expiry = purchasedAt + 30 * DAY;
      subscriptions.push({
        id,
        astrologer: ref(fav),
        plan,
        amount: fav.plans[plan],
        benefits: BENEFITS[plan],
        purchasedAt: iso(purchasedAt),
        startAt: iso(purchasedAt),
        expiryAt: iso(expiry),
        status: deriveSubStatus(purchasedAt, expiry, null),
        autoRenew: false,
        renewalOf: null,
        cancelledAt: null,
        method: 'Wallet',
      });
      payments.push({ at: purchasedAt, serviceId: id, type: 'Subscription', amount: fav.plans[plan], method: 'Wallet' });
    }
  }

  if (PRESENTATION_DEMO && last >= snapshot - 20 * DAY && prand() < PRESENTATION_SHARES.activeSubscription) {
    // A subscription bought in the last days, so it is Active at the snapshot.
    const cands = favs.filter((a) => a.status === 'Active' && windowOf(a)[1] - windowOf(a)[0] > DAY && !subscriptions.some((x) => x.astrologer.id === a.id && x.status === 'Active'));
    if (cands.length) {
      const fav = cands[Math.floor(prand() * cands.length)];
      const [from, to] = windowOf(fav);
      const purchasedAt = Math.max(from, to - pbetween(HOUR, 10 * DAY));
      const plan = ['Silver', 'Gold', 'Platinum'][Math.floor(prand() * 3)];
      const expiry = purchasedAt + 30 * DAY;
      const id = nextId('SUB');
      subscriptions.push({
        id,
        astrologer: ref(fav),
        plan,
        amount: fav.plans[plan],
        benefits: BENEFITS[plan],
        purchasedAt: iso(purchasedAt),
        startAt: iso(purchasedAt),
        expiryAt: iso(expiry),
        status: deriveSubStatus(purchasedAt, expiry, null),
        autoRenew: false,
        renewalOf: null,
        cancelledAt: null,
        method: 'Wallet',
      });
      payments.push({ at: purchasedAt, serviceId: id, type: 'Subscription', amount: fav.plans[plan], method: 'Wallet' });
    }
  }

  if (!subscriptionFailures.length) {
    let failureAt = at(0.55);
    const candidates = eligibleFavs(failureAt);
    let fav = candidates.find((a) => a.status === 'Active') ?? candidates[0];
    if (!fav && PRESENTATION_DEMO) {
      // Presentation only: an assigned astrologer active at another time.
      const alt = favs.find((a) => windowOf(a)[1] - windowOf(a)[0] > DAY);
      if (alt) {
        const [from, to] = windowOf(alt);
        fav = alt;
        failureAt = from + Math.floor((to - from) * 0.5);
      }
    }
    if (fav) {
      subscriptionFailures.push({
        txId: null,
        at: iso(failureAt),
        astrologer: ref(fav),
        plan: 'Silver',
        amount: fav.plans.Silver,
        method: 'UPI',
        status: 'Failed',
        reason: 'Payment declined by the bank',
      });
    }
  }

  subscriptions.sort((x, y) => y.purchasedAt.localeCompare(x.purchasedAt));

  // ---------- following ----------
  const followEvents = [];
  const followed = new Map();
  for (const s of [...subscriptions].sort((x, y) => x.purchasedAt.localeCompare(y.purchasedAt))) {
    if (!followed.has(s.astrologer.id)) {
      const at = new Date(s.purchasedAt).getTime() + MIN;
      followed.set(s.astrologer.id, { astrologer: s.astrologer, at });
      followEvents.push({ at: iso(at), action: 'Followed', astrologer: s.astrologer, note: 'Automatic follow with subscription' });
    }
  }
  const extraFollows = ageDays > 3 ? Math.floor(rand() * 4) : 0;
  const seen = new Set(followed.keys());
  for (let i = 0; i < extraFollows; i++) {
    const fav = pick(favs);
    if (seen.has(fav.id)) continue;
    seen.add(fav.id);
    const [from, to] = windowOf(fav);
    if (to <= from) continue;
    const a = ref(fav);
    const at = between(from, to);
    followEvents.push({ at: iso(at), action: 'Followed', astrologer: a, note: '' });
    if (chance(0.25) && at + DAY < last) {
      const un = between(at + DAY, last);
      followEvents.push({ at: iso(un), action: 'Unfollowed', astrologer: a, note: '' });
    } else {
      followed.set(a.id, { astrologer: a, at });
    }
  }
  const following = [...followed.values()]
    .map((f) => ({ astrologer: f.astrologer, followedAt: iso(f.at) }))
    .sort((x, y) => y.followedAt.localeCompare(x.followedAt));
  if (!following.length || !followEvents.length) {
    const followedAt = at(0.58);
    const candidates = eligibleFavs(followedAt);
    const fav = candidates.find((a) => a.status === 'Active') ?? candidates[0];
    if (fav) {
      if (!following.length) following.push({ astrologer: ref(fav), followedAt: iso(followedAt) });
      if (!followEvents.length) followEvents.push({ at: iso(followedAt), action: 'Followed', astrologer: ref(fav), note: '' });
      following.sort((x, y) => y.followedAt.localeCompare(x.followedAt));
      followEvents.sort((x, y) => y.at.localeCompare(x.at));
    }
  }
  if (PRESENTATION_DEMO && following.length < PRESENTATION_MINIMUMS.following) {
    // Follow further assigned astrologers (active ones first) inside their window.
    const candidates = [...favs].sort((x, y) => Number(y.status === 'Active') - Number(x.status === 'Active'));
    for (const fav of candidates) {
      if (following.length >= PRESENTATION_MINIMUMS.following) break;
      if (following.some((f) => f.astrologer.id === fav.id)) continue;
      const [from, to] = windowOf(fav);
      if (to <= from) continue;
      const followedAt = pbetween(from, to);
      following.push({ astrologer: ref(fav), followedAt: iso(followedAt) });
      followEvents.push({ at: iso(followedAt), action: 'Followed', astrologer: ref(fav), note: '' });
    }
    following.sort((x, y) => y.followedAt.localeCompare(x.followedAt));
    followEvents.sort((x, y) => y.at.localeCompare(x.at));
  }

  // ---------- wallet ledger ----------
  // Demo: ensure established users have visible wallet variety without changing rules.
  const hasRefund = refunds.length > 0;
  if (!hasRefund && payments.length > 2 && ageDays > 45 && hashString(`${user.id}:rf`) % 2 === 0) {
    const candidate = payments.find((p) => !refunds.some((r) => r.serviceId === p.serviceId));
    if (candidate) refunds.push({ at: Math.min(candidate.at + between(DAY, 12 * DAY), snapshot), serviceId: candidate.serviceId, serviceType: candidate.type, amount: candidate.amount, reason: 'Service not delivered as expected' });
  }
  if (!refunds.length && payments.length) {
    const candidate = payments.find((p) => p.method === 'Wallet') ?? payments[0];
    const refundAt = Math.min(last, Math.max(at(0.68), candidate.at + 2 * MIN));
    refunds.push({ at: refundAt, serviceId: candidate.serviceId, serviceType: candidate.type, amount: candidate.amount, reason: 'Service not delivered as expected' });
  }
  let topups = Math.floor(ageDays / 45);
  const needsTopup = topups === 0;
  if (needsTopup) topups = 1;
  const addFailedTopup = ageDays > 10 && chance(0.4);
  const addReversedTopup = ageDays > 60 && chance(0.12);
  const baseWithdrawal = ageDays > 40 && chance(0.35);
  const baseAdjustment = ageDays > 90 && chance(0.1);
  const addPendingTopup = last > snapshot - 2 * DAY && ageDays > 5 && chance(0.25);
  const wantWithdrawal = !baseWithdrawal && ageDays > 90 && hashString(`${user.id}:wd`) % 3 !== 0;
  const wantAdjustment = !baseAdjustment && ageDays > 120 && hashString(`${user.id}:adj`) % 4 !== 0;
  const ledgerAt = (fraction, fallback) => (activity.span < 2 * HOUR ? at(fraction) : fallback);

  const ledgerEvents = [];
  for (const p of payments) ledgerEvents.push({ kind: 'payment', ...p });
  for (const r of refunds) ledgerEvents.push({ kind: 'refund', ...r });
  for (let i = 0; i < topups; i++) {
    const forced = i === 0 && needsTopup;
    ledgerEvents.push({ kind: 'topup', at: forced ? at(0.01) : ledgerAt(0.18, between(reg + HOUR, last)), amount: forced ? 5000 : undefined });
  }
  if (addFailedTopup) ledgerEvents.push({ kind: 'failedTopup', at: ledgerAt(0.62, between(reg + HOUR, last)) });
  else ledgerEvents.push({ kind: 'failedTopup', at: at(0.62) });
  if (addReversedTopup) ledgerEvents.push({ kind: 'reversedTopup', at: ledgerAt(0.66, between(reg + HOUR, last)) });
  if (baseWithdrawal || wantWithdrawal) ledgerEvents.push({ kind: 'withdrawal', at: ledgerAt(0.82, between(reg + 20 * DAY, last)) });
  else ledgerEvents.push({ kind: 'withdrawal', at: at(0.82) });
  if (addPendingTopup) ledgerEvents.push({ kind: 'pendingTopup', at: ledgerAt(0.95, last - between(5 * MIN, HOUR)) });
  if (baseAdjustment || wantAdjustment) ledgerEvents.push({ kind: 'adjustment', at: ledgerAt(0.9, between(reg + 30 * DAY, last)) });
  else ledgerEvents.push({ kind: 'adjustment', at: at(0.9), guaranteed: true });
  ledgerEvents.sort((x, y) => x.at - y.at);

  const transactions = [];
  const refundRecords = [];
  const withdrawals = [];
  const adjustments = [];
  const txByService = new Map();
  let balance = 0;
  const gw = () => `pay_${Math.floor(rand() * 36 ** 8).toString(36).padStart(8, '0').toUpperCase()}`;
  const addTx = (tx) => {
    const affects = tx.status === 'Success' || tx.status === 'Refunded';
    if (affects) balance += (tx.credit ?? 0) - (tx.debit ?? 0);
    const full = {
      credit: null,
      debit: null,
      gatewayRef: null,
      serviceId: null,
      details: '',
      ...tx,
      id: nextId('TXN'),
      at: iso(tx.at),
      balanceAfter: balance,
    };
    transactions.push(full);
    return full;
  };
  const topUp = (at, amount, status = 'Success', details = '') =>
    addTx({
      at,
      description: 'Wallet top-up',
      serviceType: 'Wallet Top-up',
      credit: amount,
      method: pick(['UPI', 'UPI', 'Card', 'Net Banking']),
      gatewayRef: gw(),
      status,
      details,
    });

  for (const ev of ledgerEvents) {
    if (ev.kind === 'topup') topUp(ev.at, ev.amount ?? pick([500, 1000, 1000, 2000]));
    if (ev.kind === 'failedTopup') topUp(ev.at, pick([500, 1000]), 'Failed', 'Payment failed at the gateway. No amount was credited.');
    if (ev.kind === 'pendingTopup') topUp(ev.at, pick([500, 1000]), 'Pending', 'Awaiting confirmation from the payment gateway.');
    if (ev.kind === 'reversedTopup') topUp(ev.at, 1000, 'Reversed', 'Reversed by the bank before settlement. Balance unchanged.');
    if (ev.kind === 'payment') {
      const label = ev.extension ? `${ev.type} · package extension ${ev.extension}` : ev.type;
      if (ev.method === 'Wallet') {
        if (balance < ev.amount) topUp(Math.max(reg, ev.at - 3 * MIN), Math.ceil((ev.amount - balance) / 500) * 500);
        const tx = addTx({
          at: ev.at,
          description: `${label} payment`,
          serviceType: ev.type,
          debit: ev.amount,
          method: 'Wallet',
          serviceId: ev.serviceId,
          status: 'Success',
        });
        if (!txByService.has(ev.serviceId)) txByService.set(ev.serviceId, []);
        txByService.get(ev.serviceId).push({ id: tx.id, amount: ev.amount, method: 'Wallet', at: tx.at, gatewayRef: null });
      } else {
        const ref = gw();
        if (!txByService.has(ev.serviceId)) txByService.set(ev.serviceId, []);
        txByService
          .get(ev.serviceId)
          .push({ id: nextId('PAY'), amount: ev.amount, method: ev.method, at: iso(ev.at), gatewayRef: ref });
      }
    }
    if (ev.kind === 'refund') {
      const original = txByService.get(ev.serviceId)?.[0];
      const walletTx = transactions.find((t) => t.id === original?.id);
      const refundId = nextId('RF');
      const credit = addTx({
        at: ev.at,
        description: `Refund · ${ev.serviceType} ${ev.serviceId}`,
        serviceType: 'Refund',
        credit: ev.amount,
        method: 'Wallet',
        serviceId: ev.serviceId,
        status: 'Success',
        details: `${refundId} · ${ev.reason}`,
      });
      if (walletTx) {
        walletTx.status = 'Refunded';
        walletTx.details = `Refunded to Wallet on ${new Date(ev.at).toLocaleDateString('en-IN')} · ${refundId}`;
      }
      refundRecords.push({
        id: refundId,
        originalTx: original?.id ?? '—',
        serviceId: ev.serviceId,
        serviceType: ev.serviceType,
        amount: ev.amount,
        reason: ev.reason,
        status: 'Success',
        processedAt: iso(ev.at),
        failureReason: '',
        creditTx: credit.id,
      });
      const svc = services.find((s) => s.id === ev.serviceId);
      if (svc) svc.refundInfo = { id: refundId, amount: ev.amount, status: 'Refunded to Wallet', at: iso(ev.at), creditTx: credit.id };
    }
    if (ev.kind === 'withdrawal') {
      if (balance - 500 < 200) topUp(Math.max(reg, ev.at - 3 * MIN), Math.ceil((700 - balance) / 500) * 500);
      const available = balance - 500;
      if (available >= 200) {
        const amount = Math.floor((available * (0.4 + rand() * 0.6)) / 100) * 100;
        const failed = chance(0.15);
        const wid = nextId('WD');
        const bankRef = `UTR${Math.floor(rand() * 1e11).toString().padStart(11, '0')}`;
        const tx = addTx({
          at: ev.at,
          description: 'Withdrawal to bank account',
          serviceType: 'Withdrawal',
          debit: amount,
          method: 'Bank transfer',
          gatewayRef: failed ? null : bankRef,
          status: failed ? 'Failed' : 'Success',
          details: failed ? 'Bank account details could not be verified.' : `${wid}`,
        });
        withdrawals.push({
          id: wid,
          txId: tx.id,
          amount,
          bankRef: failed ? '—' : bankRef,
          at: tx.at,
          status: failed ? 'Failed' : 'Success',
          failureReason: failed ? 'Bank account details could not be verified.' : '',
          balanceBefore: balance + (failed ? 0 : amount),
        });
      }
    }
    if (ev.kind === 'adjustment') {
      const amount = pick([100, 150, 250]);
      const requestedAt = ev.at;
      const decidedAt = ev.at + between(2 * HOUR, 2 * DAY);
      const rejected = ev.guaranteed ? false : chance(0.35);
      const adjId = nextId('ADJ');
      const reason = rejected
        ? 'Duplicate request for an earlier top-up issue'
        : 'Top-up credited late by the gateway; balance correction';
      const adj = {
        id: adjId,
        type: 'Credit',
        amount,
        reason,
        // The top-up the correction is about (a real transaction of this user).
        reference: [...transactions].reverse().find((t) => t.serviceType === 'Wallet Top-up' && t.status === 'Success' && new Date(t.at).getTime() <= requestedAt)?.id ?? '—',
        status: rejected ? 'Rejected' : 'Approved',
        // Presentation: any assistant permitted to create requests at that time; otherwise Kavya R (AST-AS-0001).
        requestedBy: (() => {
          const eligible = PRESENTATION_DEMO ? walletRequesters(now).filter((a) => new Date(a.acceptedAt).getTime() <= requestedAt) : [];
          const a = eligible.length ? eligible[Math.floor(prand() * eligible.length)] : null;
          return a ? { id: a.id, name: a.name, role: a.id === KAVYA_ID ? 'Wallet Management Assistant' : a.type } : { id: KAVYA_ID, name: 'Kavya R', role: 'Wallet Management Assistant' };
        })(),
        requestedAt: iso(requestedAt),
        decidedBy: { id: 'SA-1001', name: 'Platform Super Admin', role: 'Super Admin' },
        decidedAt: iso(Math.min(decidedAt, snapshot)),
        rejectionReason: rejected ? 'A correction for this top-up was already applied.' : '',
        txId: null,
      };
      if (!rejected) {
        const tx = addTx({
          at: Math.min(decidedAt, snapshot),
          description: 'Wallet adjustment (credit)',
          serviceType: 'Adjustment',
          credit: amount,
          method: 'Adjustment',
          status: 'Success',
          details: `${adjId} · approved by Super Admin`,
        });
        adj.txId = tx.id;
      }
      adjustments.push(adj);
    }
  }

  // Link each service to its payment transaction(s).
  for (const s of [...services, ...subscriptions]) s.payments = txByService.get(s.id) ?? [];
  for (const f of subscriptionFailures) f.txId = nextId('PAY');

  // ---------- remedies ----------
  const remedies = [];
  const sources = services.filter(
    (s) => (s.type === 'Appointment' && ['Completed', 'Settled'].includes(s.status)) || (s.type === 'Text Question' && ['Completed', 'Settled'].includes(s.status))
  );
  const forceRemedy = sources.length > 0 && ageDays > 30 && hashString(`${user.id}:remedy`) % 4 === 0;
  for (const src of sources) {
    if (!chance(0.35) && !(forceRemedy && remedies.length === 0)) continue;
    const r = pick(REMEDIES);
    const fav = favs.find((f) => f.id === src.astrologer.id);
    const limit = Math.min(last, fav ? astroLast(fav) : last, snapshot);
    const suggestedAt = new Date(src.type === 'Appointment' ? src.serviceAt : src.answeredAt).getTime() + 40 * MIN;
    if (suggestedAt > limit) continue;
    const duration = pick([7, 11, 21, 41]);
    const history = [];
    const timeline = [{ at: iso(suggestedAt), text: `Suggested by ${src.astrologer.name}` }];
    let status = 'Suggested';
    let startAt = null;
    let dueAt = null;
    const progress = [];
    const proof = [];
    const reminders = [];
    let completedAt = null;
    if (chance(0.12) && suggestedAt + DAY <= limit) {
      const at = suggestedAt + between(2 * HOUR, DAY);
      if (at <= limit) {
        history.push({ at: iso(at), action: 'Edited', by: src.astrologer.name, detail: 'Instructions updated before start; previous version preserved.' });
        timeline.push({ at: iso(at), text: 'Edited by astrologer before start (user notified)' });
      }
    }
    const willStart = chance(0.72);
    const startCandidate = suggestedAt + between(2 * HOUR, 3 * DAY);
    if (!willStart && chance(0.35) && suggestedAt + DAY < limit) {
      const at = suggestedAt + between(6 * HOUR, DAY);
      if (at <= limit) {
        status = 'Cancelled';
        history.push({ at: iso(at), action: 'Cancelled', by: src.astrologer.name, detail: 'Replaced by an updated remedy after a follow-up review. Reason shared with the user.' });
        timeline.push({ at: iso(at), text: 'Cancelled by astrologer before start (user notified)' });
      }
    } else if (willStart && startCandidate <= limit) {
      startAt = startCandidate;
      dueAt = startAt + (duration - 1) * DAY;
      timeline.push({ at: iso(startAt), text: 'Started by user (Day 1)' });
      const lastDay = Math.min(dueAt, limit);
      for (let d = 0; startAt + d * DAY <= lastDay; d++) {
        const dayAt = startAt + d * DAY;
        const reminderAt = dayAt - 30 * MIN + d * 1000;
        if (reminderAt <= limit) {
          const reminderStatus = chance(0.06) ? 'Failed' : chance(0.15) ? 'Sent' : 'Delivered';
          reminders.push({
            at: iso(reminderAt),
            type: 'Daily progress reminder',
            day: d + 1,
            status: reminderStatus,
            failureReason: reminderStatus === 'Failed' ? 'Device unreachable' : '',
          });
        }
        if (dayAt > limit) continue;
        const v = rand();
        const value = v < 0.75 ? 'Completed for Today' : v < 0.84 ? 'Not Done' : v < 0.9 ? 'Unable to Do' : 'Missed Update';
        progress.push({
          day: d + 1,
          at: iso(Math.min(dayAt + between(HOUR, 10 * HOUR), limit)),
          value,
          reason: value === 'Unable to Do' ? pick(['Travelling for work', 'Unwell today', 'Family function']) : '',
        });
      }
      if (dueAt <= limit) {
        if (limit >= dueAt + HOUR && chance(0.8)) {
          status = 'Completed';
          completedAt = Math.min(dueAt + between(HOUR, 8 * HOUR), limit);
          timeline.push({ at: iso(completedAt), text: 'Marked completed by user' });
        } else if (dueAt + DAY <= limit) {
          status = 'Overdue';
          timeline.push({ at: iso(dueAt + DAY), text: 'Due date passed without completion' });
        } else {
          status = 'In Progress';
        }
      } else {
        status = 'In Progress';
      }
      const lastUpdate = [...progress].reverse().find((p) => p.value !== 'Missed Update');
      if (lastUpdate && chance(0.4)) {
        proof.push({ name: `remedy-day-${lastUpdate.day}.jpg`, type: 'Photo', at: lastUpdate.at });
      }
    }
    remedies.push({
      id: nextId('RM'),
      title: r.title,
      instructions: r.instructions,
      steps: r.steps,
      duration,
      astrologer: src.astrologer,
      serviceId: src.id,
      suggestedAt: iso(suggestedAt),
      startAt: startAt ? iso(startAt) : null,
      dueAt: dueAt ? iso(dueAt) : null,
      completedAt: completedAt ? iso(completedAt) : null,
      status,
      progress,
      proof,
      reminders,
      history,
      timeline: timeline.sort((x, y) => x.at.localeCompare(y.at)),
    });
  }
  const needsFocusRemedy = focusAstrologerId && !remedies.some((r) => r.astrologer.id === focusAstrologerId);
  if (needsFocusRemedy) {
    const src = services.filter((s) => s.astrologer.id === focusAstrologerId).sort((x, y) => y.createdAt.localeCompare(x.createdAt))[0];
    const fav = favs.find((a) => a.id === focusAstrologerId);
    if (src && fav) {
      const [from, to] = windowOf(fav);
      const sourceAt = new Date(src.createdAt ?? src.requestedAt ?? src.serviceAt ?? src.answeredAt).getTime();
      const suggestedAt = Math.min(to, Math.max(from, Number.isFinite(sourceAt) ? sourceAt + MIN : from));
      if (suggestedAt >= from && suggestedAt <= to) {
        const r = REMEDIES[0];
        remedies.push({
          id: nextId('RM'),
          title: r.title,
          instructions: r.instructions,
          steps: r.steps,
          duration: 7,
          astrologer: src.astrologer,
          serviceId: src.id,
          suggestedAt: iso(suggestedAt),
          startAt: null,
          dueAt: null,
          completedAt: null,
          status: 'Suggested',
          progress: [],
          proof: [],
          reminders: [],
          history: [],
          timeline: [{ at: iso(suggestedAt), text: `Suggested by ${src.astrologer.name}` }],
        });
      }
    }
  }
  remedies.sort((x, y) => y.suggestedAt.localeCompare(x.suggestedAt));
  if (!remedies.length) {
    const src = sources[0] ?? null;
    if (src) {
      const fav = favs.find((f) => f.id === src.astrologer.id);
      const limit = Math.min(last, fav ? astroLast(fav) : last, snapshot);
      const r = REMEDIES[0];
      const sourceValue = src.type === 'Appointment' ? src.serviceAt : src.answeredAt;
      const sourceAt = new Date(sourceValue).getTime();
      const suggestedAt = Math.min(limit, Math.max(reg, Number.isFinite(sourceAt) ? sourceAt + Math.max(1000, Math.floor(activity.span * 0.02)) : at(0.42)));
      const startAt = Math.min(limit, suggestedAt + Math.max(1000, Math.floor(activity.span * 0.04)));
      const progressAt = Math.min(limit, startAt + Math.max(1000, Math.floor(activity.span * 0.02)));
      // A reminder is sent shortly before the day starts, never before the suggestion.
      const reminderAt = Math.max(suggestedAt, startAt - Math.min(30 * MIN, Math.max(1000, Math.floor(activity.span * 0.01))));
      if (startAt > suggestedAt) remedies.push({
        id: nextId('RM'),
        title: r.title,
        instructions: r.instructions,
        steps: r.steps,
        duration: 7,
        astrologer: src.astrologer,
        serviceId: src.id,
        suggestedAt: iso(suggestedAt),
        startAt: iso(startAt),
        dueAt: iso(startAt + 6 * DAY),
        completedAt: null,
        status: 'In Progress',
        progress: [{ day: 1, at: iso(progressAt), value: 'Completed for Today', reason: '' }],
        proof: [{ name: 'remedy-day-1.jpg', type: 'Photo', at: iso(progressAt) }],
        reminders: [{ at: iso(reminderAt), type: 'Daily progress reminder', day: 1, status: 'Delivered', failureReason: '' }],
        history: [],
        timeline: [
          { at: iso(suggestedAt), text: `Suggested by ${src.astrologer.name}` },
          { at: iso(startAt), text: 'Started by user (Day 1)' },
          { at: iso(progressAt), text: 'Day 1 progress recorded' },
        ],
      });
    }
  } else if (!(focusAstrologerId && remedies[0].astrologer.id === focusAstrologerId && remedies[0].status === 'Suggested')) {
    const primary = remedies[0];
    const baseAt = new Date(primary.suggestedAt).getTime();
    const progressAt = Math.min(last, Math.max(reg, Number.isFinite(baseAt) ? baseAt + Math.max(1000, Math.floor(activity.span * 0.02)) : at(0.46)));
    if (!primary.progress.length) {
      primary.progress.push({ day: 1, at: iso(progressAt), value: 'Completed for Today', reason: '' });
      primary.timeline.push({ at: iso(progressAt), text: 'Day 1 progress recorded' });
    }
    if (!primary.proof.length) {
      primary.proof.push({ name: 'remedy-day-1.jpg', type: 'Photo', at: primary.progress[0].at });
      primary.timeline.push({ at: primary.progress[0].at, text: 'Completion proof uploaded' });
    }
    if (!primary.reminders.length) {
      const reminderAt = Math.max(Number.isFinite(baseAt) ? baseAt : reg, progressAt - Math.min(30 * MIN, Math.max(1000, Math.floor(activity.span * 0.01))));
      primary.reminders.push({ at: iso(reminderAt), type: 'Daily progress reminder', day: 1, status: 'Delivered', failureReason: '' });
    }
    if (primary.status === 'Suggested') primary.status = 'In Progress';
    if (!primary.startAt) primary.startAt = iso(Math.min(last, progressAt));
    primary.timeline.sort((x, y) => x.at.localeCompare(y.at));
  }
  if (PRESENTATION_DEMO && remedies.length < PRESENTATION_MINIMUMS.remedies) {
    // Further remedies, each from a completed service that has none yet.
    const used = new Set(remedies.map((r) => r.serviceId));
    for (const src of sources) {
      if (remedies.length >= PRESENTATION_MINIMUMS.remedies) break;
      if (used.has(src.id)) continue;
      const fav = favs.find((f) => f.id === src.astrologer.id);
      const limit = Math.min(last, fav ? astroLast(fav) : last, snapshot);
      const suggestedAt = new Date(src.type === 'Appointment' ? src.serviceAt : src.answeredAt).getTime() + 40 * MIN;
      // The astrologer may suggest after the user's last visit; only starting needs the user.
      const suggestLimit = Math.min(fav ? astroLast(fav) : snapshot, snapshot);
      if (!Number.isFinite(suggestedAt) || suggestedAt > suggestLimit) continue;
      used.add(src.id);
      const r = REMEDIES[(remedies.length + 1) % REMEDIES.length];
      const duration = 7;
      if (suggestedAt + HOUR > limit) {
        remedies.push({
          id: nextId('RM'),
          title: r.title,
          instructions: r.instructions,
          steps: r.steps,
          duration,
          astrologer: src.astrologer,
          serviceId: src.id,
          suggestedAt: iso(suggestedAt),
          startAt: null,
          dueAt: null,
          completedAt: null,
          status: 'Suggested',
          progress: [],
          proof: [],
          reminders: [],
          history: [],
          timeline: [{ at: iso(suggestedAt), text: `Suggested by ${src.astrologer.name}` }],
        });
        continue;
      }
      const startAt = Math.min(limit, suggestedAt + pbetween(2 * HOUR, DAY));
      const dueAt = startAt + (duration - 1) * DAY;
      const progress = [];
      const reminders = [];
      for (let d = 0; d < duration && startAt + d * DAY <= limit; d++) {
        const dayAt = startAt + d * DAY;
        reminders.push({ at: iso(Math.max(suggestedAt, dayAt - 30 * MIN)), type: 'Daily progress reminder', day: d + 1, status: 'Delivered', failureReason: '' });
        progress.push({ day: d + 1, at: iso(Math.min(dayAt + pbetween(HOUR, 6 * HOUR), limit)), value: 'Completed for Today', reason: '' });
      }
      const completed = dueAt + 2 * HOUR <= limit;
      const completedAt = completed ? dueAt + 2 * HOUR : null;
      const proof = [{ name: `remedy-day-${progress.length}.jpg`, type: 'Photo', at: progress.at(-1).at }];
      const timeline = [
        { at: iso(suggestedAt), text: `Suggested by ${src.astrologer.name}` },
        { at: iso(startAt), text: 'Started by user (Day 1)' },
      ];
      if (completed) timeline.push({ at: iso(completedAt), text: 'Marked completed by user' });
      remedies.push({
        id: nextId('RM'),
        title: r.title,
        instructions: r.instructions,
        steps: r.steps,
        duration,
        astrologer: src.astrologer,
        serviceId: src.id,
        suggestedAt: iso(suggestedAt),
        startAt: iso(startAt),
        dueAt: iso(dueAt),
        completedAt: completed ? iso(completedAt) : null,
        status: completed ? 'Completed' : 'In Progress',
        progress,
        proof,
        reminders,
        history: [],
        timeline,
      });
    }
    remedies.sort((x, y) => y.suggestedAt.localeCompare(x.suggestedAt));
  }
  // A few remedies were hidden from the User App after Admin review in
  // Remedy Management (08 §7); the record and its reason stay visible to Admin.
  for (const r of remedies) {
    const hidden = hashString(`${r.id}:moderation`) % 25 === 0;
    r.visibility = hidden ? 'Hidden' : 'Visible';
    r.moderation = hidden
      ? {
          action: 'Hidden',
          reason: 'Instructions reported as unsuitable; hidden from the User App after review.',
          by: 'Platform Super Admin',
          at: iso(Math.min(snapshot, new Date(r.suggestedAt).getTime() + 2 * DAY)),
        }
      : null;
  }

  // ---------- login sessions & profile events ----------
  const sessions = [];
  const sessionCount = Math.min(60, Math.max(1, Math.floor(ageDays / 4)));
  let currentDevice = device;
  let currentVersion = pick(APP_VERSIONS.slice(0, 2));
  const deviceEvents = [{ at: iso(reg), text: `First sign-in on ${currentDevice}`, version: currentVersion }];
  for (let i = 0; i < sessionCount; i++) {
    const at = i === 0 ? reg + 30 * 1000 : between(reg + HOUR, last);
    sessions.push({ at, device: currentDevice, version: currentVersion, logout: chance(0.45) ? Math.min(at + between(10 * MIN, 2 * HOUR), last) : null });
  }
  sessions.push({ at: Math.max(reg + 30 * 1000, last - between(5 * MIN, 50 * MIN)), device: currentDevice, version: currentVersion, logout: null });
  sessions.sort((x, y) => x.at - y.at);
  if (ageDays > 40 && chance(0.5)) {
    const at = between(reg + 20 * DAY, last);
    currentVersion = APP_VERSIONS.at(-1);
    deviceEvents.push({ at: iso(at), text: `App updated to version ${currentVersion}`, version: currentVersion });
  }
  if (ageDays > 120 && chance(0.3)) {
    const at = between(reg + 60 * DAY, last);
    deviceEvents.push({ at: iso(at), text: `Signed in on a new device: ${pick(DEVICES)}`, version: currentVersion });
  }
  const lastLogin = sessions.at(-1).at;

  const profileChanges = [];
  if (ageDays > 7 && chance(0.5)) profileChanges.push({ at: between(reg + DAY, last), category: 'Profile Changes', text: 'Updated location / address' });
  if (ageDays > 7 && chance(0.35)) profileChanges.push({ at: between(reg + DAY, last), category: 'Profile Changes', text: 'Updated preferred language' });
  if (ageDays > 7 && chance(0.25)) profileChanges.push({ at: between(reg + DAY, last), category: 'Birth Details Changes', text: 'Corrected birth time' });
  if (ageDays > 3 && chance(0.4)) profileChanges.push({ at: between(reg + HOUR, last), category: 'Profile Photo Changes', text: 'Updated profile photo' });
  if (ageDays > 30 && chance(0.2)) profileChanges.push({ at: between(reg + DAY, last), category: 'Password Reset', text: 'Password reset completed via registered mobile number' });
  if (!profileChanges.length) {
    profileChanges.push({ at: at(0.72), category: 'Profile Changes', text: 'Updated preferred communication preference' });
  }
  const failedLogins = ageDays > 10 && chance(0.3) ? [between(reg + DAY, last)] : [];

  // ---------- assemble ----------
  return {
    userId: user.id,
    personal,
    account: {
      registrationMethod,
      lastLoginAt: iso(lastLogin),
      updatedAt: iso(
        Math.max(reg, ...profileChanges.map((c) => c.at), ...preferences.consentHistory.map((c) => new Date(c.at).getTime()))
      ),
    },
    preferences,
    referral,
    wallet: {
      balance,
      transactions: transactions.sort((x, y) => y.at.localeCompare(x.at)),
      refunds: refundRecords.sort((x, y) => y.processedAt.localeCompare(x.processedAt)),
      withdrawals: withdrawals.sort((x, y) => y.at.localeCompare(x.at)),
      adjustments,
    },
    services,
    following,
    followEvents,
    subscriptions,
    subscriptionFailures,
    remedies,
    sessions: sessions.map((s) => ({ ...s, at: iso(s.at), logout: s.logout ? iso(s.logout) : null })),
    deviceEvents,
    profileChanges: profileChanges.map((c) => ({ ...c, at: iso(c.at) })),
    failedLogins: failedLogins.map(iso),
  };
}
