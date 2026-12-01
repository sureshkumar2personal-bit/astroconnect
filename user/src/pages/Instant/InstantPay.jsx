import React from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { rateOf, minTotal, MIN_PREPAID } from "../../data/instantRates";
import { useInstant, PACKAGES, WAIT_LIMIT } from "./InstantContext";
import { KIND, METHODS, inr, showDate, showTime } from "./instantUtils";

// Step 2 of the Instant flow. Booking: prepaid package and payment, shown after the astrologer accepts. Waiting list: a free join, with no payment.
function InstantPay() {
  const app = useApp();
  const navigate = useNavigate();
  const { bk, patchBk, det, payErr, confirmPay, joinWait, priceOf, waitingCount } = useInstant();
  if (!bk) return <Navigate to="/services/call" replace />;
  const a = app.exCards.find((x) => x.id === bk.astroId);
  if (!a) return <Navigate to="/services/call" replace />;
  const k = KIND[bk.kind];
  const wl = bk.mode === "waitlist";
  const rate = rateOf(a.id, bk.kind);
  const wallet = app.walletNow;
  const price = wl ? minTotal(a.id, bk.kind) : priceOf(bk.kind, bk.mins, a.id);
  const method = !bk.method || (bk.method === "wallet" && wallet < price) ? (wallet >= price ? "wallet" : "upi") : bk.method;
  const mine = [["Full name", det.name], ["Date of birth", showDate(det.dob)], ["Time of birth", showTime(det.tob)], ["Place of birth", det.pob || "Not provided"], ["Horoscope", det.file && det.file.status === "done" ? det.file.name : "Not uploaded"]];
  const rows = wl
    ? [["Service", k.label + " waiting list"], ["Your rate", inr(rate) + " / min"], ["Minimum prepaid when you start", MIN_PREPAID + " min = " + inr(price)], ["Wallet balance", inr(wallet)], ["Places filled", waitingCount(a.id) + " of " + WAIT_LIMIT]]
    : [["Service", k.label], ["Your rate", inr(rate) + " / min"], ["Selected duration", bk.mins + " min"], ["Package total", inr(price)], ["Wallet balance", inr(wallet)], ["Paying with", METHODS[method].name]];
  return (
    <div className="in-page page">
      <div><button className="btn-g u-16" onClick={() => navigate(wl ? "/services/instant/details" : "/services/" + bk.kind)}>{wl ? "← Your Consultation Details" : "← " + k.label}</button></div>
      <div className="in-head">
        <h1 className="in-h1">{wl ? "Join Waiting List" : "Booking & Payment"}</h1>
        <p className="in-sub">{wl ? "Joining is free. You pay only when your turn comes and you start." : a.name + " accepted. Your " + k.name.toLowerCase() + " starts as soon as payment succeeds."}</p>
      </div>
      {payErr ? <div className="in-alert" role="alert"><b>{payErr.t}</b>{payErr.d}</div> : null}
      <div className="in-cols">
        <div className="in-main">
          <section className="card in-card">
            <div className="in-who2"><AstroAvatar id={a.id} size={52} name={a.name} /><div><b>{a.name}</b></div><span className="in-pill">{k.label}</span></div>
            {wl ? (
              <div className="in-info"><b>No charge for waiting.</b> Nothing is taken from you now. When {a.name} becomes free, you are offered your turn and can accept or pass. If you leave before it starts, there is no charge. Your wallet needs at least {inr(price)} to start ({MIN_PREPAID} min minimum).{wallet < price ? <> <button className="in-link" onClick={app.openTop}>Recharge wallet</button></> : null}</div>
            ) : (
              <>
                <h2>Prepaid package <small>minimum {MIN_PREPAID} min</small></h2>
                <div className="in-opts" role="radiogroup" aria-label="Package">
                  {PACKAGES.map((m) => (
                    <button key={m} role="radio" aria-checked={bk.mins === m} className={"in-opt" + (bk.mins === m ? " on" : "")} onClick={() => patchBk({ mins: m })}>
                      <b>{m} <small>min</small></b><span>{inr(priceOf(bk.kind, m, a.id))}</span>{m === MIN_PREPAID ? <em>Minimum</em> : null}
                    </button>
                  ))}
                </div>
                <h2>Payment method</h2>
                <div className="in-methods" role="radiogroup" aria-label="Payment method">
                  {Object.entries(METHODS).map(([key, m]) => {
                    const dis = key === "wallet" && wallet < price;
                    return (
                      <button key={key} role="radio" aria-checked={method === key} disabled={dis} className={"in-method" + (method === key ? " on" : "")} onClick={() => patchBk({ method: key })}>
                        <span className="in-dot" aria-hidden="true" />
                        <span><b>{m.name}</b><small>{key === "wallet" ? "Balance " + inr(wallet) + (dis ? ", not enough for this package" : "") : m.sub}</small></span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
        <aside className="card in-card in-summary">
          <h2>Summary</h2>
          <dl className="in-dl">{rows.map((r) => (<div key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></div>))}</dl>
          <div className="in-total"><span>{wl ? "Charged now" : "Final payable"}</span><b>{wl ? inr(0) : inr(price)}</b></div>
          <h2 className="in-row">Your details <button className="in-link" onClick={() => navigate("/services/instant/details")}>Edit</button></h2>
          <dl className="in-dl">{mine.map((r) => (<div key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></div>))}</dl>
        </aside>
      </div>
      <div className="in-bar-actions in-sticky">
        <div className="in-due"><small>{wl ? "Pay only when your turn starts" : bk.mins + " min, " + METHODS[method].name}</small><b>{wl ? inr(0) : inr(price)}</b></div>
        {wl ? <button className="btn-p" onClick={joinWait}>Join Waiting List</button> : <button className="btn-p" onClick={() => { patchBk({ method }); confirmPay(); }}>{"Confirm Payment & Start " + k.name}</button>}
      </div>
    </div>
  );
}

export default InstantPay;
