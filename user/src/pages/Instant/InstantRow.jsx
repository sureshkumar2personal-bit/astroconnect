import React, { useState } from "react";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import { rateOf, offersService } from "../../data/instantRates";
import { consultedBefore } from "./instantHistoryData";
import { WAIT_LIMIT } from "./InstantContext";
import { inr } from "./instantUtils";

const Star = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" /></svg>);
const Bell = () => (<svg className="mb-[1px]" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" /></svg>);

// Tailwind classes used in more than one place in the row. "!" is needed where the shared button style sets the same thing.
const LINE = "text-[13px] text-muted";
const BOX = "box-border size-[16px] rounded-[4px] border-[1.5px] border-subtle ";
const STACK = "flex flex-col items-center justify-center leading-[1.15] ";
const PRICE_BTN = "btn-p box-border min-h-[42px]! w-[109.5px] flex-none px-[4px]! py-0! text-[14px]! whitespace-nowrap to-640:w-[104.8px] " + STACK;
const PRICE_CHAT = " border! border-acc! bg-transparent! bg-none! text-acc! shadow-none";
const PRICE_OFF = " cursor-not-allowed transform-none! opacity-50 shadow-none";
const WIDE_BTN = "min-h-[48px]! gap-[1px] px-[10px]! py-[4px]! text-[14px]! font-bold! " + STACK;
const SMALL = "text-[11px] font-medium opacity-85";
const SWITCH = "min-h-[34px] rounded-[8px] border-0 px-[18px] py-0 text-[14px] font-semibold ";

// One astrologer on the Instant list. Every row shows Call Now and Chat Now; a button is greyed out (Busy / Not available) when it cannot be used.
// Price is the astrologer's own rate for this service. Busy rows offer a free alert (Notify me) and the waiting list (Join Waiting List).
export default function InstantRow({ a, busy, inst, onStatus, onBegin }) {
  // Available rows have a button for each service the astrologer takes now (Call Now, Chat Now). A busy row has a Call | Chat switch: Notify me and the waiting list apply to the chosen service.
  const [kind, setKind] = useState(() => (inst.wait && inst.wait.astroId === a.id ? inst.wait.kind : offersService(a.id, "call") ? "call" : "chat"));
  const kinds = ["call", "chat"].filter((k) => offersService(a.id, k));
  const tier = a.sub ? ((/^(\w+) plan/.exec(a.planText || "") || [])[1] || "") : "";
  const n = inst.waitingCount(a.id), kc = inst.kindCount(a.id, kind);
  const mine = inst.wait && inst.wait.astroId === a.id;
  const full = n >= WAIT_LIMIT && !mine;
  const on = !!inst.notify[a.id + ":" + kind];
  return (
    <article className="flex min-w-0 flex-col gap-[10px] rounded-[16px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] px-[14px] py-[12px]" aria-label={a.name}>
      <AstroRibbons tier={tier} following={a.fol} />
      <div className="flex min-w-0 items-center gap-[12px]">
        <button className="flex-none cursor-pointer border-0 bg-transparent p-0" onClick={a.open} aria-label={"View profile of " + a.name + ", " + a.avail}><AstroAvatar id={a.id} size={52} name={a.name} status={a.avail} /></button>
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <div className="flex items-center gap-x-[8px] gap-y-[6px]"><b className="min-w-0 truncate text-[16px]" title={a.name}>{a.name}</b>
            {a.isNew ? <i className="box-border grid size-[20px] flex-none place-items-center rounded-[50%] bg-[rgba(var(--gn),.2)] p-0 font-text text-[11px]/[1] font-bold text-green not-italic" role="img" aria-label="New astrologer" title="New astrologer">N</i> : null}</div>
          <div className={LINE}>{a.specLabel}</div>
          <div className={LINE}>{a.langList.join(", ")}</div>
          <div className="flex flex-wrap gap-x-[10px] gap-y-[4px] text-[12px] text-subtle"><span>{a.yearsN + " yrs exp"}</span><span><b className="inline-flex items-center gap-[3px] text-gold"><Star />{a.ratingAvg}</b> ({a.ratingN})</span>{consultedBefore(a.id) ? <span className="font-semibold text-acc">Consulted before</span> : null}</div>
        </div>
        <div className="flex flex-none flex-col gap-[6px]">
          {["call", "chat"].map((k) => {
            const takes = kinds.includes(k), off = !takes || busy; // the price is on the button; greyed out when busy or when this astrologer does not take the service
            return (<button key={k} className={PRICE_BTN + (k === "chat" ? PRICE_CHAT : "") + (off ? PRICE_OFF : "")} disabled={off} onClick={() => onBegin(a, "book", k)}>
              {(k === "call" ? "Call" : "Chat") + (takes ? " " + inr(rateOf(a.id, k)) + "/min" : "")}{off ? <small className="text-[11px] font-semibold opacity-90">{takes ? "Busy" : "Not available"}</small> : null}</button>);
          })}
        </div>
      </div>
      {busy ? (
        <div className="flex flex-col gap-[8px]">
          <div className="mb-[8px] inline-flex w-fit gap-[4px] self-start rounded-[10px] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] p-[3px]" role="group" aria-label="Wait for a call or a chat">{kinds.map((k) => (<button key={k} type="button" aria-pressed={kind === k} className={SWITCH + (kind === k ? "bg-[#5a3cc0] text-white" : "bg-transparent text-muted")} onClick={() => setKind(k)}>{k === "call" ? "Call" : "Chat"}</button>))}</div>
          <div className="flex items-center gap-[10px] text-[12px] text-subtle" role="img" aria-label={n + " of " + WAIT_LIMIT + " waiting list places filled"}>
            <span className="flex gap-[5px]" aria-hidden="true">{Array.from({ length: WAIT_LIMIT }, (_, i) => (<i key={i} className={BOX + (i < n ? "bg-subtle" : "bg-transparent")} />))}</span>
            <span>{full ? "Waiting list full (" + WAIT_LIMIT + " of " + WAIT_LIMIT + "). Try Notify me." : kc + " waiting for a " + kind + " · " + (WAIT_LIMIT - n) + (WAIT_LIMIT - n === 1 ? " place" : " places") + " left" + (mine ? " · You’re #" + inst.myPos : "")}</span>
          </div>
          <div className="grid grid-cols-[1fr_1.3fr] gap-[8px]">
            <button className={WIDE_BTN + "cursor-pointer rounded-[999px] border-[1.5px] border-acc text-acc " + (on ? "border-solid bg-[rgba(var(--gl),.15)]" : "border-dashed bg-transparent")} aria-pressed={on} onClick={() => inst.toggleNotify(a, kind)}><span className="inline-flex items-center gap-[5px]"><Bell />{on ? "Notify me on" : "Notify me"}</span><small className={SMALL}>Free alert</small></button>
            {mine ? <button className={"btn-p disabled:cursor-not-allowed disabled:opacity-50 " + WIDE_BTN} onClick={onStatus}>View status</button> : <button className={"btn-p disabled:cursor-not-allowed disabled:opacity-50 " + WIDE_BTN} disabled={full || !!inst.wait} onClick={() => onBegin(a, "waitlist", kind)}>{full ? "List full" : "Join Waiting List"}<small className={SMALL}>Pay when your turn starts</small></button>}
          </div>
        </div>
      ) : null}
    </article>
  );
}
