import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTickets } from "../../data/supportStore";
import { FAQS, STATUS_TONE, ago, fmtDate } from "./helpData";
import TicketForm from "./TicketForm";
import TicketDetail from "./TicketDetail";
import "./Help.css";
import { useGoBack } from "../../components/BackButton/BackButton";

// Help & Support: new ticket, ticket history with conversations, FAQs and Contact Support.
// Routes: /help, /help/new, /help/<ticket id>. Prototype data only.
function Help() {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const seg = pathname.replace(/^\/help\/?/, "").split("/")[0];
  const tickets = useTickets();
  const [faq, setFaq] = useState(-1);
  const [toast, setToast] = useState("");
  const tt = useRef(null);
  const flash = (m) => { setToast(m); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(""), 2600); };
  useEffect(() => () => clearTimeout(tt.current), []);
  // Back returns to the previous page; with no earlier page it goes to the parent screen.
  const toList = useGoBack("/help");
  const toPrev = useGoBack("/profile");

  let body;
  if (seg === "new") body = <TicketForm onBack={toList} onCreated={(t) => navigate("/help/" + t.id, { replace: true, state: { created: true } })} />;
  else if (seg) body = <TicketDetail t={tickets.find((x) => x.id === seg)} created={!!(state && state.created)} onBack={toList} flash={flash} />;
  else body = (
    <>
      <div className="hp-top"><button className="hp-ib" aria-label="Back" onClick={toPrev}>←</button><h1>Help &amp; Support</h1></div>
      <button className="hp-btn hp-new" onClick={() => navigate("/help/new")}>+ New Ticket</button>
      <h2 className="hp-h">{"My Support Tickets (" + tickets.length + ")"}</h2>
      <section className="hp-card hp-list">
        {tickets.map((t) => (
          <button key={t.id} className="hp-tk" onClick={() => navigate("/help/" + t.id)}>
            <span className="hp-tl"><b>{t.id}</b><span className={"hp-b hp-b-" + STATUS_TONE[t.status]}>{t.status}</span></span>
            <span className="hp-ts">{t.subject}</span>
            <span className="hp-mut">{t.cat + " · Created " + fmtDate(t.created) + " · Updated " + ago(t.updated)}</span>
          </button>
        ))}
        {tickets.length === 0 ? <div className="hp-pad hp-mut">No tickets yet. Create one if you need help.</div> : null}
      </section>
      <h2 className="hp-h">FAQs</h2>
      <section className="hp-card hp-list">
        {FAQS.map(([q, a], i) => (
          <div className="hp-faq" key={q}>
            <button className="hp-fq" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? -1 : i)}><span>{q}</span><span aria-hidden="true">{faq === i ? "−" : "+"}</span></button>
            {faq === i ? <p className="hp-fa">{a}</p> : null}
          </div>
        ))}
      </section>
      <section className="hp-card hp-contact">
        <div><div className="hp-title">Contact Support</div><div className="hp-mut">Write to the AstroConnect support team. Replies appear in your ticket.</div></div>
        <button className="hp-btn2" onClick={() => navigate("/help/new")}>Contact Support</button>
      </section>
    </>
  );
  return (
    <div className="help-page page">
      <div className="hlp"><main className="hp-wrap">{body}</main>{toast ? <div role="status" className="hp-toast">{toast}</div> : null}</div>
    </div>
  );
}

export default Help;
