import React, { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { remedyGroup, progressText } from "../../data/remedyModel";
import "./Remedy.css";
import { totalErr, limitText } from "../../data/uploadLimits";
import { useGoBack } from "../../components/BackButton/BackButton";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST = 19800000;
const ist = (t) => new Date(t + IST);
const fDate = (t) => { const d = ist(t); return d.getUTCDate() + " " + MON[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
const fShort = (t) => { const d = ist(t); return d.getUTCDate() + " " + MON[d.getUTCMonth()]; };
const fTime = (t) => { const d = ist(t); const h = d.getUTCHours(); return ((h % 12) || 12) + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM"); };
const TONE = { Pending: "rm-pending", "In Progress": "rm-prog", "Successfully Completed": "rm-done", Completed: "rm-done", "Due Today": "rm-due", Upcoming: "rm-locked", Skipped: "rm-skip" };
const SRC_OF = { "All Sources": () => true, Text: (c) => c.source === "Text", "Calls & Chats": (c) => c.source === "Call" || c.source === "Chat", Appointments: (c) => c.source === "Appointment" };
const SOURCES = Object.keys(SRC_OF);
const STATUSES = ["All", "Pending", "In Progress", "Successfully Completed"];

const isDue = (c) => c.v.status !== "Successfully Completed" && c.v.dueI >= 0; // the same rule as Needs Your Attention on Home

function Card({ c, onDone }) {
  const v = c.v;
  const needProof = v.proofReq && v.dueI === v.last && !v.proofOk; // the final day is completed on the details page, with a photo
  return (
    <article className="card rm-card" data-focus={"rem-" + c.id}>
      <div className="rm-ctop">
        <AstroAvatar id={c.astro} size={40} name={c.who} />
        <div className="rm-cwho"><strong>{c.who}</strong><span className="rm-cmeta"><span className="pill rm-kind">{c.sourceLabel}</span><span className="pill rm-kind">{c.daysN + "-Day"}</span></span></div>
        <span className={"pill " + TONE[v.status]}>{v.status}</span>
      </div>
      <h3 className="rm-title">{c.title}</h3>
      <div className="rm-pbar" role="progressbar" aria-valuenow={v.doneN} aria-valuemin="0" aria-valuemax={v.n} aria-label={"Progress: " + v.doneN + " of " + v.n + " days completed"}><div className="rm-bar-fill" style={{ width: v.pct + "%" }} /></div>
      <div className="rm-cfoot">
        <span className="rm-ptext">{progressText(v, fShort)}{v.status !== "Successfully Completed" && v.dueI >= 0 ? <span className="pill rm-due">Due Today</span> : null}{v.skippedN ? <span className="pill rm-skip">{v.skippedN + " skipped"}</span> : null}</span>
        <span className="rm-cacts">
          <button className="btn-g rm-btn" onClick={c.open}>View Details</button>
          {isDue(c) ? <button className="btn-p rm-btn" onClick={needProof ? c.open : () => onDone(c)}>{needProof ? "Add photo proof" : "Mark as Completed"}</button> : null}
        </span>
      </div>
    </article>
  );
}

function List() {
  const app = useApp();
  const goBack = useGoBack("/profile");
  const navigate = useNavigate();
  const [query] = useSearchParams();
  const onDone = (c) => app.atoneOf(c.id).complete(c.v.dueI);
  const [doneOpen, setDoneOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const all = app.atoneAll;
  const srcOk = SRC_OF[app.rmSrc] || SRC_OF["All Sources"];
  const stOk = (c) => app.rmStat === "All" || c.v.status === app.rmStat;
  const list = all.filter((c) => srcOk(c) && stOk(c)).sort((a, b) => remedyGroup(a.v) - remedyGroup(b.v));
  const active = list.filter((c) => c.v.status !== "Successfully Completed");
  const done = list.filter((c) => c.v.status === "Successfully Completed");
  const showDone = doneOpen || app.rmStat === "Successfully Completed";
  const srcCount = (k) => all.filter((c) => SRC_OF[k](c) && stOk(c)).length;
  const stCount = (k) => all.filter((c) => srcOk(c) && (k === "All" || c.v.status === k)).length;
  const dueN = active.filter(isDue).length;
  // Opened from Home (?due=today): only the remedies due today, the most followed first.
  if (query.get("due") === "today") {
    const due = all.filter(isDue).sort((a, b) => b.v.doneN - a.v.doneN);
    return (
      <div className="remedy-page page">
        <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
        <div className="rm-duehead">
          <h1 className="u-22">{due.length ? due.length + (due.length === 1 ? " remedy" : " remedies") + " due today" : "All done for today"}</h1>
          <button className="btn-g rm-btn" onClick={() => navigate("/remedy", { replace: true })}>Show all remedies</button>
        </div>
        {due.length ? <div className="rm-list">{due.map((c) => (<Card key={c.id} c={c} onDone={onDone} />))}</div> : <div className="card u-39"><div className="u-40">You have completed every remedy due today.</div></div>}
      </div>
    );
  }
  return (
    <div className="remedy-page page">
      <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
      <div><h1 className="u-22">Atonement</h1></div>
      <section className="card rm-filters">
        <div className="rm-filter">
          <span className="u-13">Source</span>
          <div className="u-12">
            {SOURCES.map((k) => (<button key={k} className={"chip" + (app.rmSrc === k ? " on" : "")} aria-pressed={app.rmSrc === k} onClick={() => app.setRm("rmSrc", k)}>{k + " (" + srcCount(k) + ")"}</button>))}
          </div>
        </div>
        <div className="rm-filter">
          <label className="u-13" htmlFor="rm-status">Status</label>
          <select id="rm-status" className="inp rm-select" value={app.rmStat} onChange={(e) => app.setRm("rmStat", e.target.value)}>
            {STATUSES.map((k) => (<option key={k} value={k}>{k + " (" + stCount(k) + ")"}</option>))}
          </select>
        </div>
      </section>
      <h2 className="rm-h2">{"Your atonements" + (dueN ? " · " + dueN + " due today" : "")}</h2>
      <div className="rm-list">{active.map((c) => (<Card key={c.id} c={c} onDone={onDone} />))}</div>
      {active.length === 0 && done.length === 0 ? (
        <div className="card u-39"><div className="u-40">No atonements found</div><div className="remedy-1">Remedies prescribed in any service appear here. Try another filter.</div></div>
      ) : null}
      {done.length ? (
        <section>
          <button className="rm-fold" aria-expanded={showDone} onClick={() => setDoneOpen(!doneOpen)}>{"Successfully Completed (" + done.length + ")"}<span aria-hidden="true">{showDone ? "▴" : "▾"}</span></button>
          {showDone ? <div className="rm-list rm-folded">{done.map((c) => (<Card key={c.id} c={c} />))}</div> : null}
        </section>
      ) : null}
      {app.noteList.length ? (
        <section>
          <button className="rm-fold" aria-expanded={notesOpen} onClick={() => setNotesOpen(!notesOpen)}>{"Notes, recommendations and reports (" + app.noteList.length + ")"}<span aria-hidden="true">{notesOpen ? "▴" : "▾"}</span></button>
          {notesOpen ? (
            <div className="card rm-notes">
              {app.noteList.map((n) => (
                <button key={n.id} className="rm-note" disabled={!n.view} onClick={n.view || undefined}>
                  <span className="pill rm-kind">{n.kindLabel}</span>
                  <span className="rm-ntext">{n.title}</span>
                  <span className="rm-nmeta">{n.who + " · " + n.srcLabel + (n.dateText ? " · " + n.dateText : "")}</span>
                </button>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

// Downscaled copy of the chosen photo, kept locally. Nothing is uploaded anywhere: this prototype has no backend.
const makeThumb = (file) => new Promise((res, rej) => {
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { const k = Math.min(1, 480 / Math.max(img.width, img.height)), cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); res(cv.toDataURL("image/jpeg", 0.7)); };
  img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("bad image")); };
  img.src = url;
});

function Detail({ id }) {
  const app = useApp();
  const d = app.atoneOf(id);
  const goBack = useGoBack("/remedy");
  const [pick, setPick] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (!d) {
    return (
      <div className="remedy-page page">
        <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
        <div className="card u-39"><div className="u-40">This atonement was not found</div></div>
      </div>
    );
  }
  const v = d.v;
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = "";
    if (!f) return;
    if (!/^image\//.test(f.type)) { setErr("Choose a photo (JPG, PNG or WEBP)."); return; }
    { const tErr = totalErr(0, f); if (tErr) { setErr(tErr); return; } }
    setErr(""); if (pick) URL.revokeObjectURL(pick.url);
    setPick({ file: f, url: URL.createObjectURL(f) });
  };
  const submitFinal = async (i) => {
    if (!pick || busy) return;
    setBusy(true);
    try { const thumb = await makeThumb(pick.file); if (d.complete(i, { name: pick.file.name, type: "image/jpeg", size: pick.file.size, thumb })) { URL.revokeObjectURL(pick.url); setPick(null); } }
    catch (x) { setErr("That photo could not be read. Try another one."); }
    setBusy(false);
  };
  const proofImg = (p) => (p && p.thumb ? <img className="rm-proofimg" src={p.thumb} alt={"Proof photo " + p.name} /> : p ? <span className="chip">{"Photo proof: " + p.name}</span> : null);
  return (
    <div className="remedy-page page">
      <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
      <section className="card rm-hero" data-focus="remedy">
        <div className="rm-hwho"><AstroAvatar id={d.astro} size={56} name={d.who} /><div><div className="u-13">{d.who}</div><div className="rm-hpills"><span className="pill rm-kind">{d.sourceLabel}</span><span className="pill rm-kind">{d.daysN + "-Day"}</span><span className={"pill " + TONE[v.status]}>{v.status}</span></div></div></div>
        <h1 className="rm-detail-title">{d.title}</h1>
        <dl className="rm-kv"><div><dt>Start date</dt><dd>{fDate(v.startDate)}</dd></div><div><dt>Expected end</dt><dd>{fDate(v.endDate)}</dd></div><div><dt>Progress</dt><dd>{v.doneN + " of " + v.n + " days · " + v.pct + "%"}</dd></div></dl>
        <div className="rm-bar" role="progressbar" aria-valuenow={v.doneN} aria-valuemin="0" aria-valuemax={v.n}><div className="rm-bar-fill" style={{ width: v.pct + "%" }} /></div>
        {v.skippedN ? <div className="rm-warn">{v.skippedN + (v.skippedN === 1 ? " day was" : " days were") + " skipped. Skipped days stay on record, and you can still complete the remaining days."}</div> : null}
        {d.openConsult ? <div><button className="chip" onClick={d.openConsult}>View consultation ›</button></div> : null}
      </section>

      <ol className="rm-tl" aria-label="Daily timeline">
        {v.days.map((x) => {
          const isFinal = x.i === v.last, needProof = isFinal && v.proofReq;
          return (
            <li key={x.i} className={"rm-tli st-" + x.state.replace(" ", "")}>
              <span className="rm-node" aria-hidden="true">{x.state === "Completed" ? "✓" : x.state === "Skipped" ? "!" : x.state === "Due Today" ? "●" : ""}</span>
              <div className="rm-tcard" data-focus={"day-" + x.n}>
                <div className="rm-thead"><h2 className="rm-tday">{"Day " + x.n}<span className="rm-tdate">{" · " + fDate(x.dt)}</span></h2><span className={"pill " + TONE[x.state]}>{x.state}</span></div>
                <p className="rm-task">{d.instruction}</p>
                {x.state === "Completed" ? <div className="rm-tmeta">{"Completed" + (x.doneAt ? " on " + fDate(x.doneAt) + ", " + fTime(x.doneAt) : "")}</div> : null}
                {x.state === "Completed" && x.proof ? <div className="rm-proofbox">{proofImg(x.proof)}</div> : null}
                {x.state === "Skipped" ? <div className="rm-tmeta rm-skiptxt">This day was skipped and stays on record. Later days are not affected.</div> : null}
                {x.state === "Upcoming" ? <div className="rm-tmeta">{"Opens on " + fDate(x.dt) + (needProof ? ". A photo proof is needed to complete this final day." : "")}</div> : null}
                {x.state === "Due Today" && !needProof ? <div><button className="btn-p" onClick={() => d.complete(x.i)}>Mark as Completed</button></div> : null}
                {x.state === "Due Today" && needProof ? (
                  <div className="rm-upload">
                    <strong>Final day: photo proof</strong>
                    <span className="u-13">Add a photo of your completed pooja, then submit to complete the remedy. The photo stays on this device in the prototype. {"JPG, PNG or WEBP. " + limitText}</span>
                    {pick ? (
                      <div className="rm-preview"><img src={pick.url} alt="Selected proof preview" /><div className="rm-pacts"><label className="chip rm-add" htmlFor="rm-pf">Replace</label><button className="chip" onClick={() => { URL.revokeObjectURL(pick.url); setPick(null); }}>Remove</button></div></div>
                    ) : (<label className="rm-drop" htmlFor="rm-pf">+ Choose a photo</label>)}
                    <input id="rm-pf" className="rm-file" type="file" accept="image/*" onChange={onFile} />
                    {err ? <div className="rm-err" role="alert">{err}</div> : null}
                    <div><button className="btn-p" disabled={!pick || busy} onClick={() => submitFinal(x.i)}>{busy ? "Submitting…" : "Submit Proof & Complete Remedy"}</button></div>
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Remedy() {
  const { id } = useParams();
  return id ? <Detail key={id} id={id} /> : <List />;
}

export default Remedy;
