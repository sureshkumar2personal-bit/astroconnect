import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import BackButton from "../../components/BackButton/BackButton";
import { ICON, SERVICES, SEED_TXNS, fromLog, isReceipt, inr, fmtD, fmt } from "../Wallet/walletData";
import "./Receipts.css";

const Svg = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const count = (n) => (n === 0 ? "No receipts" : n === 1 ? "1 receipt" : n + " receipts");

// Every payment's receipt in one place: choose a service, then a receipt. The records are the Wallet's own, so the amounts always match.
export default function Receipts() {
  const { svc } = useParams();
  const { walletLog, openReceipt } = useApp();
  const all = fromLog(walletLog, Date.now()).concat(SEED_TXNS).filter(isReceipt).sort((a, b) => b.ts - a.ts);
  const cur = SERVICES.find((s) => s.k === svc);
  if (svc && !cur) return <Navigate to="/wallet/receipts" replace />;
  const list = cur ? all.filter((t) => t.svc === cur.k) : [];
  return (
    <div className="receipts-page page">
      <BackButton fallback={cur ? "/wallet/receipts" : "/wallet"} />
      <header className="rcp-head"><h1>{cur ? cur.name : "Receipts"}</h1><p>{cur ? count(list.length) : "Choose a service to see its receipts."}</p></header>
      {cur ? null : (
        <ul className="rcp-grid">
          {SERVICES.map((s) => (
            <li key={s.k}><Link className="rcp-card" to={"/wallet/receipts/" + s.k}><span className="rcp-ico"><Svg d={ICON[s.icon || s.k]} /></span><span className="rcp-txt"><b>{s.name}</b><small>{count(all.filter((t) => t.svc === s.k).length)}</small></span></Link></li>
          ))}
        </ul>
      )}
      {cur && list.length ? (
        <ul className="rcp-grid">
          {list.map((t) => (
            <li key={t.ref}><button type="button" className="rcp-card" onClick={() => openReceipt(t.ref)}>
              <span className="rcp-txt"><b>{t.party || t.title}</b><small>{t.purpose}</small><small>{fmtD(t.ts) + ", " + fmt(t.ts).split(", ")[1]}</small></span>
              <span className="rcp-amt">{inr(Math.abs(t.amt))}{t.status === "Successful" ? null : <small>{t.status}</small>}</span>
            </button></li>
          ))}
        </ul>
      ) : null}
      {cur && !list.length ? <p className="rcp-none">Receipts appear here after you pay for this service.</p> : null}
    </div>
  );
}
