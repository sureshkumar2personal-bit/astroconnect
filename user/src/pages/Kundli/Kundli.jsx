import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useProfiles, useDocs, sameName, samePerson } from "../../data/savedProfiles";
import { placeStr, RELS, CHARTS, TYPES, ini, fmtD, fmtT, fsize, docFileErr, describe, chartCells } from "./kundliData";
import "./Kundli.css";
import { sumBytes, usedText, limitText } from "../../data/uploadLimits";
import PlaceField from "../../components/PlaceField/PlaceField";
import { useGoBack, useStep } from "../../components/BackButton/BackButton";

const Ic = ({ d, size = 18, w = 1.9 }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>);
const P = { plus: "M12 5v14M5 12h14", eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", back: "M15 18l-6-6 6-6", doc: "M7 3h7l5 5v13H7zM14 3v5h5", up: "M12 16V5M7 10l5-5 5 5M5 20h14", star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" };
const blank = (type = "Self") => ({ id: "n" + Date.now(), type, rel: type === "Self" ? "Self" : type === "Family Member" ? "Son" : "", gender: "", name: "", dob: "", time: "", unk: false, place: "", sample: false });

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
    const onDown = (e) => { if (!e.target.closest || !e.target.closest(".kd-mw")) setMenu(""); };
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
    <article key={p.id} className="kd-rowi">
      <div className="kd-av">{ini(p.name)}</div>
      <div className="kd-rt">
        <div className="kd-name">{p.name}<span className="kd-b nt">{relLbl(p)}</span></div>
        <div className="kd-mut">{fmtD(p.dob) + " · " + describe(p).place}</div>
      </div>
      <button className="kd-btn kd-sm" onClick={() => open("/kundli/" + p.id)}>View Kundli</button>
      <div className="kd-mw">
        <button className="kd-ib kd-dots" aria-label={"More actions for " + p.name} aria-haspopup="menu" aria-expanded={menu === p.id} onClick={() => setMenu(menu === p.id ? "" : p.id)}>⋮</button>
        {menu === p.id ? (
          <div className="kd-menu" role="menu">
            <button role="menuitem" onClick={() => { setMenu(""); open("/kundli/" + p.id + "/edit"); }}><Ic d={P.edit} size={16} />Edit</button>
            <button role="menuitem" className="kd-danger" onClick={() => { setMenu(""); setDelId(p.id); }}><Ic d={P.trash} size={16} />Delete</button>
          </div>
        ) : null}
      </div>
    </article>
  );

  const head = (title, back) => (<div className="kd-top"><button className="kd-ib" aria-label="Back" onClick={goBack}><Ic d={P.back} size={20} /></button><h1>{title}</h1></div>);
  const info = prof ? describe(prof) : null;
  const cells = prof ? chartCells(prof, chart) : [];
  const myDocs = (docs[pid] || []);

  return (
    <div className="kundli-page page">
      <div className="kdp">
        <main className="kd-wrap">
          {mode === "list" ? (
            <>
              <div className="kd-top"><button className="kd-ib" aria-label="Back" onClick={goBack}><Ic d={P.back} size={20} /></button><h1>Birth Profiles &amp; Kundli</h1></div>
              <div className="kd-listhead"><h2 className="kd-h">{"Saved birth profiles (" + profiles.length + ")"}</h2>{tab === "Self" && selfProf ? null : <button className="kd-btn" onClick={() => open("/kundli/new", tab)}><Ic d={P.plus} />Add Birth Profile</button>}</div>
              <div className="kd-pills kd-tabs" role="tablist" aria-label="Profile type">{KD_TABS.map(([t, label]) => (<button key={t} role="tab" aria-selected={tab === t} className={"kd-pill" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>{label + " (" + profiles.filter((p) => p.type === t).length + ")"}</button>))}</div>
              {shown.length ? <div className="kd-panel kd-list kd-rows">{shown.map(card)}</div> : (<div className="kd-empty"><span className="kd-eico"><Ic d={P.star} size={26} /></span><div className="kd-t">No profiles here yet</div><div className="kd-mut">{KD_EMPTY[tab]}</div><button className="kd-btn" onClick={() => open("/kundli/new", tab)}>Add Birth Profile</button></div>)}
            </>
          ) : null}

          {(mode === "new" || mode === "edit") ? (
            <>
              {head(mode === "edit" ? "Edit Birth Profile" : "Add Birth Profile", mode === "edit" ? "/kundli/" + pid : "/kundli")}
              {mode === "edit" && !prof ? <div className="kd-note">This profile was not found.</div> : (
                <section className="kd-panel kd-form">
                  <div className="kd-fld"><span className="kd-lbl">Profile type</span>{typeLocked ? <div className="kd-t">Myself</div> : <div className="kd-seg">{typeOpts.map((t) => (<button key={t} className={bf.type === t ? "on" : ""} aria-pressed={bf.type === t} onClick={() => setType(t)}>{t}</button>))}</div>}</div>
                  {bf.type === "Family Member" ? (<div className="kd-fld"><label className="kd-lbl" htmlFor="kd-b0">Relationship</label><select id="kd-b0" className="kd-inp" value={bf.rel} onChange={(e) => setF("rel", e.target.value)}>{RELS.map((r) => (<option key={r}>{r}</option>))}</select></div>) : null}
                  {bf.type === "Family Member" && bf.rel === OTHER_REL ? (<div className="kd-fld"><label className="kd-lbl" htmlFor="kd-b0r">Specify the relationship (optional)</label><input id="kd-b0r" className="kd-inp" maxLength={30} placeholder="e.g. Cousin, Aunt" value={bf.relOther || ""} onChange={(e) => setF("relOther", e.target.value)} /></div>) : null}
                  {bf.type === "Other" ? (<div className="kd-fld"><label className="kd-lbl" htmlFor="kd-b0o">Relationship / label (optional)</label><input id="kd-b0o" className="kd-inp" placeholder="e.g. Friend, Colleague" value={bf.rel} onChange={(e) => setF("rel", e.target.value)} /></div>) : null}
                  <div className="kd-two">
                    <div className="kd-fld"><label className="kd-lbl" htmlFor="kd-b1">Full name</label><input id="kd-b1" className={"kd-inp" + (dup ? " bad" : "")} aria-invalid={!!dup} aria-describedby={dup ? "kd-dup" : undefined} value={bf.name} onChange={(e) => setF("name", e.target.value)} /></div>
                    <div className="kd-fld"><label className="kd-lbl" htmlFor="kd-b5">Gender</label><select id="kd-b5" className="kd-inp" value={bf.gender} onChange={(e) => setF("gender", e.target.value)}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></div>
                    <div className="kd-fld"><label className="kd-lbl" htmlFor="kd-b2">Date of birth</label><input id="kd-b2" type="date" className={"kd-inp" + (dup ? " bad" : "")} aria-invalid={!!dup} value={bf.dob} onChange={(e) => setF("dob", e.target.value)} /></div>
                    <div className="kd-fld"><label className="kd-lbl" htmlFor="kd-b3">Time of birth</label><input id="kd-b3" type="time" className="kd-inp" disabled={bf.unk} value={bf.time} onChange={(e) => setF("time", e.target.value)} /></div>
                  </div>
                  {dup ? (
                    <div className="kd-caution" id="kd-dup" role="alert"><span aria-hidden="true">⚠</span><div><b>{dup.name + " is already saved as " + tabName(dup)}</b>Same name and date of birth, so this person can’t be added again.</div></div>
                  ) : null}
                  <label className="kd-ck"><input type="checkbox" checked={bf.unk} onChange={() => setF("unk", !bf.unk)} />I don’t know the birth time</label>
                  <PlaceField value={bf.place} onChange={(v) => setF("place", v)} />
                  {bErr ? <div className="kd-err">{bErr}</div> : null}
                  <div className="kd-btns kd-end"><button className="kd-btn2" onClick={() => leave(mode === "edit" ? "/kundli/" + pid : "/kundli")}>Cancel</button><button className="kd-btn" onClick={() => save(false)}>Save Profile</button></div>
                </section>
              )}
            </>
          ) : null}

          {mode === "view" ? (
            <>
              {head("Birth Profile Details", "/kundli")}
              {!prof ? <div className="kd-note">This profile was not found.</div> : (
                <>
                  <section className="kd-panel">
                    <div className="kd-chead"><div className="kd-av lg">{ini(prof.name)}</div><div className="kd-rt"><div className="kd-name">{prof.name}</div><div className="kd-badges"><span className="kd-b nt">{relLbl(prof)}</span>{prof.sample ? null : <span className="kd-b ok">Added by you</span>}</div></div><button className="kd-btn2" onClick={() => open("/kundli/" + prof.id + "/edit")}><Ic d={P.edit} size={16} />Edit</button></div>
                    <dl className="kd-kv"><dt>Date of birth</dt><dd>{fmtD(prof.dob)}</dd><dt>Time of birth</dt><dd>{fmtT(prof)}</dd><dt>Birth place</dt><dd>{info.placeFull}</dd><dt>Gender</dt><dd>{info.gender}</dd></dl>
                  </section>

                                    <section className="kd-panel">
                    <div className="kd-pills" role="tablist" aria-label="Chart">{CHARTS.map((c) => (<button key={c} role="tab" aria-selected={chart === c} className={"kd-pill" + (chart === c ? " on" : "")} onClick={() => setChart(c)}>{c}</button>))}</div>
                    <div className="kd-chartwrap">
                      <div className="kd-chart" aria-label={chart + " chart"}>
                        {cells.map((c) => (<div key={c.sign} className="kd-cell" style={{ gridRow: c.r, gridColumn: c.c }}><span className="kd-sign">{c.sign}</span><span className="kd-pl">{c.pl}</span></div>))}
                        <div className="kd-centre"><div className="kd-t">{chart + " chart"}</div><div className="kd-mut">{prof.name}</div></div>
                      </div>
                      <dl className="kd-kv kd-side"><dt>Moon sign</dt><dd>{info.moon}</dd><dt>Lagna</dt><dd>{info.lagna}</dd><dt>Nakshatra</dt><dd>{info.nak}</dd></dl>
                    </div>
                    <div className="kd-mut">{prof.unk ? "Birth time unknown: ascendant-based views are approximate." : ""}</div>
                  </section>

                  <h2 className="kd-h">Uploaded documents</h2>
                  <section className="kd-panel kd-list">
                    {myDocs.map((d, i) => (
                      <div key={d.name + i}>
                        <div className="kd-row"><span className="kd-ico"><Ic d={P.doc} /></span><div className="kd-rt"><div className="kd-t">{d.name}</div><div className="kd-mut">{d.size}</div></div>
                          <button className="kd-btn2" onClick={() => setDocOpen(docOpen === d.name ? "" : d.name)}>{docOpen === d.name ? "Hide" : "View"}</button>
                          <button className="kd-btn2 kd-danger" onClick={() => setDocs((x) => ({ ...x, [pid]: myDocs.filter((_, j) => j !== i) }))}>Remove</button></div>
                        {docOpen === d.name ? <div className="kd-prev">{"Preview: " + d.name}</div> : null}
                      </div>
                    ))}
                    {myDocs.length === 0 ? <div className="kd-pad kd-mut">No documents uploaded.</div> : null}
                    <div className="kd-pad"><label className="kd-btn2 kd-file"><Ic d={P.up} size={16} />Upload JPG, PNG or PDF<input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={upload} /></label>{docErr ? <div className="kd-err" role="alert">{docErr}</div> : null}<div className="kd-mut">{limitText + " " + usedText(sumBytes(myDocs)) + ". Documents are separate from the generated Kundli."}</div></div>
                  </section>
                </>
              )}
            </>
          ) : null}
        </main>

        {twin ? (
          <div className="kd-ov" onMouseDown={(e) => { if (e.target === e.currentTarget) setTwin(null); }}>
            <div className="kd-sheet" role="dialog" aria-modal="true" aria-label="Is this a different person?">
              <div className="kd-sh">Is this a different person?</div>
              <div className="kd-mut">{twin.name + " is already saved as " + tabName(twin) + ", born " + fmtD(twin.dob) + ". You entered " + fmtD(bf.dob) + "."}</div>
              <div className="kd-btns kd-end"><button className="kd-btn2" autoFocus onClick={() => setTwin(null)}>Go back</button><button className="kd-btn" onClick={() => save(true)}>Yes, save</button></div>
            </div>
          </div>
        ) : null}

        {delId ? (
          <div className="kd-ov" onMouseDown={(e) => { if (e.target === e.currentTarget) setDelId(""); }}>
            <div className="kd-sheet" role="dialog" aria-modal="true" aria-label="Delete birth profile">
              <div className="kd-sh">Delete this birth profile?</div>
              <div className="kd-mut">{(profiles.find((p) => p.id === delId) || { name: "" }).name + "’s details, Kundli and uploaded documents will be removed from your account."}</div>
              <div className="kd-btns kd-end"><button className="kd-btn2" onClick={() => setDelId("")}>Cancel</button><button className="kd-btn3" onClick={confirmDelete}>Delete</button></div>
            </div>
          </div>
        ) : null}
        {toast ? <div role="status" className="kd-toast">{toast}</div> : null}
      </div>
    </div>
  );
}

export default Kundli;
