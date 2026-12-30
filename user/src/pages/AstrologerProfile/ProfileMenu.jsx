import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useInstant } from "../Instant/InstantContext";
import { blockAstro } from "../../data/blockStore";
import { createTicket } from "../../data/supportStore";
import { WIN, WIN_ACTS, WIN_HEAD, WIN_TITLE, WIN_X } from "./ProfilePosts";

const FIELD = "w-full resize-y rounded-[10px] border border-solid border-[rgba(var(--ln),.4)] bg-transparent px-[12px] py-[11px] text-ink [font:inherit] placeholder:text-subtle placeholder:opacity-100";

const REASONS = ["Rude or abusive behaviour", "Wrong or misleading information", "Asked for payment outside the app", "Fake profile", "Other"];
const PATHS = {
  share: "M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 15V3M8 7l4-4 4 4",
  report: "M5 21V4M5 4h12l-2 4 2 4H5",
  block: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8",
};
const Ico = ({ n }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[n]} /></svg>;

// A small window over the page. Esc, ✕ and a click outside close it; Tab stays inside.
function Win({ title, onClose, children }) {
  const box = useRef(null);
  useEffect(() => { box.current.focus(); }, []);
  const key = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab") return;
    const all = [...box.current.querySelectorAll("button:not(:disabled),a[href],input,textarea")], first = all[0], last = all[all.length - 1];
    const at = document.activeElement;
    if (e.shiftKey && (at === first || at === box.current)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  };
  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[rgba(8,5,26,.6)] p-[16px]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={WIN} role="dialog" aria-modal="true" aria-labelledby="pm-title" tabIndex={-1} ref={box} onKeyDown={key}>
        <div className={WIN_HEAD}><h2 id="pm-title" className={WIN_TITLE}>{title}</h2><button type="button" className={WIN_X} aria-label="Close" onClick={onClose}>✕</button></div>
        {children}
      </div>
    </div>, document.body);
}

function Share({ id, name, toast, onClose }) {
  const field = useRef(null);
  const url = window.location.origin + import.meta.env.BASE_URL + "astro?id=" + id;
  const text = "See " + name + " on AstroConnect: " + url;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch (e) {
      field.current.focus(); field.current.select(); // older browsers, or a page without clipboard permission
      if (!document.execCommand("copy")) { toast("Copy did not work. The link is selected: copy it by hand."); return; }
    }
    toast("Link copied"); onClose();
  };
  const phone = !!navigator.share && window.matchMedia("(pointer:coarse)").matches;
  const more = () => navigator.share({ title: name, url }).then(onClose, () => {}); // closing the phone's list is not an error
  return (
    <Win title="Share profile" onClose={onClose}>
      <input ref={field} className={FIELD} aria-label="Profile link" readOnly value={url} onFocus={(e) => e.target.select()} />
      <div className={WIN_ACTS}>
        <button type="button" className="btn-p" onClick={copy}>Copy link</button>
        <a className="btn-g" href={"https://wa.me/?text=" + encodeURIComponent(text)} target="_blank" rel="noopener noreferrer" onClick={onClose}>WhatsApp</a>
        <a className="btn-g" href={"mailto:?subject=" + encodeURIComponent(name + " on AstroConnect") + "&body=" + encodeURIComponent(text)} onClick={onClose}>Email</a>
        {phone ? <button type="button" className="btn-g" onClick={more}>More</button> : null}
      </div>
    </Win>
  );
}

function Report({ name, onClose }) {
  const navigate = useNavigate();
  const [why, setWhy] = useState(""), [text, setText] = useState(""), [ticket, setTicket] = useState("");
  const other = why === "Other", ok = why && (!other || text.trim());
  const send = () => setTicket(createTicket({ cat: "Astrologer & Social Activities", subject: "Report: " + why, desc: text.trim() || why, relId: name }).id);
  if (ticket) {
    return (
      <Win title="Report sent" onClose={onClose}>
        <p>Our support team will check it. Ticket {ticket}.</p>
        <div className={WIN_ACTS}><button type="button" className="btn-p" onClick={() => navigate("/help/" + ticket)}>View ticket</button><button type="button" className="btn-g" onClick={onClose}>Done</button></div>
      </Win>
    );
  }
  return (
    <Win title={"Report " + name} onClose={onClose}>
      <p>The astrologer is not told who reported.</p>
      <div role="radiogroup" aria-label="Reason">
        {REASONS.map((r) => <label className="flex min-h-[42px] cursor-pointer items-center gap-[12px]" key={r}><input className="m-0 h-[20px] w-[20px] flex-none accent-[#5a3cc0]" type="radio" name="pm-why" checked={why === r} onChange={() => setWhy(r)} />{r}</label>)}
      </div>
      <textarea className={FIELD} rows={3} maxLength={500} aria-label="Details" placeholder={other ? "Tell us what happened" : "Details (optional)"} value={text} onChange={(e) => setText(e.target.value)} />
      <div className={WIN_ACTS}><button type="button" className="btn-p" disabled={!ok} onClick={send}>Send report</button><button type="button" className="btn-g" onClick={onClose}>Cancel</button></div>
    </Win>
  );
}

