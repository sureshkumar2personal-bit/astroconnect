import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useProfiles, useDocs, sameName, samePerson } from "../../data/savedProfiles";
import { placeStr, RELS, CHARTS, TYPES, ini, fmtD, fmtT, fsize, docFileErr, describe, chartCells } from "./kundliData";
import { sumBytes, usedText, limitText } from "../../data/uploadLimits";
import PlaceField from "../../components/PlaceField/PlaceField";
import { useGoBack, useStep } from "../../components/BackButton/BackButton";

const Ic = ({ d, size = 18, w = 1.9 }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>);
const P = { plus: "M12 5v14M5 12h14", eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", back: "M15 18l-6-6 6-6", doc: "M7 3h7l5 5v13H7zM14 3v5h5", up: "M12 16V5M7 10l5-5 5 5M5 20h14", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" };
const blank = (type = "Self") => ({ id: "n" + Date.now(), type, rel: type === "Self" ? "Self" : type === "Family Member" ? "Son" : "", gender: "", name: "", dob: "", time: "", unk: false, place: "", sample: false });

// Tailwind classes used in more than one place on this page
const GLASS = "bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))]";
const BOX = "border border-[rgba(var(--ln),.25)] " + GLASS;
const LIST = "[&>*+*]:border-t [&>*+*]:border-t-[rgba(var(--ln),.18)] " + BOX;
const PANEL = "flex flex-col gap-[10px] rounded-[20px] px-[16px] py-[14px] " + BOX;
const PAD = "flex flex-col items-start gap-[8px] px-[18px] py-[14px]";
const TEXT = "text-[16px] font-semibold";
const MUTED = "text-[14px]/[1.4] text-muted";
const FIELD = "flex min-w-0 flex-col gap-[6px]";
const LABEL = "text-[14px] font-semibold text-muted";
const INPUT = "min-h-[48px] w-full rounded-[14px] border bg-[color-mix(in_srgb,rgb(var(--bg0))_60%,var(--glass-base))] px-[16px] py-0 text-[16px] leading-[inherit] text-ink [font-family:inherit] [font-variant-numeric:inherit] [font-weight:inherit] focus-visible:[outline:2px_solid_var(--acc2)] focus-visible:outline-offset-[2px] disabled:opacity-50 ";
const INPUT_LINE = "border-[rgba(var(--ln),.35)]";
const INPUT_BAD = "border-[#ff5a5a] light:border-red";
// Every button on this page takes the text size around it
const BUTTON = "cursor-pointer [font:inherit] ";
const PILL = BUTTON + "inline-flex flex-none items-center justify-center gap-[8px] rounded-[999px] border py-0 ";
const PRIMARY = "border-transparent bg-[#5a3cc0] text-white [&:hover]:[filter:brightness(1.1)]";
const HOVER = "[&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))]";
const BTN = PILL + "min-h-[44px] px-[18px] " + PRIMARY;
const BTN2 = PILL + "min-h-[44px] px-[18px] border-[rgba(var(--ln),.4)] text-em " + GLASS + " " + HOVER;
const ROUND = BUTTON + "flex flex-none items-center justify-center rounded-[999px] border border-[rgba(var(--ln),.35)] text-ink " + GLASS + " ";
const MENU_ITEM = BUTTON + "flex min-h-[40px] items-center gap-[8px] rounded-[8px] border-0 bg-transparent px-[12px] py-0 text-left text-[14px]! font-semibold! ";
const AVATAR = "flex flex-none items-center justify-center rounded-[999px] bg-[#5a3cc0] font-heading font-bold text-white ";
const BADGE = "inline-flex items-center rounded-[999px] px-[10px] py-[2px] text-[12px] font-semibold whitespace-nowrap ";
const FACTS = "m-0 grid grid-cols-[auto_1fr] gap-x-[20px] gap-y-[8px] [&>dt]:text-[14px] [&>dt]:text-muted [&>dd]:m-0 [&>dd]:font-semibold";
const pill = (on) => BUTTON + "min-h-[40px] rounded-[999px] border px-[16px] py-0 " + (on ? "border-acc2 bg-[#5a3cc0] text-white" : "border-[rgba(var(--ln),.4)] text-ink " + GLASS);
const segment = (on) => BUTTON + "min-h-[40px] rounded-[9px] border-0 px-[18px] py-0 text-[14px]! font-semibold! " + (on ? "bg-[#5a3cc0] text-white" : "bg-transparent text-muted");

