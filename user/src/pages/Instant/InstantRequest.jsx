import React, { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { REQ_BEHAVIOR } from "../../data/mockData";
import { minTotal, rateOf } from "../../data/instantRates";
import { useInstant, REQUEST_SECONDS, PAGE, CARD, WHO, PILL, READY, MODAL_BUTTONS } from "./InstantContext";
import { KIND, inr } from "./instantUtils";

// Fresh request to an available astrologer. The astrologer has 30 seconds to accept; nothing is charged until they accept and you pay.
// Sample behaviour follows REQ_BEHAVIOR: most astrologers accept after a few seconds, some decline, some do not answer.
function InstantRequest() {
  const app = useApp();
  const navigate = useNavigate();
  const { bk, requestAccepted } = useInstant();
  const [left, setLeft] = useState(REQUEST_SECONDS);
  const behave = bk ? REQ_BEHAVIOR[bk.astroId] || "accept" : "accept";
  const [status, setStatus] = useState(behave === "busy" ? "Busy" : "Waiting"); // in another call or chat: Busy at once, no 30-second wait (D-44)
  const t0 = useRef(Date.now());
  useEffect(() => {
    if (!bk) return undefined;
    t0.current = Date.now();
    const id = setInterval(() => {
      const el = Date.now() - t0.current;
      setLeft(Math.max(0, REQUEST_SECONDS - Math.floor(el / 1000)));
      setStatus((s) => {
        if (s !== "Waiting") return s;
        if (behave === "busy" && el >= 1000) return "Busy";
        if (behave === "accept" && el >= 4000) return "Accepted";
        if (behave === "decline" && el >= 4000) return "Declined";
        if (el >= REQUEST_SECONDS * 1000) return "Expired";
        return s;
      });
    }, 500);
    return () => clearInterval(id);
  }, [bk && bk.astroId]);
  if (!bk) return <Navigate to="/services/call" replace />;
  const a = app.exCards.find((x) => x.id === bk.astroId);
  if (!a) return <Navigate to="/services/call" replace />;
  const k = KIND[bk.kind];
  const back = () => navigate("/services/" + bk.kind);
  return (
    <div className={PAGE}>
      <section className={CARD + " mx-auto my-0 box-border w-full max-w-[640px]"}>
        <div className={WHO}><AstroAvatar id={a.id} size={52} name={a.name} /><div><small>{status === "Waiting" ? "Request sent to" : k.label}</small><b>{a.name}</b></div><span className={PILL}>{k.label}</span></div>
        {status === "Waiting" ? (
          <>
            <div className={READY}><h1>Waiting for {a.name} to accept</h1><div role="timer">{left + "s left to accept"}</div><p>{"If they accept, you pay the prepaid package (minimum 5 min = " + inr(minTotal(a.id, bk.kind)) + ") and the " + k.name.toLowerCase() + " starts. You are not charged yet."}</p></div>
            <button className="btn-g self-start" onClick={back}>Cancel request</button>
          </>
        ) : null}
        {status === "Accepted" ? (
          <div className={READY}><h1>{a.name} accepted your request</h1><p>{"Pay for your prepaid package (" + inr(rateOf(a.id, bk.kind)) + "/min, minimum 5 min) to start."}</p><button className="btn-p" onClick={requestAccepted}>Continue to Payment</button></div>
        ) : null}
        {status === "Declined" || status === "Expired" || status === "Busy" ? (
          <div className={READY}>
            <h1>{status === "Busy" ? a.name + " is busy" : status === "Declined" ? a.name + " declined your request" : a.name + " did not respond"}</h1>
            <p>{(status === "Busy" ? "They are in another call or chat now. " : status === "Expired" ? "There was no reply within 30 seconds, so the request expired. " : "") + "You have not been charged."}</p>
            <div className={MODAL_BUTTONS}><button className="btn-g" onClick={back}>Choose another astrologer</button><button className="btn-p" onClick={() => { t0.current = Date.now(); setLeft(REQUEST_SECONDS); setStatus("Waiting"); }}>Try again</button></div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default InstantRequest;
