import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { minTotal, rateOf, MIN_PREPAID } from "../../data/instantRates";
import { useInstant } from "./InstantContext";
import { KIND, inr } from "./instantUtils";

// Waiting list: your place in line, leave at any time, and accept or pass when it is your turn. Free to wait; payment only when you start.
// There is no estimated wait and no total waiting limit: the current consultation may end earlier or later.
function InstantWaiting() {
  const app = useApp();
  const navigate = useNavigate();
  const { wait, myPos, leaveWait, startFromWait } = useInstant();
  const [ask, setAsk] = useState(false);
  if (!wait) {
    return (
      <div className="in-page page">
        <div><button className="btn-g u-16" onClick={() => navigate("/services/call")}>← Instant consultations</button></div>
        <div className="card in-card in-empty"><h2>Waiting list</h2><p>You are not on a waiting list.</p></div>
      </div>
    );
  }
  const a = app.exCards.find((x) => x.id === wait.astroId);
  const k = KIND[wait.kind];
  const ready = wait.state === "ready";
  const rows = [["Charged so far", inr(0)], ["Rate", inr(rateOf(a.id, wait.kind)) + " / min"], ["Minimum prepaid when you start", MIN_PREPAID + " min = " + inr(minTotal(a.id, wait.kind))], ["Notifications", "On for position changes"]];
  return (
    <div className="in-page page">
      <div><button className="btn-g u-16" onClick={() => navigate("/services/" + wait.kind)}>← Instant consultations</button></div>
      <section className="card in-card in-wait">
        <div className="in-who2"><AstroAvatar id={a.id} size={52} name={a.name} /><div><small>{ready ? "Your turn with" : "Waiting for"}</small><b>{a.name}</b></div><span className="in-pill">{k.label}</span></div>
        {ready ? (
          <div className="in-ready">
            <h1>{a.name + " is ready for you"}</h1>
            <p>{"It is your turn. Accept to continue to payment and start your " + k.name.toLowerCase() + ". If you pass, the next person in line is offered the spot."}</p>
            <div className="in-modal-acts"><button className="btn-g" onClick={() => leaveWait("You passed. The next person in line will be offered the spot. Nothing was charged.")}>Pass</button><button className="btn-p" onClick={startFromWait}>{"Accept & continue"}</button></div>
          </div>
        ) : (
          <div className="in-pos"><small>Your place in line</small><b>#{myPos}</b><span>The astrologer is with another user. We will offer you the spot when they are free.</span></div>
        )}
        <dl className="in-dl">{rows.map((r) => (<div key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></div>))}</dl>
        <div className="in-info">Waiting is free. You pay only when your consultation starts. Leave at any time with no charge.</div>
        {ready ? null : <button className="btn-g in-leave" onClick={() => setAsk(true)}>Leave Waiting List</button>}
      </section>
      {ask ? (
        <>
          <button className="in-scrim" aria-label="Close" onClick={() => setAsk(false)} />
          <div className="in-modal" role="alertdialog" aria-modal="true" aria-label="Leave the waiting list">
            <h3>Leave the waiting list?</h3>
            <p>Your place is released. Nothing has been charged.</p>
            <div className="in-modal-acts"><button className="btn-g" onClick={() => setAsk(false)}>Stay in list</button><button className="btn-p" onClick={() => { setAsk(false); leaveWait(); }}>Leave Waiting List</button></div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default InstantWaiting;
