import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../../context/AppContext";
import { addCard } from "../../data/cardStore";

const COL = "flex flex-col gap-[10px]";
const LABEL = "text-[14px] font-semibold text-muted";
const FIELD = "flex flex-col gap-[6px]";
const NOTE = "m-0 text-[13px] text-subtle";
const ACTS = "flex flex-wrap gap-[10px]";
// One way to pay, with its round mark
const METHOD = "flex min-h-[52px] w-full cursor-pointer items-center gap-[12px] rounded-[14px] border border-solid px-[14px] py-[8px] text-left [font:inherit] text-inherit ";
const METHOD_OFF = "border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))]";
const METHOD_ON = "border-acc2 bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))]";
const MARK = "h-[18px] w-[18px] flex-none rounded-[50%] border-2 ";
const MARK_ON = "border-acc2 [background:radial-gradient(circle,var(--acc2)_45%,transparent_50%)]";

// Used by Add Money on the Wallet page, the only place to recharge the Wallet.
// Where the money comes from: UPI, a saved card or a bank (rows from rechargeMethods).
export function PayFrom({ list, value, onPick, onAddCard }) {
  return (
    <div className={COL}>
      <span className={LABEL} id="tu-from">Pay with</span>
      <div className={COL} role="radiogroup" aria-labelledby="tu-from">
        {list.map((m) => (
          <button key={m.k} type="button" role="radio" aria-checked={value === m.k} className={METHOD + (value === m.k ? METHOD_ON : METHOD_OFF)} onClick={() => onPick(m.k)}>
            <i className={MARK + (value === m.k ? MARK_ON : "border-subtle")} aria-hidden="true" /><span className="flex flex-col"><b>{m.name}</b><small className="text-[13px] text-subtle">{m.sub}</small></span>
          </button>
        ))}
      </div>
      <button type="button" className="min-h-[44px] cursor-pointer self-start border-0 bg-transparent p-0 text-[15px]! leading-[inherit] font-semibold! [font-variant-numeric:inherit] text-acc" onClick={onAddCard}>+ Add a card</button>
    </div>
  );
}

// How added money is described in Transaction History. m is the chosen row.
export const addedFrom = (m) => (m.k === "upi" ? { party: "Your UPI app", method: "UPI" } : { party: m.name, method: m.k.startsWith("bank:") ? "Net banking" : "Card" });

// Stands in for the UPI app or the bank's page. A UPI PIN, password or card OTP is entered there, so AstroConnect has no box for it.
export function ApproveStep({ from, amount, onApprove, onCancel }) {
  const upi = from.k === "upi", bank = from.k.startsWith("bank:");
  return (
    <div className={COL}>
      <div className="flex flex-col items-center gap-[8px] px-0 py-[12px] text-center text-muted" role="status">
        <b className="text-[17px] text-ink">{upi ? "Approve in your UPI app" : "Confirm on your bank’s page"}</b>
        <span className="text-[28px] font-bold text-ink">{"₹" + amount.toLocaleString("en-IN")}</span>
        <span>{upi ? "Open your UPI app, choose your bank account and enter your UPI PIN there." : bank ? "Log in on your bank’s page and approve the payment there." : "Your bank sends an OTP to your phone. Enter it on your bank’s page to pay with " + from.name + "."}</span>
      </div>
      <p className={NOTE}>{"AstroConnect never asks for your " + (upi ? "UPI PIN" : bank ? "bank password or OTP" : "OTP or CVV") + ". This is a demo: no real money moves."}</p>
      <div className={ACTS}>
        <button type="button" className="btn-p" onClick={onApprove}>I’ve approved it</button>
        <button type="button" className="btn-g" onClick={onCancel}>Cancel payment</button>
      </div>
    </div>
  );
}

function CardForm({ onSaved, onCancel }) {
  const [f, setF] = useState({ number: "", name: "", exp: "" });
  const [err, setErr] = useState("");
  const set = (k, v) => { setF((o) => ({ ...o, [k]: v })); setErr(""); };
  const onExp = (v) => { const d = v.replace(/\D/g, "").slice(0, 4); set("exp", d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d); };
  const save = (e) => { e.preventDefault(); const r = addCard(f); if (r.err) setErr(r.err); else onSaved(r.card); };
  return (
    <form className={COL} onSubmit={save} noValidate>
      <p className={NOTE}>Try 4111 1111 1111 1111</p>
      <label className={FIELD}><span className={LABEL}>Card number</span><input className="inp" inputMode="numeric" autoComplete="off" autoFocus placeholder="1234 5678 9012 3456" value={f.number} onChange={(e) => set("number", e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 "))} /></label>
      <label className={FIELD}><span className={LABEL}>Name on card</span><input className="inp" autoComplete="off" maxLength={40} value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
      <label className={FIELD}><span className={LABEL}>Expiry (MM/YY)</span><input className="inp" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={f.exp} onChange={(e) => onExp(e.target.value)} /></label>
      <p className={NOTE}>We keep only the card type, last 4 digits, expiry and name. We never ask for the CVV here.</p>
      {err ? <p className="m-0 text-[14px] text-red" role="alert">{err}</p> : null}
      <div className={ACTS}><button type="submit" className="btn-p">Save card</button><button type="button" className="btn-g" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

// The Add a card window, opened from the Wallet page.
function AddCard() {
  const { closeTop } = useApp();
  const close = useRef(closeTop);
  close.current = closeTop;
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") close.current(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="fixed inset-0 z-75 flex items-center justify-center bg-[rgba(8,4,30,.75)] p-[16px]">
      <div className="card flex max-h-[calc(100dvh-32px)] w-[min(420px,100%)] flex-col gap-[16px] overflow-auto bg-(--surf)! bg-repeat! p-[24px] text-ink" role="dialog" aria-modal="true" aria-label="Add a card">
        <h2 className="m-0 font-heading text-[28px]/[normal] font-semibold [font-variant-numeric:lining-nums]">Add a card</h2>
        <CardForm onSaved={closeTop} onCancel={closeTop} />
      </div>
    </div>
  );
}

export default function TopUpModal() {
  const app = useApp();
  return app.modal === "card" ? <AddCard /> : null;
}
