import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../../context/AppContext";
import { addCard } from "../../data/cardStore";
import "./TopUpModal.css";

// Used by Add Money on the Wallet page, the only place to recharge the Wallet.
// Where the money comes from: UPI, a saved card or a bank (rows from rechargeMethods).
export function PayFrom({ list, value, onPick, onAddCard }) {
  return (
    <div className="tu-col">
      <span className="tu-lbl" id="tu-from">Pay with</span>
      <div className="tu-col" role="radiogroup" aria-labelledby="tu-from">
        {list.map((m) => (
          <button key={m.k} type="button" role="radio" aria-checked={value === m.k} className={"tu-pm" + (value === m.k ? " on" : "")} onClick={() => onPick(m.k)}>
            <i aria-hidden="true" /><span><b>{m.name}</b><small>{m.sub}</small></span>
          </button>
        ))}
      </div>
      <button type="button" className="tu-link" onClick={onAddCard}>+ Add a card</button>
    </div>
  );
}

// How added money is described in Transaction History. m is the chosen row.
export const addedFrom = (m) => (m.k === "upi" ? { party: "Your UPI app", method: "UPI" } : { party: m.name, method: m.k.startsWith("bank:") ? "Net banking" : "Card" });

// Stands in for the UPI app or the bank's page. A UPI PIN, password or card OTP is entered there, so AstroConnect has no box for it.
export function ApproveStep({ from, amount, onApprove, onCancel }) {
  const upi = from.k === "upi", bank = from.k.startsWith("bank:");
  return (
    <div className="tu-col">
      <div className="tu-wait" role="status">
        <b>{upi ? "Approve in your UPI app" : "Confirm on your bank’s page"}</b>
        <span className="tu-amt">{"₹" + amount.toLocaleString("en-IN")}</span>
        <span>{upi ? "Open your UPI app, choose your bank account and enter your UPI PIN there." : bank ? "Log in on your bank’s page and approve the payment there." : "Your bank sends an OTP to your phone. Enter it on your bank’s page to pay with " + from.name + "."}</span>
      </div>
      <p className="tu-note">{"AstroConnect never asks for your " + (upi ? "UPI PIN" : bank ? "bank password or OTP" : "OTP or CVV") + ". This is a demo: no real money moves."}</p>
      <div className="tu-acts">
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
    <form className="tu-col" onSubmit={save} noValidate>
      <p className="tu-note">Try 4111 1111 1111 1111</p>
      <label className="tu-fld"><span className="tu-lbl">Card number</span><input className="inp" inputMode="numeric" autoComplete="off" autoFocus placeholder="1234 5678 9012 3456" value={f.number} onChange={(e) => set("number", e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 "))} /></label>
      <label className="tu-fld"><span className="tu-lbl">Name on card</span><input className="inp" autoComplete="off" maxLength={40} value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
      <label className="tu-fld"><span className="tu-lbl">Expiry (MM/YY)</span><input className="inp" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={f.exp} onChange={(e) => onExp(e.target.value)} /></label>
      <p className="tu-note">We keep only the card type, last 4 digits, expiry and name. We never ask for the CVV here.</p>
      {err ? <p className="tu-err" role="alert">{err}</p> : null}
      <div className="tu-acts"><button type="submit" className="btn-p">Save card</button><button type="button" className="btn-g" onClick={onCancel}>Cancel</button></div>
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
    <div className="topup-modal">
      <div className="card top-up-modal-1" role="dialog" aria-modal="true" aria-label="Add a card">
        <h2 className="u-47">Add a card</h2>
        <CardForm onSaved={closeTop} onCancel={closeTop} />
      </div>
    </div>
  );
}

export default function TopUpModal() {
  const app = useApp();
  return app.modal === "card" ? <AddCard /> : null;
}
