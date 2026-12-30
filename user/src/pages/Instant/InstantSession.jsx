import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import WalletPay from "../../components/WalletPay/WalletPay";
import { PKGS } from "../../data/mockData";
import { inr, showDate, showTime } from "./instantUtils";
import { ERROR, OPTIONS, option, SCRIM, MODAL, MODAL_BUTTONS } from "./InstantContext";

const P = {
  mic: <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4" /></>,
  micoff: <path d="m2 2 20 20M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.6M17 16.9A7 7 0 0 1 5 11v-1M19 10v1a7 7 0 0 1-.1 1.2M12 18v4" />,
  vol: <><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></>,
  voloff: <path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  end: <><path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L9 10.8" /><path d="M22 2 2 22" /></>,
  expand: <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />,
  shrink: <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />,
  minus: <path d="M5 12h14" />,
  down: <path d="m6 9 6 6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  clip: <path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />,
  send: <><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></>,
  more: <><circle cx="5" cy="12" r="1.3" /><circle cx="12" cy="12" r="1.3" /><circle cx="19" cy="12" r="1.3" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  file: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6" /></>,
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.7A8.4 8.4 0 1 1 21 11.5z" />,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />,
};
const Ic = ({ n, s = 18 }) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>);
const mmss = (t) => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };

const hhmm = (t) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
import { totalErr, sumBytes } from "../../data/uploadLimits";
const sizeTxt = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");

// Tailwind classes for the call and chat window
const PANEL = "fixed z-[55] border border-[rgba(var(--ln),.35)] bg-(--surf) text-ink ";
const FLOAT = PANEL + "right-[18px] bottom-[18px] flex w-[min(380px,calc(100vw-24px))] flex-col rounded-[20px] shadow-[0_18px_50px_rgba(0,0,0,.45)] ";
const NAME = "flex min-w-0 flex-1 flex-col [&>span]:flex [&>span]:items-center [&>span]:gap-[6px] [&>span]:text-[13px] [&>span]:text-muted";
const LIVE_DOT = "size-[8px] rounded-[50%] bg-[#2ec27e] shadow-[0_0_0_3px_rgba(46,194,126,.25)]";
const ROUND = "inline-flex items-center justify-center rounded-[50%] border-0 ";
const ICON_BTN = ROUND + "size-[34px] bg-transparent text-muted [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))] [&:hover]:text-ink";
const BIG_BTN = ROUND + "size-[40px] to-760:row-[3] to-760:size-[48px] to-760:justify-self-center ";
const CALL_BTN = "flex flex-col items-center gap-[5px] border-0 bg-transparent text-[12.5px] text-muted [&>span]:flex [&>span]:size-[44px] [&>span]:items-center [&>span]:justify-center [&>span]:rounded-[50%] ";
// Button colours: plain, switched off, speaker on, extend, end
const TONE = { plain: "bg-[color-mix(in_srgb,rgb(var(--gl))_20%,var(--glass-base))] text-ink", off: "bg-white text-[#26175c]", on: "bg-(--cta2) text-[#26175c]", extend: "bg-[#2aa6a0] text-white", end: "bg-[#d6453d] text-white" };
const TEXT_BTN = "inline-flex min-h-[38px] items-center gap-[6px] rounded-[10px] border-0 px-[14px] py-0 text-[14px] font-semibold to-760:row-[3] to-760:justify-center ";
const BAR = "overflow-hidden bg-[color-mix(in_srgb,rgb(var(--ln))_25%,var(--glass-base))] ";
const BAR_FILL = "block h-full bg-green [transition:width_1s_linear]";
const MESSAGE = "flex max-w-[82%] flex-col gap-[3px] [&_small]:text-[11px] [&_small]:text-subtle ";
const BUBBLE = "m-0 border px-[14px] py-[10px] text-[14.5px]/[1.4] [overflow-wrap:anywhere] ";
const BUBBLE_THEM = "rounded-[6px_16px_16px_16px] border-[rgba(var(--ln),.2)] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] ", BUBBLE_ME = "rounded-[16px_6px_16px_16px] border-transparent bg-[#5a3cc0] text-white";
const POP = "absolute z-[5] flex flex-col rounded-[14px] border border-[rgba(var(--ln),.35)] bg-(--surf) p-[6px] shadow-[0_12px_30px_rgba(0,0,0,.4)] ";
const POP_BTN = "flex items-center gap-[10px] rounded-[10px] border-0 bg-transparent px-[10px] py-[9px] text-left text-ink [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))] [&>span]:flex [&>span]:flex-col [&_small]:text-[12px] [&_small]:text-subtle";
const CHIP_BTN = "inline-flex min-h-[36px] items-center gap-[6px] rounded-[10px] border border-[rgba(var(--ln),.3)] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] px-[14px] py-0 text-[13.5px] font-semibold text-ink";
const SECTION = "border-t border-t-[rgba(var(--ln),.18)] px-[16px] py-[8px]";
const SECTION_HEAD = "flex w-full items-center gap-[8px] border-0 bg-transparent px-0 py-[6px] text-left text-ink [&>b]:flex-1 [&>b]:text-[14.5px] [&>small]:text-subtle";
const TEXT = "mx-0 mt-[2px] mb-[6px] text-[13.5px] text-muted";
const DETAILS = "m-0 [display:grid] [&>div]:flex [&>div]:justify-between [&>div]:gap-[10px] [&>div]:px-0 [&>div]:py-[6px] [&>div]:text-[13.5px] [&_dt]:text-muted [&_dd]:m-0 [&_dd]:text-right [&_dd]:font-semibold [&_dd]:[overflow-wrap:anywhere]";
const TIME = "flex flex-col items-end text-[12px] text-muted to-760:row-[2] to-760:items-start [&>b]:text-[17px] [&>b]:text-ink ";
// On phones the expanded header is a grid: name with the two window buttons, then the times, then the action buttons
const WINDOW_BTN = ICON_BTN + " to-760:col-[4] to-760:row-[1] ";

