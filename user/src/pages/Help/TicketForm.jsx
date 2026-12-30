import React, { useState } from "react";
import { CATEGORIES, RELATED } from "./helpData";
import { createTicket } from "../../data/supportStore";
import { totalErr, usedText, limitText } from "../../data/uploadLimits";

// Tailwind classes shared by the three Help screens
export const ICON_BTN = "size-[44px] flex-none cursor-pointer rounded-[999px] border border-[rgba(var(--ln),.35)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] text-ink [font:inherit]";
export const TITLE = "m-0 min-w-0 flex-1 font-heading text-[28px]/[1.1] font-bold to-560:text-[22px]/[1.1]";
export const MUTED = "text-[13px]/[1.4] text-muted";
export const CARD_BOX = "rounded-[16px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] px-[16px] py-[14px]";
export const CARD = CARD_BOX + " flex flex-col";
const BTN_BASE = "inline-flex min-h-[44px] flex-none cursor-pointer items-center justify-center gap-[8px] rounded-[10px] border px-[20px] py-0 [font:inherit] ";
export const BTN = BTN_BASE + "border-transparent bg-[#5a3cc0] text-white [&:hover]:[filter:brightness(1.1)]";
export const BTN2 = BTN_BASE + "border-[rgba(var(--ln),.4)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] text-em [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))]";
export const BTNS = "flex flex-wrap justify-end gap-[10px] to-560:justify-stretch to-560:[&>*]:flex-1";
export const LABEL = "text-[14px] font-semibold text-muted";
export const INPUT = "w-full rounded-[12px] border border-[rgba(var(--ln),.35)] bg-[color-mix(in_srgb,rgb(var(--bg0))_60%,var(--glass-base))] text-[15px] leading-[inherit] text-ink [font-family:inherit] [font-variant-numeric:inherit] [font-weight:inherit] placeholder:text-subtle placeholder:opacity-100 focus-visible:[outline:2px_solid_var(--acc2)] focus-visible:outline-offset-[2px]";
export const CHIP = "inline-flex items-center gap-[6px] rounded-[999px] px-[10px] py-[3px]";
export const CHIP_BG = "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-ink";
export const BADGE = "inline-flex flex-none items-center rounded-[999px] px-[10px] py-[2px] text-[12px] font-semibold whitespace-nowrap ";
export const TONE = {
  nt: "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-muted",
  ok: "bg-[rgba(var(--gn),.2)] text-green",
  bd: "bg-[rgba(240,120,120,.18)] text-red",
  wn: "bg-[rgba(var(--gd),.2)] text-gold",
  bl: "bg-[rgba(120,140,255,.2)] text-acc2",
};

