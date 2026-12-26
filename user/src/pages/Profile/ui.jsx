import React from "react";

const PATHS = {
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  help: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 16.8v.01",
  lock: "M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 8 0v4",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  logout: "M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 8l4 4-4 4M20 12H9",
  chev: "M9 18l6-6-6-6",
  back: "M15 18l-6-6 6-6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  mail: "M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM3 7l9 6 9-6",
  key: "M15 7a4 4 0 1 1-3.9 4.9L3 20v-3l2-2v-2h2l2.1-2.1A4 4 0 0 1 15 7z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  device: "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
  tablet: "M6 3h12a1.5 1.5 0 0 1 1.5 1.5v15a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 6 3zM10.5 18h3",
  laptop: "M5 5h14a1 1 0 0 1 1 1v9H4V6a1 1 0 0 1 1-1zM2 18.5h20",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0",
  warn: "M12 3.5 2.5 20h19zM12 10v4.5M12 17.5v.01",
  camera: "M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  plus: "M12 5v14M5 12h14",
  pause: "M8 5v14M16 5v14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  bookmark: "M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z",
  plans: "M3 7h18v10H3zM3 11h18M7 15h3",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2 0-4-1-4-2.5S10 3 12 7c2-4 4-3.5 4-2s-2 2.5-4 2.5z",
  book: "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10",
  clock: "M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 7v5l3 2",
};
// Google's own logo colours; used instead of a line icon so Google is recognised at once.
export const GoogleLogo = ({ size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path fill="#4285F4" d="M22.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h5.9a5.05 5.05 0 0 1-2.19 3.31v2.75h3.54c2.07-1.91 3.25-4.72 3.25-8.09Z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.54-2.75c-.98.66-2.24 1.05-3.74 1.05-2.87 0-5.31-1.94-6.18-4.55H2.17v2.84A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.82 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.17a11 11 0 0 0 0 9.88l3.65-2.84Z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.17 7.06L5.82 9.9C6.69 7.3 9.13 5.38 12 5.38Z" />
  </svg>
);
export const Ic = ({ n, size = 20, w = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[n]} /></svg>
);
export const Badge = ({ tone = "nt", children }) => <span className={"pf-b pf-b-" + tone}>{children}</span>;
export const Group = ({ children }) => <div className="pf-grp">{children}</div>;
export const H = ({ children }) => <h2 className="pf-h">{children}</h2>;
export const Note = ({ tone = "i", children }) => <div className={"pf-note pf-note-" + tone}>{children}</div>;
export const Switch = ({ on, label, onClick, locked }) => (
  <button className={"pf-sw" + (on ? " on" : "") + (locked ? " locked" : "")} role="switch" aria-checked={on} aria-label={label} onClick={onClick}><span /></button>
);
// Row: icon | text (label + sub) | right slot, optionally a button
export function Row({ icon, tone, label, sub, right, onClick, chev, expanded, children, focus }) {
  const inner = (
    <>
      {icon ? <span className={"pf-ico" + (tone ? " " + tone : "")}>{icon === "google" ? <GoogleLogo /> : <Ic n={icon} />}</span> : null}
      <span className="pf-rt"><span className="pf-t">{label}</span>{sub ? <span className="pf-mut">{sub}</span> : null}</span>
      {right}
      {chev ? <span className={"pf-chev" + (expanded ? " open" : "")}><Ic n="chev" size={18} /></span> : null}
    </>
  );
  return onClick ? <button className="pf-row" data-focus={focus} onClick={onClick} aria-expanded={expanded}>{inner}</button> : <div className="pf-row" data-focus={focus}>{inner}{children}</div>;
}
export const Field = ({ id, label, children }) => (<div className="pf-fld"><label className="pf-lbl" htmlFor={id}>{label}</label>{children}</div>);
export function Sheet({ title, onClose, children, label, action }) {
  return (
    <div className="pf-ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pf-sheet" role="dialog" aria-modal="true" aria-label={label || title}>
        {action ? <div className="pf-shr"><div className="pf-t pf-sh">{title}</div>{action}</div> : <div className="pf-t pf-sh">{title}</div>}
        {children}
      </div>
    </div>
  );
}
export const Back = ({ title, onBack }) => (
  <div className="pf-top"><button className="pf-ib" aria-label="Back" onClick={onBack}><Ic n="back" /></button><h1>{title}</h1></div>
);
