import React from "react";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { rateOf, minTotal, MIN_PREPAID } from "../../data/instantRates";
import { consultedBefore } from "./instantHistoryData";
import { WAIT_LIMIT } from "./InstantContext";
import { inr } from "./instantUtils";

const Star = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" /></svg>);
const Bell = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" /></svg>);

// One astrologer on the Instant list. The section heading says Available or Busy, so the row does not repeat it.
// Price is the astrologer's own rate for this service. Busy rows offer a free alert (Notify me) and the waiting list (Join Waiting List).
export default function InstantRow({ a, kind, busy, inst, onStatus, onBegin }) {
  const word = kind === "call" ? "Call" : "Chat";
  const tier = a.sub ? ((/^(\w+) plan/.exec(a.planText || "") || [])[1] || "Plan") : "";
  const n = inst.waitingCount(a.id), kc = inst.kindCount(a.id, kind);
  const mine = inst.wait && inst.wait.astroId === a.id;
  const full = n >= WAIT_LIMIT && !mine;
  const on = !!inst.notify[a.id + ":" + kind];
  return (
    <article className="ir" aria-label={a.name}>
      <div className="ir-top">
        <button className="ir-ph" onClick={a.open} aria-label={"View profile of " + a.name}><AstroAvatar id={a.id} size={52} name={a.name} /></button>
        <div className="ir-main">
          <div className="ir-l1"><b className="ir-name">{a.name}</b>
            <span className="ir-badges">{a.fol && !a.sub ? <i className="ir-b">Following</i> : null}{tier ? <i className="ir-b plan">{tier}</i> : null}{a.isNew ? <i className="ir-b new">New</i> : null}</span></div>
          <div className="ir-spec">{a.specLabel}</div>
          <div className="ir-meta"><span><b><Star />{a.ratingAvg}</b> ({a.ratingN})</span><span>{a.langList.join(", ")}</span>{consultedBefore(a.id) ? <span className="ir-cb">Consulted before</span> : null}</div>
          <div className="ir-price"><b>{inr(rateOf(a.id, kind)) + "/min"}</b><small>{" · min " + MIN_PREPAID + " min = " + inr(minTotal(a.id, kind))}</small></div>
        </div>
        {busy ? null : <button className="btn-p ir-cta" onClick={() => onBegin(a, "book")}>{word} Now</button>}
      </div>
      {busy ? (
        <div className="ir-wait">
          <div className="ir-wl" role="img" aria-label={n + " of " + WAIT_LIMIT + " waiting list places filled"}>
            <span className="il-boxes" aria-hidden="true">{Array.from({ length: WAIT_LIMIT }, (_, i) => (<i key={i} className={i < n ? "il-box on" : "il-box"} />))}</span>
            <span>{full ? "Waiting list full (" + WAIT_LIMIT + " of " + WAIT_LIMIT + "). Try Notify me." : kc + " waiting for a " + kind + " · " + (WAIT_LIMIT - n) + (WAIT_LIMIT - n === 1 ? " place" : " places") + " left" + (mine ? " · You’re #" + inst.myPos : "")}</span>
          </div>
          <div className="ir-btns">
            <button className="ir-notify" aria-pressed={on} onClick={() => inst.toggleNotify(a, kind)}><span className="ir-nl"><Bell />{on ? "Notify me on" : "Notify me"}</span><small>Free alert</small></button>
            {mine ? <button className="btn-p ir-join" onClick={onStatus}>View status</button> : <button className="btn-p ir-join" disabled={full || !!inst.wait} onClick={() => onBegin(a, "waitlist")}>{full ? "List full" : "Join Waiting List"}<small>Pay when your turn starts</small></button>}
          </div>
        </div>
      ) : null}
    </article>
  );
}
