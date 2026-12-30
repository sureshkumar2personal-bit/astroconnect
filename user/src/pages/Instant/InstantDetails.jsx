import React, { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { useGoBack } from "../../components/BackButton/BackButton";
import { useInstant, PAGE, CARD, ROW, LINK, FIELD, ERROR, SMALL_BTN, SCRIM, MODAL, HEADING, NOTE_SMALL } from "./InstantContext";
import { KIND } from "./instantUtils";

import { totalErr, limitText } from "../../data/uploadLimits";
const OK_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const sizeTxt = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");

// Step 1 of the Instant flow: birth details and an optional horoscope.
function InstantDetails() {
  const app = useApp();
  const navigate = useNavigate();
  const { bk, det, setDet, fillFromProfile, validate } = useInstant();
  // Back = the page the user came from (Home, Explore, the call or chat list); opened directly, the list.
  const goBack = useGoBack("/services/" + (bk ? bk.kind : "call"));
  const input = useRef(null);
  const [preview, setPreview] = useState(false);
  const [fileErr, setFileErr] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  if (!bk) return <Navigate to="/services/call" replace />;
  const a = app.exCards.find((x) => x.id === bk.astroId);
  if (!a) return <Navigate to="/services/call" replace />;
  const k = KIND[bk.kind];
  const wl = bk.mode === "waitlist";
  const e = det.err || {};
  const set = (key) => (ev) => setDet({ ...det, [key]: ev.target.value });
  const startUpload = (f) => {
    clearInterval(timer.current);
    let pct = 0;
    setDet((d) => ({ ...d, file: { ...f, status: "uploading", pct: 0 } }));
    timer.current = setInterval(() => {
      pct += 20;
      if (pct >= 100) { clearInterval(timer.current); setDet((d) => ({ ...d, file: d.file ? { ...d.file, status: "done", pct: 100 } : d.file })); }
      else setDet((d) => ({ ...d, file: d.file ? { ...d.file, pct } : d.file }));
    }, 250);
  };
  const onFile = (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    if (OK_TYPES.indexOf(f.type) < 0) { setFileErr("Choose a PDF, JPG, PNG or WEBP file."); return; }
    const tErr = totalErr(0, f); if (tErr) { setFileErr(tErr); return; }
    setFileErr("");
    startUpload({ name: f.name, kind: f.type === "application/pdf" ? "pdf" : "img", sizeTxt: sizeTxt(f.size), url: URL.createObjectURL(f), sample: false });
  };
  const useSample = () => { setFileErr(""); startUpload({ name: "sample-birth-chart.png", kind: "img", sizeTxt: "42 KB", url: "", sample: true }); };
  const f = det.file;
  const next = () => { if (validate()) navigate(wl ? "/services/instant/pay" : "/services/instant/request"); };
  return (
    <div className={PAGE}>
      <div><button className="border-0 bg-transparent px-0 py-[6px] text-[15px] text-muted [&:hover]:text-ink" onClick={goBack}>← Back</button></div>
      <div>
        <h1 className="m-0 font-heading text-[40px]/[normal] font-semibold lining-nums">Your Consultation Details</h1>
      </div>
      <div className="grid grid-cols-2 items-stretch gap-[18px] to-860:grid-cols-1">
        <section className={CARD}>
            <div className={ROW}><h2 className={HEADING}>Birth details</h2><button className={LINK} onClick={fillFromProfile}>Fill from my profile</button></div>
            <label className={FIELD}><span className="flex min-h-[22px] items-baseline gap-[8px]">Full name</span><input className="inp" value={det.name} onChange={set("name")} autoComplete="name" aria-invalid={!!e.name} />{e.name ? <em>{e.name}</em> : null}</label>
            <div className="grid grid-cols-2 items-start gap-[14px] to-860:grid-cols-1">
              <label className={FIELD}><span className="flex min-h-[22px] items-baseline gap-[8px]">Date of birth</span><input className="inp" type="date" value={det.dob} max={new Date().toISOString().slice(0, 10)} onChange={set("dob")} aria-invalid={!!e.dob} />{e.dob ? <em>{e.dob}</em> : null}</label>
              <label className={FIELD}><span className="flex min-h-[22px] items-baseline gap-[8px]">Time of birth <small className={NOTE_SMALL}>If known</small></span><input className="inp" type="time" value={det.tob} onChange={set("tob")} /></label>
            </div>
            <label className={FIELD}><span className="flex min-h-[22px] items-baseline gap-[8px]">Place of birth <small className={NOTE_SMALL}>Optional</small></span><input className="inp" value={det.pob} placeholder="City, State" onChange={set("pob")} /></label>
        </section>
        <section className={CARD}>
            <div className={ROW}><h2 className={HEADING}>Horoscope</h2><small className="font-text text-[14px]/[normal] font-normal text-subtle normal-nums">Optional</small></div>
            <input ref={input} type="file" className="sr-only" accept="application/pdf,image/png,image/jpeg,image/webp" onChange={onFile} tabIndex={-1} aria-hidden="true" />
            {f ? (
              <div className="flex flex-1 flex-wrap content-center items-center justify-between gap-[12px] rounded-[14px] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] p-[14px]">
                <div className="flex min-w-0 flex-col gap-[4px] [&>small]:text-subtle">
                  <b>{f.name}</b>
                  <small>{f.status === "uploading" ? "Uploading… " + f.pct + "%" : "Uploaded, " + (f.kind === "pdf" ? "PDF" : "Image") + ", " + f.sizeTxt}</small>
                  {f.status === "uploading" ? <span className="block h-[6px] w-[200px] max-w-full overflow-hidden rounded-[999px] bg-[color-mix(in_srgb,rgb(var(--ln))_25%,var(--glass-base))]"><i className="block h-full bg-acc2 [transition:width_.2s]" style={{ width: f.pct + "%" }} /></span> : null}
                </div>
                <div className="flex flex-wrap gap-[8px]">
                  <button className={SMALL_BTN} disabled={f.status !== "done"} onClick={() => setPreview(true)}>Preview</button>
                  <button className={SMALL_BTN} onClick={() => input.current && input.current.click()}>Replace</button>
                  <button className={SMALL_BTN} onClick={() => { setDet({ ...det, file: null }); setFileErr(""); }}>Remove</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-[8px] rounded-[16px] border border-dashed border-[rgba(var(--ln),.4)] p-[18px] text-center">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>
                <b>Upload your horoscope</b>
                <span className="text-[14px] text-muted">PDF, JPG, PNG or WEBP. {limitText} Optional: you can continue without one.</span>
                <button className="btn-p min-h-[44px]" onClick={() => input.current && input.current.click()}>Choose file</button>
                <button className={LINK} onClick={useSample}>No file handy? Use a sample chart</button>
              </div>
            )}
            {fileErr ? <p className={ERROR}>{fileErr}</p> : null}
            <p className="m-0 text-[14px] text-subtle">{"Shared only with " + a.name + " for this consultation."}</p>
        </section>
      </div>
      <div className="card flex flex-wrap items-center justify-between gap-[14px] px-[20px] py-[14px]">
        <div className="flex items-center gap-[12px] [&>div]:flex [&>div]:flex-col [&_small]:text-[13px] [&_small]:text-subtle [&_b]:font-heading [&_b]:text-[20px]/[normal] [&_b]:font-semibold [&_b]:normal-nums"><AstroAvatar id={a.id} size={44} name={a.name} /><div><small>{a.name}</small><b>{k.label + (wl ? " waiting list" : "")}</b></div></div>
        <div className="flex gap-[10px]">
          <button className="btn-g" onClick={goBack}>Back</button>
          <button className="btn-p" onClick={next}>{wl ? "Continue" : "Send Request"}</button>
        </div>
      </div>
      {preview && f ? (
        <>
          <button className={SCRIM} aria-label="Close preview" onClick={() => setPreview(false)} />
          <div className={MODAL + " max-h-[calc(100vh-40px)] w-[min(640px,calc(100vw-24px))]! items-stretch!"} role="dialog" aria-modal="true" aria-label="Horoscope preview">
            <div className={ROW}><b>{f.name}</b><button className="ico" onClick={() => setPreview(false)} aria-label="Close preview">✕</button></div>
            {f.sample ? <div className="flex min-h-[300px] items-center justify-center rounded-[12px] border border-dashed border-[rgba(var(--ln),.4)] text-muted" aria-label="Sample chart">Sample birth chart</div> : f.kind === "pdf" ? <iframe className="max-h-[70vh] min-h-[300px] w-full rounded-[12px] border-0 bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] object-contain" title={f.name} src={f.url} /> : <img className="max-h-[70vh] min-h-[300px] w-full rounded-[12px] border-0 bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] object-contain" src={f.url} alt={f.name} />}
          </div>
        </>
      ) : null}
    </div>
  );
}

export default InstantDetails;
