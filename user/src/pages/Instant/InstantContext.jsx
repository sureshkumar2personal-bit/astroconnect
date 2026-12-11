import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { PACKAGE_MINS, pkgPrice } from "../../data/instantRates";
import { KIND, inr, rid, toDate, toTime } from "./instantUtils";
import InstantSession from "./InstantSession";
import "./Instant.css";

export const WAIT_LIMIT = 3; // at most 3 people on one astrologer's waiting list, Call and Chat together (the active consultation is not counted)
export const REQUEST_SECONDS = 30; // a fresh request to an available astrologer expires after 30 seconds (same rule as the Session page)
// People already waiting for each busy astrologer, kept per service (mock data).
const WAIT_SEED = { 3: { call: 2, chat: 1 }, 14: { call: 1, chat: 1 }, 15: { call: 0, chat: 1 }, 16: { call: 2, chat: 1 }, 17: { call: 1, chat: 0 }, 18: { call: 0, chat: 0 } };
export const PACKAGES = PACKAGE_MINS;

const Ctx = createContext(null);
export const useInstant = () => useContext(Ctx);

const EMPTY_DET = () => ({ name: "", dob: "", tob: "", pob: "", file: null, err: {} });

// State for the Instant Call / Chat flow in the Services tab: booking, details, payment, waiting list and refunds.
export function InstantProvider({ children }) {
  const app = useApp();
  const navigate = useNavigate();
  const appRef = useRef(app);
  appRef.current = app;
  const [det, setDet] = useState(EMPTY_DET);
  const [bk, setBk] = useState(null);
  const [others, setOthers] = useState(() => ({ ...WAIT_SEED }));
  const [wait, setWait] = useState(null);
  const [refund, setRefund] = useState(null);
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
  const confirmPay = () => {
    if (!bk) return;
    const b = { ...bk, method: bk.method || (appRef.current.walletNow >= priceOf(bk.kind, bk.mins, bk.astroId) ? "wallet" : "upi") };
    setPayErr(null);
    setModal({ type: "processing", text: "Confirming payment…" });
    later(() => {
      const a = astroById(b.astroId), price = priceOf(b.kind, b.mins, b.astroId), payRef = rid("AC-PAY");
      if (outcome === "fail") { setModal(null); setPayErr({ t: "Payment failed", d: " No money was taken. Your " + KIND[b.kind].name.toLowerCase() + " hasn’t started. Try again or choose another method." }); return; }
      if (!appRef.current.instantPay(price, KIND[b.kind].label + " · " + b.mins + " min · " + a.name, b.method)) { setModal(null); return; }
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
  const refundDone = () => setRefund((r) => (r ? { ...r, status: "done", doneAt: clock() } : r));

  const value = {
    dev, det, setDet, bk, patchBk, begin, fillFromProfile, validate, payErr, outcome, setOutcome, confirmPay,
    others, wait, myPos, waitingCount, kindCount, notify, toggleNotify, leaveWait, joinWait, requestAccepted, startFromWait, refund, qAdvance, refundDone, priceOf,
  };
  const a = modal && modal.type === "full" ? astroById(modal.astroId) : null;
  return (
    <Ctx.Provider value={value}>
      {children}
      <InstantSession />
      {modal ? (
        <>
          <div className="in-scrim" />
          <div className="in-modal" role="alertdialog" aria-modal="true" aria-label={modal.type === "full" ? "Waiting list full" : "Processing"}>
            {modal.type === "processing" ? (
              <><span className="in-spin" aria-hidden="true" /><p>{modal.text}</p><small>Please don’t close this page.</small></>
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
        <div className="in-dev" role="group" aria-label="Test controls">
          <b>Test controls</b>
          <label>Next payment<select value={outcome} onChange={(e) => setOutcome(e.target.value)}><option value="success">Success</option><option value="fail">Failure</option></select></label>
          {wait ? <button onClick={qAdvance}>Move queue forward</button> : null}
          {refund && refund.status !== "done" ? <button onClick={refundDone}>Complete refund</button> : null}
          <span>{inr(app.walletNow)}</span>
        </div>
      ) : null}
    </Ctx.Provider>
  );
}
