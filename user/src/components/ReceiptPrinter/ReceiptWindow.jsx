import React, { Suspense, lazy, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { fromLog, SEED_TXNS, PARTY_LABEL, inr, fmt, fmtD } from "../../pages/Wallet/walletData";
import "./ReceiptPrinter.css";

// The printer needs the animation library, so both load only when a payment is made. If they cannot load, the plain receipt is shown.
const ReceiptPrinter = lazy(() => import("./ReceiptPrinter").catch(() => ({ default: ({ children }) => children(true) })));

// The paper. t: a Wallet record from fromLog. cut: torn at both ends.
function ReceiptPaper({ t, cut }) {
  const seed = [...t.ref].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7); // every reference gets its own bars
  const items = t.items || [{ n: t.purpose.replace(/^Offer · /, ""), q: 1, p: Math.abs(t.amt) }]; // older payments: only what was recorded
  return (
    <div className="rc-shadow">
      <div className={"rc" + (cut ? " cut" : "")} role="group" aria-label={"Receipt " + t.ref}>
        <p className="rc-name">AstroConnect</p>
        <p className="rc-mid">{t.title}</p>
        <hr />
        <p className="rc-line"><span>Ref</span><span>{t.ref}</span></p>
        <p className="rc-line"><span>{fmtD(t.ts)}</span><span>{fmt(t.ts).split(", ")[1]}</span></p>
        {t.party ? <p className="rc-line"><span>{PARTY_LABEL[t.kind] || "Astrologer"}</span><span>{t.party}</span></p> : null}
        <hr />
        {items.map((i, n) => <p key={n} className="rc-line"><span>{(i.q > 1 ? i.q + " × " : "") + i.n}</span><span>{inr(i.p * i.q)}</span></p>)}
        <hr />
        <p className="rc-line rc-total"><span>Total</span><span>{inr(Math.abs(t.amt))}</span></p>
        <p className="rc-line"><span>Paid with</span><span>{t.method}</span></p>
        {t.status === "Successful" ? null : <p className="rc-line"><span>Status</span><span>{t.status}</span></p>}
        <svg viewBox="0 0 220 34" preserveAspectRatio="none" className="rc-bars" aria-hidden="true">
          {Array.from({ length: 55 }, (_, i) => <rect key={i} x={i * 4} width={[1.3, 2.6, 1.3, 3.2, 0, 2][(i * 13 + seed + ((i * i) % 7)) % 6]} height={34} fill="#2a2926" />)}
        </svg>
        <p className="rc-mid">Thank you</p>
      </div>
    </div>
  );
}

// The receipt on top of the page: printed after a payment (fresh), or shown at once from Receipts and the Wallet.
function Window({ t, fresh, close }) {
  const box = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const from = useRef(pathname);
  const shut = useRef(close);
  shut.current = () => { if (box.current) box.current.close(); close(); }; // close() gives the focus back
  useEffect(() => { if (!box.current.open) box.current.showModal(); }, []);
  useEffect(() => { if (pathname !== from.current) shut.current(); }, [pathname]);
  useEffect(() => {
    // Escape closes only the receipt, not the payment window under it.
    const onKey = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); shut.current(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  const done = () => shut.current();
  const paper = (cut) => <ReceiptPaper t={t} cut={cut} />;
  return (
    <dialog ref={box} className="rw" aria-label="Payment receipt" onCancel={(e) => { e.preventDefault(); done(); }} onClick={(e) => { if (e.target === e.currentTarget) done(); }}>
      <div className="rw-in">
        <div className="rw-top">
          {fresh ? <p>Saved in Receipts <button type="button" className="rw-link" onClick={() => { done(); navigate("/wallet/receipts"); }}>View all</button></p> : <p>Receipt</p>}
          <button type="button" className="rw-x" aria-label="Close receipt" onClick={done}>✕</button>
        </div>
        {fresh ? <Suspense fallback={null}><ReceiptPrinter total={inr(Math.abs(t.amt))} onDone={done}>{paper}</ReceiptPrinter></Suspense> : paper(true)}
      </div>
    </dialog>
  );
}

export default function ReceiptWindow() {
  const { receipt, closeReceipt, walletLog } = useApp();
  const t = receipt ? fromLog(walletLog, Date.now()).concat(SEED_TXNS).find((x) => x.ref === receipt.ref) : null;
  return t ? <Window key={t.ref} t={t} fresh={receipt.fresh} close={closeReceipt} /> : null;
}