// The list is split into three tabs by profile type.
// "Others" in the Family Member list opens a text field for the exact relationship.
const OTHER_REL = "Others";
// The form offers Self and Family Member; "Other" is shown only when the profile being added or edited is an Other one.
// Only one Self profile is allowed: Self is hidden once it exists, and the Self profile itself keeps its type.
const FORM_TYPES = ["Self", "Family Member"];
const KD_TABS = [["Self", "Myself"], ["Family Member", "Family"], ["Other", "Others"]];
const KD_EMPTY = { "Self": "You have not added your own birth details yet.", "Family Member": "No family members added yet.", "Other": "No other birth profiles added yet." };

// Birth Profiles & Kundli: list, add/edit form and a profile view with a mock Kundli and documents (D-12, D-13, D-14).
// Routes: /kundli, /kundli/new, /kundli/:id, /kundli/:id/edit. Prototype data only.
function Kundli() {
  const navigate = useNavigate();
  const { pathname, state: navState } = useLocation();
  const seg = pathname.replace(/^\/kundli\/?/, "").split("/").filter(Boolean);
  const mode = seg[0] === "new" ? "new" : seg[0] ? (seg[1] === "edit" ? "edit" : "view") : "list";
  const pid = seg[0] && seg[0] !== "new" ? seg[0] : null;
  const [profiles, setProfiles] = useProfiles();
  const selfProf = profiles.find((p) => p.type === "Self");
  const [docs, setDocs] = useDocs();
  const [bf, setBf] = useState(blank());
  const [bErr, setBErr] = useState("");
  const [chart, setChart] = useState("Rasi");
  // The tab is a history step, so Back retraces tab changes one at a time.
  const [tab, setTab] = useStep("kdTab", "Self");
  const [docOpen, setDocOpen] = useState("");
  const [docErr, setDocErr] = useState("");
  const [delId, setDelId] = useState("");
  const [twin, setTwin] = useState(null); // a saved profile with the same name but another date of birth: ask before saving
  const [menu, setMenu] = useState("");
  const [toast, setToast] = useState("");
  const tt = useRef(null);
  const flash = (m) => { setToast(m); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(""), 2600); };
  useEffect(() => () => clearTimeout(tt.current), []);
  useEffect(() => {
    if (mode === "new") { const t = navState && navState.type ? navState.type : "Self"; setBf(blank(t === "Self" && selfProf ? "Family Member" : t)); setBErr(""); }
    if (mode === "edit") { const p = profiles.find((x) => x.id === pid); if (p) setBf(p.type === "Family Member" && !RELS.includes(p.rel) ? { ...p, place: placeStr(p), rel: OTHER_REL, relOther: p.rel } : { ...p, place: placeStr(p) }); setBErr(""); }
    if (mode === "view") { setChart("Rasi"); setDocOpen(""); setDocErr(""); }
  }, [mode, pid]);
  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setMenu(""); };
    const onDown = (e) => { if (!e.target.closest || !e.target.closest("[data-row-menu]")) setMenu(""); };
    document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [menu]);
  useEffect(() => {
    if (!delId) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setDelId(""); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [delId]);

  useEffect(() => {
    if (!twin) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setTwin(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [twin]);
  useEffect(() => setTwin(null), [mode, pid]);

  const prof = profiles.find((p) => p.id === pid);
  const shown = profiles.filter((p) => p.type === tab);
  const typeLocked = mode === "edit" && !!prof && prof.type === "Self";
  const typeOpts = (bf.type === "Other" ? TYPES : FORM_TYPES).filter((t) => t !== "Self" || !selfProf);
  // Back returns to the previous page. Screens opened from inside Birth Profiles carry { kd: true },
  // so Save / Cancel / Delete also step back to it; opened from elsewhere they go to the parent screen.
  const goBack = useGoBack(mode === "list" ? "/profile" : mode === "edit" ? "/kundli/" + pid : "/kundli");
  const open = (to, type) => navigate(to, { state: type ? { kd: true, type } : { kd: true } });
  const leave = (to) => (navState && navState.kd ? navigate(-1) : navigate(to, { replace: true }));
  const setF = (k, v) => { setBf((f) => ({ ...f, [k]: v })); setBErr(""); };
  const setType = (t) => { setBf((f) => ({ ...f, type: t, rel: t === "Self" ? "Self" : t === "Family Member" ? "Son" : "", relOther: "" })); setBErr(""); };
  const tabName = (p) => KD_TABS.find(([t]) => t === p.type)[1];
  // Same name and same date of birth as a saved profile: a red caution shows while typing, and the profile cannot be saved.
  const dup = bf.name.trim() && bf.dob ? profiles.find((p) => p.id !== bf.id && samePerson(p, bf)) : null;
  const save = (sure) => {
    if (dup) { setBErr(""); const el = document.getElementById("kd-b1"); if (el) el.focus(); return; }
    if (!bf.name.trim() || !bf.dob || (!bf.unk && !bf.time)) { setBErr("Enter name, date of birth and time of birth (or mark it unknown)."); return; }
    if (!bf.place.trim()) { setBErr("Enter the place of birth."); return; }
    const { relOther, ...rest } = bf;
    const rel = bf.type === "Self" ? "Self" : bf.type === "Family Member" && bf.rel === OTHER_REL ? (relOther || "").trim() || OTHER_REL : bf.rel || (bf.type === "Other" ? "Other" : bf.rel);
    const fixed = { ...rest, name: bf.name.trim(), time: bf.unk ? "" : bf.time, rel };
    if (fixed.type === "Self" && selfProf && selfProf.id !== fixed.id) { setBErr("You already have a Myself profile. Choose another profile type."); return; }
    // Same name, other date of birth: ask, unless this is an edit that leaves the name and date as they were.
    const same = profiles.find((p) => p.id !== fixed.id && sameName(p, fixed));
    if (same && !sure && !(mode === "edit" && prof && samePerson(prof, fixed))) { setTwin(same); return; }
    setTwin(null);
    if (mode === "edit") { setProfiles((l) => l.map((p) => (p.id === fixed.id ? fixed : p))); flash("Profile updated. Kundli refreshed."); leave("/kundli/" + fixed.id); }
    else { setProfiles((l) => l.concat([fixed])); setDocs((d) => ({ ...d, [fixed.id]: [] })); flash("Profile saved. Kundli generated."); leave("/kundli"); }
  };
  const upload = (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const err = docFileErr(f, sumBytes(docs[pid])); setDocErr(err); if (err) return;
    setDocs((d) => ({ ...d, [pid]: (d[pid] || []).concat([{ name: f.name, size: fsize(f), bytes: f.size }]) })); flash("Document added");
  };
  const confirmDelete = () => { setProfiles((l) => l.filter((p) => p.id !== delId)); setDelId(""); flash("Birth profile deleted"); if (mode === "view") leave("/kundli"); };

  const relLbl = (p) => (p.type === "Self" ? "Myself" : p.type === "Family Member" ? "Family · " + p.rel : "Other" + (p.rel && p.rel !== "Other" ? " · " + p.rel : ""));
  const card = (p) => (
    <article key={p.id} className="flex items-center gap-[12px] px-[14px] py-[10px] to-560:gap-[10px] to-560:px-[12px]">
      <div className={AVATAR + "size-[40px] text-[15px]"}>{ini(p.name)}</div>
      <div className="flex min-w-0 flex-1 flex-col gap-[1px]">
        <div className="flex flex-wrap items-center gap-[8px] font-heading text-[17px]/[1.15] font-bold to-560:text-[16px]/[1.15]">{p.name}<span className={BADGE + "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-muted"}>{relLbl(p)}</span></div>
        <div className={MUTED}>{fmtD(p.dob) + " · " + describe(p).place}</div>
      </div>
      <button className={PILL + "min-h-[38px] px-[14px] to-560:px-[12px] " + PRIMARY} onClick={() => open("/kundli/" + p.id)}>View Kundli</button>
      <div data-row-menu className="relative flex-none">
        <button className={ROUND + "size-[38px]"} aria-label={"More actions for " + p.name} aria-haspopup="menu" aria-expanded={menu === p.id} onClick={() => setMenu(menu === p.id ? "" : p.id)}>⋮</button>
        {menu === p.id ? (
          <div className="absolute top-[42px] right-0 z-[20] flex min-w-[140px] flex-col rounded-[12px] border border-[rgba(var(--ln),.35)] bg-(--surf) p-[4px] shadow-[0_8px_24px_rgba(8,4,30,.5)]" role="menu">
            <button role="menuitem" className={MENU_ITEM + "text-ink [&:hover]:bg-[rgba(var(--gl),.15)]"} onClick={() => { setMenu(""); open("/kundli/" + p.id + "/edit"); }}><Ic d={P.edit} size={16} />Edit</button>
            <button role="menuitem" className={MENU_ITEM + "text-red"} onClick={() => { setMenu(""); setDelId(p.id); }}><Ic d={P.trash} size={16} />Delete</button>
          </div>
        ) : null}
      </div>
    </article>
  );

  const head = (title, back) => (<div className="flex items-center gap-[12px]"><button className={ROUND + "size-[44px]"} aria-label="Back" onClick={goBack}><Ic d={P.back} size={20} /></button><h1 className="m-0 font-heading text-[30px]/[1.1] font-bold to-640:text-[24px]/[1.1]">{title}</h1></div>);
  const info = prof ? describe(prof) : null;
  const cells = prof ? chartCells(prof, chart) : [];
  const myDocs = (docs[pid] || []);

  return (
    <div className="page">
      <div className="font-text text-ink [&_*]:box-border">
        <main className="mx-auto my-0 flex max-w-[980px] flex-col gap-[12px] pb-[40px]">
          {mode === "list" ? (
            <>
              <div className="flex items-center gap-[12px]"><button className={ROUND + "size-[44px]"} aria-label="Back" onClick={goBack}><Ic d={P.back} size={20} /></button><h1 className="m-0 font-heading text-[30px]/[1.1] font-bold to-640:text-[24px]/[1.1]">Birth Profiles &amp; Kundli</h1></div>
              <div className="flex flex-wrap items-center justify-between gap-x-[20px] gap-y-[12px]"><h2 className="m-0 font-heading text-[22px] font-bold">{"Saved birth profiles (" + profiles.length + ")"}</h2>{tab === "Self" && selfProf ? null : <button className={BTN} onClick={() => open("/kundli/new", tab)}><Ic d={P.plus} />Add Birth Profile</button>}</div>
              <div className="mx-0 mt-[4px] mb-[14px] flex flex-wrap gap-[8px]" role="tablist" aria-label="Profile type">{KD_TABS.map(([t, label]) => (<button key={t} role="tab" aria-selected={tab === t} className={pill(tab === t)} onClick={() => setTab(t)}>{label + " (" + profiles.filter((p) => p.type === t).length + ")"}</button>))}</div>
              {shown.length ? <div className={"flex flex-col rounded-[16px] " + LIST}>{shown.map(card)}</div> : (<div className={"flex flex-col items-center gap-[10px] rounded-[20px] px-[20px] py-[36px] text-center " + BOX}><span className="flex size-[56px] items-center justify-center rounded-[50%] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] text-gold"><Ic d={P.star} size={26} /></span><div className={TEXT}>No profiles here yet</div><div className={MUTED}>{KD_EMPTY[tab]}</div><button className={BTN} onClick={() => open("/kundli/new", tab)}>Add Birth Profile</button></div>)}
            </>
          ) : null}

          {(mode === "new" || mode === "edit") ? (
            <>
              {head(mode === "edit" ? "Edit Birth Profile" : "Add Birth Profile", mode === "edit" ? "/kundli/" + pid : "/kundli")}
              {mode === "edit" && !prof ? <div className="rounded-[14px] bg-[rgba(var(--gl),.12)] px-[16px] py-[12px] text-[14px]/[1.45] text-muted">This profile was not found.</div> : (
                <section className={PANEL + " max-w-[760px]"}>
                  <div className={FIELD}><span className={LABEL}>Profile type</span>{typeLocked ? <div className={TEXT}>Myself</div> : <div className="inline-flex flex-wrap gap-[4px] self-start rounded-[12px] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] p-[4px]">{typeOpts.map((t) => (<button key={t} className={segment(bf.type === t)} aria-pressed={bf.type === t} onClick={() => setType(t)}>{t}</button>))}</div>}</div>
                  {bf.type === "Family Member" ? (<div className={FIELD}><label className={LABEL} htmlFor="kd-b0">Relationship</label><select id="kd-b0" className={INPUT + INPUT_LINE} value={bf.rel} onChange={(e) => setF("rel", e.target.value)}>{RELS.map((r) => (<option key={r}>{r}</option>))}</select></div>) : null}
                  {bf.type === "Family Member" && bf.rel === OTHER_REL ? (<div className={FIELD}><label className={LABEL} htmlFor="kd-b0r">Specify the relationship (optional)</label><input id="kd-b0r" className={INPUT + INPUT_LINE} maxLength={30} placeholder="e.g. Cousin, Aunt" value={bf.relOther || ""} onChange={(e) => setF("relOther", e.target.value)} /></div>) : null}
                  {bf.type === "Other" ? (<div className={FIELD}><label className={LABEL} htmlFor="kd-b0o">Relationship / label (optional)</label><input id="kd-b0o" className={INPUT + INPUT_LINE} placeholder="e.g. Friend, Colleague" value={bf.rel} onChange={(e) => setF("rel", e.target.value)} /></div>) : null}
                  <div className="grid grid-cols-2 gap-[14px] to-640:grid-cols-1">
                    <div className={FIELD}><label className={LABEL} htmlFor="kd-b1">Full name</label><input id="kd-b1" className={INPUT + (dup ? INPUT_BAD : INPUT_LINE)} aria-invalid={!!dup} aria-describedby={dup ? "kd-dup" : undefined} value={bf.name} onChange={(e) => setF("name", e.target.value)} /></div>
                    <div className={FIELD}><label className={LABEL} htmlFor="kd-b5">Gender</label><select id="kd-b5" className={INPUT + INPUT_LINE} value={bf.gender} onChange={(e) => setF("gender", e.target.value)}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></div>
                    <div className={FIELD}><label className={LABEL} htmlFor="kd-b2">Date of birth</label><input id="kd-b2" type="date" className={INPUT + (dup ? INPUT_BAD : INPUT_LINE)} aria-invalid={!!dup} value={bf.dob} onChange={(e) => setF("dob", e.target.value)} /></div>
                    <div className={FIELD}><label className={LABEL} htmlFor="kd-b3">Time of birth</label><input id="kd-b3" type="time" className={INPUT + INPUT_LINE} disabled={bf.unk} value={bf.time} onChange={(e) => setF("time", e.target.value)} /></div>
                  </div>
                  {dup ? (
                    <div className="flex items-start gap-[10px] rounded-[14px] border-[1.5px] border-[#ff5a5a] bg-[#4a1424] px-[14px] py-[12px] text-[14px]/[1.4] text-[#ffb3b3] light:border-red light:bg-[color-mix(in_srgb,var(--red)_12%,var(--surf))] light:text-red" id="kd-dup" role="alert"><span className="text-[18px]/[1.2] text-[#ff7b7b] light:text-red" aria-hidden="true">⚠</span><div><b className="block text-[15px] text-[#ff7b7b] light:text-red">{dup.name + " is already saved as " + tabName(dup)}</b>Same name and date of birth, so this person can’t be added again.</div></div>
                  ) : null}
                  <label className="flex cursor-pointer items-center gap-[10px] text-[15px] [&>input]:size-[20px] [&>input]:accent-[#5a3cc0]"><input type="checkbox" checked={bf.unk} onChange={() => setF("unk", !bf.unk)} />I don’t know the birth time</label>
                  <PlaceField wrapClass={FIELD} labelClass={LABEL} inputClass={INPUT + INPUT_LINE} value={bf.place} onChange={(v) => setF("place", v)} />
                  {bErr ? <div className="text-[14px] text-red">{bErr}</div> : null}
                  <div className="flex flex-wrap items-center justify-end gap-[8px]"><button className={BTN2} onClick={() => leave(mode === "edit" ? "/kundli/" + pid : "/kundli")}>Cancel</button><button className={BTN} onClick={() => save(false)}>Save Profile</button></div>
                </section>
              )}
            </>
          ) : null}

          {mode === "view" ? (
            <>
              {head("Birth Profile Details", "/kundli")}
              {!prof ? <div className="rounded-[14px] bg-[rgba(var(--gl),.12)] px-[16px] py-[12px] text-[14px]/[1.45] text-muted">This profile was not found.</div> : (
                <>
                  <section className={PANEL}>
                    <div className="flex flex-wrap items-center gap-[14px]"><div className={AVATAR + "size-[64px] text-[22px]"}>{ini(prof.name)}</div><div className="flex min-w-0 flex-1 flex-col gap-[4px]"><div className="font-heading text-[20px]/[1.15] font-bold">{prof.name}</div><div className="flex flex-wrap gap-[6px]"><span className={BADGE + "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-muted"}>{relLbl(prof)}</span>{prof.sample ? null : <span className={BADGE + "bg-[rgba(var(--gn),.2)] text-green"}>Added by you</span>}</div></div><button className={BTN2} onClick={() => open("/kundli/" + prof.id + "/edit")}><Ic d={P.edit} size={16} />Edit</button></div>
                    <dl className={FACTS}><dt>Date of birth</dt><dd>{fmtD(prof.dob)}</dd><dt>Time of birth</dt><dd>{fmtT(prof)}</dd><dt>Birth place</dt><dd>{info.placeFull}</dd><dt>Gender</dt><dd>{info.gender}</dd></dl>
                  </section>

                                    <section className={PANEL}>
                    <div className="flex flex-wrap gap-[8px]" role="tablist" aria-label="Chart">{CHARTS.map((c) => (<button key={c} role="tab" aria-selected={chart === c} className={pill(chart === c)} onClick={() => setChart(c)}>{c}</button>))}</div>
                    <div className="flex flex-wrap items-center gap-[16px]">
                      <div className="grid aspect-square w-[min(100%,360px)] flex-none grid-cols-[repeat(4,1fr)] grid-rows-[repeat(4,1fr)] rounded-[6px] border-[1.5px] border-[rgba(var(--ln),.5)]" aria-label={chart + " chart"}>
                        {cells.map((c) => (<div key={c.sign} className="flex min-w-0 flex-col gap-[2px] overflow-hidden border border-[rgba(var(--ln),.35)] px-[6px] py-[4px]" style={{ gridRow: c.r, gridColumn: c.c }}><span className="text-[11px] text-muted">{c.sign}</span><span className="text-[13px] font-bold text-em [overflow-wrap:anywhere]">{c.pl}</span></div>))}
                        <div className="col-[2/4] row-[2/4] flex flex-col items-center justify-center gap-[2px] border border-[rgba(var(--ln),.35)] p-[6px] text-center"><div className={TEXT}>{chart + " chart"}</div><div className={MUTED}>{prof.name}</div></div>
                      </div>
                      <dl className={FACTS + " min-w-[200px]"}><dt>Moon sign</dt><dd>{info.moon}</dd><dt>Lagna</dt><dd>{info.lagna}</dd><dt>Nakshatra</dt><dd>{info.nak}</dd></dl>
                    </div>
                    <div className={MUTED}>{prof.unk ? "Birth time unknown: ascendant-based views are approximate." : ""}</div>
                  </section>

                  <h2 className="m-0 font-heading text-[22px] font-bold">Uploaded documents</h2>
                  <section className={"flex flex-col overflow-hidden rounded-[20px] " + LIST}>
                    {myDocs.map((d, i) => (
                      <div key={d.name + i}>
                        <div className="flex flex-wrap items-center gap-[12px] px-[18px] py-[12px]"><span className="flex size-[38px] flex-none items-center justify-center rounded-[12px] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-acc"><Ic d={P.doc} /></span><div className="flex min-w-0 flex-[1_1_120px] flex-col gap-[4px]"><div className={TEXT + " min-w-0 [overflow-wrap:anywhere]"}>{d.name}</div><div className={MUTED}>{d.size}</div></div>
                          <button className={BTN2} onClick={() => setDocOpen(docOpen === d.name ? "" : d.name)}>{docOpen === d.name ? "Hide" : "View"}</button>
                          <button className={PILL + "min-h-[44px] px-[18px] border-[rgba(240,120,120,.5)] bg-[rgba(240,120,120,.1)] text-red " + HOVER} onClick={() => setDocs((x) => ({ ...x, [pid]: myDocs.filter((_, j) => j !== i) }))}>Remove</button></div>
                        {docOpen === d.name ? <div className="mx-[18px] mt-0 mb-[12px] rounded-[12px] border border-dashed border-[rgba(var(--ln),.5)] p-[16px] text-[14px] text-muted">{"Preview: " + d.name}</div> : null}
                      </div>
                    ))}
                    {myDocs.length === 0 ? <div className={PAD + " " + MUTED}>No documents uploaded.</div> : null}
                    <div className={PAD}><label className={BTN2 + " relative text-[14px]! font-semibold! [&>input]:absolute [&>input]:inset-0 [&>input]:cursor-pointer [&>input]:opacity-0"}><Ic d={P.up} size={16} />Upload JPG, PNG or PDF<input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={upload} /></label>{docErr ? <div className="text-[14px] text-red" role="alert">{docErr}</div> : null}<div className={MUTED}>{limitText + " " + usedText(sumBytes(myDocs)) + ". Documents are separate from the generated Kundli."}</div></div>
                  </section>
                </>
              )}
            </>
          ) : null}
        </main>

        {twin ? (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(10,6,30,.6)] p-[16px]" onMouseDown={(e) => { if (e.target === e.currentTarget) setTwin(null); }}>
            <div className="flex w-full max-w-[440px] flex-col gap-[14px] rounded-[20px] border border-[rgba(var(--ln),.3)] bg-(--surf) p-[22px] text-ink shadow-[0_24px_60px_rgba(8,4,30,.5)]" role="dialog" aria-modal="true" aria-label="Is this a different person?">
              <div className="font-heading text-[24px] font-bold">Is this a different person?</div>
              <div className={MUTED}>{twin.name + " is already saved as " + tabName(twin) + ", born " + fmtD(twin.dob) + ". You entered " + fmtD(bf.dob) + "."}</div>
              <div className="flex flex-wrap items-center justify-end gap-[8px]"><button className={BTN2} autoFocus onClick={() => setTwin(null)}>Go back</button><button className={BTN} onClick={() => save(true)}>Yes, save</button></div>
            </div>
          </div>
        ) : null}

        {delId ? (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(10,6,30,.6)] p-[16px]" onMouseDown={(e) => { if (e.target === e.currentTarget) setDelId(""); }}>
            <div className="flex w-full max-w-[440px] flex-col gap-[14px] rounded-[20px] border border-[rgba(var(--ln),.3)] bg-(--surf) p-[22px] text-ink shadow-[0_24px_60px_rgba(8,4,30,.5)]" role="dialog" aria-modal="true" aria-label="Delete birth profile">
              <div className="font-heading text-[24px] font-bold">Delete this birth profile?</div>
              <div className={MUTED}>{(profiles.find((p) => p.id === delId) || { name: "" }).name + "’s details, Kundli and uploaded documents will be removed from your account."}</div>
              <div className="flex flex-wrap items-center justify-end gap-[8px]"><button className={BTN2} onClick={() => setDelId("")}>Cancel</button><button className={PILL + "min-h-[44px] px-[18px] border-[rgba(240,120,120,.5)] bg-[rgba(240,120,120,.14)] text-red"} onClick={confirmDelete}>Delete</button></div>
            </div>
          </div>
        ) : null}
        {toast ? <div role="status" className="fixed bottom-[24px] left-[50%] z-[80] max-w-[calc(100%-24px)] rounded-[12px] border border-[rgba(var(--ln),.35)] bg-(--surf) px-[18px] py-[12px] text-[14px] text-ink shadow-[0_8px_24px_rgba(8,4,30,.5)] [transform:translateX(-50%)]">{toast}</div> : null}
      </div>
    </div>
  );
}

export default Kundli;