// ⋮ on an astrologer's profile: Share, Report (D-52) and Block (D-53).
export default function ProfileMenu({ id, name }) {
  const app = useApp();
  const inst = useInstant();
  const [open, setOpen] = useState(false), [win, setWin] = useState("");
  const wrap = useRef(null), dots = useRef(null);
  const close = () => { setWin(""); if (dots.current) dots.current.focus(); };
  useEffect(() => {
    if (!open) return undefined;
    wrap.current.querySelector("[role=menuitem]").focus();
    const out = (e) => { if (!wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [open]);
  const keys = (e) => {
    if (!open) return;
    if (e.key === "Escape") { setOpen(false); dots.current.focus(); }
    if (e.key === "Tab") setOpen(false);
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const all = [...wrap.current.querySelectorAll("[role=menuitem]")];
    all[(all.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus();
  };
  const block = () => {
    if (inst.wait && inst.wait.astroId === id) inst.leaveWait(); // nothing is paid while waiting
    app.exSetFollow(id, false);
    blockAstro(id, name);
    app.homeToast(name + " blocked");
  };
  return (
    <div className="relative" ref={wrap} onKeyDown={keys}>
      <button type="button" ref={dots} className="grid h-[44px] w-[44px] place-items-center rounded-[50%] border border-solid border-[rgba(var(--ln),.4)] bg-transparent p-0 text-ink [&:hover]:bg-[rgba(var(--gl),.15)]" aria-label="More actions" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>
      </button>
      {open ? (
        <div className="absolute top-[50px] right-0 z-[30] w-[220px] rounded-[14px] border border-[rgba(var(--ln),.35)] bg-(--surf) p-[6px] shadow-[0_16px_40px_rgba(0,0,0,.35)]" role="menu" aria-label="More actions">
          {[["share", "Share profile"], ["report", "Report astrologer"], ["block", "Block astrologer"]].map(([k, label]) => (
            <button type="button" role="menuitem" tabIndex={-1} key={k} className={"flex min-h-[44px] w-full items-center gap-[12px] rounded-[10px] border-0 bg-transparent px-[12px] py-0 text-left font-text text-[15px]/[normal] font-medium normal-nums focus-visible:bg-[rgba(var(--gl),.15)] [&:hover]:bg-[rgba(var(--gl),.15)] " + (k === "block" ? "text-[#ff9d9d] light:text-red" : "text-ink")} onClick={() => { setOpen(false); setWin(k); }}><Ico n={k} />{label}</button>
          ))}
        </div>
      ) : null}
      {win === "share" ? <Share id={id} name={name} toast={app.homeToast} onClose={close} /> : null}
      {win === "report" ? <Report name={name} onClose={close} /> : null}
      {win === "block" ? (
        <Win title={"Block " + name + "?"} onClose={close}>
          <p>You will not see this astrologer in lists or new bookings, and you will stop following them. You can unblock in Profile → Privacy.</p>
          <p className="rounded-[10px] bg-[rgba(var(--gd),.14)] px-[12px] py-[10px] text-ink!">{(app.isSub ? "You have an active plan. " : "") + "Plans, appointments and questions you already paid for continue until they end. There is no automatic refund."}</p>
          <div className={WIN_ACTS}><button type="button" className="btn-p bg-[#b3261e] bg-none text-white" onClick={block}>Block</button><button type="button" className="btn-g" onClick={close}>Cancel</button></div>
        </Win>
      ) : null}
    </div>
  );
}