// Live Instant Call or Chat: a floating panel (compact, minimised or expanded). Calls have mute, speaker, extend and end; chats have messages, attachments, extend and end.
// With an `apt` prop it shows a booked appointment call instead: voice only, a fixed length, no extending and no charges.
function InstantSession({ apt }) {
  const app = useApp();
  const navigate = useNavigate();
  const si = apt ? apt.si : app.sesInfo;
  const live = !!si && si.status === "live";
  const isChat = !!si && si.kind === "Chat";
  const word = isChat ? "chat" : "call";
  const [mode, setMode] = useState("compact");
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [ext, setExt] = useState(false);
  const extended = useRef(false); // one Extend window extends once, also on a double tap
  useEffect(() => { if (ext) extended.current = false; }, [ext]);
  const [extMins, setExtMins] = useState(5);
  const [endAsk, setEndAsk] = useState(false);
  const [menu, setMenu] = useState(false);
  const [draft, setDraft] = useState("");
  const [attErr, setAttErr] = useState("");
  const [open, setOpen] = useState({ booking: true, birth: true, about: false });
  const [, tick] = useState(0);
  const was = useRef(false);
  const msgBox = useRef(null);
  const imgIn = useRef(null);
  const pdfIn = useRef(null);
  useEffect(() => {
    if (!live) return undefined;
    const t = setInterval(() => { tick((n) => n + 1); if (!apt) app.tickNow(); }, 1000);
    return () => clearInterval(t);
  }, [live]);
  // When a session ends (by the user or because the package ran out), show the ended page with the rating prompt.
  useEffect(() => {
    if (apt) return;
    if (live) { was.current = true; return; }
    if (was.current && si && si.status === "ended") { was.current = false; setEndAsk(false); setExt(false); setMenu(false); navigate("/session"); }
  }, [live, si && si.status]);
  useEffect(() => { if (live) { setMode("compact"); setMuted(false); setSpeaker(true); setMenu(false); setDraft(""); } }, [live && si.startedAt]);
  const nMsgs = si ? si.msgs.length : 0;
  useEffect(() => { if (msgBox.current) msgBox.current.scrollTop = msgBox.current.scrollHeight; }, [nMsgs, mode, live]);
  if (!live) return null;
  const a = app.exCards.find((x) => x.id === si.astro);
  const total = si.mins * 60;
  // Recomputed from the end time on every one-second tick (the shared state only changes when something happens).
  const rem = si.fixed != null ? si.fixed : si.disc ? si.remSec : Math.max(0, Math.floor((si.endsAt - Date.now() - si.skew) / 1000));
  const elapsed = Math.max(0, total - rem);
  const pct = Math.max(0, Math.min(100, (rem / total) * 100));
  const info = si.info || {};
  const f = info.file;
  const toggle = (k) => setOpen({ ...open, [k]: !open[k] });
  const doEnd = () => { setEndAsk(false); if (apt) apt.onEnd(); else app.endNow("user")(); };
  const opts = PKGS[si.kind].filter((p) => [5, 10, 15].indexOf(p.mins) > -1);
  const pk = opts.find((p) => p.mins === extMins) || opts[0];
  const status = si.disc ? "Reconnecting…" : si.waiting ? "Waiting for the consultation to start" : isChat ? "Active chat, " + mmss(elapsed) : "On call, " + mmss(elapsed);
  const last = si.msgs[si.msgs.length - 1];
  const typing = isChat && last && last.me && Date.now() - last.at < 1700;
  const send = () => { const t = draft.trim(); if (!t) return; app.instantChatSend(t); setDraft(""); };
  const onAttach = (kind) => (ev) => {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    const okType = kind === "pdf" ? file.type === "application/pdf" : /^image\/(png|jpeg|webp)$/.test(file.type);
    if (!okType) { setAttErr(kind === "pdf" ? "Choose a PDF file." : "Choose a PNG, JPG or WEBP image."); return; }
    const tErr = totalErr(sumBytes(si.msgs.map((m) => m.att)), file); if (tErr) { setAttErr(tErr); return; }
    setAttErr(""); setMenu(false);
    app.instantChatSend("", { name: file.name, kind, size: sizeTxt(file.size) });
  };

  const callBtns = (
    <div className="[display:grid] grid-cols-4 gap-[6px]">
      <button className={CALL_BTN} aria-pressed={muted} onClick={() => setMuted(!muted)}><span className={muted ? TONE.off : TONE.plain}><Ic n={muted ? "micoff" : "mic"} /></span>{muted ? "Unmute" : "Mute"}</button>
      <button className={CALL_BTN} aria-pressed={speaker} onClick={() => setSpeaker(!speaker)}><span className={speaker ? TONE.on : TONE.off}><Ic n={speaker ? "vol" : "voloff"} /></span>Speaker</button>
      {apt ? null : <button className={CALL_BTN} onClick={() => setExt(true)}><span className={TONE.extend}><Ic n="plus" /></span>Extend</button>}
      <button className={CALL_BTN} onClick={() => setEndAsk(true)}><span className={TONE.end}><Ic n="end" /></span>End</button>
    </div>
  );
  const msgList = (
    <div className={"flex min-h-0 flex-1 flex-col gap-[10px] overflow-y-auto " + (mode === "expanded" ? "px-[20px] py-[16px]" : "px-[14px] py-[12px]")} ref={msgBox} role="log" aria-live="polite" aria-label="Chat messages">
      {si.msgs.map((m, i) => (
        m.sys ? (<div key={i} className="text-center"><span className="inline-block rounded-[999px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] px-[12px] py-[4px] text-[12px] text-muted">{m.t}</span></div>) : (
          <div key={i} className={MESSAGE + (m.me ? "items-end self-end" : "self-start")}>
            {m.att ? <div className="flex items-center gap-[10px] rounded-[12px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] px-[12px] py-[10px] [&>span]:flex [&>span]:min-w-0 [&>span]:flex-col [&_b]:text-[13.5px] [&_b]:[overflow-wrap:anywhere]"><Ic n={m.att.kind === "pdf" ? "file" : "image"} s={18} /><span><b>{m.att.name}</b><small>{(m.att.kind === "pdf" ? "PDF" : "Image") + ", " + m.att.size}</small></span></div> : null}
            {m.t ? <p className={BUBBLE + (m.me ? BUBBLE_ME : BUBBLE_THEM)}>{m.t}</p> : null}
            <small>{hhmm(m.at)}</small>
          </div>
        )
      ))}
      {typing ? <div className={MESSAGE + "self-start"}><p className={BUBBLE + BUBBLE_THEM + "tracking-[3px] text-muted"} aria-label="Typing">• • •</p></div> : null}
    </div>
  );
  const composer = (big) => (
    <div className="flex flex-col gap-[8px] border-t border-t-[rgba(var(--ln),.2)] px-[12px] pt-[10px] pb-[12px]">
      <input ref={imgIn} type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" onChange={onAttach("img")} tabIndex={-1} aria-hidden="true" />
      <input ref={pdfIn} type="file" className="sr-only" accept="application/pdf" onChange={onAttach("pdf")} tabIndex={-1} aria-hidden="true" />
      {attErr ? <p className={ERROR}>{attErr}</p> : null}
      {big ? (
        <div className="flex flex-wrap gap-[8px]"><button className={CHIP_BTN} onClick={() => imgIn.current && imgIn.current.click()}><Ic n="image" s={16} />Attach image</button><button className={CHIP_BTN} onClick={() => pdfIn.current && pdfIn.current.click()}><Ic n="file" s={16} />Attach PDF</button></div>
      ) : null}
      <div className="flex items-center gap-[8px]">
        {!big ? (
          <div className="relative">
            <button className={ICON_BTN} aria-label="Attach" aria-expanded={menu === "att"} onClick={() => setMenu(menu === "att" ? false : "att")}><Ic n="clip" /></button>
            {menu === "att" ? (
              <div className={POP + "bottom-[calc(100%+8px)] left-0 min-w-[220px]"} role="menu">
                <button role="menuitem" className={POP_BTN} onClick={() => imgIn.current && imgIn.current.click()}><Ic n="image" s={16} /><span><b>Image</b><small>Photo of a chart or document</small></span></button>
                <button role="menuitem" className={POP_BTN} onClick={() => pdfIn.current && pdfIn.current.click()}><Ic n="file" s={16} /><span><b>PDF</b><small>Horoscope or report</small></span></button>
              </div>
            ) : null}
          </div>
        ) : null}
        <input className="min-h-[42px] min-w-0 flex-1 rounded-[12px] border border-[rgba(var(--ln),.3)] bg-[color-mix(in_srgb,rgb(var(--bg0))_60%,var(--glass-base))] px-[14px] py-0 text-[15px] leading-[inherit] text-ink [font-family:inherit] [font-variant-numeric:inherit] [font-weight:inherit]" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); } }} placeholder="Write a message" aria-label="Write a message" />
        <button className="flex size-[42px] items-center justify-center rounded-[12px] border-0 bg-[#2aa6a0] text-white disabled:cursor-not-allowed disabled:opacity-45" onClick={send} aria-label="Send message" disabled={!draft.trim()}><Ic n="send" s={18} /></button>
      </div>
    </div>
  );
  const side = (
    <aside className={"flex flex-col overflow-y-auto border-r border-r-[rgba(var(--ln),.2)] " + (isChat ? "to-760:hidden" : "to-760:order-2 to-760:overflow-visible to-760:border-r-0")}>
      <div className="flex items-center gap-[12px] p-[16px] [&>div]:flex [&>div]:flex-col [&>div]:gap-[2px] [&_span]:text-[13px] [&_span]:text-muted [&_em]:inline-flex [&_em]:w-max [&_em]:items-center [&_em]:gap-[5px] [&_em]:rounded-[999px] [&_em]:bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] [&_em]:px-[10px] [&_em]:py-[2px] [&_em]:text-[12px] [&_em]:text-em [&_em]:not-italic to-760:hidden"><AstroAvatar id={si.astro} size={52} name={si.name} /><div><b>{si.name}</b><span>{a ? a.specLabel : ""}</span><em><Ic n={isChat ? "chat" : "phone"} s={13} />{apt ? "Appointment voice call" : "Instant " + si.kind}</em></div></div>
      <div className={SECTION}>
        <button className={SECTION_HEAD} aria-expanded={open.booking} onClick={() => toggle("booking")}><b>Booking details</b><Ic n={open.booking ? "down" : "right"} s={16} /></button>
        {open.booking ? (
          <dl className={DETAILS}>
            <div><dt>Service</dt><dd>{apt ? "Appointment · voice call" : "Instant " + si.kind}</dd></div>
            {apt ? <div><dt>Appointment ID</dt><dd>{apt.id}</dd></div> : <div><dt>Amount paid</dt><dd>{inr(si.paid)}</dd></div>}
            <div><dt>{apt ? "Appointment length" : "Prepaid duration"}</dt><dd>{si.mins + " min"}</dd></div>
            <div><dt>{apt ? "Scheduled start" : "Session started"}</dt><dd>{hhmm(apt ? apt.start : si.startedAt)}</dd></div>
            <div><dt>Remaining</dt><dd>{mmss(rem)}</dd></div>
          </dl>
        ) : null}
      </div>
      <div className={SECTION}>
        <div className={SECTION_HEAD + " cursor-default"}><b>Horoscope files</b><small>{f ? "1 file" : "None"}</small></div>
        <p className={TEXT}>{f ? f.name : "You didn’t upload a horoscope." + (isChat ? " You can attach one in the chat." : "")}</p>
      </div>
      <div className={SECTION}>
        <button className={SECTION_HEAD} aria-expanded={open.birth} onClick={() => toggle("birth")}><b>Birth details</b><small>Shared</small><Ic n={open.birth ? "down" : "right"} s={16} /></button>
        {open.birth ? (
          <dl className={DETAILS}>
            <div><dt>Full name</dt><dd>{info.name || "—"}</dd></div>
            <div><dt>Date of birth</dt><dd>{showDate(info.dob)}</dd></div>
            <div><dt>Birth time</dt><dd>{showTime(info.tob)}</dd></div>
            <div><dt>Birth place</dt><dd>{info.pob || "Not provided"}</dd></div>
          </dl>
        ) : null}
      </div>
      <div className={SECTION}>
        <button className={SECTION_HEAD} aria-expanded={open.about} onClick={() => toggle("about")}><b>About the astrologer</b><Ic n={open.about ? "down" : "right"} s={16} /></button>
        {open.about && a ? <p className={TEXT}>{a.name + " · " + a.yearsN + " yrs experience · " + a.langList.join(", ")}</p> : null}
      </div>
    </aside>
  );

  return (
    <>
      {mode === "min" ? (
        <button className={PANEL + "right-[18px] bottom-[18px] flex items-center gap-[10px] rounded-[999px] py-[8px] pr-[14px] pl-[8px] shadow-[0_10px_30px_rgba(0,0,0,.4)] [&_span]:flex [&_span]:flex-col [&_span]:text-left [&_small]:text-muted"} onClick={() => setMode("compact")} aria-label={"Open the " + word + " panel"}>
          <AstroAvatar id={si.astro} size={32} name={si.name} /><span><b>{si.name}</b><small>{si.disc ? "Reconnecting…" : si.waiting ? "Waiting to start · " + mmss(rem) : (isChat ? "Chat · " : "On call · ") + mmss(rem) + " left"}</small></span><Ic n="expand" s={16} />
        </button>
      ) : null}

      {mode === "compact" && !isChat ? (
        <section className={FLOAT + "box-border gap-[10px] px-[16px] pt-[14px] pb-[16px] to-480:right-[12px] to-480:bottom-[12px] to-480:left-[12px] to-480:w-auto"} role="region" aria-label={"Call with " + si.name}>
          <div className="flex items-center gap-[10px]">
            <AstroAvatar id={si.astro} size={44} name={si.name} />
            <div className={NAME}><b>{si.name}</b><span><i className={LIVE_DOT} />{status}</span></div>
            <button className={ICON_BTN} onClick={() => setMode("expanded")} aria-label="Expand call"><Ic n="expand" s={16} /></button>
            <button className={ICON_BTN} onClick={() => setMode("min")} aria-label="Minimise call"><Ic n="minus" s={16} /></button>
          </div>
          <div className="flex justify-between text-[13.5px] text-muted [&>b]:text-ink"><span>{apt ? "Appointment · " + si.mins + " min" : "Prepaid " + si.mins + " min, " + inr(si.paid)}</span><b role="timer">{mmss(rem) + " left"}</b></div>
          <div className={BAR + "h-[5px] rounded-[999px]"} aria-hidden="true"><i className={BAR_FILL} style={{ width: pct + "%" }} /></div>
          {callBtns}
        </section>
      ) : null}

      {mode === "compact" && isChat ? (
        <section className={FLOAT + "h-[min(540px,calc(100vh-110px))] to-760:right-[8px] to-760:bottom-[8px]"} role="region" aria-label={"Chat with " + si.name}>
          <div className="flex items-center gap-[10px] pt-[12px] pr-[12px] pb-[10px] pl-[14px]">
            <AstroAvatar id={si.astro} size={40} name={si.name} />
            <div className={NAME}><b>{si.name}</b><span><i className={LIVE_DOT} />{status}</span></div>
            <span className="rounded-[999px] bg-[color-mix(in_srgb,rgb(var(--gl))_20%,var(--glass-base))] px-[10px] py-[4px] text-[12.5px] font-bold whitespace-nowrap" role="timer">{mmss(rem) + " left"}</span>
            <button className={ICON_BTN} onClick={() => setMode("expanded")} aria-label="Expand chat"><Ic n="expand" s={16} /></button>
            <button className={ICON_BTN} onClick={() => setMode("min")} aria-label="Minimise chat"><Ic n="minus" s={16} /></button>
            <div className="relative">
              <button className={ICON_BTN} aria-label="More options" aria-haspopup="menu" aria-expanded={menu === "more"} onClick={() => setMenu(menu === "more" ? false : "more")}><Ic n="more" s={16} /></button>
              {menu === "more" ? (
                <div className={POP + "top-[calc(100%+6px)] right-0 min-w-[180px]"} role="menu">
                  <button role="menuitem" className={POP_BTN} onClick={() => { setMenu(false); setExt(true); }}><Ic n="plus" s={16} /><span><b>Extend chat</b></span></button>
                  <button role="menuitem" className={POP_BTN} onClick={() => { setMenu(false); setMode("expanded"); }}><Ic n="eye" s={16} /><span><b>Open details</b></span></button>
                  <button role="menuitem" className={POP_BTN} onClick={() => { setMenu(false); setEndAsk(true); }}><Ic n="end" s={16} /><span><b>End chat</b></span></button>
                </div>
              ) : null}
            </div>
          </div>
          <div className={BAR + "h-[3px]"} aria-hidden="true"><i className={BAR_FILL} style={{ width: pct + "%" }} /></div>
          {msgList}
          {composer(false)}
        </section>
      ) : null}

      {mode === "expanded" ? (
        <section className={PANEL + "top-[76px] right-[14px] bottom-[14px] [display:grid] w-[min(920px,calc(100vw-28px))] grid-cols-[minmax(240px,300px)_minmax(0,1fr)] overflow-hidden rounded-[20px] shadow-[0_24px_70px_rgba(0,0,0,.5)] to-760:top-[70px] " + (isChat ? "to-760:grid-cols-1 to-760:grid-rows-[minmax(0,1fr)]" : "to-760:flex to-760:flex-col to-760:overflow-y-auto")} role="dialog" aria-label={(isChat ? "Chat with " : "Call with ") + si.name}>
          {side}
          <div className={"flex min-w-0 flex-col bg-[color-mix(in_srgb,rgb(var(--bg0))_45%,var(--glass-base))] " + (isChat ? "to-760:min-h-0" : "to-760:order-1 to-760:flex-none")}>
            <div className="flex flex-wrap items-center gap-[10px] border-b border-b-[rgba(var(--ln),.2)] px-[14px] py-[12px] to-760:grid to-760:grid-cols-4 to-760:gap-x-[8px] to-760:gap-y-[12px] to-760:[&>.astro-avatar]:col-[1] to-760:[&>.astro-avatar]:row-[1]">
              <AstroAvatar id={si.astro} size={40} name={si.name} />
              <div className={NAME + " to-760:col-[1/4] to-760:row-[1] to-760:pl-[52px] to-760:[&>b]:truncate"}><b>{si.name}</b><span><i className={LIVE_DOT} />{si.disc ? "Reconnecting…" : isChat ? "Active chat, prepaid " + si.mins + " min" : (apt ? "Appointment call, " + si.mins + " min" : "On call, prepaid " + si.mins + " min")}</span></div>
              <div className={TIME + "to-760:col-[1/3]"}><small>{isChat ? "Elapsed" : "Duration"}</small><b>{mmss(elapsed)}</b></div>
              <div className={TIME + "to-760:col-[3/5]"}><small>Remaining</small><b role="timer">{mmss(rem)}</b></div>
              {isChat ? (
                <>
                  <button className={WINDOW_BTN + "to-760:justify-self-start"} aria-label="Collapse chat" onClick={() => setMode("compact")}><Ic n="shrink" s={16} /></button>
                  <button className={WINDOW_BTN + "to-760:justify-self-end"} aria-label="Minimise chat" onClick={() => setMode("min")}><Ic n="minus" s={16} /></button>
                  <button className={TEXT_BTN + TONE.extend + " to-760:col-[1/3]"} onClick={() => setExt(true)}><Ic n="plus" s={15} />Extend chat</button>
                  <button className={TEXT_BTN + TONE.end + " to-760:col-[3/5]"} onClick={() => setEndAsk(true)}>End chat</button>
                </>
              ) : (
                <>
                  <button className={BIG_BTN + (muted ? TONE.off : TONE.plain)} aria-pressed={muted} aria-label={muted ? "Unmute" : "Mute"} onClick={() => setMuted(!muted)}><Ic n={muted ? "micoff" : "mic"} /></button>
                  <button className={BIG_BTN + (speaker ? TONE.on : TONE.off)} aria-pressed={speaker} aria-label="Speaker" onClick={() => setSpeaker(!speaker)}><Ic n={speaker ? "vol" : "voloff"} /></button>
                  {apt ? null : <button className={BIG_BTN + TONE.extend} aria-label="Extend call" onClick={() => setExt(true)}><Ic n="plus" /></button>}
                  <button className={BIG_BTN + TONE.end} aria-label="End call" onClick={() => setEndAsk(true)}><Ic n="end" /></button>
                  <button className={WINDOW_BTN + "to-760:justify-self-start"} aria-label="Collapse call" onClick={() => setMode("compact")}><Ic n="shrink" s={16} /></button>
                  <button className={WINDOW_BTN + "to-760:justify-self-end"} aria-label="Minimise call" onClick={() => setMode("min")}><Ic n="minus" s={16} /></button>
                </>
              )}
            </div>
            {isChat ? (
              <>
                <div className={BAR + "h-[3px]"} aria-hidden="true"><i className={BAR_FILL} style={{ width: pct + "%" }} /></div>
                {msgList}
                {composer(true)}
              </>
            ) : (
              <div className="flex-1 overflow-y-auto p-[18px] to-760:hidden">
                <div className="max-w-[520px] rounded-[16px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] px-[20px] py-[18px] [&>h3]:mx-0 [&>h3]:mt-0 [&>h3]:mb-[4px] [&>h3]:font-heading [&>h3]:text-[22px]/[normal] [&>h3]:font-semibold [&>h3]:normal-nums [&>p]:mx-0 [&>p]:mt-0 [&>p]:mb-[10px] [&>p]:text-[14px] [&>p]:text-muted">
                  <h3>Your birth details</h3>
                  <p>{(f ? "Your horoscope was uploaded. " : "No horoscope was uploaded. ") + si.name + " sees these details."}</p>
                  <dl className={DETAILS}>
                    <div><dt>Full name</dt><dd>{info.name || "—"}</dd></div>
                    <div><dt>Date of birth</dt><dd>{showDate(info.dob)}</dd></div>
                    <div><dt>Birth time</dt><dd>{showTime(info.tob)}</dd></div>
                    <div><dt>Birth place</dt><dd>{info.pob || "Not provided"}</dd></div>
                  </dl>
                </div>
              </div>
            )}
          </div>
        </section>
      ) : null}

      {ext ? (
        <>
          <button className={SCRIM} aria-label="Close" onClick={() => setExt(false)} />
          <div className={MODAL + " z-[81]!"} role="dialog" aria-modal="true" aria-label={"Extend " + word}>
            <h3>{"Extend " + word}</h3>
            <p>{"Your " + word + " stays connected while you choose. Time left " + mmss(rem) + "."}</p>
            <div className={OPTIONS} role="radiogroup" aria-label="Additional duration">
              {opts.map((p) => (
                <button key={p.mins} role="radio" aria-checked={extMins === p.mins} className={option(extMins === p.mins)} onClick={() => setExtMins(p.mins)}><b>{"+" + p.mins} <small>min</small></b><span>{inr(p.price)}</span></button>
              ))}
            </div>
            <div className="flex w-full items-baseline justify-between border-t border-t-[rgba(var(--ln),.2)] px-0 py-[10px] [&>b]:font-heading [&>b]:text-[26px]/[normal] [&>b]:font-semibold [&>b]:normal-nums"><span>Total amount</span><b>{inr(pk.price)}</b></div>
            <WalletPay price={pk.price} onLeave={() => setExt(false)} />
            <div className={MODAL_BUTTONS}><button className="btn-g" onClick={() => setExt(false)}>Not now</button><button className="btn-p disabled:cursor-not-allowed disabled:opacity-50" disabled={app.walletNow < pk.price} onClick={() => { if (extended.current) return; extended.current = true; app.instantExtend(extMins); setExt(false); }}>{"Extend " + extMins + " min · " + inr(pk.price)}</button></div>
          </div>
        </>
      ) : null}
      {endAsk ? (
        <>
          <button className={SCRIM} aria-label="Close" onClick={() => setEndAsk(false)} />
          <div className={MODAL + " z-[81]!"} role="alertdialog" aria-modal="true" aria-label={"End " + word}>
            <h3>{apt ? "End this appointment call?" : "Are you sure you want to end this consultation?"}</h3>
            <p>{apt ? mmss(rem) + " of the appointment time is left." : mmss(rem) + " of your prepaid time is left. Ending early is not refunded."}</p>
            <div className={MODAL_BUTTONS}><button className="btn-g" onClick={() => setEndAsk(false)}>Continue Consultation</button><button className="btn-p bg-[#d6453d] bg-none text-white" onClick={doEnd}>{isChat ? "End Chat" : "End Call"}</button></div>
          </div>
        </>
      ) : null}
    </>
  );
}

export default InstantSession;
