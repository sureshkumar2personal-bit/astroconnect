import React, { useState } from "react";
import { STATUS_TONE, fmtDate, fmtDateTime } from "./helpData";
import { replyToTicket, requestReopen } from "../../data/supportStore";
import { Attach } from "./TicketForm";

const CAN_REPLY = ["Open", "In Progress", "Waiting for User"];

function Msg({ x }) {
  return (
    <div className={"hp-msg " + (x.from === "user" ? "me" : "sup")}>
      <div className="hp-mh"><b>{x.name}</b><span className="hp-mut">{x.role} · {fmtDateTime(x.at)}</span></div>
      <p>{x.text}</p>
      {x.reopenRequest ? <span className="hp-b hp-b-wn">Reopen request</span> : null}
      {x.atts && x.atts.length ? <div className="hp-att">{x.atts.map((n) => (<span className="hp-chip" key={n}>🖼 {n}</span>))}</div> : null}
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
  if (!t) return (<><div className="hp-top"><button className="hp-ib" aria-label="Back" onClick={onBack}>←</button><h1>Ticket</h1></div><div className="hp-note">This ticket was not found.</div></>);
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
      <div className="hp-top"><button className="hp-ib" aria-label="Back to Help & Support" onClick={onBack}>←</button><h1>{t.id}</h1><span className={"hp-b hp-b-" + STATUS_TONE[t.status]}>{t.status}</span></div>
      {created ? <div className="hp-note hp-ok" role="status">Ticket {t.id} submitted. Our support team will reply here. You can find it under My Support Tickets.</div> : null}
      <section className="hp-card">
        <div className="hp-title">{t.subject}</div>
        <dl className="hp-kv">
          <dt>Category</dt><dd>{t.cat}</dd>
          <dt>Created</dt><dd>{fmtDateTime(t.created)}</dd>
          {t.relId ? (<><dt>Related</dt><dd>{t.relId}</dd></>) : null}
        </dl>
        <div className="hp-hist" aria-label="Status history">{t.hist.map((h, i) => (<span key={i} className="hp-hi"><span className={"hp-b hp-b-" + STATUS_TONE[h.status]}>{h.status}</span><span className="hp-mut">{fmtDate(h.at)}</span></span>))}</div>
      </section>
      <h2 className="hp-h">Conversation</h2>
      <section className="hp-conv">
        <Msg x={{ from: "user", name: "You", role: "Original description", at: t.created, text: t.desc, atts: t.atts }} />
        {t.msgs.map((x) => (<Msg key={x.id} x={x} />))}
        {t.msgs.length === 0 ? <div className="hp-mut">No reply from the support team yet.</div> : null}
      </section>
      {CAN_REPLY.includes(t.status) ? (
        <form className="hp-card hp-form" onSubmit={send} noValidate>
          <label className="hp-lbl" htmlFor="hp-reply">{t.status === "Waiting for User" ? "The support team is waiting for your reply" : "Reply"}</label>
          <textarea id="hp-reply" className="hp-inp hp-ta" rows={3} value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder="Write your reply" />
          {err ? <span className="hp-err">{err}</span> : null}
          <Attach id="hp-ratt" files={atts} setFiles={setAtts} />
          <div className="hp-btns"><button type="submit" className="hp-btn">Send Reply</button></div>
        </form>
      ) : null}
      {t.status === "Resolved" ? (
        <section className="hp-card hp-form">
          {t.reopen ? <div className="hp-mut">Reopen request sent. The support team will review it. This ticket stays Resolved until they decide.</div> : reopening ? (
            <form className="hp-form" onSubmit={reopen}>
              <label className="hp-lbl" htmlFor="hp-why">Why do you need more help? <span className="hp-mut">(optional)</span></label>
              <textarea id="hp-why" className="hp-inp hp-ta" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} />
              <div className="hp-btns"><button type="button" className="hp-btn2" onClick={() => setReopening(false)}>Cancel</button><button type="submit" className="hp-btn">Send Reopen Request</button></div>
            </form>
          ) : (<><div className="hp-mut">Marked resolved by the support team. Still need help?</div><div className="hp-btns"><button className="hp-btn2" onClick={() => setReopening(true)}>Request Reopen</button></div></>)}
        </section>
      ) : null}
      {t.status === "Closed" ? <div className="hp-note">This ticket is closed. It stays in your history and cannot be changed.</div> : null}
    </>
  );
}