// Image picker used by the new-ticket form and by replies. Only file names are kept (prototype).
export function Attach({ files, setFiles, id }) {
  const [err, setErr] = useState("");
  const [sizes, setSizes] = useState([]); // bytes of each attached image, same order as files
  const used = sizes.slice(0, files.length).reduce((n, b) => n + b, 0);
  const pick = (e) => {
    const list = Array.from(e.target.files || []); e.target.value = "";
    const bad = list.find((f) => !/^image\//.test(f.type));
    if (bad) { setErr("Only screenshots or images can be attached."); return; }
    let tot = used, add = [], addB = [];
    for (const f of list) { if (files.length + add.length >= 3) break; const te = totalErr(tot, f); if (te) { setErr(te); break; } tot += f.size; add.push(f.name); addB.push(f.size); }
    if (add.length) { if (add.length === list.length) setErr(""); setFiles(files.concat(add)); setSizes(sizes.slice(0, files.length).concat(addB)); }
  };
  return (
    <div className="flex flex-wrap items-center gap-[8px]">
      <label className={BTN2 + " relative min-h-[38px]! px-[14px]! text-[14px]! font-semibold!"}>+ Attach screenshot<input className="absolute inset-0 cursor-pointer opacity-0" id={id} type="file" accept="image/*" multiple onChange={pick} disabled={files.length >= 3} /></label>
      {files.map((n, i) => (<span className={CHIP + " border-0 text-[13px] " + CHIP_BG} key={n + i}>{n}<button type="button" className="cursor-pointer border-0 bg-transparent px-[2px] py-0 text-[16px]/[1]! text-muted [font:inherit]" aria-label={"Remove " + n} onClick={() => { setFiles(files.filter((_, j) => j !== i)); setSizes(sizes.filter((_, j) => j !== i)); }}>×</button></span>))}
      {err ? <span className="text-[13px] text-red">{err}</span> : <span className={MUTED}>{"Optional · up to 3 images. " + limitText + " " + usedText(used) + "."}</span>}
    </div>
  );
}

// New support ticket: category, subject, description, optional Related ID and screenshots.
export default function TicketForm({ onBack, onCreated }) {
  const [cat, setCat] = useState("");
  const [subject, setSubject] = useState("");
  const [desc, setDesc] = useState("");
  const [relId, setRelId] = useState("");
  const [atts, setAtts] = useState([]);
  const [err, setErr] = useState({});
  const rel = cat ? RELATED[cat] : null;
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!cat) er.cat = "Choose a category.";
    if (!subject.trim()) er.subject = "Enter a subject.";
    if (!desc.trim()) er.desc = "Describe the problem.";
    setErr(er);
    if (Object.keys(er).length) return;
    onCreated(createTicket({ cat, subject, desc, relId: rel ? relId : "", atts }));
  };
  return (
    <>
      <div className="flex items-center gap-[12px]"><button className={ICON_BTN} aria-label="Back" onClick={onBack}>←</button><h1 className={TITLE}>New Ticket</h1></div>
      <form className={CARD + " gap-[12px]"} onSubmit={submit} noValidate>
        <div className={MUTED}>This goes to the AstroConnect support team. For a Text Question answer you disagree with, use the dispute option on that question instead.</div>
        <div className="flex flex-col gap-[6px]"><label className={LABEL} htmlFor="hp-cat">Category</label>
          <select id="hp-cat" className={INPUT + " min-h-[46px] px-[14px] py-0"} value={cat} onChange={(e) => { setCat(e.target.value); setRelId(""); setErr((x) => ({ ...x, cat: "" })); }}>
            <option value="">Select a category</option>{CATEGORIES.map((c) => (<option key={c}>{c}</option>))}
          </select>{err.cat ? <span className="text-[13px] text-red">{err.cat}</span> : null}</div>
        <div className="flex flex-col gap-[6px]"><label className={LABEL} htmlFor="hp-sub">Subject</label>
          <input id="hp-sub" className={INPUT + " min-h-[46px] px-[14px] py-0"} maxLength={120} value={subject} onChange={(e) => { setSubject(e.target.value); setErr((x) => ({ ...x, subject: "" })); }} placeholder="Short summary of the problem" />
          {err.subject ? <span className="text-[13px] text-red">{err.subject}</span> : null}</div>
        <div className="flex flex-col gap-[6px]"><label className={LABEL} htmlFor="hp-desc">Description</label>
          <textarea id="hp-desc" className={INPUT + " min-h-[80px] resize-y px-[14px] py-[10px]"} rows={5} value={desc} onChange={(e) => { setDesc(e.target.value); setErr((x) => ({ ...x, desc: "" })); }} placeholder="Tell us what happened" />
          {err.desc ? <span className="text-[13px] text-red">{err.desc}</span> : null}</div>
        {rel ? (
          <div className="flex flex-col gap-[6px]"><label className={LABEL} htmlFor="hp-rel">{rel.label} <span className={MUTED}>(optional)</span></label>
            <input id="hp-rel" className={INPUT + " min-h-[46px] px-[14px] py-0"} value={relId} onChange={(e) => setRelId(e.target.value)} placeholder={rel.hint} />
            <div className="flex flex-wrap gap-[6px]">{rel.sugg.map((x) => (<button type="button" key={x} className={CHIP + " cursor-pointer border border-[rgba(var(--ln),.3)] [font:inherit] " + (relId === x ? "bg-[#5a3cc0] text-white" : CHIP_BG)} onClick={() => setRelId(x)}>{x}</button>))}</div></div>
        ) : cat ? <div className={MUTED}>No Related ID is needed for this category.</div> : null}
        <div className="flex flex-col gap-[6px]"><span className={LABEL}>Attachments</span><Attach id="hp-att" files={atts} setFiles={setAtts} /></div>
        <div className={BTNS}><button type="button" className={BTN2} onClick={onBack}>Cancel</button><button type="submit" className={BTN}>Submit Ticket</button></div>
      </form>
    </>
  );
}
