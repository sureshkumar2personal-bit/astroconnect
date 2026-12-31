import React from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { rateOf, minTotal, MIN_PREPAID } from "../../data/instantRates";
import { useInstant, PACKAGES, WAIT_LIMIT, PAGE, CARD, ROW, LINK, WHO, PILL, INFO, OPTIONS, option, FACTS, HEADING, NOTE_SMALL } from "./InstantContext";
import WalletPay, { useRecharge } from "../../components/WalletPay/WalletPay";
import { KIND, inr, showDate, showTime } from "./instantUtils";

// Step 2 of the Instant flow. Booking: prepaid package and payment, shown after the astrologer accepts. Waiting list: a free join, with no payment.
function InstantPay() {
  const app = useApp();
  const navigate = useNavigate();
  const { bk, patchBk, det, payErr, confirmPay, joinWait, priceOf, waitingCount } = useInstant();
  const recharge = useRecharge();
  if (!bk) return <Navigate to="/services/call" replace />;
  const a = app.exCards.find((x) => x.id === bk.astroId);
  if (!a) return <Navigate to="/services/call" replace />;
  const k = KIND[bk.kind];
  const wl = bk.mode === "waitlist";
  const rate = rateOf(a.id, bk.kind);
  const wallet = app.walletNow;
  const price = wl ? minTotal(a.id, bk.kind) : priceOf(bk.kind, bk.mins, a.id);
  const mine = [["Full name", det.name], ["Date of birth", showDate(det.dob)], ["Time of birth", showTime(det.tob)], ["Place of birth", det.pob || "Not provided"], ["Horoscope", det.file && det.file.status === "done" ? det.file.name : "Not uploaded"]];
  const rows = wl
    ? [["Service", k.label + " waiting list"], ["Your rate", inr(rate) + " / min"], ["Minimum prepaid when you start", MIN_PREPAID + " min = " + inr(price)], ["Wallet balance", inr(wallet)], ["Places filled", waitingCount(a.id) + " of " + WAIT_LIMIT]]
    : [["Service", k.label], ["Your rate", inr(rate) + " / min"], ["Selected duration", bk.mins + " min"], ["Package total", inr(price)], ["Wallet balance", inr(wallet)], ["Paying with", "AstroConnect Wallet"]];
  return (
    <div className={PAGE}>
      <div><button className="btn-g px-[18px] py-[6px]" onClick={() => navigate(wl ? "/services/instant/details" : "/services/" + bk.kind)}>{wl ? "← Your Consultation Details" : "← " + k.label}</button></div>
      <div>
        <h1 className="m-0 font-heading text-[40px]/[normal] font-semibold lining-nums">{wl ? "Join Waiting List" : "Booking & Payment"}</h1>
      </div>
      {payErr ? <div className="rounded-[16px] border border-[rgba(var(--gd),.35)] bg-[color-mix(in_srgb,rgb(var(--gd))_14%,var(--glass-base))] px-[18px] py-[14px] text-ink [&>b]:mr-[6px] [&>b]:text-gold" role="alert"><b>{payErr.t}</b>{payErr.d}</div> : null}
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-[18px] to-860:grid-cols-1">
        <div className="flex min-w-0 flex-col gap-[16px]">
          <section className={CARD}>
            <div className={WHO}><AstroAvatar id={a.id} size={52} name={a.name} /><div><b>{a.name}</b></div><span className={PILL}>{k.label}</span></div>
            {wl ? (
              <div className={INFO}><b>No charge for waiting.</b> Nothing is taken from you now. When {a.name} becomes free, you are offered your turn and can accept or pass. If you leave before it starts, there is no charge. Your wallet needs at least {inr(price)} to start ({MIN_PREPAID} min minimum).{wallet < price ? <> <button className={LINK} onClick={() => recharge(price)}>Recharge now</button></> : null}</div>
            ) : (
              <>
                <h2 className={HEADING}>Prepaid package <small className={NOTE_SMALL}>minimum {MIN_PREPAID} min</small></h2>
                <div className={OPTIONS} role="radiogroup" aria-label="Package">
                  {PACKAGES.map((m) => (
                    <button key={m} role="radio" aria-checked={bk.mins === m} className={option(bk.mins === m)} onClick={() => patchBk({ mins: m })}>
                      <b>{m} <small>min</small></b><span>{inr(priceOf(bk.kind, m, a.id))}</span>{m === MIN_PREPAID ? <em>Minimum</em> : null}
                    </button>
                  ))}
                </div>
                <h2 className={HEADING}>Payment method</h2>
                <WalletPay price={price} />
              </>
            )}
          </section>
        </div>
        <aside className={CARD + " sticky top-[calc(var(--nav-h,72px)+12px)] [transition:top_.25s_ease] to-860:static"}>
          <h2 className={HEADING}>Summary</h2>
          <dl className={FACTS}>{rows.map((r) => (<div key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></div>))}</dl>
          <div className="flex items-baseline justify-between border-t border-t-[rgba(var(--ln),.25)] px-0 py-[12px] [&>b]:font-heading [&>b]:text-[30px]/[normal] [&>b]:font-semibold [&>b]:normal-nums"><span>{wl ? "Charged now" : "Final payable"}</span><b>{wl ? inr(0) : inr(price)}</b></div>
          <h2 className={ROW + " " + HEADING}>Your details <button className={LINK} onClick={() => navigate("/services/instant/details")}>Edit</button></h2>
          <dl className={FACTS}>{mine.map((r) => (<div key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></div>))}</dl>
        </aside>
      </div>
      <div className="sticky bottom-[12px] z-[5] flex flex-wrap items-center justify-between gap-[10px] rounded-[18px] border border-[rgba(var(--ln),.3)] bg-(--surf) px-[16px] py-[12px] shadow-[0_10px_30px_rgba(0,0,0,.25)]">
        <div className="flex flex-col [&>small]:text-subtle [&>b]:font-heading [&>b]:text-[24px]/[normal] [&>b]:font-semibold [&>b]:normal-nums"><small>{wl ? "Pay only when your turn starts" : bk.mins + " min, AstroConnect Wallet"}</small><b>{wl ? inr(0) : inr(price)}</b></div>
        {wl ? <button className="btn-p" onClick={joinWait}>Join Waiting List</button> : <button className="btn-p disabled:cursor-not-allowed disabled:opacity-50" disabled={wallet < price} onClick={confirmPay}>{"Confirm Payment & Start " + k.name}</button>}
      </div>
    </div>
  );
}

export default InstantPay;
