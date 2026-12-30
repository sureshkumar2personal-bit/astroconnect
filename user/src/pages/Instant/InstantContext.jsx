import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { PACKAGE_MINS, pkgPrice } from "../../data/instantRates";
import { KIND, inr, rid, toDate, toTime } from "./instantUtils";
import InstantSession from "./InstantSession";

export const WAIT_LIMIT = 3; // at most 3 people on one astrologer's waiting list, Call and Chat together (the active consultation is not counted)
export const REQUEST_SECONDS = 30; // a fresh request to an available astrologer expires after 30 seconds (same rule as the Session page)
// People already waiting for each busy astrologer, kept per service (mock data).
const WAIT_SEED = { 3: { call: 2, chat: 1 }, 14: { call: 1, chat: 1 }, 15: { call: 0, chat: 1 }, 16: { call: 2, chat: 1 }, 17: { call: 1, chat: 0 }, 18: { call: 0, chat: 0 } };
export const PACKAGES = PACKAGE_MINS;

// Tailwind classes shared by the Instant pages, the list, the history and the call and chat window
export const PAGE = "page max-w-[1100px] gap-[18px]";
export const CARD = "card flex min-w-0 flex-col gap-[14px] px-[22px] py-[20px]";
export const HEADING = "m-0 font-heading text-[24px]/[normal] font-semibold lining-nums";
export const NOTE_SMALL = "font-text text-[13px]/[normal] font-normal text-subtle normal-nums";
export const ROW = "flex items-center justify-between gap-[12px]";
export const LINK = "border-0 bg-transparent text-[15px] font-semibold text-acc underline";
export const ERROR = "m-0 text-[14px] text-gold";
export const FIELD = "flex flex-col gap-[6px] text-[14px] text-muted [&>input]:box-border [&>input]:h-[48px] [&>input]:min-h-[48px] [&>em]:text-[13px] [&>em]:text-gold [&>em]:not-italic";
export const SMALL_BTN = "btn-g min-h-[38px]! px-[14px]! py-0! text-[14px]!";
export const WHO = "flex flex-wrap items-center gap-[12px] [&>div]:flex [&>div]:min-w-0 [&>div]:flex-1 [&>div]:flex-col [&_small]:text-subtle";
export const PILL = "rounded-[999px] border border-[rgba(var(--ln),.3)] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] px-[12px] py-[4px] text-[13px] font-semibold text-em";
export const INFO = "rounded-[14px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] px-[14px] py-[12px] text-[14px] text-muted [&>b]:text-ink";
export const FACTS = "m-0 grid [&>div]:flex [&>div]:justify-between [&>div]:gap-[14px] [&>div]:px-0 [&>div]:py-[9px] [&>div]:text-[14.5px] [&>div+div]:border-t [&>div+div]:border-t-[rgba(var(--ln),.15)] [&_dt]:text-muted [&_dd]:m-0 [&_dd]:text-right [&_dd]:font-semibold [&_dd]:[overflow-wrap:anywhere]";
export const READY = "flex flex-col items-center gap-[8px] text-center [&>h1]:m-0 [&>h1]:font-heading [&>h1]:text-[30px]/[normal] [&>h1]:font-semibold [&>h1]:normal-nums";
export const OPTIONS = "grid grid-cols-3 gap-[12px] to-860:grid-cols-1";
export const option = (on) => "relative flex flex-col items-center gap-[2px] rounded-[16px] border px-[8px] py-[16px] text-ink [&>b]:text-[18px] [&_small]:text-[13px] [&_small]:font-normal [&>span]:font-heading [&>span]:text-[24px]/[normal] [&>span]:font-semibold [&>span]:normal-nums [&>span]:text-em [&>em]:text-[12px] [&>em]:text-subtle [&>em]:not-italic " + (on ? "border-acc2 bg-[color-mix(in_srgb,rgb(var(--gl))_20%,var(--glass-base))] shadow-[0_0_0_2px_rgba(154,124,255,.25)]" : "border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))]");
export const SCRIM = "fixed inset-0 z-[60] border-0 bg-[rgba(8,5,26,.65)]";
export const MODAL = "fixed top-[50%] left-[50%] z-[61] flex w-[min(420px,calc(100vw-24px))] flex-col items-center gap-[10px] rounded-[20px] border border-[rgba(var(--ln),.3)] bg-(--surf) p-[26px] text-center text-ink shadow-[0_30px_80px_rgba(0,0,0,.45)] [transform:translate(-50%,-50%)] [&_h3]:m-0 [&_h3]:font-heading [&_h3]:text-[24px]/[normal] [&_h3]:font-semibold [&_h3]:normal-nums [&_p]:m-0 [&_p]:text-muted [&_small]:text-subtle";
export const MODAL_BUTTONS = "flex flex-wrap justify-center gap-[10px]";
const TEST_FIELD = "rounded-[8px] border border-[rgba(255,255,255,.3)] bg-[#2a1f66] px-[8px] py-[4px] text-white";

