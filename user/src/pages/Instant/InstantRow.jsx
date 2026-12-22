import React, { useState } from "react";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { rateOf, offersService, MIN_PREPAID } from "../../data/instantRates";
import { consultedBefore } from "./instantHistoryData";
import { WAIT_LIMIT } from "./InstantContext";
import { inr } from "./instantUtils";

const Star = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" /></svg>);
const Bell = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" /></svg>);

// One astrologer on the Instant list. The section heading says Available or Busy, so the row does not repeat it.
// Price is the astrologer's own rate for this service. Busy rows offer a free alert (Notify me) and the waiting list (Join Waiting List).
export default function InstantRow({ a, busy, prefer, inst, onStatus, onBegin }) {
  // Available rows have a button for each service the astrologer takes now (Call Now, Chat Now). A busy row has a Call | Chat switch: Notify me and the waiting list apply to the chosen service.
  const [kind, setKind] = useState(() => (inst.wait && inst.wait.astroId === a.id ? inst.wait.kind : prefer && offersService(a.id, prefer) ? prefer : offersService(a.id, "call") ? "call" : "chat"));
  const kinds = ["call", "chat"].filter((k) => offersService(a.id, k));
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
          <div className="ir-avs">{["call", "chat"].map((k) => { const st = !kinds.includes(k) ? "off" : busy ? "busy" : "ok"; return <span key={k} className={"ir-av " + st}>{(k === "call" ? "Call " : "Chat ") + (st === "ok" ? "available" : st === "busy" ? "busy" : "not available")}</span>; })}</div>
          <div className="ir-price">{kinds.map((k, i) => (<React.Fragment key={k}>{i ? <span className="ir-dot"> · </span> : null}<b>{(k === "call" ? "Call " : "Chat ") + inr(rateOf(a.id, k)) + "/min"}</b></React.Fragment>))}<small>{" · min " + MIN_PREPAID + " min"}</small></div>
        </div>
        {busy ? null : (
          <div className="ir-ctas">
            {kinds.includes("call") ? <button className="btn-p ir-cta" onClick={() => onBegin(a, "book", "call")}>Call Now</button> : null}
            {kinds.includes("chat") ? <button className="btn-p ir-cta ir-cta-o" onClick={() => onBegin(a, "book", "chat")}>Chat Now</button> : null}
          </div>
        )}
      </div>
      {busy ? (
        <div className="ir-wait">
          <div className="ir-sw" role="group" aria-label="Wait for a call or a chat">{kinds.map((k) => (<button key={k} type="button" aria-pressed={kind === k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{k === "call" ? "Call" : "Chat"}</button>))}</div>
          <div className="ir-wl" role="img" aria-label={n + " of " + WAIT_LIMIT + " waiting list places filled"}>
            <span className="il-boxes" aria-hidden="true">{Array.from({ length: WAIT_LIMIT }, (_, i) => (<i key={i} className={i < n ? "il-box on" : "il-box"} />))}</span>
            <span>{full ? "Waiting list full (" + WAIT_LIMIT + " of " + WAIT_LIMIT + "). Try Notify me." : kc + " waiting for a " + kind + " · " + (WAIT_LIMIT - n) + (WAIT_LIMIT - n === 1 ? " place" : " places") + " left" + (mine ? " · You’re #" + inst.myPos : "")}</span>
          </div>
          <div className="ir-btns">
            <button className="ir-notify" aria-pressed={on} onClick={() => inst.toggleNotify(a, kind)}><span className="ir-nl"><Bell />{on ? "Notify me on" : "Notify me"}</span><small>Free alert</small></button>
            {mine ? <button className="btn-p ir-join" onClick={onStatus}>View status</button> : <button className="btn-p ir-join" disabled={full || !!inst.wait} onClick={() => onBegin(a, "waitlist", kind)}>{full ? "List full" : "Join Waiting List"}<small>Pay when your turn starts</small></button>}
          </div>
        </div>
      ) : null}
    </article>
  );
}
