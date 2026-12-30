import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTickets } from "../../data/supportStore";
import { FAQS, STATUS_TONE, ago, fmtDate } from "./helpData";
import TicketForm, { BADGE, BTN, BTN2, CARD_BOX, ICON_BTN, MUTED, TITLE, TONE } from "./TicketForm";
import TicketDetail from "./TicketDetail";
import { useGoBack } from "../../components/BackButton/BackButton";

const LIST = "flex flex-col overflow-hidden rounded-[16px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] [&>*+*]:border-t [&>*+*]:border-t-[rgba(var(--ln),.18)]";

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
      <div className="flex items-center gap-[12px]"><button className={ICON_BTN} aria-label="Back" onClick={toPrev}>←</button><h1 className={TITLE}>Help &amp; Support</h1></div>
      <button className={BTN + " self-stretch"} onClick={() => navigate("/help/new")}>+ New Ticket</button>
      <h2 className="m-0 font-heading text-[20px] font-bold">{"My Support Tickets (" + tickets.length + ")"}</h2>
      <section className={LIST}>
        {tickets.map((t) => (
          <button key={t.id} className="flex w-full cursor-pointer flex-col gap-[3px] border-0 bg-transparent px-[16px] py-[12px] text-left text-ink [font:inherit] [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))]" onClick={() => navigate("/help/" + t.id)}>
            <span className="flex items-center justify-between gap-[8px] text-[13px] text-muted"><b>{t.id}</b><span className={BADGE + TONE[STATUS_TONE[t.status]]}>{t.status}</span></span>
            <span className="text-[15px] font-semibold">{t.subject}</span>
            <span className={MUTED}>{t.cat + " · Created " + fmtDate(t.created) + " · Updated " + ago(t.updated)}</span>
          </button>
        ))}
        {tickets.length === 0 ? <div className={"px-[16px] py-[14px] " + MUTED}>No tickets yet. Create one if you need help.</div> : null}
      </section>
      <h2 className="m-0 font-heading text-[20px] font-bold">FAQs</h2>
      <section className={LIST}>
        {FAQS.map(([q, a], i) => (
          <div key={q}>
            <button className="flex min-h-[48px] w-full cursor-pointer justify-between gap-[12px] border-0 bg-transparent px-[16px] py-[13px] text-left text-ink [font:inherit]" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? -1 : i)}><span>{q}</span><span aria-hidden="true">{faq === i ? "−" : "+"}</span></button>
            {faq === i ? <p className="m-0 px-[16px] pt-0 pb-[14px] text-[14px]/[1.5] text-muted">{a}</p> : null}
          </div>
        ))}
      </section>
      <section className={CARD_BOX + " flex flex-wrap items-center justify-between gap-[12px]"}>
        <div><div className="text-[16px] font-bold">Contact Support</div><div className={MUTED}>Write to the AstroConnect support team. Replies appear in your ticket.</div></div>
        <button className={BTN2} onClick={() => navigate("/help/new")}>Contact Support</button>
      </section>
    </>
  );
  return (
    <div className="page">
      <div className="font-text text-ink [&_*]:box-border"><main className="mx-auto my-0 flex max-w-[760px] flex-col gap-[12px] pb-[40px]">{body}</main>{toast ? <div role="status" className="fixed bottom-[24px] left-[50%] z-[80] max-w-[calc(100%-24px)] rounded-[12px] border border-[rgba(var(--ln),.35)] bg-(--surf) px-[18px] py-[12px] text-[14px] text-ink shadow-[0_8px_24px_rgba(8,4,30,.5)] [transform:translateX(-50%)]">{toast}</div> : null}</div>
    </div>
  );
}

export default Help;
