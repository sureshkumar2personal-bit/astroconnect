import React, { Fragment } from "react";
import { useApp, cssToStyle } from "../../context/AppContext";
import { limitText } from "../../data/uploadLimits";
import WalletPay from "../WalletPay/WalletPay";

const SMALL = "text-[15px] text-subtle";
const NOTE = "m-0 " + SMALL;
const LEAD = "m-0 leading-[1.4] text-muted";
const TEXT = "m-0 text-muted";
const ACTS = "flex flex-wrap gap-[12px]";
const STARS = "flex gap-[6px]";
const STAR = "px-[12px] py-[4px] text-[22px]"; // on top of .chip
const OFF_SCREEN = "absolute left-[-9999px]"; // labels for screen readers and the hidden file input

function Dialog() {
  const app = useApp();
  if (!app.dlgOn) return null;
  return (
    <div className="fixed inset-0 z-35 box-border flex items-center justify-center bg-[rgba(8,4,30,.75)] p-[16px]">
      <div className="card box-border flex max-h-full w-[min(480px,100%)] flex-col gap-[14px] overflow-y-auto bg-(--surf)! bg-repeat! p-[24px]" role="dialog" aria-label={app.dlgTitle}>
        <div className="flex items-center justify-between gap-[8px]">
          <h2 className="m-0 font-heading text-[28px]/[normal] font-semibold [font-variant-numeric:lining-nums]">{app.dlgTitle}</h2>
          <button className="ico min-h-[40px] min-w-[40px] p-0" onClick={app.closeDlg} aria-label="Close">✕</button>
        </div>
        {app.dQrate ? (
          <>
            <p className={LEAD}>{app.rateNote}</p>
            <div className={STARS}>
              {app.stars.map((st, i1) => (
                <Fragment key={i1}>
                  <button className={st.cls + " " + STAR} aria-label={st.label} onClick={st.go}>★</button>
                </Fragment>
              ))}
            </div>
            <label className={OFF_SCREEN} htmlFor="rn">Written review (optional)</label>
            <textarea className="inp" id="rn" rows="4" placeholder="Share your experience (optional)" value={app.note ?? ""} onChange={app.onNote} />
            <p className={NOTE}>A submitted review cannot be edited or deleted. Ask Platform Support for changes.</p>
            <div className={ACTS}>
              <button className="btn-p" onClick={app.submitRate}>Submit rating</button>
              <button className="btn-g" onClick={app.skipRate}>Skip for now</button>
            </div>
          </>
        ) : null}
        {app.dCorrect ? (
          <>
            <p className={LEAD}>The astrologer asked you to correct your question. You can only replace it with another General Question, using the same slot at no extra cost. A General Question allows no attachments, and upgrading to Personal is not available.</p>
            <div className={SMALL}>{"Current question: "}{app.corrQ.title}</div>
            <label className={OFF_SCREEN} htmlFor="cq">Replacement General Question</label>
            <textarea className="inp" id="cq" rows="5" maxLength="1000" placeholder="Write your replacement question" value={app.note ?? ""} onChange={app.onNote} />
            <div className={NOTE}>{app.corrQ.n}{" / 1,000 characters"}</div>
            <p className={NOTE}>{"The original deadline ("}{app.corrQ.due}{" IST) does not restart. If you do not reply before it, the question is cancelled and refunded to your Wallet."}</p>
            <div className={ACTS}>
              <button className="btn-p" onClick={app.submitCorrection}>Resubmit question</button>
              <button className="btn-g" onClick={app.closeDlg}>Cancel</button>
            </div>
          </>
        ) : null}
        {app.dRdone ? (
          <>
            <p className={LEAD}>{app.rdTitle}</p>
            <p className={NOTE}>Only you can mark a remedy Completed. You may attach a photo or document as proof; the astrologer who prescribed it can view it.</p>
            <label className="btn-g cursor-pointer self-start" htmlFor="rdf">Attach photo / document (optional)</label>
            <div className={SMALL}>{"JPG, PNG, PDF, DOC or TXT. " + limitText}</div>
            <input id="rdf" className={OFF_SCREEN} type="file" accept="image/*,.pdf,.doc,.docx,.txt" onChange={app.onRdFile} />
            {app.rdFile ? <div className={SMALL}>{"Attached: "}{app.rdFile}</div> : null}
            <div className={ACTS}>
              <button className="btn-p" onClick={app.confirmDone}>Mark Completed</button>
              <button className="btn-g" onClick={app.closeDlg}>Cancel</button>
            </div>
          </>
        ) : null}
        {app.dSubscribe ? (
          <>
            <p className={LEAD}>{"Subscribe to "}{app.subDlgName}{". Subscribing also follows them automatically."}</p>
            <div className="flex flex-wrap gap-[8px]">
              {app.subTiers.map((t, i1) => (
                <Fragment key={i1}>
                  <button className={t.cls} onClick={t.go}>{t.label}</button>
                </Fragment>
              ))}
            </div>
            <p className={NOTE}>Benefit questions are shown separately from questions you buy, and are valid for 7 days.</p>
            <label className="flex items-center gap-[8px]"><input type="checkbox" checked={!!app.autoRen} onChange={app.toggleAutoRen} />{" Auto-renew (optional, off by default)"}</label>
            <WalletPay price={app.subPrice} onLeave={app.holdDlg} />
            <div className={ACTS}>
              <button className="btn-p disabled:cursor-not-allowed disabled:opacity-50" disabled={app.walletNow < app.subPrice} onClick={app.confirmSubscribe}>{"Subscribe · ₹"}{app.subPrice}</button>
              <button className="btn-g" onClick={app.closeDlg}>Cancel</button>
            </div>
          </>
        ) : null}
        {app.dScomplaint ? (
          <>
            <p className={LEAD}>Use this if the astrologer ended the session early without answering. The Platform investigates; no automatic refund is issued.</p>
            <label className={OFF_SCREEN} htmlFor="cn">What happened?</label>
            <textarea className="inp" id="cn" rows="4" placeholder="Describe what happened" value={app.note ?? ""} onChange={app.onNote} />
            <div className={ACTS}>
              <button className="btn-p" onClick={app.submitComplaint}>Submit complaint</button>
              <button className="btn-g" onClick={app.closeDlg}>Cancel</button>
            </div>
          </>
        ) : null}
        {app.dChatlog ? (
          app.cl.open ? (
            <>
              <div className="flex max-h-[320px] flex-col gap-[8px] overflow-y-auto">
                {app.cl.msgs.map((m, i1) => (
                  <Fragment key={i1}>
                    <div style={cssToStyle(m.st)}>{m.t}</div>
                  </Fragment>
                ))}
              </div>
              <p className={NOTE}>{"Messages are visible for 24 hours after the chat ends - about "}{app.cl.hours}{" h left."}</p>
            </>
          ) : (
            <p className={TEXT}>The 24-hour period has passed, so the chat messages are no longer available to you or the astrologer. Booking details, the date and time, astrologer details and payment records remain in Activity.</p>
          )
        ) : null}
        {app.dComplaint ? (
          <>
            <p className={LEAD}>Use this only for an inappropriate or improper answer, within 7 days of the dispute answer. The Platform handles complaints separately from disputes.</p>
            <label className={OFF_SCREEN} htmlFor="cn">What went wrong?</label>
            <textarea className="inp" id="cn" rows="4" placeholder="Describe the problem" value={app.note ?? ""} onChange={app.onNote} />
            <div className={ACTS}>
              <button className="btn-p" onClick={app.submitComplaint}>Submit complaint</button>
              <button className="btn-g" onClick={app.closeDlg}>Cancel</button>
            </div>
          </>
        ) : null}
        {app.dReview ? (
          <>
            <div className={STARS}>
              {app.stars.map((st, i1) => (
                <Fragment key={i1}>
                  <button className={st.cls + " " + STAR} aria-label={st.label} onClick={st.go}>★</button>
                </Fragment>
              ))}
            </div>
            <label className={OFF_SCREEN} htmlFor="rn">Review</label>
            <textarea
              className="inp"
              id="rn"
              rows="4"
              placeholder="Share your experience (optional)"
              value={app.note ?? ""}
              onChange={app.onNote}
            />
            <div className={ACTS}>
              <button className="btn-p" onClick={app.submitReview}>Submit review</button>
              <button className="btn-g" onClick={app.closeDlg}>Cancel</button>
            </div>
          </>
        ) : null}
        {app.dDispute ? (
          <>
            <p className="m-0 leading-[1.45] text-muted">
              A dispute asks the astrologer for an additional answer. It must be raised within 7 days of receiving the answer.
            </p>
            <label className={OFF_SCREEN} htmlFor="dn">Reason</label>
            <textarea
              className="inp"
              id="dn"
              rows="4"
              placeholder="What was missing from the answer?"
              value={app.note ?? ""}
              onChange={app.onNote}
            />
            <div className={ACTS}>
              <button className="btn-p" onClick={app.submitDispute}>Submit dispute</button>
              <button className="btn-g" onClick={app.closeDlg}>Cancel</button>
            </div>
          </>
        ) : null}
        {app.dNotif ? (
          <>
            <div>
              <span className="pill bg-[color-mix(in_srgb,rgb(var(--gd))_18%,var(--glass-base))] text-gold">{app.dn.cat}{app.dn.crit ? " · Critical" : ""}</span>
            </div>
            <p className="m-0 text-[19px] leading-[1.4]">{app.dn.text}</p>
            <div className={SMALL}>{app.dn.time}{" · delivered by push and in-app"}</div>
            <div className={ACTS}>
              <button className="btn-p" onClick={app.dn.go}>{app.dn.cta}</button>
              <button className="btn-g" onClick={app.closeDlg}>Close</button>
            </div>
          </>
        ) : null}
        {app.dResched ? (
          <>
            <div className={SMALL}>{app.rs.title}</div>
            <div className="text-muted">{app.rs.when}{" · ₹"}{app.rs.price}</div>
            {app.rs.early ? (
              <p className={TEXT}>{"Free cancellation applies: more than 12 hours remain ("}{app.rs.hours}{" h). The full amount is refunded to your Wallet."}</p>
            ) : (
              <p className={TEXT}>Less than 12 hours remain, so this is a late cancellation. A percentage deduction applies, but the percentage is not decided yet, so cancelling is not available.</p>
            )}
            <div className={ACTS}>
              <button className="btn-g" onClick={app.rs.resched} disabled={!app.rs.canR}>Reschedule (once)</button>
              <button className="btn-g" onClick={app.rs.cancel} disabled={!app.rs.early}>Cancel appointment</button>
            </div>
            {app.rs.canR ? null : <p className={NOTE}>You have already rescheduled this appointment once.</p>}
          </>
        ) : null}
      </div>
    </div>
  );
}

export default Dialog;
