import React from "react";

// Tailwind classes shared by the Profile screens
const GLASS = "bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))]";
export const PHOTO = "block size-full object-cover";
export const AVATAR = "flex flex-none items-center justify-center overflow-hidden rounded-[999px] bg-[#5a3cc0] font-heading font-bold text-white ";
export const ROW_TEXT = "flex min-w-0 flex-1 flex-col gap-[1px]";
export const TEXT = "text-[16px] font-semibold text-ink";
export const MUTED = "text-[14px]/[1.4] text-muted";
export const ERROR = "text-[14px] text-red";
export const GROUP = "overflow-hidden rounded-[20px] border [&>*+*]:border-t [&>*+*]:border-t-[rgba(var(--ln),.18)] " + GLASS + " ";
export const ROW = "flex min-h-[48px] w-full items-center gap-[14px] border-0! bg-transparent px-[16px] py-[10px] text-left text-ink to-560:flex-wrap";
export const PAD = "flex px-[18px] py-[16px] ";
export const FIELD = "flex flex-col gap-[6px]";
export const LABEL = "text-[14px] font-semibold text-muted";
export const INPUT = "rounded-[14px] border border-[rgba(var(--ln),.35)] bg-[color-mix(in_srgb,rgb(var(--bg0))_60%,var(--glass-base))] px-[16px] py-0 text-[16px] leading-[inherit] text-ink [font-family:inherit] [font-variant-numeric:inherit] [font-weight:inherit] placeholder:text-subtle placeholder:opacity-100 focus-visible:[outline:2px_solid_var(--acc2)] focus-visible:outline-offset-[2px]";
// Every button on these screens takes the text size around it
const BUTTON = "cursor-pointer [font:inherit] disabled:cursor-not-allowed disabled:opacity-50 ";
export const BTNS = "flex flex-wrap items-center gap-[10px]";
const PILL = BUTTON + "inline-flex min-h-[44px] flex-none items-center justify-center gap-[8px] rounded-[999px] border px-[20px] py-0 ";
export const BTN = PILL + "border-transparent bg-[#5a3cc0] text-white [&:hover]:[filter:brightness(1.1)]";
export const BTN2 = PILL + "border-[rgba(var(--ln),.4)] text-em [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))] " + GLASS;
export const BTN3 = PILL + "border-[rgba(240,120,120,.5)] bg-[rgba(240,120,120,.14)] text-red [&:hover]:bg-[rgba(240,120,120,.24)]";
export const LINK = BUTTON + "border-0 bg-transparent py-0 underline underline-offset-[3px]";
export const ICON_BTN = BUTTON + "flex size-[44px] flex-none items-center justify-center rounded-[999px] border border-[rgba(var(--ln),.35)] text-ink " + GLASS;
export const segButton = (on) => BUTTON + "min-h-[40px] rounded-[9px] border-0 px-[22px] py-0 text-[14px]! font-semibold! " + (on ? "bg-[#5a3cc0] text-white" : "bg-transparent text-muted");
export const CHECK_ROW = "flex cursor-pointer items-center gap-[12px] px-[18px] py-[14px] [&_input]:size-[22px] [&_input]:flex-none [&_input]:accent-[#5a3cc0]";
export const ICON = "flex flex-none items-center justify-center ";
export const ICON_ROW = "size-[32px] rounded-[10px] ";
export const ICON_PLAIN = "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-acc";
const ICON_RED = "bg-[rgba(240,120,120,.16)] text-red";
export const NOTE = "rounded-[14px] px-[16px] py-[12px] text-[14px]/[1.45] ";
export const NOTE_TONE = {
  i: "bg-[rgba(var(--gl),.12)] text-muted",
  w: "bg-[rgba(var(--gd),.16)] text-gold",
  e: "bg-[rgba(240,120,120,.14)] text-red",
};
const BADGE = "ml-[6px] inline-flex flex-none items-center rounded-[999px] px-[10px] py-[2px] text-[12px] font-semibold whitespace-nowrap ";
const BADGE_TONE = {
  nt: "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-muted",
  ok: "bg-[rgba(var(--gn),.2)] text-green",
  bd: "bg-[rgba(240,120,120,.18)] text-red",
};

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
export const Badge = ({ tone = "nt", children }) => <span className={BADGE + BADGE_TONE[tone]}>{children}</span>;
export const Group = ({ children }) => <div className={GROUP + "border-[rgba(var(--ln),.25)]"}>{children}</div>;
export const H = ({ children }) => <h2 className="m-0 font-heading text-[22px] font-bold">{children}</h2>;
export const Note = ({ tone = "i", children }) => <div className={NOTE + NOTE_TONE[tone]}>{children}</div>;
export const Switch = ({ on, label, onClick, locked }) => (
  <button className={"relative h-[30px] w-[50px] flex-none rounded-[999px] border p-0 [font:inherit] [transition:background-color_.15s] " + (on ? "border-acc2 bg-[#5a3cc0]" : "border-[rgba(var(--ln),.4)] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))]") + (locked ? " cursor-not-allowed opacity-70" : " cursor-pointer")} role="switch" aria-checked={on} aria-label={label} onClick={onClick}><span className={"absolute top-[3px] left-[3px] size-[22px] rounded-[50%] bg-white shadow-[0_1px_3px_rgba(0,0,0,.35)] [transition:transform_.15s]" + (on ? " [transform:translateX(20px)]" : "")} /></button>
);
// Row: icon | text (label + sub) | right slot, optionally a button
export function Row({ icon, tone, label, sub, right, onClick, chev, expanded, children, focus }) {
  const inner = (
    <>
      {icon ? <span className={ICON + ICON_ROW + (tone === "d" ? ICON_RED : ICON_PLAIN)}>{icon === "google" ? <GoogleLogo /> : <Ic n={icon} />}</span> : null}
      <span className={ROW_TEXT}><span className={TEXT}>{label}</span>{sub ? <span className={MUTED}>{sub}</span> : null}</span>
      {right}
      {chev ? <span className={"flex text-muted [transition:transform_.15s]" + (expanded ? " [transform:rotate(90deg)]" : "")}><Ic n="chev" size={18} /></span> : null}
    </>
  );
  return onClick ? <button className={ROW + " cursor-pointer [font:inherit] [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))]"} data-focus={focus} onClick={onClick} aria-expanded={expanded}>{inner}</button> : <div className={ROW} data-focus={focus}>{inner}{children}</div>;
}
export const Field = ({ id, label, children }) => (<div className={FIELD}><label className={LABEL} htmlFor={id}>{label}</label>{children}</div>);
export function Sheet({ title, onClose, children, label, action }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(10,6,30,.6)] p-[16px]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex max-h-[92vh] w-full max-w-[440px] flex-col gap-[14px] overflow-auto rounded-[20px] border border-[rgba(var(--ln),.3)] bg-(--surf) p-[22px] text-ink shadow-[0_24px_60px_rgba(8,4,30,.5)]" role="dialog" aria-modal="true" aria-label={label || title}>
        {action ? <div className="flex items-center justify-between gap-[12px]"><div className="font-heading text-[24px] font-bold text-ink">{title}</div>{action}</div> : <div className="font-heading text-[24px] font-bold text-ink">{title}</div>}
        {children}
      </div>
    </div>
  );
}
export const Back = ({ title, onBack }) => (
  <div className="flex items-center gap-[12px]"><button className={ICON_BTN} aria-label="Back" onClick={onBack}><Ic n="back" /></button><h1 className="m-0 font-heading text-[30px]/[1.1] font-bold to-560:text-[24px]/[1.1]">{title}</h1></div>
);
