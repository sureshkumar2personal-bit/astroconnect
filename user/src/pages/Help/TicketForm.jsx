import React, { useState } from "react";
import { CATEGORIES, RELATED } from "./helpData";
import { createTicket } from "../../data/supportStore";
import { totalErr, usedText, limitText } from "../../data/uploadLimits";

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
    <div className="hp-att">
      <label className="hp-btn2 hp-file">+ Attach screenshot<input id={id} type="file" accept="image/*" multiple onChange={pick} disabled={files.length >= 3} /></label>
      {files.map((n, i) => (<span className="hp-chip" key={n + i}>{n}<button type="button" aria-label={"Remove " + n} onClick={() => { setFiles(files.filter((_, j) => j !== i)); setSizes(sizes.filter((_, j) => j !== i)); }}>×</button></span>))}
      {err ? <span className="hp-err">{err}</span> : <span className="hp-mut">{"Optional · up to 3 images. " + limitText + " " + usedText(used) + "."}</span>}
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
      <div className="hp-top"><button className="hp-ib" aria-label="Back" onClick={onBack}>←</button><h1>New Ticket</h1></div>
      <form className="hp-card hp-form" onSubmit={submit} noValidate>
        <div className="hp-mut">This goes to the AstroConnect support team. For a Text Question answer you disagree with, use the dispute option on that question instead.</div>
        <div className="hp-fld"><label className="hp-lbl" htmlFor="hp-cat">Category</label>
          <select id="hp-cat" className="hp-inp" value={cat} onChange={(e) => { setCat(e.target.value); setRelId(""); setErr((x) => ({ ...x, cat: "" })); }}>
            <option value="">Select a category</option>{CATEGORIES.map((c) => (<option key={c}>{c}</option>))}
          </select>{err.cat ? <span className="hp-err">{err.cat}</span> : null}</div>
        <div className="hp-fld"><label className="hp-lbl" htmlFor="hp-sub">Subject</label>
          <input id="hp-sub" className="hp-inp" maxLength={120} value={subject} onChange={(e) => { setSubject(e.target.value); setErr((x) => ({ ...x, subject: "" })); }} placeholder="Short summary of the problem" />
          {err.subject ? <span className="hp-err">{err.subject}</span> : null}</div>
        <div className="hp-fld"><label className="hp-lbl" htmlFor="hp-desc">Description</label>
          <textarea id="hp-desc" className="hp-inp hp-ta" rows={5} value={desc} onChange={(e) => { setDesc(e.target.value); setErr((x) => ({ ...x, desc: "" })); }} placeholder="Tell us what happened" />
          {err.desc ? <span className="hp-err">{err.desc}</span> : null}</div>
        {rel ? (
          <div className="hp-fld"><label className="hp-lbl" htmlFor="hp-rel">{rel.label} <span className="hp-mut">(optional)</span></label>
            <input id="hp-rel" className="hp-inp" value={relId} onChange={(e) => setRelId(e.target.value)} placeholder={rel.hint} />
            <div className="hp-sugg">{rel.sugg.map((x) => (<button type="button" key={x} className={"hp-chip btn" + (relId === x ? " on" : "")} onClick={() => setRelId(x)}>{x}</button>))}</div></div>
        ) : cat ? <div className="hp-mut">No Related ID is needed for this category.</div> : null}
        <div className="hp-fld"><span className="hp-lbl">Attachments</span><Attach id="hp-att" files={atts} setFiles={setAtts} /></div>
        <div className="hp-btns"><button type="button" className="hp-btn2" onClick={onBack}>Cancel</button><button type="submit" className="hp-btn">Submit Ticket</button></div>
      </form>
    </>
  );
}