const Ctx = createContext(null);
export const useInstant = () => useContext(Ctx);

const EMPTY_DET = () => ({ name: "", dob: "", tob: "", pob: "", file: null, err: {} });

// State for the Instant Call / Chat flow in the Services tab: booking, details, payment and waiting list.
export function InstantProvider({ children }) {
  const app = useApp();
  const navigate = useNavigate();
  const appRef = useRef(app);
  appRef.current = app;
  const [det, setDet] = useState(EMPTY_DET);
  const [bk, setBk] = useState(null);
  const [others, setOthers] = useState(() => ({ ...WAIT_SEED }));
  const [wait, setWait] = useState(null);
  const [notify, setNotify] = useState({});
  const [payErr, setPayErr] = useState(null);
  const [modal, setModal] = useState(null);
  const [outcome, setOutcome] = useState("success");
  const [dev] = useState(() => { try { if (/[?&]dev=1/.test(window.location.search)) sessionStorage.setItem("ac-dev", "1"); return sessionStorage.getItem("ac-dev") === "1"; } catch (e) { return false; } });
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  const toast = (m) => appRef.current.homeToast(m);
  const astroById = (id) => appRef.current.exCards.find((a) => a.id === id);

  const kinds = (id) => others[id] || { call: 0, chat: 0 };
  const waitingCount = (id) => kinds(id).call + kinds(id).chat + (wait && wait.astroId === id ? 1 : 0);
  const kindCount = (id, kind) => kinds(id)[kind] + (wait && wait.astroId === id && wait.kind === kind ? 1 : 0);
  const myPos = wait ? (wait.pos || 1) : 0;
  const priceOf = (kind, mins, astroId) => pkgPrice(astroId, kind, mins);

  const begin = (a, kind, mode, mins) => {
    if (mode === "waitlist" && waitingCount(a.id) >= WAIT_LIMIT) { toast("The waiting list for " + a.name + " is full"); return; }
    setBk({ astroId: a.id, kind, mins: mins || 5, mode: mode || "book", method: null });
    setPayErr(null);
    navigate("/services/instant/details");
  };
  const fillFromProfile = () => {
    const bp = appRef.current.instantBp || {};
    setDet((d) => ({ ...d, name: bp.name || d.name, dob: toDate(bp.dob) || d.dob, tob: toTime(bp.tob) || d.tob, pob: bp.pob || d.pob, err: {} }));
  };
  const validate = () => {
    const e = {};
    if (det.name.trim().length < 2) e.name = "Enter your full name.";
    if (!det.dob) e.dob = "Enter your date of birth.";
    else if (new Date(det.dob) > new Date()) e.dob = "Date of birth can’t be in the future.";
    setDet((d) => ({ ...d, err: e }));
    return !Object.keys(e).length;
  };
  const patchBk = (p) => setBk((b) => (b ? { ...b, ...p } : b));

  // Joining the waiting list is free: nothing is charged until your turn comes and you start the consultation.
  const joinWait = () => {
    if (!bk) return;
    const a = astroById(bk.astroId);
    if (waitingCount(a.id) >= WAIT_LIMIT) { setModal({ type: "full", astroId: a.id }); return; }
    setWait({ astroId: a.id, kind: bk.kind, det: { ...det, file: det.file ? { ...det.file } : null }, state: "waiting", pos: waitingCount(a.id) + 1 });
    toast("You joined the waiting list. You pay only when your turn starts.");
    navigate("/services/instant/waiting");
  };
  // Payment happens only when the consultation actually starts.
  const paying = useRef(false); // a double tap must not pay twice
  const confirmPay = () => {
    if (!bk || paying.current) return;
    paying.current = true;
    const b = { ...bk, method: bk.method || (appRef.current.walletNow >= priceOf(bk.kind, bk.mins, bk.astroId) ? "wallet" : "upi") };
    setPayErr(null);
    setModal({ type: "processing", text: "Confirming payment…" });
    later(() => {
      paying.current = false;
      const a = astroById(b.astroId), price = priceOf(b.kind, b.mins, b.astroId);
      if (outcome === "fail") { setModal(null); setPayErr({ t: "Payment failed", d: " No money was taken. Your " + KIND[b.kind].name.toLowerCase() + " hasn’t started. Try again or choose another method." }); return; }
      const paid = appRef.current.instantPay(price, KIND[b.kind].label + " · " + b.mins + " min · " + a.name, b.method);
      const payRef = typeof paid === "string" ? paid : rid("AC-PAY"); // the Wallet's reference
      if (!paid) { setModal(null); return; }
      setModal(null);
      toast("Payment successful. Connecting you to " + a.name + "…");
      appRef.current.instantStartSess({ astro: a.id, kind: KIND[b.kind].name, mins: b.mins, price, info: { ...det, file: det.file ? { ...det.file } : null, payRef } }, "/services/" + b.kind);
    }, 1300);
  };
  // Fresh request accepted by an available astrologer: continue to payment.
  const requestAccepted = () => { patchBk({ mode: "pay" }); navigate("/services/instant/pay"); };

  const toggleNotify = (a, kind) => {
    const k = a.id + ":" + kind;
    const on = !notify[k];
    setNotify((n) => ({ ...n, [k]: on }));
    toast(on ? "We will notify you when " + a.name + " is available" : "Notification cancelled for " + a.name);
  };
  const leaveWait = (msg) => {
    if (!wait) return;
    const k = wait.kind;
    setWait(null);
    toast(msg || "You left the waiting list. Nothing was charged.");
    navigate("/services/" + k);
  };
  // It is your turn: accept and continue to payment.
  const startFromWait = () => {
    if (!wait) return;
    const w = wait;
    setDet({ ...w.det });
    setBk({ astroId: w.astroId, kind: w.kind, mins: 5, mode: "pay", method: null });
    setPayErr(null);
    setWait(null);
    navigate("/services/instant/pay");
  };
  // Prototype control (only with ?dev=1): the astrologer finishes a consultation and the queue moves forward.
  const qAdvance = () => {
    if (!wait) { toast("No active waiting request."); return; }
    if (wait.pos === 1) { setWait({ ...wait, state: "ready" }); toast(astroById(wait.astroId).name + " is ready for you."); return; }
    setOthers((o) => { const k = kinds(wait.astroId), key = k.call > 0 ? "call" : "chat"; return { ...o, [wait.astroId]: { ...k, [key]: Math.max(0, k[key] - 1) } }; });
    setWait({ ...wait, pos: wait.pos - 1 });
    toast("Queue update: you’re now #" + (wait.pos - 1) + ".");
  };

  const value = {
    dev, det, setDet, bk, patchBk, begin, fillFromProfile, validate, payErr, outcome, setOutcome, confirmPay,
    others, wait, myPos, waitingCount, kindCount, notify, toggleNotify, leaveWait, joinWait, requestAccepted, startFromWait, qAdvance, priceOf,
  };
  const a = modal && modal.type === "full" ? astroById(modal.astroId) : null;
  return (
    <Ctx.Provider value={value}>
      {children}
      <InstantSession />
      {modal ? (
        <>
          <div className={SCRIM} />
          <div className={MODAL} role="alertdialog" aria-modal="true" aria-label={modal.type === "full" ? "Waiting list full" : "Processing"}>
            {modal.type === "processing" ? (
              <><span className="size-[36px] animate-[in-spin_1s_linear_infinite] rounded-[50%] border-[3px] border-[rgba(var(--ln),.3)] border-t-acc2" aria-hidden="true" /><p>{modal.text}</p><small>Please don’t close this page.</small></>
            ) : (
              <>
                <h3>That waiting list just filled</h3>
                <p>{(a ? a.name : "The astrologer") + "’s waiting list now has " + WAIT_LIMIT + " people. No money was taken."}</p>
                <button className="btn-p" onClick={() => { setModal(null); navigate("/services/" + bk.kind); }}>Back to {KIND[bk.kind].label}</button>
              </>
            )}
          </div>
        </>
      ) : null}
      {dev ? (
        <div className="fixed bottom-[12px] left-[12px] z-[70] flex flex-wrap items-center gap-[10px] rounded-[12px] border border-[rgba(255,255,255,.25)] bg-[#1a1240] px-[12px] py-[8px] text-[13px] text-white" role="group" aria-label="Test controls">
          <b>Test controls</b>
          <label>Next payment<select className={TEST_FIELD} value={outcome} onChange={(e) => setOutcome(e.target.value)}><option value="success">Success</option><option value="fail">Failure</option></select></label>
          {wait ? <button className={TEST_FIELD} onClick={qAdvance}>Move queue forward</button> : null}
          <span>{inr(app.walletNow)}</span>
        </div>
      ) : null}
    </Ctx.Provider>
  );
}
