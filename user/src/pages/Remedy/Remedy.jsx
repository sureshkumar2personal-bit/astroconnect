import React, { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { remedyGroup, progressText } from "../../data/remedyModel";
import { totalErr, limitText } from "../../data/uploadLimits";
import { useGoBack } from "../../components/BackButton/BackButton";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST = 19800000;
const ist = (t) => new Date(t + IST);
const fDate = (t) => { const d = ist(t); return d.getUTCDate() + " " + MON[d.getUTCMonth()] + " " + d.getUTCFullYear(); };
const fShort = (t) => { const d = ist(t); return d.getUTCDate() + " " + MON[d.getUTCMonth()]; };
const fTime = (t) => { const d = ist(t); const h = d.getUTCHours(); return ((h % 12) || 12) + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM"); };
// Tailwind classes used in more than one place on this page. "!" is needed where the shared button, pill and field styles set the same thing.
const LIST = "grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-[12px] to-560:grid-cols-1";
const WRAP_6 = "flex flex-wrap gap-[6px]";
const WRAP_8 = "flex flex-wrap gap-[8px]";
const BACK = "btn-g px-[18px] py-[6px]";
const H1 = "mx-0 mt-0 mb-[6px] font-heading text-[44px]/[1.1] font-semibold lining-nums";
const LABEL = "text-[15px] text-subtle";
const EMPTY = "card flex flex-col items-center gap-[10px] px-[24px] py-[32px] text-center";
const EMPTY_TITLE = "font-heading text-[24px]/[normal] font-semibold lining-nums";
const FILTER = "flex items-center gap-[12px]";
const SPLIT = "flex flex-wrap items-center justify-between";
const TRACK = "h-[6px] overflow-hidden rounded-[99px] bg-[color-mix(in_srgb,rgb(var(--gl))_20%,var(--glass-base))]";
const FILL = "h-full rounded-[99px] bg-acc";
const SMALL_BTN = " min-h-[38px]! px-[16px]! py-[6px]!";
const FOLD = "flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-[14px] border border-[rgba(var(--ln),.3)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] px-[16px] py-0 font-text text-[16px]/[normal] font-semibold text-ink normal-nums";
const SMALL = "text-[13px] text-muted";
const FACT = "[&>dt]:text-[12px] [&>dt]:text-muted [&>dd]:m-0 [&>dd]:text-[14px] [&>dd]:font-semibold";
const KIND = "pill bg-[rgba(154,124,255,.25)] text-em";
const DONE = "bg-[color-mix(in_srgb,rgb(var(--gn))_15%,var(--glass-base))] text-green";
const DUE = "bg-[rgba(var(--gd),.28)] font-bold! text-gold";
const SKIP = "bg-[rgba(240,120,120,.18)] text-red";
const TONE = { Pending: "bg-[color-mix(in_srgb,rgb(var(--gd))_16%,var(--glass-base))] text-gold", "In Progress": "bg-[rgba(120,140,255,.2)] text-acc2", "Successfully Completed": DONE, Completed: DONE, "Due Today": DUE, Upcoming: "bg-[color-mix(in_srgb,rgb(var(--gl))_15%,var(--glass-base))] text-subtle", Skipped: SKIP };
// Daily timeline: the line, the round marker and the box of a day, by its state
const LINE = "relative flex gap-[14px] pb-[14px] before:absolute before:top-[32px] before:bottom-0 before:left-[15px] before:w-[2px] last:before:hidden ";
const NODE = "z-[1] flex size-[32px] flex-none items-center justify-center rounded-[50%] border-[2px] font-bold ";
const DAY_BOX = "flex min-w-0 flex-1 flex-col gap-[6px] rounded-[14px] border px-[14px] py-[10px] ";
const PLAIN_LINE = "before:bg-[rgba(var(--ln),.3)]", BOX_BG = "bg-[color-mix(in_srgb,rgb(var(--gl))_7%,var(--glass-base))]";
const DAY_STYLE = {
  Completed: { line: "before:bg-green", node: "border-green bg-green text-[#0b2a1a]", box: "border-[rgba(var(--ln),.22)] " + BOX_BG },
  "Due Today": { line: PLAIN_LINE, node: "border-gold bg-(--surf) text-gold shadow-[0_0_0_4px_rgba(var(--gd),.22)]", box: "border-gold bg-[rgba(var(--gd),.1)]" },
  Skipped: { line: PLAIN_LINE, node: "border-red bg-[rgba(240,120,120,.14)] text-red", box: "border-[rgba(240,120,120,.45)] " + BOX_BG },
  Upcoming: { line: PLAIN_LINE, node: "border-[rgba(var(--ln),.45)] bg-(--surf) text-muted", box: "border-[rgba(var(--ln),.22)] " + BOX_BG },
};
const SRC_OF = { "All Sources": () => true, Text: (c) => c.source === "Text", "Calls & Chats": (c) => c.source === "Call" || c.source === "Chat", Appointments: (c) => c.source === "Appointment" };
const SOURCES = Object.keys(SRC_OF);
const STATUSES = ["All", "Pending", "In Progress", "Successfully Completed"];

const isDue = (c) => c.v.status !== "Successfully Completed" && c.v.dueI >= 0; // the same rule as Needs Your Attention on Home

function Card({ c, onDone }) {
  const v = c.v;
  const needProof = v.proofReq && v.dueI === v.last && !v.proofOk; // the final day is completed on the details page, with a photo
  return (
    <article className="card flex flex-col items-stretch gap-[8px] px-[16px] py-[14px]" data-focus={"rem-" + c.id}>
      <div className="flex items-center gap-[10px]">
        <AstroAvatar id={c.astro} size={40} name={c.who} />
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]"><strong>{c.who}</strong><span className={WRAP_6}><span className={KIND}>{c.sourceLabel}</span><span className={KIND}>{c.daysN + "-Day"}</span></span></div>
        <span className={"pill " + TONE[v.status]}>{v.status}</span>
      </div>
      <h3 className="m-0 line-clamp-2 font-heading text-[18px]/[1.25] font-semibold normal-nums">{c.title}</h3>
      <div className={TRACK} role="progressbar" aria-valuenow={v.doneN} aria-valuemin="0" aria-valuemax={v.n} aria-label={"Progress: " + v.doneN + " of " + v.n + " days completed"}><div className={FILL} style={{ width: v.pct + "%" }} /></div>
      <div className={SPLIT + " gap-[8px]"}>
        <span className={"flex flex-wrap items-center gap-[6px] " + SMALL}>{progressText(v, fShort)}{v.status !== "Successfully Completed" && v.dueI >= 0 ? <span className={"pill " + DUE}>Due Today</span> : null}{v.skippedN ? <span className={"pill " + SKIP}>{v.skippedN + " skipped"}</span> : null}</span>
        <span className={WRAP_8}>
          <button className={"btn-g" + SMALL_BTN} onClick={c.open}>View Details</button>
          {isDue(c) ? <button className={"btn-p" + SMALL_BTN} onClick={needProof ? c.open : () => onDone(c)}>{needProof ? "Add photo proof" : "Mark as Completed"}</button> : null}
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
      <div className="page">
        <div><button className={BACK} onClick={goBack}>← Back</button></div>
        <div className={SPLIT + " gap-[10px]"}>
          <h1 className={H1}>{due.length ? due.length + (due.length === 1 ? " remedy" : " remedies") + " due today" : "All done for today"}</h1>
          <button className={"btn-g" + SMALL_BTN} onClick={() => navigate("/remedy", { replace: true })}>Show all remedies</button>
        </div>
        {due.length ? <div className={LIST}>{due.map((c) => (<Card key={c.id} c={c} onDone={onDone} />))}</div> : <div className={EMPTY}><div className={EMPTY_TITLE}>You have completed every remedy due today.</div></div>}
      </div>
    );
  }
  return (
    <div className="page">
      <div><button className={BACK} onClick={goBack}>← Back</button></div>
      <div><h1 className={H1}>Atonement</h1></div>
      <section className={"card " + SPLIT + " gap-x-[24px] gap-y-[12px] px-[20px] py-[16px]"}>
        <div className={FILTER}>
          <span className={LABEL}>Source</span>
          <div className={WRAP_8}>
            {SOURCES.map((k) => (<button key={k} className={"chip" + (app.rmSrc === k ? " on" : "")} aria-pressed={app.rmSrc === k} onClick={() => app.setRm("rmSrc", k)}>{k + " (" + srcCount(k) + ")"}</button>))}
          </div>
        </div>
        <div className={FILTER}>
          <label className={LABEL} htmlFor="rm-status">Status</label>
          <select id="rm-status" className="inp w-[170px]! max-w-[200px] flex-none" value={app.rmStat} onChange={(e) => app.setRm("rmStat", e.target.value)}>
            {STATUSES.map((k) => (<option key={k} value={k}>{k + " (" + stCount(k) + ")"}</option>))}
          </select>
        </div>
      </section>
      <h2 className="m-0 font-heading text-[26px]/[normal] font-semibold lining-nums">{"Your atonements" + (dueN ? " · " + dueN + " due today" : "")}</h2>
      <div className={LIST}>{active.map((c) => (<Card key={c.id} c={c} onDone={onDone} />))}</div>
      {active.length === 0 && done.length === 0 ? (
        <div className={EMPTY}><div className={EMPTY_TITLE}>No atonements found</div><div>Remedies prescribed in any service appear here. Try another filter.</div></div>
      ) : null}
      {done.length ? (
        <section>
          <button className={FOLD} aria-expanded={showDone} onClick={() => setDoneOpen(!doneOpen)}>{"Successfully Completed (" + done.length + ")"}<span aria-hidden="true">{showDone ? "▴" : "▾"}</span></button>
          {showDone ? <div className={LIST + " mt-[12px]"}>{done.map((c) => (<Card key={c.id} c={c} />))}</div> : null}
        </section>
      ) : null}
      {app.noteList.length ? (
        <section>
          <button className={FOLD} aria-expanded={notesOpen} onClick={() => setNotesOpen(!notesOpen)}>{"Notes, recommendations and reports (" + app.noteList.length + ")"}<span aria-hidden="true">{notesOpen ? "▴" : "▾"}</span></button>
          {notesOpen ? (
            <div className="card mt-[12px] flex flex-col overflow-hidden p-0">
              {app.noteList.map((n) => (
                <button key={n.id} className="flex cursor-pointer flex-col items-start gap-[4px] border-0 border-t border-t-[rgba(var(--ln),.15)] bg-transparent px-[16px] py-[12px] text-left text-ink first:border-t-0 disabled:cursor-default" disabled={!n.view} onClick={n.view || undefined}>
                  <span className={KIND}>{n.kindLabel}</span>
                  <span className="text-[15px]">{n.title}</span>
                  <span className="text-[12px] text-muted">{n.who + " · " + n.srcLabel + (n.dateText ? " · " + n.dateText : "")}</span>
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
      <div className="page">
        <div><button className={BACK} onClick={goBack}>← Back</button></div>
        <div className={EMPTY}><div className={EMPTY_TITLE}>This atonement was not found</div></div>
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
  const proofImg = (p) => (p && p.thumb ? <img className="block w-[120px] max-w-full rounded-[10px] border border-[rgba(var(--ln),.3)]" src={p.thumb} alt={"Proof photo " + p.name} /> : p ? <span className="chip">{"Photo proof: " + p.name}</span> : null);
  return (
    <div className="page">
      <div><button className={BACK} onClick={goBack}>← Back</button></div>
      <section className="card flex flex-col items-start gap-[12px] px-[20px] py-[18px]" data-focus="remedy">
        <div className={FILTER}><AstroAvatar id={d.astro} size={56} name={d.who} /><div><div className={LABEL}>{d.who}</div><div className={WRAP_6 + " mt-[4px]"}><span className={KIND}>{d.sourceLabel}</span><span className={KIND}>{d.daysN + "-Day"}</span><span className={"pill " + TONE[v.status]}>{v.status}</span></div></div></div>
        <h1 className="m-0 font-heading text-[28px]/[1.15] font-semibold normal-nums to-560:text-[23px]/[1.15]">{d.title}</h1>
        <dl className="m-0 grid w-full grid-cols-3 gap-x-[16px] gap-y-[10px] to-560:grid-cols-1"><div className={FACT}><dt>Start date</dt><dd>{fDate(v.startDate)}</dd></div><div className={FACT}><dt>Expected end</dt><dd>{fDate(v.endDate)}</dd></div><div className={FACT}><dt>Progress</dt><dd>{v.doneN + " of " + v.n + " days · " + v.pct + "%"}</dd></div></dl>
        <div className={TRACK + " w-full max-w-[520px]"} role="progressbar" aria-valuenow={v.doneN} aria-valuemin="0" aria-valuemax={v.n}><div className={FILL} style={{ width: v.pct + "%" }} /></div>
        {v.skippedN ? <div className="rounded-[10px] bg-[rgba(var(--gd),.14)] px-[12px] py-[8px] text-[13px] text-gold">{v.skippedN + (v.skippedN === 1 ? " day was" : " days were") + " skipped. Skipped days stay on record, and you can still complete the remaining days."}</div> : null}
        {d.openConsult ? <div><button className="chip" onClick={d.openConsult}>View consultation ›</button></div> : null}
      </section>

      <ol className="mx-0 mt-[4px] mb-0 flex list-none flex-col p-0" aria-label="Daily timeline">
        {v.days.map((x) => {
          const isFinal = x.i === v.last, needProof = isFinal && v.proofReq, look = DAY_STYLE[x.state];
          return (
            <li key={x.i} className={LINE + look.line}>
              <span className={NODE + look.node} aria-hidden="true">{x.state === "Completed" ? "✓" : x.state === "Skipped" ? "!" : x.state === "Due Today" ? "●" : ""}</span>
              <div className={DAY_BOX + look.box} data-focus={"day-" + x.n}>
                <div className={SPLIT + " gap-[8px]"}><h2 className="m-0 font-heading text-[18px]/[normal] font-semibold normal-nums">{"Day " + x.n}<span className={"font-text font-normal " + SMALL}>{" · " + fDate(x.dt)}</span></h2><span className={"pill " + TONE[x.state]}>{x.state}</span></div>
                <p className="m-0 text-[14px]/[1.4] text-muted">{d.instruction}</p>
                {x.state === "Completed" ? <div className={SMALL}>{"Completed" + (x.doneAt ? " on " + fDate(x.doneAt) + ", " + fTime(x.doneAt) : "")}</div> : null}
                {x.state === "Completed" && x.proof ? <div>{proofImg(x.proof)}</div> : null}
                {x.state === "Skipped" ? <div className="text-[13px] text-red">This day was skipped and stays on record. Later days are not affected.</div> : null}
                {x.state === "Upcoming" ? <div className={SMALL}>{"Opens on " + fDate(x.dt) + (needProof ? ". A photo proof is needed to complete this final day." : "")}</div> : null}
                {x.state === "Due Today" && !needProof ? <div><button className="btn-p" onClick={() => d.complete(x.i)}>Mark as Completed</button></div> : null}
                {x.state === "Due Today" && needProof ? (
                  <div className="flex flex-col gap-[8px] rounded-[12px] bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] p-[10px]">
                    <strong>Final day: photo proof</strong>
                    <span className={LABEL}>Add a photo of your completed pooja, then submit to complete the remedy. The photo stays on this device in the prototype. {"JPG, PNG or WEBP. " + limitText}</span>
                    {pick ? (
                      <div className="flex flex-wrap items-center gap-[12px]"><img className="w-[140px] max-w-full rounded-[10px] border border-[rgba(var(--ln),.3)]" src={pick.url} alt="Selected proof preview" /><div className={WRAP_8}><label className="chip cursor-pointer" htmlFor="rm-pf">Replace</label><button className="chip" onClick={() => { URL.revokeObjectURL(pick.url); setPick(null); }}>Remove</button></div></div>
                    ) : (<label className="flex min-h-[72px] cursor-pointer items-center justify-center rounded-[12px] border-[1.5px] border-dashed border-acc font-semibold text-acc" htmlFor="rm-pf">+ Choose a photo</label>)}
                    <input id="rm-pf" className="absolute left-[-9999px]" type="file" accept="image/*" onChange={onFile} />
                    {err ? <div className="text-[13px] text-red" role="alert">{err}</div> : null}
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
