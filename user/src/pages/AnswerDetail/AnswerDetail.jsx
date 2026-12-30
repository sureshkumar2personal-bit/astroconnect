import React, { Fragment, useEffect } from "react";
import { useApp, cssToStyle } from "../../context/AppContext";
import { useGoBack } from "../../components/BackButton/BackButton";

function AnswerDetail() {
  const app = useApp();
  const goBack = useGoBack("/activity");
  const { needRate, rateSkipped, rate } = app.ans;
  // Ask for an optional rating when an answer is opened, unless the user skipped it (D-17).
  useEffect(() => {
    if (needRate && !rateSkipped && !app.dlgOn) rate();
  }, [needRate, app.ans.id]);
  return (
    <div className="page">
      <div>
        <button className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button>
      </div>
      <h1 className="m-0 font-heading text-[44px]/[1.1] font-semibold lining-nums">Your question</h1>
      <section className="card flex flex-col gap-[8px] p-[20px]">
        <div className="text-[15px] text-subtle">{"To "}{app.ans.who}{" · "}{app.ans.when}</div>
        <div className="text-[20px]/[1.4]">{app.ans.title}</div>
        <div>
          <span className="pill" style={cssToStyle(app.ans.st)}>{app.ans.status}</span>
        </div>
      </section>
      {app.ansWaiting ? (
        <section className="card p-[28px] text-center text-muted">{"Waiting for "}{app.ans.who}{" to answer. Answer due by "}{app.ans.due}{" (30 days, IST). If it is not answered in time, the question is cancelled and refunded to your Wallet. We will notify you."}</section>
      ) : null}
      {app.ans.corrActive ? (
        <section className="card flex flex-col gap-[12px] p-[20px]">
          <h2 className="m-0 font-heading text-[22px]/[normal] font-semibold lining-nums">Correction requested</h2>
          <p className="m-0 text-[15px]/[1.4] text-subtle">{"The astrologer asked you to correct this question. Replace it with another General Question: same slot, no extra payment, no upgrade to Personal. The original deadline ("}{app.ans.due}{" IST) continues."}</p>
          <div><button className="btn-p" onClick={app.ans.corrReplace}>Replace question</button></div>
        </section>
      ) : null}
      {app.ans.corrCycles ? <p className="m-0 text-[15px] text-subtle">{"Corrections so far: "}{app.ans.corrCycles}{". The astrologer may ask again; the original deadline continues."}</p> : null}
      {app.ansCancelled ? (
        <section className="card p-[28px] text-center text-muted">{"Not answered within 30 days: this question was cancelled and the amount refunded to your Wallet."}</section>
      ) : null}
      {app.ansDone ? (
        <div className="grid grid-cols-2 items-start gap-[20px]">
          <section className="card flex flex-col gap-[10px] p-[20px]">
            <h2 className="m-0 font-heading text-[22px]/[normal] font-semibold lining-nums">Astrologer's answer</h2>
            <p className="m-0 text-[18px]/[1.5]">{app.ans.answer}</p>
            <div className="text-[15px] text-subtle">{app.ans.len}{" / 1,500 characters · typed or converted from voice · cannot be edited after delivery"}</div>
            {app.ans.attList.length ? (
              <div className="flex flex-col items-start gap-[6px]">
                <span className="text-[15px] text-subtle">{"Attachments ("}{app.ans.attList.length}{" of 3 · JPEG, PDF or TXT)"}</span>
                <div className="flex flex-wrap gap-[8px]">
                  {app.ans.attList.map((f, i1) => (
                    <Fragment key={i1}>
                      <button className="chip" onClick={f.open}>{f.name}{" · "}{f.kind}</button>
                    </Fragment>
                  ))}
                </div>
              </div>
            ) : null}
            {app.ans.linkList.length ? (
              <div className="flex flex-col items-start gap-[6px]">
                <span className="text-[15px] text-subtle">Links</span>
                {app.ans.linkList.map((l, i1) => (
                  <Fragment key={i1}>
                    <a className="text-acc underline" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
                  </Fragment>
                ))}
              </div>
            ) : null}
            {app.ans.rated ? <div className="text-[15px] text-subtle">{"Your rating: "}{app.ans.stars}{" · reviews cannot be edited or deleted"}</div> : <div><button className="btn-p" onClick={app.ans.rate}>Rate this answer</button></div>}
            <button className="card hov flex flex-col gap-[4px] bg-[rgba(var(--gd),.08)]! bg-repeat! px-[16px] py-[14px] text-left" onClick={app.goRemedy}>
              <span className="text-[15px] tracking-[.1em] text-gold">REMEDY ATTACHED</span>
              <span className="text-[17px]">Open the Remedy Tracker to see the remedy attached to this answer.</span>
              <span className="text-[15px] text-subtle">Saved in your Remedy Tracker ›</span>
            </button>
          </section>
          <section className="card flex flex-col gap-[12px] p-[20px]">
            <h2 className="m-0 font-heading text-[22px]/[normal] font-semibold lining-nums">Not satisfied?</h2>
            <div className="text-muted">
              {"Dispute window: "}
              <strong>{app.ans.left}{" of 7 days left"}</strong>
            </div>
            <div className="h-[8px] overflow-hidden rounded-[99px] bg-[rgba(var(--ln),.2)]">
              <div style={cssToStyle(app.ans.bar)} />
            </div>
            <p className="m-0 text-[15px]/[1.4] text-subtle">You can dispute within 7 days of receiving the answer, to request an additional answer.</p>
            {app.ans.windowClosed ? <p className="m-0 text-[15px]/[1.4] text-subtle">The 7-day dispute window has closed.</p> : null}
            {app.ans.canDispute ? (
              <div>
                <button className="btn-p" onClick={app.ans.dispute}>Raise dispute</button>
              </div>
            ) : null}
            {app.ans.disputed ? (
              <span className="pill self-start bg-[rgba(195,169,255,.2)] text-em">{"Dispute raised on "}{app.ans.dRaised}{" · one dispute per question"}</span>
            ) : null}
            {app.ans.dAdmin ? <p className="m-0 text-[15px]/[1.4] text-subtle">The astrologer did not answer within 3 days, so the dispute moved to Admin Review.</p> : null}
            {app.ans.dAnswered ? (
              <div className="card flex flex-col gap-[10px] p-[20px]">
                <h2 className="m-0 font-heading text-[22px]/[normal] font-semibold lining-nums">Dispute answer</h2>
                <p className="m-0 text-[18px]/[1.5]">{app.ans.dAnswerText}</p>
                <p className="m-0 text-[15px]/[1.4] text-subtle">No further dispute can be raised after the dispute answer.</p>
                {app.ans.canComplain ? (
                  <div>
                    <button className="btn-g" onClick={app.ans.complaint}>Raise Platform Complaint</button>
                    <span className="text-[15px] text-subtle">{" "}{app.ans.cLeft}{" of 7 days left"}</span>
                  </div>
                ) : null}
                {app.ans.complained ? <span className="pill self-start bg-[rgba(195,169,255,.2)] text-em">Platform Complaint submitted</span> : null}
              </div>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}

export default AnswerDetail;
