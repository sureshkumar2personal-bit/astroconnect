import React, { useState } from "react";
import { STATUS_TONE, fmtDate, fmtDateTime } from "./helpData";
import { replyToTicket, requestReopen } from "../../data/supportStore";
import { Attach, BADGE, BTN, BTN2, BTNS, CARD, CHIP, CHIP_BG, ICON_BTN, INPUT, LABEL, MUTED, TITLE, TONE } from "./TicketForm";

const NOTE = "rounded-[12px] px-[14px] py-[12px] text-[14px]/[1.45]";
const DD = "m-0 font-semibold";

const CAN_REPLY = ["Open", "In Progress", "Waiting for User"];

function Msg({ x }) {
  return (
    <div className={"flex max-w-[88%] flex-col gap-[4px] rounded-[14px] border border-[rgba(var(--ln),.25)] px-[14px] py-[10px] to-560:max-w-full " + (x.from === "user" ? "self-end bg-[color-mix(in_srgb,#5a3cc0_22%,var(--glass-base))]" : "self-start bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))]")}>
      <div className="flex flex-wrap items-baseline gap-[8px] text-[14px]"><b>{x.name}</b><span className={MUTED}>{x.role} · {fmtDateTime(x.at)}</span></div>
      <p className="m-0 text-[15px]/[1.45] whitespace-pre-wrap [overflow-wrap:anywhere]">{x.text}</p>
      {x.reopenRequest ? <span className={BADGE + TONE.wn}>Reopen request</span> : null}
      {x.atts && x.atts.length ? <div className="flex flex-wrap items-center gap-[8px]">{x.atts.map((n) => (<span className={CHIP + " border-0 text-[13px] " + CHIP_BG} key={n}>🖼 {n}</span>))}</div> : null}
    </div>
  );
}

// One ticket: details, status history, the conversation, a reply box, and Reopen Request for resolved tickets.
export default function TicketDetail({ t, created, onBack, flash }) {
  const [text, setText] = useState("");
  const [atts, setAtts] = useState([]);
  const [err, setErr] = useState("");
  const [reopening, setReopening] = useState(false);
  const [why, setWhy] = useState("");
  if (!t) return (<><div className="flex items-center gap-[12px]"><button className={ICON_BTN} aria-label="Back" onClick={onBack}>←</button><h1 className={TITLE}>Ticket</h1></div><div className={NOTE + " bg-[rgba(var(--gl),.12)] text-muted"}>This ticket was not found.</div></>);
  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) { setErr("Write a reply first."); return; }
    replyToTicket(t.id, text, atts); setText(""); setAtts([]); setErr(""); flash("Reply sent");
  };
  const reopen = (e) => {
    e.preventDefault(); requestReopen(t.id, why); setWhy(""); setReopening(false); flash("Reopen request sent to the support team");
  };
  return (
    <>
      <div className="flex items-center gap-[12px]"><button className={ICON_BTN} aria-label="Back" onClick={onBack}>←</button><h1 className={TITLE}>{t.id}</h1><span className={BADGE + TONE[STATUS_TONE[t.status]]}>{t.status}</span></div>
      {created ? <div className={NOTE + " bg-[rgba(var(--gn),.16)] text-green"} role="status">Ticket {t.id} submitted. Our support team will reply here. You can find it under My Support Tickets.</div> : null}
      <section className={CARD + " gap-[10px]"}>
        <div className="text-[16px] font-bold">{t.subject}</div>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-[16px] gap-y-[4px] text-[14px]">
          <dt className="text-muted">Category</dt><dd className={DD}>{t.cat}</dd>
          <dt className="text-muted">Created</dt><dd className={DD}>{fmtDateTime(t.created)}</dd>
          {t.relId ? (<><dt className="text-muted">Related</dt><dd className={DD}>{t.relId}</dd></>) : null}
        </dl>
        <div className="flex flex-wrap gap-x-[12px] gap-y-[6px]" aria-label="Status history">{t.hist.map((h, i) => (<span key={i} className="inline-flex items-center gap-[6px]"><span className={BADGE + TONE[STATUS_TONE[h.status]]}>{h.status}</span><span className={MUTED}>{fmtDate(h.at)}</span></span>))}</div>
      </section>
      <h2 className="m-0 font-heading text-[20px] font-bold">Conversation</h2>
      <section className="flex flex-col gap-[8px]">
        <Msg x={{ from: "user", name: "You", role: "Original description", at: t.created, text: t.desc, atts: t.atts }} />
        {t.msgs.map((x) => (<Msg key={x.id} x={x} />))}
        {t.msgs.length === 0 ? <div className={MUTED}>No reply from the support team yet.</div> : null}
      </section>
      {CAN_REPLY.includes(t.status) ? (
        <form className={CARD + " gap-[12px]"} onSubmit={send} noValidate>
          <label className={LABEL} htmlFor="hp-reply">{t.status === "Waiting for User" ? "The support team is waiting for your reply" : "Reply"}</label>
          <textarea id="hp-reply" className={INPUT + " min-h-[80px] resize-y px-[14px] py-[10px]"} rows={3} value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder="Write your reply" />
          {err ? <span className="text-[13px] text-red">{err}</span> : null}
          <Attach id="hp-ratt" files={atts} setFiles={setAtts} />
          <div className={BTNS}><button type="submit" className={BTN}>Send Reply</button></div>
        </form>
      ) : null}
      {t.status === "Resolved" ? (
        <section className={CARD + " gap-[12px]"}>
          {t.reopen ? <div className={MUTED}>Reopen request sent. The support team will review it. This ticket stays Resolved until they decide.</div> : reopening ? (
            <form onSubmit={reopen}>
              <label className={LABEL} htmlFor="hp-why">Why do you need more help? <span className={MUTED}>(optional)</span></label>
              <textarea id="hp-why" className={INPUT + " min-h-[80px] resize-y px-[14px] py-[10px]"} rows={3} value={why} onChange={(e) => setWhy(e.target.value)} />
              <div className={BTNS}><button type="button" className={BTN2} onClick={() => setReopening(false)}>Cancel</button><button type="submit" className={BTN}>Send Reopen Request</button></div>
            </form>
          ) : (<><div className={MUTED}>Marked resolved by the support team. Still need help?</div><div className={BTNS}><button className={BTN2} onClick={() => setReopening(true)}>Request Reopen</button></div></>)}
        </section>
      ) : null}
      {t.status === "Closed" ? <div className={NOTE + " bg-[rgba(var(--gl),.12)] text-muted"}>This ticket is closed. It stays in your history and cannot be changed.</div> : null}
    </>
  );
}
