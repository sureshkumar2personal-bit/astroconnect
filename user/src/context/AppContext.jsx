import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { holdChoices, takeChoices } from "../components/WalletPay/WalletPay";
import { usePerkStore, planByAstro, isLive, subscribeTo } from "../data/perkStore";
import { totalErr, UPLOAD_TOTAL_BYTES } from "../data/uploadLimits";
import { useLocation, useNavigate } from "react-router-dom";
import { useBlocked } from "../data/blockStore";
import { signOutToGateway } from "../auth/session.js";
import { rateOf, minTotal, offersService } from "../data/instantRates";
import { dayStart, remedyView, remedyGroup } from "../data/remedyModel";
import { buildNotifications, makeSeeds, questionNo, questionLink } from "../data/notifications";
import { GR, ASTRO, CATS, CAMPS, ACTS0, SAMPLE_ACT, ICON, APPT_PRICE, PKGS, REQ_BEHAVIOR, REVIEWS, TIERS, POSTS, ASTRO_META } from "../data/mockData";

// Converts an inline-style string ("a:b;c:d") into a React style object.
export function cssToStyle(str) {
  const o = {};
  if (!str) return o;
  str.split(/;(?![^(]*\))/).forEach((d) => {
    const i = d.indexOf(":");
    if (i < 0) return;
    const k = d.slice(0, i).trim();
    const v = d.slice(i + 1).trim();
    if (!k) return;
    o[k.startsWith("--") ? k : k.replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  });
  return o;
}

const T0=(function(){try{return localStorage.getItem('ac-theme')==='light'?'light':'dark';}catch(e){return 'dark';}})();

// localStorage is the backend of this prototype: state is saved on every change.
const STORE_KEY = "ac-state-v1";
const TRANSIENT = ["toast","dlg","modal","notifOpen","profMenu","chatDraft","upi","rdFile","consentChk","rate","note","preview"];
const DAY = 86400000;
const APPT_IDS = [0, 1, 2, 3, 5]; // astrologers with booking times (the same list as pages/Appointment/appointmentData.js)
function loadState(base) {
  try {
    const sv = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (sv && typeof sv === "object") return migrate({ ...base, ...sv });
  } catch (e) { /* ignore unreadable storage */ }
  return migrate(base);
}
function migrate(o) {
  if (o.pname === "Priya Sharma") o.pname = "Priya Raman"; // one account name across the app
  if (o.rmStat === "Completed") o.rmStat = "Successfully Completed";
  if (!o.ntSeed) { o.ntBase = o.ntBase || Date.now(); o.ntSeed = makeSeeds(o.ntBase); } // sample notifications are created once, so their times never drift
  if (o.acts && !o.acts.some((a) => a.id === SAMPLE_ACT.id)) o.acts = o.acts.concat({ ...SAMPLE_ACT });
  if (o.remedies && !o.remedies.some((r) => r.id === "ATN-6")) o.remedies = o.remedies.concat(extraRemedies(Date.now()));
  if (o.remedies) {
    o.remedies = o.remedies.map((r, i) => {
      const x = r.id ? r : { ...r, id: "seed" + i, type: "Remedy", actId: i === 0 ? 1 : 0, astro: 0 };
      if ((x.type || "Remedy") !== "Remedy" || x.days) return x;
      const src = x.src || "";
      const source = /^Instant Call/.test(src) ? "Call" : /^Instant Chat/.test(src) ? "Chat" : /^Appointment/.test(src) ? "Appointment" : "Text";
      return { ...x, ...ATONE_TPL.one, title: x.title, source, notes: "Mark each day once you have performed the ritual.", place: "Temple", time: "7:30 am", startDate: dayStart(Date.now()), completedDays: x.done ? [0] : [], proofs: x.proof ? { 0: { name: x.proof, type: "", size: 0 } } : {}, status: x.done ? "Completed" : "Pending" };
    });
  }
  // The sample remedy ATN-4 comes from the completed appointment with the same astrologer.
  if (o.remedies) o.remedies = o.remedies.map((r) => (r.id === "ATN-4" && r.actId === 2 ? { ...r, actId: 12 } : r));
  // The sample question behind the remedy ATN-6 is answered on the morning the remedy starts.
  const r6 = (o.remedies || []).find((r) => r.id === "ATN-6");
  if (r6 && o.acts) o.acts = o.acts.map((a) => (a.id === 6 && a.type === "Question" && !a.answeredAt && !a.cancelled
    ? { ...a, submittedAt: r6.startDate - 50400000, openedAt: r6.startDate - 46800000, consentAt: r6.startDate - 50400000, answeredAt: r6.startDate + 25200000, when: "", corr: undefined, answer: "Your chart shows a slow period that begins to lift within the month. Keep regular sleep and meals, follow the lamp offering for seven days, and see a doctor if the tiredness continues." }
    : a));
  if (!o.mockLivesSeeded) {
    o.mockLivesSeeded = true;
    if (!o.lives || o.lives.length === 0) {
      o.lives = [
        { id: "mock-live-1", astro: 0, title: "Live Q&A: Planetary Transits & Marriage Timing", audience: "Public" },
        { id: "mock-live-2", astro: 0, title: "Subscriber Circle: Monthly Rashi & Remedies", audience: "Subscribers" },
      ];
    }
  }
  return o;
}
// Every new Wallet record gets its real time and reference here, whichever screen made it. Shown in Transaction History.
function stampTxns(list, old) {
  let last = old.reduce((m, x) => Math.max(m, x.at || 0), 0);
  const fresh = list.filter((x) => !old.includes(x)).reverse(); // oldest first
  const done = new Map(fresh.map((x) => { last = Math.max(Date.now(), last + 1); return [x, { ...x, at: last, ref: "AC" + last.toString(36).toUpperCase() }]; }));
  return list.map((x) => done.get(x) || x);
}
function saveState(st) {
  try {
    const o = { ...st };
    TRANSIENT.forEach((k) => delete o[k]);
    localStorage.setItem(STORE_KEY, JSON.stringify(o));
  } catch (e) { /* storage unavailable */ }
}
const fmtIST = (t) => new Date(t).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

const SAMPLE_ANSWER = "The coming months look supportive. Take the steps in your remedy and revisit this in a few weeks.";
const SAMPLE_DISPUTE = "Here is more detail on the point you raised, with a clearer timeline.";
// Question status shown to users (D-25): New / Received, Pending, Completed.
export const qStatus = (x) => x.cancelled ? "Cancelled · refunded" : x.answeredAt ? "Completed" : x.openedAt ? "Pending" : "New";
const dispLabel = (d) => d.admin ? "Admin Review" : d.answeredAt ? "Dispute answered" : "Dispute raised";

const IST = { timeZone: "Asia/Kolkata" };
const fmtT = (t) => new Date(t).toLocaleTimeString("en-IN", { ...IST, hour: "numeric", minute: "2-digit" });
const fmtD = (t) => new Date(t).toLocaleDateString("en-IN", { ...IST, weekday: "short", day: "numeric", month: "short" });
const fmtDT = (t) => fmtD(t) + ", " + fmtT(t);
const fmtLong = (t) => new Date(t).toLocaleDateString("en-IN", { ...IST, weekday: "long", day: "numeric", month: "long", year: "numeric" });

// Atonement (multi-day remedy) templates. Titles, gods, items and times are sample content.
const ATONE_TPL = {
  one: { days: 1, title: "A one-day Ganapati pooja for clarity and steady progress.", god: "Lord Ganesha", instruction: "Light the lamp and perform the Ganapati pooja with a calm intention.", things: ["Flowers", "Turmeric", "A small lamp"] },
  five: { days: 5, title: "Five-day Ganapati pooja for career confidence.", god: "Lord Ganesha", instruction: "Light the lamp and perform the Ganapati pooja with a calm intention.", things: ["Flowers", "Turmeric", "A small lamp"] },
  three: { days: 3, title: "Three-day lamp offering for calm decision-making.", god: "Goddess Durga", instruction: "Offer a lamp at sunrise and sit quietly for a few minutes.", things: ["Ghee lamp", "Cotton wick", "Red flowers"] },
  seven: { days: 7, title: "Seven-day Shiva abhishekam and prayer routine.", god: "Lord Shiva", instruction: "Perform the abhishekam and recite the prayer with a steady mind.", things: ["Water", "Milk", "Bilva leaves"] },
  lakshmi: { days: 7, title: "Seven-day Lakshmi pooja for financial stability.", god: "Goddess Lakshmi", instruction: "Light two lamps and offer flowers before the idol each morning.", things: ["Lotus or marigold flowers", "Two lamps", "Rice"] },
};
const mkAtone = (key, source, o) => {
  const t = { ...ATONE_TPL[key], ...(o.over || {}) };
  const sd = dayStart(o.now);
  const doneAts = Object.fromEntries((o.completed || []).map((i) => [i, sd + i * DAY + 27000000])); // completed at 7:30 am IST
  return { id: o.id, type: "Remedy", actId: o.actId, astro: o.astro, src: o.src, source, ...t, notes: "Mark each day once you have performed the ritual.", place: "Temple", time: "7:30 am", startDate: sd, completedDays: o.completed || [], doneAts, proofs: o.proofs || {}, proofReq: t.days > 1, status: o.status || "Pending", done: o.status === "Completed" };
};
// A text-question remedy with a skipped day (Day 3), to show that later days stay open.
const extraRemedies = (now) => [
  mkAtone("lakshmi", "Text", { id: "ATN-6", actId: 6, astro: 2, src: "Text Question · Lakshmi Varma", now: now - 4 * DAY, completed: [0, 1, 3], over: { title: "Seven-day Lakshmi lamp offering to steady your energy and savings.", things: ["Two ghee lamps", "Lotus or marigold flowers", "Rice"] } }),
];
const seedRemedies = (now) => [
  mkAtone("one", "Text", { id: "ATN-1", actId: 1, astro: 0, src: "Text Question · Meenakshi Iyer", now }),
  mkAtone("five", "Chat", { id: "ATN-2", actId: 4, astro: 5, src: "Instant Chat · Rahul Menon", now: now - 2 * DAY, completed: [0, 1] }),
  mkAtone("three", "Call", { id: "ATN-3", actId: 3, astro: 3, src: "Instant Call · Karthik Subramanian", now: now - 5 * DAY, completed: [0, 1, 2], proofs: { 0: { name: "day1.jpg", type: "image/jpeg", size: 120000 }, 1: { name: "day2.jpg", type: "image/jpeg", size: 130000 }, 2: { name: "day3.jpg", type: "image/jpeg", size: 110000 } }, status: "Completed" }),
  { id: "ND-11", type: "Note", actId: 11, astro: 0, src: "Appointment · Meenakshi Iyer", title: "We reviewed family timing and agreed to revisit in a month." },
  { id: "RP-11", type: "Report", actId: 11, astro: 0, src: "Appointment · Meenakshi Iyer", title: "Summary of your chart reading from this consultation." },
  mkAtone("three", "Appointment", { id: "ATN-5", actId: 11, astro: 0, src: "Appointment · Meenakshi Iyer", now: now - 3 * DAY, over: { title: "Three-day sunrise Surya Arghya for harmony at home.", god: "Lord Surya", instruction: "Offer water to the rising Sun facing east and chant the Gayatri mantra three times.", things: ["Copper vessel", "Water", "Red flowers"] }, completed: [0, 1, 2], proofs: { 0: { name: "d1.jpg", type: "image/jpeg", size: 90000 }, 1: { name: "d2.jpg", type: "image/jpeg", size: 90000 }, 2: { name: "d3.jpg", type: "image/jpeg", size: 90000 } }, status: "Completed" }),
  { id: "ND-12", type: "Recommendation", actId: 12, astro: 1, src: "Appointment · Arvind Nair", title: "Plan important decisions after the new moon." },
  mkAtone("seven", "Appointment", { id: "ATN-4", actId: 12, astro: 1, src: "Appointment · Arvind Nair", now: now - DAY, completed: [0] }),
  ...extraRemedies(now),
];
const SLOT_MINS = [...Array(17)].map((_, i) => 600 + i * 30); // 10:00 - 18:00 IST
const slotTaken = (astro, start) => (astro * 7 + Math.floor(start / 1800000) * 13) % 5 === 0; // sample availability
const critCats = ["Appointment", "Question", "Payment/wallet", "Subscription", "Security", "Account"]; // critical categories
const FREES = /^(Cancelled|Astrologer)/;
const REMINDERS = [[3 * DAY, "3 days"], [2 * DAY, "2 days"], [DAY, "1 day"], [3600000, "1 hour"], [900000, "15 minutes"]];

// Ends an Instant Call/Chat: creates the Activity record and the remedy (D-11, D-45).
function finishSess(st, sess, now, how) {
  const id = sess.actId || now;
  const who = ASTRO[sess.astro].name;
  const act = { id, type: sess.kind, astro: sess.astro, who, when: "Just now", title: "Instant " + sess.kind + " · " + sess.mins + " min package", status: "Completed", price: sess.paid, mins: sess.mins, startedAt: sess.startedAt, endedAt: now, msgs: sess.kind === "Chat" ? sess.msgs : null, earlyEnd: how !== "time", astroEarly: how === "astro" };
  const remedy = mkAtone(sess.kind === "Call" ? "three" : "lakshmi", sess.kind, { id: "r-" + id, actId: id, astro: sess.astro, src: "Instant " + sess.kind + " · " + who, now });
  return { act, remedy, sess: { ...sess, status: "ended", endedAt: now, actId: id, how } };
}

// Simulated server: moves questions and disputes forward over time. Real elapsed
// time drives the astrologer's replies; the prototype clock (skew) drives deadlines.
function advance(st) {
  const real = Date.now(), now = real + (st.skew || 0);
  let wallet = st.wallet, txns = st.txns, remedies = st.remedies, msg = null;
  let nl = st.notifLog || [], hold = st.hold, req = st.req, sess = st.sess, lastId = st.lastId, newActs = [];
  if (req && req.status === "Waiting") {
    const el = real - req.sentAt, b = REQ_BEHAVIOR[req.astro] || "accept";
    if (b === "accept" && el >= 4000) req = { ...req, status: "Accepted" };
    else if (b === "decline" && el >= 4000) req = { ...req, status: "Declined" };
    else if (el >= 30000) req = { ...req, status: "Expired" };
  }
  if (sess && sess.status === "live") {
    if (sess.discAt && real - sess.discAt >= 8000) sess = { ...sess, discAt: null, endsAt: sess.endsAt + (real - sess.discAt), reconnected: true };
    if (!sess.discAt && now >= sess.endsAt) {
      const f = finishSess(st, sess, now, "time");
      sess = f.sess; lastId = f.act.id; newActs = [f.act]; remedies = [f.remedy].concat(remedies);
      msg = "Your session ended - the package time is over";
    }
  }
  if (hold && hold.until <= now) { hold = null; msg = "Slot hold expired - the slot was released"; }
  const logOld = st.slotLog || [];
  const gone = st.slots.filter((x) => x.expiresAt <= now);
  const slotLog = gone.length ? logOld.concat(gone.map((x) => ({ ...x, status: "Expired", at: now }))) : logOld;
  const live0 = st.slots.filter((x) => x.expiresAt > now);
  // Expiry reminders 3, 2 and 1 day before a slot expires (D-26); they never change expiry or refunds.
  const grp = {};
  const live = live0.map((sl) => {
    const rem = sl.rem || [];
    const due = [[3 * DAY, 3], [2 * DAY, 2], [DAY, 1]].filter(([ms]) => !rem.includes(ms) && now >= sl.expiresAt - ms && sl.expiresAt - ms >= sl.boughtAt);
    if (!due.length) return sl;
    due.forEach(([ms, d]) => { const k = sl.astro + "|" + sl.campId + "|" + sl.expiresAt + "|" + ms; grp[k] = grp[k] || { n: 0, sl, d }; grp[k].n++; });
    return { ...sl, rem: rem.concat(due.map((x) => x[0])) };
  });
  Object.keys(grp).forEach((k) => {
    const r = grp[k];
        nl = nl.concat([{ id: now + "-sr-" + k, cat: "Question", go: "text", cta: "Use a slot", at: now, text: "Reminder: " + r.n + " " + r.sl.type + " question slot(s) with " + ASTRO[r.sl.astro].name + (r.sl.label ? " (" + r.sl.label + ")" : "") + " expire in " + r.d + " day(s), on " + fmtIST(r.sl.expiresAt) + " (IST). Expired slots are not refunded." }]);
  });
  if (live.length !== st.slots.length) msg = (st.slots.length - live.length) + " unused slot(s) expired - no refund";
  let subs = st.subs;
  const sInfo = st.subInfo || {};
  const ended = subs.filter((id) => sInfo[id] && sInfo[id].expiresAt <= now);
  if (ended.length) {
    subs = subs.filter((id) => !ended.includes(id));
    nl = nl.concat(ended.map((id) => ({ id: now + "-se-" + id, cat: "Subscription", go: "follow", cta: "Manage subscriptions", at: now, text: "Your subscription to " + ASTRO[id].name + " has ended. Subscriber-only content is locked and you keep following. Renewal rules are not decided yet (P-14-04)." })));
    msg = "A subscription ended - subscriber-only content is locked";
  }
  const acts = st.acts.map((q) => {
    if (q.type === "Appointment" && q.start) {
      let a = q;
      if (a.status === "Upcoming") {
        const sent = a.sent || [];
        const fresh = REMINDERS.filter(([ms]) => !sent.includes("r" + ms) && now >= a.start - ms && a.start - ms >= (a.bookedAt || 0) && now < a.start);
        if (fresh.length) {
          a = { ...a, sent: sent.concat(fresh.map(([ms]) => "r" + ms)) };
          nl = nl.concat(fresh.map(([ms, lb]) => ({ id: a.id + "-r" + ms, kind: "apptRem", who: a.who, start: a.start, lb, text: "Reminder: your appointment with " + a.who + " is in " + lb + " (" + fmtDT(a.start) + " IST).", at: a.start - ms })));
        }
        if (now >= a.start + 5 * 60000) {
          if (ASTRO[a.astro] && !ASTRO[a.astro].online) {
            a = { ...a, status: "Astrologer no-show · refunded" };
            wallet += a.price || 0;
            txns = [{ label: "Refund · astrologer no-show · " + a.who, when: "Just now", amt: a.price || 0, sign: 1 }].concat(txns);
            nl = nl.concat([{ id: now + "-ns-" + a.id, text: "The astrologer did not join. Full refund credited to your Wallet.", at: now }]);
            msg = "Astrologer no-show - full refund to your Wallet";
          } else {
            a = { ...a, status: "No-show" };
            msg = "Marked as no-show.";
          }
        }
      } else if (a.status === "In progress") {
        if (a.discAt && real - a.discAt >= 8000) a = { ...a, discAt: null, reconnected: true };
        if (now >= a.start + a.dur * 60000) {
          a = { ...a, status: "Completed" };
          remedies = [
            mkAtone("seven", "Appointment", { id: "r-" + a.id + "-rem", actId: a.id, astro: a.astro, src: "Appointment · " + a.who, now }),
            { id: "r-" + a.id + "-rec", type: "Recommendation", title: "Plan important decisions after the new moon." },
            { id: "r-" + a.id + "-note", type: "Note", title: "We discussed career timing and agreed a follow-up in six weeks." },
            { id: "r-" + a.id + "-rep", type: "Report", title: "Summary of your chart reading from this consultation." },
          ].map((x) => ({ ...x, actId: a.id, astro: a.astro, src: "Appointment · " + a.who })).concat(remedies);
        }
      }
      return a;
    }
    if (q.type !== "Question" || q.cancelled) return q;
    const online = ASTRO[q.astro] && ASTRO[q.astro].online;
    let n = q;
    // Astrologer asked for a correction: the question waits for the user, and the original
    // 30-day deadline keeps running (AD-35). No reply in time: cancelled and refunded to the Wallet.
    if (!n.answeredAt && n.corr && n.corr.active) {
      if (now - n.submittedAt >= 30 * DAY) {
        n = { ...n, cancelled: true };
        wallet += n.paid || 0;
        txns = [{ label: "Refund · correction not answered · " + q.who, when: "Just now", amt: n.paid || 0, sign: 1 }].concat(txns);
        msg = "No reply to the correction request before the original deadline - question cancelled and refunded to your Wallet";
      }
      return n;
    }
    if (!n.answeredAt) {
      if (online) {
        if (!n.openedAt && real - (n.simStart || 0) >= 10000) n = { ...n, openedAt: now };
        if (n.openedAt && real - (n.simStart || 0) >= 25000) {
          n = { ...n, answeredAt: now, answer: SAMPLE_ANSWER, attachments: [{ name: "chart.jpg" }, { name: "guidance.pdf" }, { name: "notes.txt" }], links: [{ label: "Reading about your planetary periods", url: "https://example.com/periods" }] };
          remedies = [mkAtone("five", "Text", { id: "r-" + q.id + "-a", actId: q.id, astro: q.astro, src: "Text Question · " + q.who, now })].concat(remedies);
          msg = q.who + " answered your question - please rate the answer";
        }
      } else if (now - n.submittedAt >= 30 * DAY) {
        n = { ...n, cancelled: true };
        wallet += n.paid || 0;
        txns = [{ label: "Refund · unanswered question · " + q.who, when: "Just now", amt: n.paid || 0, sign: 1 }].concat(txns);
        msg = "Not answered in 30 days - question cancelled and refunded to your Wallet";
      }
    }
    const dp = n.dispute;
    if (dp && !dp.answeredAt && !dp.admin) {
      if (now - dp.raisedAt >= 3 * DAY) { n = { ...n, dispute: { ...dp, admin: true } }; msg = "Dispute not answered in 3 days - moved to Admin Review"; }
      else if (online && real - dp.simStart >= 20000) {
        n = { ...n, dispute: { ...dp, answeredAt: now, answer: SAMPLE_DISPUTE } };
        remedies = [mkAtone("one", "Text", { id: "r-" + q.id + "-d", actId: q.id, astro: q.astro, src: "Dispute answer · " + q.who, now })].concat(remedies);
        msg = "Dispute answered by " + q.who;
      }
    }
    return n;
  });
  const changed = msg || slotLog !== logOld || subs !== st.subs || live.some((x, i) => x !== st.slots[i]) || req !== st.req || sess !== st.sess || nl !== (st.notifLog || []) || hold !== st.hold || acts.some((a, i) => a !== st.acts[i]);
  if (!changed) return null;
  return { patch: { subs, slotLog, slots: live, acts: newActs.concat(acts), wallet, txns, remedies, hold, notifLog: nl, req, sess, lastId }, msg };
}

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const pathOf = (screen) => (screen === "home" ? "/" : "/" + screen);

export function AppProvider({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const st = pathname === "/" ? "home" : pathname.split("/")[1];

  const [state, setRaw] = useState(() => loadState({slotLog:[],slotFilter:'Total',txStep:'pick',rmSrc:'All Sources',rmStat:'All',rdFile:'',consentChk:false,focusId:null,follows:[0,6,7,8,9,10,11,12,13],subInfo:{0:{tier:'Silver',startedAt:Date.now()-10*86400000,expiresAt:Date.now()+20*86400000,autoRenew:false}},lives:[],liveIn:{},liveCm:{},liveDraft:'',postLike:{},postCm:{},cmDraft:{},subTier:'Gold',autoRen:false,revSt:{},pendBio:{},apprBio:{},tqSusp:{},campOv:{},payMode:'wallet',upi:'',payM:'UPI',wdAmt:'',req:null,sess:null,pkgMins:5,skew:0,dnd:{},hold:null,apptDur:30,apptDay:1,apptSlot:null,apptWeek:0,reschedId:null,reschedFree:false,notifLog:[],astro:0,campBase:Date.now(),askType:'General',qFiles:[],useSaved:false,preview:false,q:'',cat:'All',online:false,ntRead:{},subs:[0],slots:[{id:'seed-slot-1',astro:0,type:'General',label:'Quick Answer',boughtAt:Date.now()-1*DAY,expiresAt:Date.now()+5*DAY+3*3600000,price:99}],qty:1,wallet:500,txns:[{label:'Money added',when:'Last week',amt:500,sign:1}],actTab:'All',acts:ACTS0,disputed:{},reviewed:{},toggles:{push:true,inapp:true},modal:false,amt:500,toast:'',notifOpen:false,theme:T0,draft:'',day:0,time:0,kind:'Call',phase:'idle',msgs:[],chatDraft:'',lastId:0,bps:[{name:'Self',dob:'01 Jan 1990',tob:'06:30 AM',pob:'Chennai'},{name:'Family member',dob:'12 Aug 1962',tob:'09:10 PM',pob:'Madurai'}],bp:0,files:[],remedies:seedRemedies(Date.now()),faq:-1,loginStep:1,dlg:null,rate:0,note:'',ansId:1,prof:{email:'',gender:'',dob:'',city:'',lang:'English',hideName:false,kundliOnly:true},pname:'Priya Raman',empty:false}));
  const ref = useRef(state);
  const timer = useRef(null);

  // Same merge semantics as the original DCLogic.setState.
  const setState = (s) => {
    let patch = typeof s === "function" ? s(ref.current) : s;
    if (patch.txns && patch.txns !== ref.current.txns) patch = { ...patch, txns: stampTxns(patch.txns, ref.current.txns) };
    ref.current = { ...ref.current, ...patch };
    saveState(ref.current);
    setRaw(ref.current);
  };
  const showToast = (m) => {
    setState({ toast: m });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState({ toast: "" }), 2600);
  };
  const navTo = (screen, patch) => {
    setState(patch || {});
    navigate(pathOf(screen));
  };
  // Every profile has its own address, so it can be shared and reloaded.
  const openAstro = (id) => { setState({ astro: id, notifOpen: false }); navigate("/astro?id=" + id); };
  const showAstro = (id) => { if (!ASTRO[id]) return false; if (ref.current.astro !== id) setState({ astro: id }); return true; };
  const go = (screen, extra) => () => {
    setState({ notifOpen: false, profMenu: false, dlg: null, ...(screen !== "appt" ? { reschedId: null } : {}), ...(extra || {}) });
    navigate(pathOf(screen));
  };

  // Simulated backend tick: slot expiry (D-07), answers, disputes, 30-day refunds (D-18, D-19).
  const runAdvance = () => {
    const r = advance(ref.current);
    if (!r) return;
    setState(r.patch);
    if (r.msg) showToast(r.msg);
  };
  // My Plans (perkStore) is the only record of subscriptions. It is copied here, so every page shows the same plans.
  const { subs: planList } = usePerkStore();
  useLayoutEffect(() => {
    const c = ref.current, now = Date.now(), by = planByAstro(planList, now), ids = Object.keys(by).map(Number);
    // A plan that just ran out stays until runAdvance ends it and tells the user.
    const subs = ids.filter((a) => isLive(by[a], now) || (by[a].st === "Active" && c.subs.includes(a)));
    const subInfo = Object.fromEntries(ids.map((a) => [a, { tier: by[a].tier, startedAt: by[a].s, expiresAt: by[a].e, autoRenew: by[a].auto }]));
    if (JSON.stringify([subs, subInfo]) === JSON.stringify([c.subs, c.subInfo])) return;
    const added = subs.filter((a) => !c.subs.includes(a) && !c.follows.includes(a)); // subscribing also follows (D-36)
    setState({ subs, subInfo, follows: added.length ? c.follows.concat(added) : c.follows });
  }, [planList]);
  // Back from recharging the Wallet: the Subscribe window the user left opens again.
  const { key: stepNow } = useLocation();
  useEffect(() => { const kept = takeChoices("dialog"); if (kept) setState(kept); }, [stepNow]);
  const holdDlg = () => { const c = ref.current; holdChoices("dialog", { dlg: c.dlg, astro: c.astro, subTier: c.subTier, autoRen: c.autoRen }); setState({ dlg: null }); };
  useEffect(() => {
    runAdvance();
    const t = setInterval(runAdvance, 3000);
    return () => clearInterval(t);
  }, []);
  // Re-evaluate time-based Home items (attention list) twice a minute even when nothing else changes.
  const [, setBeat] = useState(0);
  const [receipt, setReceipt] = useState(null); // the receipt on screen: { ref, fresh }; fresh is printed right after the payment
  useEffect(() => {
    const t = setInterval(() => setBeat((b) => b + 1), 30000);
    return () => clearInterval(t);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  const blockedList = useBlocked();

  const renderVals = () => {
const s=state,cur=ASTRO[s.astro];
const isSub=i=>s.subs.indexOf(i)>=0;
const notDnd=a=>!s.dnd[a.id],isBlk=id=>blockedList.some(b=>b.astro===id);
const vis=a=>notDnd(a)&&!isBlk(a.id); // blocked astrologers are hidden (D-53); a plan already paid uses notDnd and goes on
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
// "2 days ago" on a review; ms since it was given.
const agoText=ms=>{const d=Math.floor(ms/DAY),n=(v,w)=>v+' '+w+(v>1?'s':'')+' ago';return d<1?'Today':d<2?'Yesterday':d<7?n(d,'day'):d<30?n(Math.floor(d/7),'week'):d<365?n(Math.floor(d/30),'month'):n(Math.floor(d/365),'year');};
const revsOf=id=>REVIEWS.filter(r=>r.astro===id).map(r=>({key:'r'+r.id,n:r.stars,text:r.text,days:r.days,src:r.source,status:s.revSt['r'+r.id]||r.status||'Published',mine:false}))
.concat(s.acts.filter(x=>x.astro===id&&x.rating).map(x=>({key:'a'+x.id,n:x.rating,text:x.review||'No written feedback',written:!!x.review,at:x.ratedAt||0,src:x.type==='Question'?'Text Question':x.type,status:s.revSt['a'+x.id]||'Published',mine:true})));
const ratingOf=id=>{const p=revsOf(id).filter(r=>r.status==='Published');return p.length?{avg:(p.reduce((a,r)=>a+r.n,0)/p.length).toFixed(1),n:p.length}:null;};
const ratingText=id=>{const r=ratingOf(id);return r?'★ '+r.avg+' ('+r.n+' review'+(r.n>1?'s':'')+')':'No reviews yet';};
// Every payment is saved in the Wallet record, which Receipts reads (D-54). The receipt is printed at once, except for a running call or chat, a withdrawal or a refund. Returns the reference.
const printReceipt=label=>{const no=ref.current.txns[0].ref;if(!/^(Instant|Extension|Withdrawal|Refund)/.test(label))setReceipt({ref:no,fresh:true});return no;};
// One payment path for every purchase: Wallet balance or direct UPI/bank payment (D-33).
const charge=(amt,label,apply,done)=>{
if(ref.current.wallet<amt){showToast('Not enough balance. Recharge your Wallet to continue');return false;}
const c=ref.current,patch=apply(c);if(!patch){showToast('This purchase is no longer available');return false;}
setState({...patch,wallet:c.wallet-amt,txns:[{label,when:'Just now',amt,sign:-1}].concat(c.txns)});printReceipt(label);if(done)showToast(done);return true;};
const dndBlock=()=>{if(s.dnd[cur.id]){showToast(cur.name+' is unavailable (Do Not Disturb)');return true;}return false;};
const av=(i,z)=>'width:'+z+'px;height:'+z+'px;border-radius:99px;flex:none;display:flex;align-items:center;justify-content:center;font:700 '+Math.round(z*0.42)+'px var(--font-head);color:#fff;background-image:linear-gradient(135deg,'+GR[i%GR.length]+')';
const ini=a=>a.name.split(' ').map(w=>w[0]).slice(0,2).join('');
const card=a=>({...a,ratingText:ratingText(a.id),ini:ini(a),av:av(a.id,52),sub:isSub(a.id),open:()=>openAstro(a.id)});
const chipSt=t=>t==='Answered'||t==='Completed'||t==='Review submitted'?'background:color-mix(in srgb, rgb(var(--gn)) 15%, var(--glass-base));color:var(--green)':t==='Dispute raised'?'background:rgba(195,169,255,.2);color:var(--em)':'background:color-mix(in srgb, rgb(var(--gd)) 16%, var(--glass-base));color:var(--gold)';
const top={Home:'home',Explore:'explore',astro:'explore',Services:'services',text:'services',Activity:'activity',Profile:'profile',wallet:'profile'};
const keyOf={home:'Home',explore:'Explore',astro:'Explore',services:'Services',text:'Services',appt:'Services',session:'Services',activity:'Activity',profile:'Profile',wallet:'Profile',kundli:'Profile',follow:'Profile',notifs:'Profile',remedy:'Profile',help:'Profile',answer:'Activity',edit:'Profile'};
const nav=['Home','Explore','Services','Activity','Profile'].map(l=>{const on=keyOf[st]===l;return{label:l,d:ICON[l],cls:'nv'+(on?' on':''),mcls:'mt'+(on?' on':''),go:go(l.toLowerCase())};});
const svc=(n,b,go,pend,pid)=>({name:n,blurb:b,go,pend,pid});
const soon=()=>showToast('This flow is designed in the next pass');
const services=[svc('Text Question','Ask an astrologer a written question and receive an answer.',go('text',{txStep:'pick'}),false,''),svc('Appointment','Book a scheduled voice consultation.',go('appt'),false,''),svc('Instant Call','Talk to an astrologer now.',()=>{setState({notifOpen:false,dlg:null});navigate('/services/call');},false,''),svc('Instant Chat','Chat with an astrologer now.',()=>{setState({notifOpen:false,dlg:null});navigate('/services/chat');},false,'')];
const list=ASTRO.filter(a=>vis(a)&&(s.cat==='All'||a.cats.indexOf(s.cat)>=0)&&(!s.online||a.online)&&(!s.q||(a.name+a.spec+a.langs).toLowerCase().indexOf(s.q.toLowerCase())>=0)).map(card);
const openDlg=(k,e)=>()=>setState({dlg:{k,...(e||{})},rate:0,note:''});
const nowT=Date.now()+(s.skew||0);
const liveSlots=s.slots.filter(x=>x.expiresAt>nowT);
const slotsOf=(i,t)=>liveSlots.filter(x=>x.astro===i&&(!t||x.type===t||x.benefit)).length;
const slotsN=slotsOf(s.astro,s.askType);
const tabType={Questions:'Question',Appointments:'Appointment',Calls:'Call',Chats:'Chat'};
const dayLeft=x=>x.answeredAt?Math.max(0,7-Math.floor((nowT-x.answeredAt)/DAY)):0;
const actList=s.acts.filter(x=>s.actTab==='All'||x.type===tabType[s.actTab]).map(x=>{const isQ=x.type==='Question',rv=!!s.reviewed[x.id];const status=isQ?(x.dispute?dispLabel(x.dispute):qStatus(x)):x.status;
const isA=x.type==='Appointment'&&!!x.start,leftMs=isA?x.start-nowT:0;
const patchAct=u=>setState({acts:s.acts.map(a=>a.id===x.id?{...a,...u}:a)});
const startResched=(free)=>()=>{setState({reschedId:x.id,reschedFree:!!free,astro:x.astro,apptSlot:null,apptDay:Math.max(0,Math.floor((x.start-dayStart(nowT))/DAY)),apptWeek:0,dlg:null});navigate('/appt');};
return{...x,focus:s.focusId===x.id,corrActive:isQ&&!x.answeredAt&&!x.cancelled&&!!(x.corr&&x.corr.active),corrDue:fmtIST((x.submittedAt||nowT)+30*DAY),corrReplace:openDlg('correct',{id:x.id}),when:isA?fmtDT(x.start)+' IST · '+x.dur+' min':x.when,apptInfo:isA?'Voice consultation · '+x.dur+' min · booked price ₹'+x.price+' · you can join from 5 minutes before the start, with a 5-minute grace period after it':'',
canJoin:isA&&x.status==='Upcoming'&&leftMs<=5*60000&&leftMs>-5*60000,join:()=>{patchAct({status:'In progress',joinedAt:nowT});showToast('Joined the consultation');},
inProg:isA&&x.status==='In progress',discNow:!!x.discAt,disc:()=>patchAct({discAt:Date.now()}),
astroCx:isA&&x.status==='Astrologer cancelled',cxRefund:()=>{patchAct({status:'Cancelled by astrologer · refunded'});setState({wallet:s.wallet+(x.price||0),txns:[{label:'Refund · astrologer cancelled · '+x.who,when:'Just now',amt:x.price||0,sign:1}].concat(s.txns),acts:s.acts.map(a=>a.id===x.id?{...a,status:'Cancelled by astrologer · refunded'}:a)});showToast('Full refund credited to your Wallet');},cxResched:startResched(true),
canResched:isA&&x.status==='Upcoming',canDispute:isQ&&!!x.answeredAt&&!x.dispute&&dayLeft(x)>0,dispute:openDlg('dispute',{id:x.id}),canView:isQ,viewLabel:isQ&&x.answeredAt?'View answer':'View question',view:()=>navTo('answer',{ansId:x.id}),dLeft:dayLeft(x),needRate:((isQ&&!!x.answeredAt)||(!isQ&&['Call','Chat','Appointment'].includes(x.type)&&x.status==='Completed'))&&!x.rating,rateLabel:isQ?'Rate this answer':'Rate this consultation',canChatLog:x.type==='Chat',chatLog:openDlg('chatlog',{id:x.id}),rate:openDlg('qrate',{id:x.id}),resched:openDlg('resched',{id:x.id}),canReview:false,reviewed:rv,review:openDlg('review',{id:x.id})};});

const DAYS=['Thu 19 Nov','Fri 20 Nov','Sat 21 Nov','Sun 22 Nov','Mon 23 Nov'],TIMES=['10:00 AM','11:30 AM','2:00 PM','4:30 PM','6:00 PM','7:30 PM'];
const isCall=s.kind==='Call';
const sess=(patch)=>setState(patch);
const addAct=(type,title,status,when)=>{const id=Date.now();setState({acts:[{id,type,who:cur.name,when,title,status}].concat(ref.current.acts),lastId:id});return id;};
const bp=s.bps[s.bp];
const setBp=k=>e=>{const b=s.bps.slice();b[s.bp]={...b[s.bp],[k]:e.target.value};setState({bps:b});};
const faqs=[['Can I dispute an answer?','Only Text Questions can be disputed, within 7 days after you receive the answer, to request an additional answer. Appointments, Instant Calls and Instant Chats have no dispute option.'],['When do question slots expire?','A purchased slot must be used within 7 days of purchase. Holding it does not extend this, and expired slots are not refunded.'],['Which notifications can I turn off?','Critical alerts — appointment, question, payment/wallet, subscription, security and account — are always on. Push and in-app are the confirmed channels.'],['Can I review a consultation?','Yes. You can submit a review after an Appointment, Instant Call or Instant Chat.']];
// Notifications: one list (data/notifications.js) feeds the header bell and Activity > Notifications. Read state is kept by id.
const pidOf=x=>'P-'+(80000+[...String(x.id)].reduce((h,c)=>(h*31+c.charCodeAt(0))%1000,7));
const textSlots=s.slots.map(x=>({...x,used:false})).concat((s.slotLog||[]).filter(x=>x.status==='Used'||x.status==='Expired').map(x=>({...x,used:x.status==='Used'}))).map(x=>({...x,pid:pidOf(x),who:ASTRO[x.astro]?ASTRO[x.astro].name:'Astrologer'}));
const ntCards=s.remedies.filter(r=>(r.type||'Remedy')==='Remedy'&&r.days).map(r=>({id:r.id,who:(ASTRO[r.astro]||{}).name||'Astrologer',title:r.title,v:remedyView(r,nowT)}));
const ntR=s.ntRead||{};
const NF=buildNotifications({log:s.notifLog||[],acts:s.acts,slots:textSlots,cards:ntCards,seed:s.ntSeed||[],now:nowT}).map(n=>({...n,read:ntR[n.id]!==undefined?!!ntR[n.id]:n.at<(s.ntBase||nowT)-2*DAY,when:fmtDT(n.at)+' IST'}));
const setNfRead=(ids,val)=>{const m={...(ref.current.ntRead||{})};ids.forEach(i=>{m[i]=val;});setState({ntRead:m});};
const openNf=n=>()=>{setNfRead([n.id],true);setState({notifOpen:false,profMenu:false,dlg:null});if(n.to&&typeof n.to==='object')navTo(n.to.screen,n.to.patch);else navigate(n.to||'/activity');};
const NL=NF.map(n=>({...n,crit:n.pri==='Critical',open:openNf(n)}));
const dn0=(s.dlg&&s.dlg.k==='notif'&&NF[s.dlg.i])||NF[0]||{cat:'',text:'',when:'',pri:'Normal',to:'/activity',id:''};
const ansItem=s.acts.find(x=>x.id===s.ansId)||s.acts[0]||{who:'',when:'',title:'',status:'New'};
const ansDone=!!ansItem.answeredAt,ansDsp=!!ansItem.dispute,ansCancelled=!!ansItem.cancelled;
const ansLeft=dayLeft(ansItem),dpo=ansItem.dispute||null,cmpt=ansItem.complaint||null;
const ansStatus=ansDsp?dispLabel(dpo):qStatus(ansItem);
const complaintLeft=dpo&&dpo.answeredAt?Math.max(0,7-Math.floor((nowT-dpo.answeredAt)/DAY)):0;
const dk=s.dlg?s.dlg.k:'';
const rtItem=dk==='qrate'?s.acts.find(x=>x.id===s.dlg.id):null;
const rateIsQ=!rtItem||rtItem.type==='Question';
const clItem=dk==='chatlog'?s.acts.find(x=>x.id===s.dlg.id):null;
const clLeftH=clItem&&clItem.endedAt?24-(nowT-clItem.endedAt)/3600000:0;
const cl=clItem&&clItem.msgs&&clLeftH>0?{open:true,hours:Math.max(1,Math.ceil(clLeftH)),msgs:clItem.msgs.map(m=>({t:m.t,st:'max-width:80%;padding:10px 14px;border-radius:16px;line-height:1.35;'+(m.me?'align-self:flex-end;background:#5a3cc0':'align-self:flex-start;background:color-mix(in srgb, rgb(var(--gl)) 15%, var(--glass-base))')}))}:{open:false,hours:0,msgs:[]};
const rsItem=dk==='resched'?s.acts.find(x=>x.id===s.dlg.id):null;
const rsHours=rsItem?(rsItem.start-nowT)/3600000:0;
const rs=rsItem?{title:rsItem.title+' · '+rsItem.who,when:fmtDT(rsItem.start)+' IST · '+rsItem.dur+' min',price:rsItem.price,early:rsHours>=12,hours:Math.max(0,Math.floor(rsHours)),canR:(rsItem.reschedCount||0)<1,
cancel:()=>{setState({wallet:s.wallet+(rsItem.price||0),txns:[{label:'Refund · appointment cancelled · '+rsItem.who,when:'Just now',amt:rsItem.price||0,sign:1}].concat(s.txns),dlg:null,acts:s.acts.map(a=>a.id===rsItem.id?{...a,status:'Cancelled · refunded'}:a),notifLog:(s.notifLog||[]).concat([{id:nowT+'-c',text:'Appointment with '+rsItem.who+' cancelled. ₹'+rsItem.price+' refunded to your Wallet.',at:nowT}])});showToast('Cancelled - full refund credited to your Wallet');},
resched:()=>{setState({reschedId:rsItem.id,reschedFree:false,astro:rsItem.astro,apptSlot:null,apptDay:Math.max(0,Math.floor((rsItem.start-dayStart(nowT))/DAY)),apptWeek:0,dlg:null});navigate('/appt');}}:{title:'',when:'',price:0,early:false,hours:0,canR:false,cancel:()=>{},resched:()=>{}};
const heldMap={};liveSlots.forEach(x=>{heldMap[x.astro]=(heldMap[x.astro]||0)+1;});
const heldKeys=Object.keys(heldMap);
const campsAll=CAMPS.map(c=>({...c,...(s.campOv[c.id]||{})}));
const campExp=c=>c.daysLeft==null?null:s.campBase+(c.daysLeft+(c.extra||0))*DAY;
const campActive=c=>(c.status||'active')==='active';
const buy=(c,k)=>()=>{if(dndBlock())return;if(s.tqSusp[cur.id]){showToast('Text Questions are suspended for '+cur.name+': new slots cannot be bought');return;}if(!campActive(c)){showToast('This campaign is no longer available');return;}const p=c[k],fin=Math.round(p.price*(100-p.disc)/100),tot=fin*s.qty,ce=campExp(c);
if(ce!=null&&ce<=nowT){showToast('This campaign has expired');return;}
const type=k==='general'?'General':'Personal',exp=Math.min(nowT+7*DAY,ce==null?Infinity:ce),qn=s.qty,ast=s.astro;
const mk=c0=>{const add=[];for(let n=0;n<qn;n++)add.push({id:nowT+'-'+n,astro:ast,type,campId:c.id,label:c.name,boughtAt:nowT,expiresAt:exp,price:fin});return{slots:c0.slots.concat(add),askType:type};};
charge(tot,qn+' '+type+' question slot(s) · '+cur.name,mk,qn+' slot(s) added · expire '+fmtIST(exp)+' (IST)');};
const tgl=(k,label,note)=>({label,note,on:s.toggles[k]?'true':'false',just:s.toggles[k]?'justify-content:flex-end':'justify-content:flex-start',go:()=>setState({toggles:{...s.toggles,[k]:!s.toggles[k]}})});

const ss=(()=>{
const sx=s.sess,rq=s.req,kk=sx?sx.kind:(rq?rq.kind:s.kind),isC=kk==='Call',PK=PKGS[kk];
const live=!!sx&&sx.status==='live',ended=!!sx&&sx.status==='ended';
const pkg=PK.find(p=>p.mins===s.pkgMins)||PK[0];
const availOk=cur.online&&vis(cur);
const reqEl=rq?Math.floor((Date.now()-rq.sentAt)/1000):0;
const sendReq=()=>{if(dndBlock())return;if(!availOk){showToast('Choose an available astrologer');return;}
const busy=(REQ_BEHAVIOR[cur.id]||'')==='busy';setState({req:{astro:cur.id,kind:kk,mins:pkg.mins,price:pkg.price,sentAt:Date.now(),status:busy?'Busy':'Waiting'}});showToast(busy?cur.name+' is busy right now':'Request sent - waiting for '+cur.name+' (30 seconds)');};
const remMs=live?Math.max(0,sx.endsAt-(sx.discAt?sx.discNow:nowT)):0;
const rm=Math.floor(remMs/60000),rsec=Math.floor(remMs/1000)%60;
const act=ended?s.acts.find(x=>x.id===sx.actId):null;
const msgsView=live&&sx.msgs?sx.msgs.map(m=>({t:m.t,st:'max-width:80%;padding:10px 14px;border-radius:16px;line-height:1.35;'+(m.me?'align-self:flex-end;background:#5a3cc0':'align-self:flex-start;background:color-mix(in srgb, rgb(var(--gl)) 15%, var(--glass-base))')})):[];
const reqName=rq?ASTRO[rq.astro].name:'';
return{
sesTitle:'Instant '+kk,isCall:isC,isChat:!isC,
sesIdle:!sx&&!rq,sesWait:!sx&&!!rq&&rq.status==='Waiting',sesAccepted:!sx&&!!rq&&rq.status==='Accepted',sesFailed:!sx&&!!rq&&['Declined','Busy','Expired'].includes(rq.status),sesLive:live,sesEnd:ended,
reqName,reqLeft:Math.max(0,30-reqEl),reqStatus:rq?rq.status:'',reqPrice:rq?rq.price:0,reqPkg:rq?rq.mins+' min · ₹'+rq.price:'',
reqMsg:rq?({Declined:reqName+' declined your request.',Busy:reqName+' is busy: another request or consultation is active.',Expired:reqName+' did not respond within 30 seconds, so the request expired.'}[rq.status]||''):'',
availList:ASTRO.filter(a=>a.online&&vis(a)).map(a=>({name:a.name,cls:'chip'+(s.astro===a.id?' on':''),go:()=>setState({astro:a.id})})),curAvail:availOk,
pkgList:PK.map(p=>({label:p.mins+' min · ₹'+p.price,cls:'chip'+(pkg.mins===p.mins?' on':''),go:()=>setState({pkgMins:p.mins})})),pkgLabel:pkg.mins+' min · ₹'+pkg.price,
pidSub:(isC?'P-08-06':'P-09-06'),
sendReq,cancelReq:()=>{setState({req:null});showToast('Request cancelled');},tryAgain:()=>{setState({astro:rq.astro});sendReq();},tryOther:()=>setState({req:null}),
tickNow:runAdvance,
payStart:()=>{if(!rq||rq.status!=='Accepted')return;const r0=rq;charge(r0.price,'Instant '+r0.kind+' · '+r0.mins+' min · '+reqName,c=>(c.req&&c.req.status==='Accepted')?{req:null,
sess:{kind:r0.kind,astro:r0.astro,mins:r0.mins,paid:r0.price,startedAt:nowT,endsAt:nowT+r0.mins*60000,status:'live',msgs:r0.kind==='Chat'?[{me:false,t:'Namaste! How can I help you today?',at:nowT}]:[]}}:null,'Package paid - your session has started','Add money to pay for the package');},
sesInfo:sx?{kind:sx.kind,astro:sx.astro,name:ASTRO[sx.astro]?ASTRO[sx.astro].name:'',mins:sx.mins,paid:sx.paid,startedAt:sx.startedAt,remSec:Math.floor(remMs/1000),msgs:sx.msgs||[],endsAt:sx.endsAt,skew:s.skew||0,discAt:sx.discAt||0,status:sx.status,info:sx.info||null,disc:!!sx.discAt}:null,remText:rm+':'+String(rsec).padStart(2,'0'),discNow:live&&!!sx.discAt,reconn:live&&!!sx.reconnected,
extOffer:live&&!sx.discAt&&remMs>0&&remMs<=60000,
extend:()=>{const pk=pkg,k0=kk;charge(pk.price,'Extension · Instant '+k0+' · '+pk.mins+' min',c=>(c.sess&&c.sess.status==='live')?{sess:{...c.sess,endsAt:c.sess.endsAt+pk.mins*60000,mins:c.sess.mins+pk.mins,paid:c.sess.paid+pk.price}}:null,'Session extended by '+pk.mins+' minutes','Add money to extend');},
endNow:how=>()=>{const f=finishSess(s,sx,nowT,how);setState({sess:f.sess,lastId:f.act.id,acts:[f.act].concat(s.acts),remedies:[f.remedy].concat(s.remedies)});showToast(how==='astro'?'Simulated: the astrologer ended the session early':'Session ended early - no refund for early termination');},
disc:()=>setState({sess:{...sx,discAt:Date.now(),discNow:nowT}}),addMin:()=>setState({skew:(s.skew||0)+60000}),
msgs:msgsView,chatDraft:s.chatDraft,onChat:e=>setState({chatDraft:e.target.value}),
sendChat:()=>{const t=(s.chatDraft||'').trim();if(!t||!live)return;setState({sess:{...sx,msgs:sx.msgs.concat([{me:true,t,at:nowT}])},chatDraft:''});
setTimeout(()=>{const c=ref.current.sess;if(c&&c.status==='live')setState({sess:{...c,msgs:c.msgs.concat([{me:false,t:'Thank you. I will be glad to help further.',at:Date.now()+(ref.current.skew||0)}])}});},1000);},
endSummary:ended?(sx.how==='time'?'The package time ended.':sx.how==='astro'?'The astrologer ended the session early.':'You ended the session early. There is no refund for early termination.'):'',
endPaid:ended?'Paid ₹'+sx.paid+' · '+sx.mins+' min':'',astroEarly:ended&&sx.how==='astro',complained:!!(act&&act.complaint),
sesNeedRate:!!act&&!act.rating,sesRateSkipped:!!(act&&act.rateSkipped),rateSes:openDlg('qrate',{id:ended?sx.actId:0}),complainSes:openDlg('scomplaint',{id:ended?sx.actId:0}),
startAnother:()=>{const k=sx&&sx.kind?sx.kind.toLowerCase():'';setState({sess:null,req:null});if(k==='call'||k==='chat')navigate('/services/'+k);}};})();
const campNote=(id,cat,go,cta,text)=>({id:nowT+'-'+id+'-'+Math.random().toString(36).slice(2,6),cat,go,cta,text,at:nowT});
const campChange=(c,kind)=>()=>{const ov=s.campOv,cur0=ov[c.id]||{};const mine=s.slots.filter(x=>x.campId===c.id&&x.expiresAt>nowT);
const st0=c.status||'active';
if(kind==='cancel'||kind==='delete'){if(st0!=='active'){showToast('This campaign is already '+st0);return;}}
if(kind==='cancel'){const amt=mine.reduce((a,x)=>a+(x.price||0),0);
setState({campOv:{...ov,[c.id]:{...cur0,status:'cancelled'}},slots:s.slots.filter(x=>!mine.includes(x)),slotLog:(s.slotLog||[]).concat(mine.map(x=>({...x,status:'Refunded',at:nowT}))),wallet:s.wallet+amt,
txns:amt>0?[{label:'Refund · campaign cancelled · '+c.name+' ('+mine.length+' slot(s))',when:'Just now',amt,sign:1}].concat(s.txns):s.txns,
notifLog:(s.notifLog||[]).concat([campNote('cx','Payment/wallet','wallet','Open wallet','The campaign "'+c.name+'" was cancelled. '+(amt>0?'₹'+amt+' was refunded to your Wallet for '+mine.length+' unused slot(s). ':'You had no unused slots. ')+'Questions you already submitted will still be answered.')])});
showToast(amt>0?'Campaign cancelled - ₹'+amt+' refunded to your Wallet':'Campaign cancelled');return;}
if(kind==='delete'){const first=mine.length?Math.min(...mine.map(x=>x.expiresAt)):null;
setState({campOv:{...ov,[c.id]:{...cur0,status:'deleted'}},notifLog:(s.notifLog||[]).concat([campNote('del','Question','text','Use a slot','The campaign "'+c.name+'" was deleted. No refund is issued for the deletion. '+(mine.length?'Your '+mine.length+' unused slot(s) stay usable until their original deadline'+(first?' ('+fmtIST(first)+' IST at the earliest)':'')+'. ':'')+'Submitted questions are unaffected.')])});
showToast('Campaign deleted - your unused slots keep their original deadline');return;}
if(kind==='reduce'){setState({campOv:{...ov,[c.id]:{...cur0,reduced:true}},notifLog:(s.notifLog||[]).concat([campNote('red','Question','text','Open Text Question','The astrologer reduced the number of slots offered in "'+c.name+'". Slots you already bought and questions you submitted are not affected.')])});showToast('Slot reduction does not cancel purchased slots or submitted questions');return;}
if(kind==='extend'){const nc={...c,extra:(c.extra||0)+7},ne=campExp(nc);
setState({campOv:{...ov,[c.id]:{...cur0,extra:nc.extra}},slots:s.slots.map(x=>x.campId===c.id&&x.expiresAt>nowT&&ne!=null?{...x,expiresAt:Math.max(x.expiresAt,Math.min(x.boughtAt+7*DAY,ne))}:x),notifLog:(s.notifLog||[]).concat([campNote('ext','Question','text','Use a slot','The campaign "'+c.name+'" was extended by 7 days. The extension also applies to your unused slots, up to 7 days from purchase.')])});showToast('Campaign extended - unused slots can last longer, up to 7 days from purchase');return;}
if(kind==='reactivate'){if(st0==='active'){showToast('Already active');return;}setState({campOv:{...ov,[c.id]:{...cur0,status:'active'}}});showToast('Campaign active again. Slots that already expired are not restored');}};
const campCtl=campsAll.filter(c=>c.id!=='open').map(c=>({name:c.name,statusText:({active:'Active',cancelled:'Cancelled',deleted:'Deleted'})[c.status||'active']+(c.reduced?' · fewer slots offered':'')+(c.extra?' · +'+c.extra+' days':''),isActive:campActive(c),cancel:campChange(c,'cancel'),del:campChange(c,'delete'),reduce:campChange(c,'reduce'),extend:campChange(c,'extend'),reactivate:campChange(c,'reactivate')}));
const mySlots=s.slots.filter(x=>x.expiresAt>nowT).slice().sort((a,b)=>a.expiresAt-b.expiresAt).map(x=>({benefit:!!x.benefit,text:x.type+' · '+(ASTRO[x.astro]?ASTRO[x.astro].name:'')+(x.label?' · '+x.label:''),exp:'expires '+fmtIST(x.expiresAt)+' (IST) · '+Math.max(0,Math.ceil((x.expiresAt-nowT)/DAY))+' day(s) left'}));
const tierOf=id=>(isSub(id)&&s.subInfo[id])?s.subInfo[id].tier:null;
const isFol=i=>s.follows.includes(i);
const expiredSub=id=>!isSub(id)&&!!s.subInfo[id];
const openSub=(id)=>()=>{if(isSub(id)){showToast('Already subscribed. Manage your plan in My Plans');return;}setState({astro:id,dlg:{k:'subscribe'},note:'',subTier:'Gold',autoRen:false});};
const subscribeTier=()=>{if(!ref.current.dlg)return; // already paid: a double tap must not pay twice
const t=TIERS.find(x=>x.name===s.subTier)||TIERS[1],id=s.astro,nm=ASTRO[id].name;
if(isSub(id)){showToast('Already subscribed');return;}
charge(t.price,t.name+' subscription · '+nm,c=>{const bens=[];for(let n=0;n<t.benefit;n++)bens.push({id:nowT+'-b'+n,astro:id,type:'Benefit',benefit:true,label:'Subscription benefit ('+t.name+')',boughtAt:nowT,expiresAt:nowT+7*DAY,price:0});
subscribeTo(id,t.name,'AstroConnect Wallet',s.autoRen);
return{dlg:null,slots:c.slots.concat(bens),
notifLog:(c.notifLog||[]).concat([{id:nowT+'-sub',cat:'Subscription',go:'follow',cta:'Manage subscriptions',at:nowT,text:'You subscribed to '+nm+' ('+t.name+'). You now follow them too, and you received '+t.benefit+' benefit question(s) valid for 7 days.'}])};},
'Subscribed to '+nm+' - you now follow them too and got '+t.benefit+' benefit question(s)');};
const eligAud=aud=>aud==='Public'||(aud==='Followers'&&isFol(cur.id))||(aud==='Subscribers'&&isSub(cur.id))||(aud==='Gold & Platinum'&&['Gold','Platinum'].indexOf(tierOf(cur.id))>=0);
const lockWhy=p=>{const tr=tierOf(p.astro);if(p.kind==='General'||(tr&&p.tiers.includes(tr)))return '';return expiredSub(p.astro)?'Your subscription has ended, so subscriber-only content is locked.':!tr?'Subscribers only ('+p.tiers.join(', ')+'). Subscribe to read.':'Available to '+p.tiers.join(' and ')+' subscribers.';};
const fp=(()=>{
const tr=tierOf(cur.id),inf=s.subInfo[cur.id];
const rawLives=s.lives.filter(l=>l.astro===cur.id);
const effectiveLives=rawLives.length||!cur.online?rawLives:[ // sample lives, not for an offline astrologer
{id:'mock-live-1-'+cur.id,astro:cur.id,title:'Live Q&A with '+cur.name,audience:'Public'},
{id:'mock-live-2-'+cur.id,astro:cur.id,title:'Subscriber Circle: Monthly Rashi & Remedies',audience:'Subscribers'}
];
const lives=effectiveLives.map(l=>{const el=eligAud(l.audience),jn=!!s.liveIn[l.id];return{id:l.id,title:l.title,audience:l.audience,aud:'Audience: '+l.audience,eligible:el,joined:jn&&el,comments:(s.liveCm[l.id]||[]),
join:()=>setState({liveIn:{...s.liveIn,[l.id]:true}}),leave:()=>setState({liveIn:{...s.liveIn,[l.id]:false}}),
send:()=>{const t=(s.liveDraft||'').trim();if(!t)return;setState({liveCm:{...s.liveCm,[l.id]:(s.liveCm[l.id]||[]).concat([t])},liveDraft:''});},end:()=>setState({lives:s.lives.filter(x=>x.id!==l.id)})};});
const posts=POSTS.filter(p=>p.astro===cur.id).map(p=>{const why=lockWhy(p),locked=!!why;return{id:p.id,cat:p.cat,when:agoText(p.days*DAY),rasi:p.rasi,title:p.title,kind:p.kind==='General'?'General post':'Subscriber post',locked,why,text:locked?'':p.text,general:p.kind==='General',
// need: what the user must do before reading: '' (can read), 'follow', 'subscribe' or 'upgrade' (has a lower plan).
need:locked?(tr?'upgrade':'subscribe'):p.kind==='General'&&!isFol(cur.id)&&!isSub(cur.id)?'follow':'',plans:(p.tiers||[]).join(' or '),body:locked||(!isFol(cur.id)&&!isSub(cur.id))?[]:p.body,
liked:!!s.postLike[p.id],likes:(s.postLike[p.id]?1:0)+3,like:()=>setState({postLike:{...s.postLike,[p.id]:!s.postLike[p.id]}}),
comments:(s.postCm[p.id]||[]),draft:s.cmDraft[p.id]||'',onDraft:e=>setState({cmDraft:{...s.cmDraft,[p.id]:e.target.value}}),
comment:()=>{const t=(s.cmDraft[p.id]||'').trim();if(!t)return;setState({postCm:{...s.postCm,[p.id]:(s.postCm[p.id]||[]).concat([t])},cmDraft:{...s.cmDraft,[p.id]:''}});}};});
const goLive=aud=>()=>{if(dndBlock())return;const id=nowT;const el=eligAud(aud);
setState({lives:s.lives.filter(l=>l.astro!==cur.id).concat([{id,astro:cur.id,title:'Live Q&A with '+cur.name,audience:aud}]),
notifLog:el?(s.notifLog||[]).concat([{id:id+'-lv',cat:'Live',go:'astro',cta:'Open profile',at:nowT,text:cur.name+' is live now (free). Open the profile to join.'}]):(s.notifLog||[])});
showToast(el?'Live started: you are in the audience, so you got a Live notification':'Live started for '+aud+'. You are not in that audience, so you got no notification and cannot comment');};
return{fp:{followLabel:isFol(cur.id)?'Following ✓':'Follow',followCls:isFol(cur.id)?'btn-g':'btn-p',
toggleFollow:()=>{if(isFol(cur.id)){setState({follows:s.follows.filter(x=>x!==cur.id)});showToast('Unfollowed');}else{setState({follows:s.follows.concat(cur.id)});showToast('Following '+cur.name+' (free). Following never subscribes you automatically');}},
subStatus:tr?'Subscribed · '+tr+' · until '+fmtIST(inf.expiresAt)+' (IST)':expiredSub(cur.id)?'Subscription ended':'Not subscribed',isSubd:isSub(cur.id),
openSub:openSub(cur.id),lives,hasLive:lives.length>0,posts,liveDraft:s.liveDraft,onLiveDraft:e=>setState({liveDraft:e.target.value}),
goLiveBtns:['Public','Followers','Subscribers','Gold & Platinum'].map(a=>({label:'Go live: '+a,go:goLive(a)}))}};})();
const subVals={subTiers:TIERS.map(t=>({label:t.name+' · ₹'+t.price+' · '+t.benefit+' benefit question'+(t.benefit>1?'s':''),cls:'chip'+(s.subTier===t.name?' on':''),go:()=>setState({subTier:t.name})})),
subPrice:(TIERS.find(x=>x.name===s.subTier)||TIERS[1]).price,subTierName:s.subTier,autoRen:s.autoRen,toggleAutoRen:()=>setState({autoRen:!s.autoRen}),confirmSubscribe:subscribeTier,dSubscribe:dk==='subscribe',subDlgName:cur.name,
followList:ASTRO.filter(a=>isFol(a.id)&&vis(a)).map(a=>({...card(a),tierText:tierOf(a.id)||'',unfollow:()=>{setState({follows:s.follows.filter(x=>x!==a.id)});showToast('Unfollowed');}})),noFollows:s.follows.length===0,
otherList:ASTRO.filter(a=>!isFol(a.id)&&!isSub(a.id)&&vis(a)).slice(0,4).map(a=>({...card(a),follow:()=>{setState({follows:s.follows.concat(a.id)});showToast('Following '+a.name+' (free)');},subscribe:openSub(a.id)}))};
// Explore cards (sample facts; per-minute prices are not used: Instant Call and Chat are prepaid packages, D-45).
const xcard=a=>{const mt=ASTRO_META[a.id]||{},busy=(REQ_BEHAVIOR[a.id]||'')==='busy',av2=!a.online?'Offline':busy?'Busy':'Online';
const go2=kind=>()=>{setState({astro:a.id,kind,notifOpen:false,dlg:null});navigate('/session');};
return{...card(a),avail:av2,availCls:'ex-'+av2.toLowerCase(),years:(mt.years||0)+' Years',followers:(mt.followers||'0')+' Followers',expertise:mt.exp||[],langList:a.langs.split(', '),
ratingAvg:(ratingOf(a.id)||{}).avg||'–',ratingN:(ratingOf(a.id)||{}).n||0,yearsN:mt.years||0,fol:isFol(a.id),callFrom:minTotal(a.id,'call'),chatFrom:minTotal(a.id,'chat'),priceText:'Call ₹'+rateOf(a.id,'call')+'/min · Chat ₹'+rateOf(a.id,'chat')+'/min (prepaid, 5 min minimum)',canContact:a.online,call:go2('Call'),chat:go2('Chat')};};
const ratingNum=id=>{const r=ratingOf(id);return r?parseFloat(r.avg):0;};
const exSubs=ASTRO.filter(a=>isSub(a.id)&&vis(a)),exFol=ASTRO.filter(a=>isFol(a.id)&&!isSub(a.id)&&vis(a)),
exSug=ASTRO.filter(a=>!isFol(a.id)&&!isSub(a.id)&&vis(a)).slice().sort((a,b)=>ratingNum(b.id)-ratingNum(a.id));
const numF=v=>{const m=String(v||'0').match(/([\d.]+)\s*([KM]?)/i);return Math.round(parseFloat(m[1])*(m[2].toUpperCase()==='K'?1000:m[2].toUpperCase()==='M'?1000000:1));};
const exCard=a=>{const x=xcard(a),mt=ASTRO_META[a.id]||{},inf=s.subInfo[a.id];return{...x,online:a.online,specLabel:mt.specLabel||a.spec,topics:mt.topics||[],joinedDays:mt.joinedDays||999,isNew:(mt.joinedDays||999)<=45,followersN:numF(mt.followers),planText:isSub(a.id)&&inf?inf.tier+' plan · until '+fmtIST(inf.expiresAt)+' (IST)':'',toggleFollow:()=>{const on=isFol(a.id);setState({follows:on?s.follows.filter(i=>i!==a.id):s.follows.concat(a.id)});}};};
const exGroups={subscribed:{title:'Subscribed Astrologers',list:exSubs,empty:'You have no subscriptions yet.'},followed:{title:'Followed Astrologers',list:exFol,empty:'You are not following anyone else yet.'},suggested:{title:'Suggested Astrologers',list:exSug,empty:'No suggestions right now.'}};
const qq=(s.q||'').trim().toLowerCase();
const exFound=qq?ASTRO.filter(a=>vis(a)&&(a.name+' '+a.spec+' '+a.langs+' '+((ASTRO_META[a.id]||{}).exp||[]).join(' ')).toLowerCase().indexOf(qq)>=0).map(xcard):[];
const exVals={exSections:Object.keys(exGroups).map(k=>({key:k,title:exGroups[k].title,empty:exGroups[k].empty,items:exGroups[k].list.slice(0,3).map(exCard),has:exGroups[k].list.length>0,more:exGroups[k].list.length>3,view:()=>navigate('/explore/'+k)})),
relAll:ASTRO.filter(vis).map(a=>({...exCard(a),tierText:tierOf(a.id)||'',until:isSub(a.id)&&s.subInfo[a.id]?fmtIST(s.subInfo[a.id].expiresAt)+' (IST)':'',follow:()=>{setState({follows:s.follows.includes(a.id)?s.follows:s.follows.concat(a.id)});showToast('Following '+a.name);},unfollow:()=>{setState({follows:s.follows.filter(x=>x!==a.id)});showToast('Unfollowed '+a.name);},subscribe:openSub(a.id)})),
exAll:k=>exGroups[k]?{title:exGroups[k].title,empty:exGroups[k].empty,items:exGroups[k].list.map(exCard)}:null,exSearching:!!qq,exFound,exCards:ASTRO.filter(a=>vis(a)||(s.sess&&s.sess.status==='live'&&s.sess.astro===a.id)).map(exCard),exSetFollow:(id,on)=>{const has=s.follows.includes(id);if(on&&!has)setState({follows:s.follows.concat(id)});if(!on&&has)setState({follows:s.follows.filter(i=>i!==id)});}};
const pf=(()=>{
const all=revsOf(cur.id),pub=all.filter(r=>r.status==='Published');
const toggle=r=>()=>{setState({revSt:{...s.revSt,[r.key]:r.status==='Published'?'Hidden':'Published'}});showToast(r.status==='Published'?'Review hidden (by astrologer / Platform Admin): it is no longer shown or counted':'Review published again');};
return{pf:{
bio:s.apprBio[cur.id]||cur.bio,rating:ratingText(cur.id),
reviews:pub.map(r=>({key:r.key,n:r.n,text:r.text,written:r.written!==false,kind:r.src,mine:r.mine,when:r.at?agoText(nowT-r.at):r.days===undefined?'':agoText(r.days*DAY)})),noReviews:pub.length===0,
allReviews:all.map(r=>({stars:stars(r.n),text:r.text.slice(0,48),status:r.status,hidden:r.status!=='Published',toggle:toggle(r)})),
dnd:!!s.dnd[cur.id],tqSusp:!!s.tqSusp[cur.id],pend:s.pendBio[cur.id]||'',hasPend:!!s.pendBio[cur.id],
toggleDnd:()=>{setState({dnd:{...s.dnd,[cur.id]:!s.dnd[cur.id]}});showToast(s.dnd[cur.id]?'Do Not Disturb cleared':cur.name+' is in Do Not Disturb: the profile is hidden from users');},
toggleSusp:()=>{setState({tqSusp:{...s.tqSusp,[cur.id]:!s.tqSusp[cur.id]}});showToast(s.tqSusp[cur.id]?'Text Questions available again':'Text Questions suspended: no new slots can be bought');},
submitChange:()=>{setState({pendBio:{...s.pendBio,[cur.id]:'Updated profile text for '+cur.name+': now also offering extended remedy guidance.'}});showToast('Profile change submitted: users keep seeing the previously verified details');},
approve:()=>{const n={...s.pendBio},t=n[cur.id];delete n[cur.id];setState({pendBio:n,apprBio:{...s.apprBio,[cur.id]:t}});showToast('Platform Admin approved the change: users now see the new details');}}};})();
const ap=(()=>{
const item=s.reschedId?s.acts.find(x=>x.id===s.reschedId):null;
const dur=item?item.dur:s.apptDur,price=item?item.price:APPT_PRICE[dur];
const base=dayStart(nowT),wk=s.apptWeek,dayTs=base+s.apptDay*DAY;
const days=[...Array(7)].map((_,i)=>{const off=wk*7+i;return{label:fmtD(base+off*DAY+43200000),cls:'chip'+(s.apptDay===off?' on':''),dis:off>90,go:()=>setState({apptDay:off,apptSlot:null})};});
const holdOn=!!(s.hold&&s.hold.until>nowT);
const slots=SLOT_MINS.map(m=>{const t=dayTs+m*60000;const mine=s.acts.some(a=>a.type==='Appointment'&&a.start===t&&a.astro===s.astro&&!FREES.test(a.status));const held=holdOn&&s.hold.astro===s.astro&&s.hold.start===t;return{label:fmtT(t),cls:'chip'+(s.apptSlot===m?' on':''),dis:t<=nowT||slotTaken(s.astro,t)||mine||held,go:()=>setState({apptSlot:m})};});
const selStart=s.apptSlot==null?null:dayTs+s.apptSlot*60000;
const freeNow=t=>t>nowT&&t<=base+91*DAY&&!slotTaken(s.astro,t)&&!s.acts.some(a=>a.type==='Appointment'&&a.start===t&&a.astro===s.astro&&!FREES.test(a.status)&&a.id!==s.reschedId);
const leftMs=holdOn?s.hold.until-nowT:0,mm=Math.floor(leftMs/60000),ss=Math.floor(leftMs/1000)%60;
const nextAppt=s.acts.find(x=>x.type==='Appointment'&&x.status==='Upcoming'&&x.start>nowT);
const proto=kind=>()=>{if(!nextAppt){showToast('No upcoming appointment to change');return;}
setState({acts:s.acts.map(a=>a.id===nextAppt.id?{...a,status:'Astrologer cancelled'}:a),notifLog:(s.notifLog||[]).concat([{id:nowT+'-cx',text:(kind==='date'?nextAppt.who+' closed the date of your appointment. ':nextAppt.who+' cancelled your appointment. ')+'Choose a new time or a full refund to your Wallet.',at:nowT}])});
showToast('Simulated: '+(kind==='date'?'astrologer closed the date':'astrologer cancelled')+' - choose a reschedule or full refund in Activity');};
return{
isResched:!!item,reschedTitle:item?item.title+' · '+item.who:'',
apptSubList:ASTRO.filter(a=>isSub(a.id)).map(a=>{const open=[...Array(7)].reduce((n,_,d)=>n+SLOT_MINS.filter(m=>{const t=base+d*DAY+m*60000;return t>nowT&&!slotTaken(a.id,t)&&!s.acts.some(x=>x.type==='Appointment'&&x.start===t&&x.astro===a.id&&!FREES.test(x.status))&&!(holdOn&&s.hold.astro===a.id&&s.hold.start===t);}).length,0);
const x=xcard(a);return{id:a.id,name:a.name,spec:a.spec,avail:x.avail,availCls:x.availCls,tier:s.subInfo[a.id]?s.subInfo[a.id].tier:'',slotsOpen:open,book:()=>setState({astro:a.id,apptSlot:null,apptDay:0,apptWeek:0})};}),
apptRecList:ASTRO.filter(a=>!isSub(a.id)).slice().sort((a,b)=>ratingNum(b.id)-ratingNum(a.id)).map(a=>({id:a.id,name:a.name,spec:a.spec,ratingText:ratingText(a.id),subscribe:openSub(a.id)})),
cancelResched:()=>setState({reschedId:null,reschedFree:false}),
durs:[15,30].map(x=>({label:x+' min · ₹'+APPT_PRICE[x],cls:'chip'+(dur===x?' on':''),dis:!!item,go:()=>setState({apptDur:x})})),
weekDays:days,weekPrev:()=>setState({apptWeek:Math.max(0,wk-1),apptSlot:null}),weekNext:()=>setState({apptWeek:Math.min(12,wk+1),apptSlot:null}),weekPrevDis:wk<=0,weekNextDis:wk>=12,
slotList:slots,apptHasSel:selStart!=null,apptWhen:selStart!=null?fmtDT(selStart)+' IST':'',apptDurLabel:dur+' min voice',apptPrice:price,
holdOn,holdLeft:mm+':'+String(ss).padStart(2,'0'),holdWhen:holdOn?fmtDT(s.hold.start)+' IST · '+s.hold.dur+' min · ₹'+s.hold.price:'',
startHold:()=>{if(dndBlock())return;if(selStart==null){showToast('Pick a time slot first');return;}if(!freeNow(selStart)){showToast('That slot is no longer available');return;}
setState({hold:{astro:s.astro,start:selStart,dur,price,until:nowT+600000}});showToast('Slot held for 10 minutes - complete payment to confirm');},
releaseHold:()=>{setState({hold:null,apptSlot:null});showToast('Slot released');},
payHold:()=>{const h=s.hold;if(!h||h.until<=nowT){setState({hold:null});showToast('The 10-minute hold expired - slot released');return;}
if(dndBlock())return;if(s.acts.some(a=>a.type==='Appointment'&&a.start===h.start&&a.astro===h.astro&&!FREES.test(a.status))){setState({hold:null});showToast('That slot was already booked - released');return;}
const id=Date.now(),hh=h;
charge(h.price,'Appointment · '+ASTRO[h.astro].name,c=>{if(!c.hold||c.hold.start!==hh.start)return null;return{hold:null,apptSlot:null,
acts:[{id,type:'Appointment',astro:hh.astro,who:ASTRO[hh.astro].name,when:'',title:'Voice consultation · '+hh.dur+' min',status:'Upcoming',start:hh.start,dur:hh.dur,price:hh.price,bookedAt:nowT,sent:[],reschedCount:0}].concat(c.acts),
notifLog:(c.notifLog||[]).concat([{id:id+'-b',text:'Appointment confirmed with '+ASTRO[hh.astro].name+' on '+fmtDT(hh.start)+' IST.',at:nowT}])};},'Appointment confirmed - no astrologer approval needed','Payment failed: add money. Your slot stays held for '+mm+':'+String(ss).padStart(2,'0'));},
confirmResched:()=>{if(!item)return;if(selStart==null){showToast('Pick a new time slot first');return;}if(!freeNow(selStart)){showToast('That slot is no longer available');return;}
if(!s.reschedFree&&(item.reschedCount||0)>=1){showToast('You can reschedule only once');return;}
setState({reschedId:null,reschedFree:false,apptSlot:null,acts:s.acts.map(a=>a.id===item.id?{...a,start:selStart,status:'Upcoming',bookedAt:nowT,sent:[],reschedCount:s.reschedFree?(a.reschedCount||0):(a.reschedCount||0)+1}:a),
notifLog:(s.notifLog||[]).concat([{id:nowT+'-rs',text:'Appointment with '+item.who+' rescheduled to '+fmtDT(selStart)+' IST.',at:nowT}])});navigate('/activity');showToast('Appointment rescheduled');},
dndOn:Object.keys(s.dnd).filter(k=>s.dnd[k]).map(k=>ASTRO[k].name).join(', '),hasDnd:Object.keys(s.dnd).some(k=>s.dnd[k]),
toggleDnd:()=>{const nxt=ASTRO.find(a=>a.id!==cur.id&&vis(a));setState({dnd:{...s.dnd,[cur.id]:true},astro:nxt?nxt.id:s.astro,apptSlot:null});showToast(cur.name+' is now in Do Not Disturb: profile hidden, nothing can be bought, booked or started. Confirmed appointments stay valid');},
clearDnd:()=>setState({dnd:{}}),protoCancel:proto('cancel'),protoDate:proto('date')};})();
const slotAll=s.slots.map(x=>({...x,st:x.expiresAt>nowT?'Available':'Expired'})).concat((s.slotLog||[]).map(x=>({...x,st:x.status})));
const cnt=f=>slotAll.filter(x=>f==='Total'||x.st===f).length;
const batchMap={};slotAll.forEach(x=>{const k=[x.astro,x.campId||'',x.type,x.boughtAt,x.benefit?1:0].join('|');(batchMap[k]=batchMap[k]||[]).push(x);});
const campInfo=cid=>{const c=campsAll.find(z=>z.id===cid);if(!c)return null;const ce=campExp(c);return{name:c.name,end:ce==null?'No campaign end':'Campaign ends '+fmtIST(ce)+' (IST)'};};
const batches=Object.keys(batchMap).map(k=>{const g=batchMap[k],f=g[0],av=g.filter(x=>x.st==='Available').length,us=g.filter(x=>x.st==='Used').length,ex=g.filter(x=>x.st==='Expired').length,rf=g.filter(x=>x.st==='Refunded').length;
const exp=Math.max(...g.map(x=>x.expiresAt)),st=av>0?'Available':us===g.length?'Used':rf===g.length?'Refunded':ex>0?'Expired':'Used',paid=g.reduce((a,x)=>a+(x.price||0),0),ci=campInfo(f.campId);
return{key:k,type:f.benefit?'Benefit':f.type,id:'#SLOT-'+Number(f.boughtAt).toString(36).toUpperCase().slice(-5),who:ASTRO[f.astro]?ASTRO[f.astro].name:'',camp:f.benefit?f.label:(f.label||'Slot'),remaining:av,n:g.length,paid:f.benefit?'Included in subscription':'₹'+paid,bought:fmtIST(f.boughtAt),valid:fmtIST(exp)+' (IST)',sched:f.benefit?'7-day benefit validity':(ci?ci.end:''),
status:st,pillCls:st==='Available'?'pill tx-sub':'pill ex-offline',days:av>0?Math.max(0,Math.ceil((exp-nowT)/DAY)):0,canUse:av>0&&!(s.tqSusp[f.astro]&&false),at:f.boughtAt,counts:{Available:av,Used:us,Expired:ex},
use:()=>{setState({astro:f.astro,askType:f.type==='Personal'?'Personal':'General',txStep:'buy',preview:false});navigate('/text/new');}};}).filter(b=>s.slotFilter==='Total'||b.counts[s.slotFilter]>0).sort((a,b)=>b.at-a.at);
const qMonth=t=>new Date(t).toLocaleDateString('en-IN',{...IST,month:'long',year:'numeric'});
const myQs=s.acts.filter(x=>x.type==='Question').slice().sort((a,b)=>(b.submittedAt||0)-(a.submittedAt||0)).map(x=>{const dp=x.dispute||null,ans=!!x.answeredAt,wait=!ans&&!x.cancelled,left=dayLeft(x),cl=dp&&dp.answeredAt?Math.max(0,7-Math.floor((nowT-dp.answeredAt)/DAY)):0;
const stt=x.cancelled?'Cancelled · refunded':ans?'Completed':x.openedAt?'Pending':'New / Received',sub=dp?dispLabel(dp):'';
return{id:x.id,qid:'QTN-'+new Date(x.submittedAt||nowT).getFullYear()+'-'+String(x.id%1000000).padStart(6,'0'),status:stt,subStatus:sub,statusKey:x.cancelled?'cancelled':ans?'completed':'waiting',disputed:!!dp,
kind:x.kind||'General',paid:x.paid>0?'₹'+x.paid:(x.benefit?'Free (benefit)':'Included'),title:x.title,who:x.who,camp:x.camp||'Question',date:fmtIST(x.submittedAt||nowT),month:qMonth(x.submittedAt||nowT),
guarantee:wait&&!(x.corr&&x.corr.active)?'Day '+Math.min(30,Math.floor((nowT-(x.submittedAt||nowT))/DAY)+1)+' of 30 guarantee':'',due:fmtIST((x.submittedAt||nowT)+30*DAY),
answered:ans,answer:x.answer||'',len:(x.answer||'').length,attList:(x.attachments||[]).slice(0,3).map(a=>({name:a.name,kind:(a.name.split('.').pop()||'').toUpperCase().replace('JPG','JPEG'),open:()=>showToast('Download is not available yet')})),linkList:x.links||[],
rated:!!x.rating,stars:'★'.repeat(x.rating||0)+'☆'.repeat(5-(x.rating||0)),canRate:ans&&!x.rating,rate:openDlg('qrate',{id:x.id}),
canDispute:ans&&!dp&&left>0,dLeft:left,windowClosed:ans&&!dp&&left<=0,raise:openDlg('dispute',{id:x.id}),dAnswered:!!(dp&&dp.answeredAt),dAdmin:!!(dp&&dp.admin),dAnswer:dp?dp.answer||'':'',
canComplain:!!(dp&&dp.answeredAt)&&!x.complaint&&cl>0,complain:openDlg('complaint',{id:x.id}),complained:!!x.complaint,
corrActive:wait&&!!(x.corr&&x.corr.active),corrReplace:openDlg('correct',{id:x.id}),view:()=>navTo('answer',{ansId:x.id})};});
const myQMonths=[...new Set(myQs.map(q=>q.month))];
// History archive: cancelled questions, and completed ones whose dispute window is over or whose dispute is finished (sample rule; retention is P-11-04).
const histQs=s.acts.filter(x=>x.type==='Question'&&(x.cancelled||(x.answeredAt&&(dayLeft(x)<=0||(x.dispute&&(x.dispute.answeredAt||x.dispute.admin)))))).slice().sort((a,b)=>(b.submittedAt||0)-(a.submittedAt||0)).map(x=>{const canc=!!x.cancelled,closedAt=canc?(x.submittedAt||nowT)+30*DAY:x.answeredAt;
return{id:x.id,qid:'QTN-'+new Date(x.submittedAt||nowT).getFullYear()+'-'+String(x.id%1000000).padStart(6,'0'),camp:x.camp||'Question',who:x.who,kind:x.kind||'General',title:x.title,statusKey:canc?'cancelled':'completed',status:canc?'Cancelled':'Completed',
tags:[x.dispute?'Dispute':'',x.complaint?'Platform Complaint':''].filter(Boolean),asked:fmtIST(x.submittedAt||nowT),closed:fmtIST(closedAt),closedLabel:canc?'Cancelled':'Completed',
money:canc?(x.paid>0?'Refunded · ₹'+x.paid:'Refunded'):(x.paid>0?'Paid · ₹'+x.paid:'Free (benefit)'),month:qMonth(x.submittedAt||nowT),view:()=>navTo('answer',{ansId:x.id})};});
const histMonths=[...new Set(histQs.map(q=>q.month))];
const apptHist=s.acts.filter(x=>x.type==='Appointment'&&x.start).slice().sort((a,b)=>b.start-a.start).map(x=>{const stt=x.status,key=(stt==='Upcoming'||stt==='In progress')?'booked':stt==='Completed'?'completed':'cancelled';
const rel=s.remedies.filter(r=>r.actId===x.id),at=rel.find(r=>(r.type||'Remedy')==='Remedy');
return{id:x.id,bookingId:'AC-APT-'+(2000+Number(x.id)),who:x.who,spec:ASTRO[x.astro]?ASTRO[x.astro].spec:'',status:stt==='Upcoming'?'Booked':stt,statusKey:key,rescheduled:(x.reschedCount||0)>0,
paid:'₹'+x.price+' paid',start:x.start,dayText:fmtD(x.start),timeText:fmtT(x.start)+' – '+fmtT(x.start+x.dur*60000),durText:x.dur+' Minutes',
bookedOn:x.bookedAt?fmtDT(x.bookedAt)+' IST':'—',payVia:x.payVia||'Wallet',ref:x.txn||'TXN-'+Number(x.id).toString(36).toUpperCase().slice(-6),
refund:/refunded/.test(stt)?'₹'+x.price+' refunded to your Wallet':'',
notes:rel.filter(r=>(r.type||'Remedy')!=='Remedy').map(r=>({kind:r.type,title:r.title})),atoneId:at?at.id:null,atoneTitle:at?at.title:'',openAtone:()=>at&&navigate('/remedy/'+at.id),
manage:()=>navTo('activity',{focusId:x.id,actTab:'Appointments'})};});
// Needs Your Attention on Home: facts and actions only; Home.jsx decides the order and the wording.
// Answered questions are listed in My Questions (pages/TextQuestion); a rating or a dispute given there is saved on the same record.
const textAnswers=s.acts.filter(x=>x.type==='Question'&&x.answeredAt&&!x.cancelled).map(x=>({...x,qid:questionNo(x),remedyId:(s.remedies.find(r=>r.actId===x.id&&(r.type||'Remedy')==='Remedy'&&r.days)||{}).id}));
const textComplain=id=>openDlg('complaint',{id})();
const textSave=(id,patch)=>setState({acts:ref.current.acts.map(x=>x.id===id?{...x,...patch}:x)});
// Paid slots, listed in Purchased Slots (pages/TextQuestion). The purchase ID is worked out from the slot, so it never changes.
const textUseSlot=id=>{const c=ref.current,x=c.slots.find(o=>o.id===id);if(x)setState({slots:c.slots.filter(o=>o.id!==id),slotLog:(c.slotLog||[]).concat([{...x,status:'Used',at:Date.now()}])});};
// Astrologers for Text Questions. listed: can be chosen in Ask New (not blocked, in Do Not Disturb or suspended).
const textOpen=CAMPS.find(c=>c.id==='open');
const textAstros=ASTRO.map(a=>{const r=ratingOf(a.id)||{},inf=s.subInfo[a.id];return{id:a.id,name:a.name,spec:a.spec,langs:a.langs,rating:r.avg||'–',reviews:r.n||0,exp:(ASTRO_META[a.id]||{}).years||0,listed:vis(a)&&!s.tqSusp[a.id],sub:isSub(a.id),tier:tierOf(a.id)||'',until:inf?inf.expiresAt:nowT+30*DAY,prices:{general:textOpen.general.price,personal:textOpen.personal.price}};});
const homeActions={
slots:s.slots.filter(x=>x.expiresAt>nowT).map(x=>({id:x.id,who:(ASTRO[x.astro]?ASTRO[x.astro].name:'Astrologer'),expiresAt:x.expiresAt,pid:pidOf(x),go:()=>navigate('/text/purchased?open='+pidOf(x)+'&focus='+pidOf(x))})),
// Cancelled by the astrologer: the user chooses a new time (free, within 7 days) or a full refund (D-41).
cancelled:s.acts.filter(x=>x.type==='Appointment'&&x.status==='Astrologer cancelled').map(x=>{
const free=(c,t)=>t>nowT&&!slotTaken(x.astro,t)&&!c.acts.some(o=>o.type==='Appointment'&&o.astro===x.astro&&o.start===t&&!FREES.test(o.status));
const open=c=>c.acts.some(o=>o.id===x.id&&o.status==='Astrologer cancelled'); // a second tap must not refund or rebook again
const times=[];for(let d=1;d<=7&&times.length<3;d++){const m=SLOT_MINS.find(v=>free(s,dayStart(nowT)+d*DAY+v*60000));if(m!==undefined)times.push(dayStart(nowT)+d*DAY+m*60000);}
return{id:x.id,who:x.who,start:x.start,dayText:fmtD(x.start),timeText:fmtT(x.start),price:x.price||0,
refund:()=>{const c=ref.current;if(!open(c))return;setState({wallet:c.wallet+(x.price||0),txns:[{label:'Refund · astrologer cancelled · '+x.who,when:'Just now',amt:x.price||0,sign:1}].concat(c.txns),acts:c.acts.map(o=>o.id===x.id?{...o,status:'Cancelled by astrologer · refunded'}:o)});showToast('Full refund credited to your Wallet');},
times:times.map(t=>({t,label:fmtDT(t),go:()=>{const c=ref.current;if(!open(c))return;if(!free(c,t)){showToast('That slot is no longer available');return;}
setState({acts:c.acts.map(o=>o.id===x.id?{...o,start:t,status:'Upcoming',bookedAt:nowT,sent:[]}:o),notifLog:(c.notifLog||[]).concat([{id:nowT+'-rs',act:x.id,text:'Appointment with '+x.who+' rescheduled to '+fmtDT(t)+' IST.',at:nowT}])});showToast('Appointment moved to '+fmtDT(t));}}))};})};
const ago=t=>{const m=Math.max(1,Math.round((nowT-t)/60000));return m<60?m+' min ago':m<1440?Math.round(m/60)+' hr ago':Math.round(m/1440)+' day(s) ago';};
const ansQ=s.acts.filter(x=>x.type==='Question'&&x.answeredAt&&!x.cancelled).slice().sort((p,q)=>q.answeredAt-p.answeredAt)[0];
const homeAnswer=ansQ?{who:ansQ.who,topic:(ansQ.kind||'Question')+' question',ago:ago(ansQ.answeredAt),go:()=>navTo('activity',{focusId:ansQ.id,actTab:'Questions'})}:null;
// Atonement / Remedy tracking. Every screen reads progress through remedyView() on the same stored record (data/remedyModel.js).
const isAtone=r=>(r.type||'Remedy')==='Remedy'&&r.days;
const astroName=id=>ASTRO[id]?ASTRO[id].name:'Astrologer';
const SRC_LABEL={Text:'Text',Call:'Call',Chat:'Chat',Appointment:'Appointment'};
// Opens the exact consultation a remedy or note came from, on its own page, highlighted.
const consultOpen=r=>{const act=s.acts.find(x=>x.id===r.actId);if(!act||(act.type==='Question'&&(!act.answeredAt||act.cancelled)))return null;return()=>act.type==='Question'?navigate(questionLink(act)):act.type==='Appointment'?navigate('/appt/my?focus=act-'+act.id):(act.type==='Call'||act.type==='Chat')?navigate('/services/history?h='+act.type.toLowerCase()+'&focus=act-'+act.id):navTo('activity',{focusId:act.id,actTab:'All'});};
// The one handler that completes a day: used by the details page and by Home. Reads the latest state, so repeated clicks add nothing.
const completeDay=(id,i,proof)=>{const c=ref.current,now=Date.now()+(c.skew||0),r=c.remedies.find(x=>x.id===id);
if(!r||!isAtone(r))return false;
const v=remedyView(r,now),d=v.days[i];
if(!d||d.state==='Completed')return false;
if(d.state!=='Due Today'){showToast(d.state==='Skipped'?'This day was skipped and stays marked as skipped':'This day has not started yet');return false;}
if(i===v.last&&v.proofReq&&!proof&&!(r.proofs||{})[i]){showToast('Add your photo proof to complete the final day');return false;}
const nx={...r,completedDays:(r.completedDays||[]).concat([i]),doneAts:{...(r.doneAts||{}),[i]:now},proofs:proof?{...(r.proofs||{}),[i]:proof}:(r.proofs||{})};
const fin=remedyView(nx,now).status==='Successfully Completed';
setState({remedies:c.remedies.map(x=>x.id===id?{...nx,status:fin?'Completed':'Pending',done:fin,doneAt:fin?now:x.doneAt}:x)});
showToast(fin?'Remedy successfully completed':'Day '+(i+1)+' marked as completed');return true;};
const atoneCard=r=>({id:r.id,astro:r.astro,who:astroName(r.astro),source:r.source,sourceLabel:SRC_LABEL[r.source]||r.source,daysN:r.days,title:r.title,v:remedyView(r,nowT),open:()=>navigate('/remedy/'+r.id)});
const homeRemedies=s.remedies.filter(isAtone).map(atoneCard).filter(c=>c.v.status!=='Successfully Completed'&&c.v.dueI>=0).sort((p,q)=>remedyGroup(p.v)-remedyGroup(q.v)).map(c=>({id:c.id,who:c.who,title:c.title,source:c.sourceLabel,dayN:c.v.dueI+1,daysN:c.daysN,doneN:c.v.doneN,status:c.v.status,needsProof:c.v.proofReq&&c.v.dueI===c.v.last&&!c.v.proofOk,done:()=>completeDay(c.id,c.v.dueI),open:()=>navigate('/remedy/'+c.id+'?focus=day-'+(c.v.dueI+1))}));
const homeLog=s.acts.map((x,i)=>({x,i})).sort((p,q)=>((q.x.submittedAt||q.x.bookedAt||0)-(p.x.submittedAt||p.x.bookedAt||0))||p.i-q.i).map(o=>o.x).map(x=>{const isQ=x.type==='Question';const status=isQ?(x.dispute?dispLabel(x.dispute):qStatus(x)):x.status;const ts=x.submittedAt||x.bookedAt;return{id:x.id,type:x.type,status,st:chipSt(status)+';',title:x.title,who:x.who||'',dateText:ts?fmtD(ts):(x.when||''),open:()=>navTo('activity',{focusId:x.id,actTab:'All'})};});
const instantSend=(id,kind,mins,info)=>{const a=ASTRO[id],pk=PKGS[kind].find(p=>p.mins===mins)||PKGS[kind][0];if(!a||s.dnd[id]){showToast('This astrologer is unavailable right now');return false;}if(!a.online){showToast('Choose an available astrologer');return false;}
const busy=(REQ_BEHAVIOR[id]||'')==='busy';setState({astro:id,kind,pkgMins:pk.mins,req:{astro:id,kind,mins:pk.mins,price:pk.price,sentAt:Date.now(),status:busy?'Busy':'Waiting',info:info||null}});showToast(busy?a.name+' is busy right now':'Request sent - waiting for '+a.name+' to accept');navigate('/session');return true;};
// items: what was bought, for the receipt: [{ n: name, q: quantity, p: price of one }]. Returns the reference, or false when nothing was paid.
const instantPay=(amt,label,method,items)=>{const c=ref.current;if(method==='wallet'){if(c.wallet<amt){showToast('Not enough balance. Recharge your Wallet to continue');return false;}setState({wallet:c.wallet-amt,txns:[{label,when:'Just now',amt,sign:-1,...(items?{items}:{})}].concat(c.txns)});return printReceipt(label);}return true;};
// Money in (+) or out (-) of the Wallet, with its record. x: label, party, method. Returns the reference.
const walletTxn=(d,x)=>{const c=ref.current;setState({wallet:c.wallet+d,txns:[{when:'Just now',...x,amt:Math.abs(d),sign:d<0?-1:1}].concat(c.txns)});return printReceipt(x.label);};
const instantRefund=(amt,label,method)=>{const c=ref.current;if(method==='wallet')setState({wallet:c.wallet+amt,txns:[{label,when:'Just now',amt,sign:1}].concat(c.txns)});};
const instantStartSess=(o,to)=>{const t=Date.now()+(ref.current.skew||0);setState({req:null,astro:o.astro,kind:o.kind,pkgMins:o.mins,sess:{kind:o.kind,astro:o.astro,mins:o.mins,paid:o.price,startedAt:t,endsAt:t+o.mins*60000,status:'live',msgs:o.kind==='Chat'?[{sys:true,t:'Chat started. '+o.mins+' min prepaid.',at:t},{sys:true,t:'Your birth details'+((o.info&&o.info.file)?' and horoscope':'')+' were shared with '+(ASTRO[o.astro]?ASTRO[o.astro].name:'the astrologer')+'.',at:t},{me:false,t:'Vanakkam! I have your birth details. What would you like to ask today?',at:t}]:[],info:o.info||null}});navigate(to||'/session');};
const instantExtend=mins=>{const sx0=s.sess;if(!sx0||sx0.status!=='live')return;const k0=sx0.kind,pk=PKGS[k0].find(p=>p.mins===mins)||PKGS[k0][0];charge(pk.price,'Extension · Instant '+k0+' · '+pk.mins+' min',c=>(c.sess&&c.sess.status==='live')?{sess:{...c.sess,endsAt:c.sess.endsAt+pk.mins*60000,mins:c.sess.mins+pk.mins,paid:c.sess.paid+pk.price}}:null,'Session extended by '+pk.mins+' minutes','Add money to extend');};
const CHAT_REPLIES=['Thank you for the details. I have your chart open now.','I see a supportive period ahead. Let me look at the timing more closely.','That is a good question. Give me a moment while I check your chart.','Based on your chart, steady effort will pay off. Would you like specific dates?','Understood. I will explain the reason behind this in simple terms.'];
const instantChatSend=(text,att)=>{const c0=ref.current.sess;if(!c0||c0.status!=='live'||!(text||att))return;const t=Date.now()+(ref.current.skew||0);setState({sess:{...c0,msgs:c0.msgs.concat([{me:true,t:text||'',at:t,att:att||null}])}});
setTimeout(()=>{const c2=ref.current.sess;if(c2&&c2.status==='live'){const n=c2.msgs.filter(m=>!m.me&&!m.sys).length;setState({sess:{...c2,msgs:c2.msgs.concat([{me:false,t:CHAT_REPLIES[n%CHAT_REPLIES.length],at:Date.now()+(ref.current.skew||0)}])}});}},1600);};
const txVals={receipt,openReceipt:no=>setReceipt({ref:no,fresh:false}),closeReceipt:()=>setReceipt(null),textComplain,textAstros,textSubFrom:Math.min(...TIERS.map(t=>t.price)),textAnswers,textSave,textSlots,textUseSlot,walletTxn,holdDlg,subscribeAstro:id=>openSub(id)(),planInfo:s.subInfo,subIds:s.subs,walletLog:s.txns,instantChatSend,instantExtend,instantPay,instantRefund,instantStartSess,instantSend,instantBp:s.bps[s.bp]||{},walletNow:s.wallet,homeRemedies,homeToast:showToast,goKundli:go('kundli'),homeActions,apptAstroInfo:Object.fromEntries(ASTRO.filter(a=>APPT_IDS.includes(a.id)).map(a=>{const x=xcard(a);return[a.id,{avg:x.ratingAvg,n:x.ratingN,yrs:x.yearsN,langs:a.langs}];})),instantActs:s.acts.filter(x=>x.type==='Call'||x.type==='Chat').map(x=>({...x,rem:s.remedies.find(r=>r.actId===x.id&&r.startDate)})),apptActs:s.acts.filter(x=>x.type==='Appointment'),apptRatings:Object.fromEntries(s.acts.filter(x=>x.type==='Appointment').map(x=>[x.id,x.rating||0])),apptRate:id=>openDlg('qrate',{id})(),homeRel:{follows:s.follows,subs:Object.fromEntries(ASTRO.filter(a=>isSub(a.id)&&s.subInfo[a.id]).map(a=>[a.id,s.subInfo[a.id]]))},homeAvail:ASTRO.filter(a=>a.online&&vis(a)&&(REQ_BEHAVIOR[a.id]||'')!=='busy').slice(0,3).map(xcard),homeFollow:id=>{const c=ref.current.follows||[];if(c.indexOf(id)<0){setState({follows:c.concat(id)});showToast('Following '+(ASTRO[id]?ASTRO[id].name:'astrologer'));}},homeLog,nowMs:nowT,apptHist,goApptHistory:()=>navigate('/appt/my'),histQs,histMonths,myQs,myQMonths,slotBatches:batches,slotFilter:s.slotFilter,slotOpts:['Total','Available','Used','Expired'].map(f=>({value:f,label:(f==='Total'?'Total Purchased':f)+' ('+cnt(f)+')'})),onSlotFilter:e=>setState({slotFilter:e.target.value}),buySlots:()=>{setState({txStep:'pick'});navigate('/text/new');},txStep:s.txStep,changeAstro:()=>setState({txStep:'pick'}),
txSub:ASTRO.filter(a=>isSub(a.id)&&notDnd(a)).map(a=>{const inf=s.subInfo[a.id];return{...xcard(a),days:inf?Math.max(0,Math.ceil((inf.expiresAt-nowT)/DAY)):0,tier:inf?inf.tier:'',susp:!!s.tqSusp[a.id],pick:()=>setState({astro:a.id,txStep:'buy',preview:false})};}),
txRec:ASTRO.filter(a=>!isSub(a.id)&&vis(a)).map(a=>({...xcard(a),susp:!!s.tqSusp[a.id],subscribe:openSub(a.id)})),
txCounts:{q:s.acts.filter(x=>x.type==='Question').length,slots:liveSlots.length}};
return{
showAstro,
...txVals,...exVals,...fp,...subVals,tqSuspCur:!!s.tqSusp[cur.id],dndCur:!!s.dnd[cur.id],
...ap,...ss,...pf,campCtl,mySlots,hasSlots:mySlots.length>0,mySlotsPaid:mySlots.filter(x=>!x.benefit),mySlotsBen:mySlots.filter(x=>x.benefit),benefitN:liveSlots.filter(x=>x.astro===s.astro&&x.benefit).length,nav,sHome:st==='home',sExplore:st==='explore',sAstro:st==='astro',sServices:st==='services',sText:st==='text',sActivity:st==='activity',sWallet:st==='wallet',sProfile:st==='profile',sAppt:st==='appt',sSession:st==='session',sKundli:st==='kundli',sFollow:st==='follow',sNotifs:st==='notifs',sRemedy:st==='remedy',sHelp:st==='help',sLogin:st==='login',goNotifs:go('notifs'),goRemedy:go('remedy'),
goHome:go('home'),goExplore:go('explore'),goServices:go('services'),goActivity:go('activity'),goWallet:go('wallet'),goProfile:go('profile'),goText:go('text'),
toggleNotif:()=>setState({notifOpen:!s.notifOpen,profMenu:false}),profMenu:!!s.profMenu,toggleProf:()=>setState({profMenu:!s.profMenu,notifOpen:false}),closeProf:()=>setState({profMenu:false}),viewProfile:go('profile'),logout:signOutToGateway,notifOpen:s.notifOpen,wallet:s.wallet,services,
onlineList:ASTRO.filter(a=>a.online&&vis(a)).slice(0,3).map(xcard),lastAct:s.acts.length?{...s.acts[0],st:chipSt(s.acts[0].status)+';'}:{type:'New',title:'No activity yet — start with a Text Question.',status:'Start',st:'background:color-mix(in srgb, rgb(var(--gd)) 16%, var(--glass-base));color:var(--gold);'},lastGo:s.acts.length?go('activity'):go('services'),
q:s.q,onQ:e=>setState({q:e.target.value}),onlineCls:'chip'+(s.online?' on':''),toggleOnline:()=>setState({online:!s.online}),
cats:CATS.map(c=>({label:c,cls:'chip'+(s.cat===c?' on':''),go:()=>setState({cat:c})})),exploreList:list,noResults:list.length===0,
cur:{...cur,ini:ini(cur),avL:av(cur.id,96)},subCls:isSub(cur.id)?'btn-g':'btn-p',subLabel:isSub(cur.id)?'Subscribed ✓':'Subscribe',
toggleSub:openSub(cur.id),
astroSvc:(()=>{const id=cur.id,sub=isSub(id),st=xcard(cur).avail,OPEN=CAMPS.find(c=>c.id==='open'),lock={label:'Subscribe to access',go:openSub(id)};
// Text Questions and Appointments need a subscription; Instant Call and Instant Chat do not.
const inst=(name,kind,label)=>{const takes=offersService(id,kind);return{name,kind,price:'₹'+rateOf(id,kind)+'/min',note:'Minimum 5 min',label:!takes?'Not available':st==='Online'?label:st,off:!takes||st!=='Online'};};
const appt=APPT_IDS.includes(id);
return[{name:'Text Question',price:'From ₹'+Math.min(OPEN.general.price,OPEN.personal.price),note:s.tqSusp[id]?'Suspended: new slots cannot be bought. Your valid slots stay usable':'Written answer within 30 days',...(sub?{label:'Ask Now',go:()=>navigate('/text/new?astro='+id)}:lock)},
{name:'Appointment',price:appt?'From ₹'+Math.min(...Object.values(APPT_PRICE)):'',note:appt?'Scheduled voice call':'No booking times from this astrologer',...(!appt?{label:'Not available',off:true}:sub?{label:'Book Now',go:()=>navigate('/appt/book?astro='+id)}:lock)},
inst('Instant Call','call','Call Now'),inst('Instant Chat','chat','Chat Now')];})(),
pickList:ASTRO.filter(vis).map(a=>({name:a.name,cls:'chip'+(s.astro===a.id?' on':''),go:()=>setState({astro:a.id})})),
notSub:!isSub(cur.id),isSub:isSub(cur.id),subscribeNow:openSub(cur.id),
camps:campsAll.filter(campActive).map(c=>{const ce=campExp(c),left=ce==null?null:Math.ceil((ce-nowT)/DAY);
const types=['general','personal'].filter(k=>c[k]).map(k=>{const p=c[k],fin=Math.round(p.price*(100-p.disc)/100);return{label:k==='general'?'General':'Personal',price:p.price,disc:p.disc,hasDisc:p.disc>0,final:fin,total:fin*s.qty,saves:(p.price-fin)*s.qty,buy:buy(c,k)};});
return{...c,types,special:c.special||'',expired:left!=null&&left<=0,hasWarn:left!=null&&left>0&&left<=3,warn:'Expires in '+left+' day(s) on '+(ce?fmtIST(ce):'')+' (IST). Slots bought now expire with the campaign.',expText:ce==null?'No campaign expiry':'Campaign ends '+fmtIST(ce)+' (IST)'};}).filter(c=>!c.expired),qty:s.qty,qtyUp:()=>setState({qty:Math.min(5,s.qty+1)}),qtyDown:()=>setState({qty:Math.max(1,s.qty-1)}),
slotsN,slotStyle:slotsN?'background:color-mix(in srgb, rgb(var(--gn)) 15%, var(--glass-base));color:var(--green)':'background:color-mix(in srgb, rgb(var(--gd)) 16%, var(--glass-base));color:var(--gold)',
draft:s.draft,onDraft:e=>setState({draft:e.target.value}),
askType:s.askType,isGen:s.askType==='General',isPers:s.askType==='Personal',
typeOpts:['General','Personal'].map(t=>({label:t+' ('+slotsOf(s.astro,t)+')',cls:'chip'+(s.askType===t?' on':''),go:()=>setState({askType:t,qFiles:[]})})),
qLen:(s.draft||'').length,qFiles:s.qFiles.map(n=>({name:n})),hasFiles:s.qFiles.length>0,useSaved:s.useSaved,toggleSaved:()=>setState({useSaved:!s.useSaved}),
onQFile:e=>{const fl=[...(e.target.files||[])];e.target.value='';const ok=[...s.qFiles];
for(const f of fl){if(!/\.(jpe?g|pdf)$/i.test(f.name)){showToast('Only PDF or JPEG files');continue;}if(f.size>10*1024*1024){showToast(f.name+' is over 10 MB');continue;}if(ok.length>=2){showToast('At most 2 files per question');break;}ok.push(f.name);}
setState({qFiles:ok});},
rmQFile:n=>()=>setState({qFiles:s.qFiles.filter(x=>x!==n)}),
previewOn:s.preview,
goPreview:()=>{if(dndBlock())return;const t=(s.draft||'').trim();if(!isSub(cur.id)){showToast('Subscribe to this astrologer first');return;}if(!slotsN){showToast('Buy a '+s.askType+' question slot first');return;}if(!t){showToast('Write your question first');return;}if(t.length>1000){showToast('Questions are limited to 1,000 characters');return;}
if(s.askType==='Personal'&&!s.qFiles.length&&!s.useSaved){showToast('Attach a horoscope file or use your saved birth details');return;}setState({preview:true,consentChk:false});},
backEdit:()=>setState({preview:false}),
pvText:(s.draft||'').trim(),pvAtt:s.askType==='Personal'?(s.qFiles.length?s.qFiles.join(', '):'Saved birth details from your profile'):'None (General Questions have no attachments)',
submitFinal:()=>{const t=(s.draft||'').trim();if(s.askType==='Personal'&&!s.consentChk){showToast('Please consent to share your birth details with '+cur.name+' for this paid Personal Question');return;}const cand=liveSlots.filter(x=>x.astro===s.astro&&(x.type===s.askType||x.benefit)).sort((a,b)=>a.expiresAt-b.expiresAt)[0];if(!cand){showToast('No valid slot left');setState({preview:false});return;}
setState({slots:s.slots.filter(x=>x.id!==cand.id),slotLog:(s.slotLog||[]).concat([{...cand,status:'Used',at:nowT}]),draft:'',qFiles:[],useSaved:false,preview:false,acts:[{id:Date.now(),type:'Question',kind:s.askType,camp:cand.label||'Question',benefit:!!cand.benefit,astro:s.astro,who:cur.name,when:'Just now',title:t,submittedAt:nowT,simStart:Date.now(),paid:cand.price||0,consentAt:s.askType==='Personal'?nowT:null}].concat(s.acts)});showToast('Question sent - it cannot be edited now. See it in Activity');},
actTabs:['All','Questions','Appointments','Calls','Chats'].map(t=>({label:t,cls:'chip'+(s.actTab===t?' on':''),go:()=>setState({actTab:t})})),actList,noActs:actList.length===0,
hasHeld:heldKeys.length>0,heldText:heldKeys.map(k=>heldMap[k]+' slot(s) with '+ASTRO[k].name+' (next expiry '+fmtIST(Math.min(...liveSlots.filter(x=>x.astro==k).map(x=>x.expiresAt)))+' IST)').join(' · '),
txns:s.txns.map(t=>({label:t.label,when:t.when,amt:(t.sign>0?'+ ₹':t.sign<0?'− ₹':'₹')+t.amt,isRefund:/^Refund/.test(t.label),st:'font-size:19px;font-weight:600;color:'+(t.sign>0?'var(--green)':'var(--ink)')})),
openCard:()=>setState({modal:'card'}),closeTop:()=>setState({modal:false}),modal:s.modal,

wdMax:Math.max(0,s.wallet-500),wdAmt:s.wdAmt,onWd:e=>setState({wdAmt:e.target.value.replace(/[^0-9]/g,'')}),wdAll:()=>setState({wdAmt:String(Math.max(0,s.wallet-500))}),
withdraw:()=>{const a=parseInt(s.wdAmt||'0',10);const mx=Math.max(0,s.wallet-500);if(!a||a<=0){showToast('Enter an amount to withdraw');return;}
if(a>mx){showToast('A withdrawal must leave at least ₹500 in your Wallet. You can withdraw up to ₹'+mx);return;}
setState({wallet:s.wallet-a,wdAmt:'',txns:[{label:'Withdrawal to bank account',when:'Just now',amt:a,sign:-1}].concat(s.txns)});showToast('₹'+a+' withdrawn to your bank account');},

menu:[{label:'Wallet',go:go('wallet')},{label:'Birth profiles & Kundli',go:go('kundli')},{label:'My Astrologers',go:go('follow')},{label:'Remedy Tracker',go:go('remedy')},{label:'Notifications',go:go('notifs')},{label:'Help & support',go:go('help')},{label:'Log out',go:signOutToGateway}],
toggles:[tgl('push','Push notifications','Channel confirmed'),tgl('inapp','In-app notifications','Channel confirmed'),{label:'Critical alerts',note:'Always on',on:'true',just:'justify-content:flex-end;opacity:.6',go:()=>showToast('Critical alerts cannot be turned off')}],
soon,
isDark:s.theme==='dark',isLight:s.theme==='light',themeLabel:s.theme==='dark'?'Switch to light mode':'Switch to dark mode',toggleTheme:()=>{const n=s.theme==='dark'?'light':'dark';try{localStorage.setItem('ac-theme',n);}catch(e){}setState({theme:n});},
sAnswer:st==='answer',sEdit:st==='edit',goEdit:go('edit'),
ans:{...ansItem,corrActive:!ansDone&&!ansCancelled&&!!(ansItem.corr&&ansItem.corr.active),corrCycles:(ansItem.corr&&ansItem.corr.cycles)||0,corrReplace:openDlg('correct',{id:ansItem.id}),
canReqCorr:!ansDone&&!ansCancelled&&!(ansItem.corr&&ansItem.corr.active),
reqCorr:()=>{setState({acts:s.acts.map(x=>x.id===ansItem.id?{...x,corr:{...(x.corr||{}),active:true,at:nowT}}:x),notifLog:(s.notifLog||[]).concat([{id:nowT+'-corr',cat:'Question',go:'activity',cta:'Open Activity',at:nowT,text:ansItem.who+' asked you to correct your question. Replace it with another General Question: same slot, no extra payment. The original deadline ('+fmtIST((ansItem.submittedAt||nowT)+30*DAY)+' IST) continues.'}])});showToast('Simulated: the astrologer requested a correction');},
attList:(ansItem.attachments||[]).slice(0,3).map(a=>({name:a.name,kind:(a.name.split('.').pop()||'').toUpperCase().replace('JPG','JPEG'),open:()=>showToast('Download is not available yet')})),linkList:ansItem.links||[],len:(ansItem.answer||'').length,status:ansStatus,st:chipSt(ansStatus)+';',left:ansLeft,bar:'height:100%;width:'+Math.round(ansLeft/7*100)+'%;background:var(--acc)',canDispute:ansDone&&!ansDsp&&ansLeft>0,windowClosed:ansDone&&!ansDsp&&ansLeft<=0,disputed:ansDsp,dispute:openDlg('dispute',{id:ansItem.id}),
due:fmtIST((ansItem.submittedAt||nowT)+30*DAY),rated:!!ansItem.rating,stars:'★'.repeat(ansItem.rating||0),needRate:ansDone&&!ansItem.rating,rateSkipped:!!ansItem.rateSkipped,rate:openDlg('qrate',{id:ansItem.id}),
dRaised:dpo?fmtIST(dpo.raisedAt):'',dAnswered:!!(dpo&&dpo.answeredAt),dAnswerText:dpo?dpo.answer:'',dAdmin:!!(dpo&&dpo.admin),
canComplain:!!(dpo&&dpo.answeredAt)&&!cmpt&&complaintLeft>0,complaint:openDlg('complaint',{id:ansItem.id}),complained:!!cmpt,cLeft:complaintLeft},ansWaiting:!ansDone&&!ansCancelled,ansCancelled,ansDone,
skewDays:Math.round((s.skew||0)/DAY),addSkew:n=>()=>{setState({skew:(s.skew||0)+n*DAY});setTimeout(runAdvance,0);},resetSkew:()=>setState({skew:0}),
// Ratings are optional (D-10, D-17). Skip stops the window from opening by itself for this item; Close (✕) does not.
skipRate:()=>{setState({acts:s.acts.map(x=>x.id===s.dlg.id?{...x,rateSkipped:true}:x),dlg:null});showToast('Skipped. You can rate later.');},
submitRate:()=>{if(!s.rate){showToast('Choose a star rating, or tap Skip for now');return;}setState({acts:s.acts.map(x=>x.id===s.dlg.id?{...x,rating:s.rate,review:(s.note||'').trim(),ratedAt:nowT}:x),dlg:null});showToast('Thank you. Your review cannot be edited or deleted; ask Platform Support for changes.');},
submitComplaint:()=>{const t=(s.note||'').trim();if(!t){showToast('Describe the problem first');return;}setState({acts:s.acts.map(x=>x.id===s.dlg.id?{...x,complaint:{at:nowT,text:t}}:x),dlg:null});showToast('Platform Complaint submitted');},
profile:s.prof||{},saveProfile:(name,p)=>{setState({pname:(name||'').trim()||s.pname,prof:p});showToast('Profile saved');},pname:s.pname,pini:(s.pname||'G')[0].toUpperCase(),onName:e=>setState({pname:e.target.value}),saveName:()=>showToast('Profile saved'),
dlgOn:!!s.dlg,dlgTitle:{correct:'Replace your question',rdone:'Mark remedy Completed',subscribe:'Subscribe',pay:'Pay directly',qrate:(rateIsQ?'Rate this answer':'Rate this consultation'),scomplaint:'Platform complaint',chatlog:'Chat messages',complaint:'Platform Complaint',review:'Write a review',dispute:'Raise a dispute',notif:'Notification',resched:'Reschedule or cancel',report:'Share or report'}[dk]||'',
rs,rateNote:rateIsQ?'Rating is optional. It does not stop you from raising a dispute.':'Rating is optional. You can skip it and rate later.',dScomplaint:dk==='scomplaint',dChatlog:dk==='chatlog',cl,dReview:dk==='review',dQrate:dk==='qrate',dComplaint:dk==='complaint',dDispute:dk==='dispute',dNotif:dk==='notif',dResched:dk==='resched',closeDlg:()=>setState({dlg:null}),
stars:[1,2,3,4,5].map(n=>({label:n+' star'+(n>1?'s':''),cls:'chip'+(s.rate>=n?' on':''),go:()=>setState({rate:n})})),note:s.note,onNote:e=>setState({note:e.target.value}),
submitReview:()=>{if(!s.rate){showToast('Select a rating first');return;}setState({reviewed:{...s.reviewed,[s.dlg.id]:1},dlg:null});showToast('Review submitted. Thank you!');},
submitDispute:()=>{const q=s.acts.find(x=>x.id===s.dlg.id);if(!q||q.dispute||!q.answeredAt||dayLeft(q)<=0){showToast('A dispute is no longer available for this question');setState({dlg:null});return;}
setState({acts:s.acts.map(x=>x.id===q.id?{...x,dispute:{raisedAt:nowT,simStart:Date.now(),reason:(s.note||'').trim()}}:x),dlg:null});showToast('Dispute raised - the astrologer answers once within 3 days');},
dn:{crit:dn0.pri==='Critical',cat:dn0.cat,text:dn0.text,time:dn0.when,cta:'Open',go:openNf(dn0)},
noTxns:s.txns.length===0,noRem:s.remedies.length===0,
bps:s.bps.map((b,i)=>({name:b.name,cls:'chip'+(s.bp===i?' on':''),go:()=>setState({bp:i})})),bp,addBp:()=>setState({bps:s.bps.concat([{name:'New profile',dob:'',tob:'',pob:''}]),bp:s.bps.length}),
setName:setBp('name'),setDob:setBp('dob'),setTob:setBp('tob'),setPob:setBp('pob'),saveBp:()=>showToast('Saved — Kundli updated automatically. Uploaded files unchanged.'),
files:s.files.map(n=>({name:n})),onFile:e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(!/\.(jpe?g|png|pdf)$/i.test(f.name)){showToast('Only JPG, PNG or PDF files');return;}if(totalErr(0,f)){showToast(totalErr(0,f));return;}setState({files:s.files.concat([f.name])});showToast('Uploaded '+f.name);},
noSubs:s.subs.length===0,
notifs:NL,bellList:NL.slice(0,5),actsAll:s.acts,navScreen:navTo,nfList:NL,nfUnread:NF.filter(n=>!n.read).length,nfSetRead:setNfRead,nfMarkAll:()=>setNfRead(NF.map(n=>n.id),true),goNotifCenter:()=>{setState({notifOpen:false,profMenu:false,dlg:null});navigate('/activity?tab=notifications');},
focusId:s.focusId,rmSrc:s.rmSrc,rmStat:s.rmStat,setRm:(k,v)=>setState({[k]:v}),
atoneAll:s.remedies.filter(isAtone).map(atoneCard),
noteList:s.remedies.filter(r=>(r.type||'Remedy')!=='Remedy').map(r=>{const act=s.acts.find(x=>x.id===r.actId),t=act&&(act.start||act.startedAt||act.submittedAt||act.answeredAt);return{id:r.id,kindLabel:r.type,title:r.title,who:astroName(r.astro),srcLabel:(r.src||'').split(' · ')[0],dateText:t?fmtD(t):'',view:consultOpen(r)};}),
atoneOf:id=>{const r=s.remedies.find(x=>x.id===id);if(!r||!isAtone(r))return null;
return{id,astro:r.astro,who:astroName(r.astro),title:r.title,source:r.source,sourceLabel:SRC_LABEL[r.source]||r.source,daysN:r.days,v:remedyView(r,nowT),god:r.god,instruction:r.instruction,things:r.things||[],place:r.place,time:r.time,openConsult:consultOpen(r),complete:(i,proof)=>completeDay(id,i,proof),toast:showToast};},

rdTitle:(()=>{const r=s.dlg&&s.dlg.k==='rdone'?s.remedies.find(x=>x.id===s.dlg.id):null;return r?r.title:'';})(),rdFile:s.rdFile,
onRdFile:e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;if(!/\.(jpe?g|png|pdf|docx?|txt)$/i.test(f.name)){showToast('Attach a photo or document (JPG, PNG, PDF, DOC or TXT)');return;}if(f.size>UPLOAD_TOTAL_BYTES){showToast(totalErr(0,f));return;}setState({rdFile:f.name});},
confirmDone:()=>{const id=s.dlg&&s.dlg.id;setState({remedies:s.remedies.map(r=>r.id===id?{...r,done:true,doneAt:nowT,proof:s.rdFile||null}:r),dlg:null,rdFile:''});showToast('Marked Completed. Only you can do this');},
dRdone:dk==='rdone',dCorrect:dk==='correct',
corrQ:(()=>{const q=dk==='correct'?s.acts.find(x=>x.id===s.dlg.id):null;return q?{title:q.title,due:fmtIST((q.submittedAt||nowT)+30*DAY),n:(s.note||'').length}:{title:'',due:'',n:0};})(),
submitCorrection:()=>{const id=s.dlg&&s.dlg.id,t=(s.note||'').trim();const q=s.acts.find(x=>x.id===id);if(!q||!q.corr||!q.corr.active){setState({dlg:null});showToast('There is no correction request to answer');return;}
if(!t){showToast('Write the replacement General Question first');return;}if(t.length>1000){showToast('Questions are limited to 1,000 characters');return;}
setState({dlg:null,acts:s.acts.map(x=>x.id===id?{...x,title:t,kind:'General',consentAt:null,openedAt:null,simStart:Date.now(),corr:{active:false,cycles:((x.corr&&x.corr.cycles)||0)+1,lastAt:nowT}}:x),
notifLog:(s.notifLog||[]).concat([{id:nowT+'-rs',cat:'Question',go:'activity',cta:'Open Activity',at:nowT,text:'Your corrected General Question went back to '+q.who+'. The original deadline continues.'}])});showToast('Replaced with a General Question - it returned to the astrologer');},

consentChk:s.consentChk,toggleConsent:()=>setState({consentChk:!s.consentChk}),consents:s.acts.filter(x=>x.consentAt).map(x=>({text:x.kind+' Question to '+x.who,when:fmtDT(x.consentAt)+' IST'})),hasConsents:s.acts.some(x=>x.consentAt),
faqs:faqs.map((f,i)=>({q:f[0],a:f[1],open:s.faq===i,sign:s.faq===i?'−':'+',go:()=>setState({faq:s.faq===i?-1:i})})),contact:()=>showToast('Support channels are not decided yet'),
login1:s.loginStep===1,login2:s.loginStep===2,loginNext:()=>setState({loginStep:2}),
toast:s.toast};

  };

  return <AppContext.Provider value={renderVals()}>{children}</AppContext.Provider>;
}
