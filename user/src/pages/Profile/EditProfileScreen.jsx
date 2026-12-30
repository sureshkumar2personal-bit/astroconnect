import React, { useRef } from "react";
import { useApp } from "../../context/AppContext";
import { ini, mobM, emM, LANGS, PHOTO_TYPES, verifyStart } from "./profileData";
import { totalErr, limitText } from "../../data/uploadLimits";
import { Group, Row, Field, Ic, AVATAR, MUTED, TEXT, PAD, BTNS, BTN, BTN2, ERROR, INPUT, FIELD, LABEL, PHOTO, segButton } from "./ui";
import { useProfiles, setProfiles, setDocs } from "../../data/savedProfiles";
import PlaceField from "../../components/PlaceField/PlaceField";

// Edit Profile: photo, name, verified contacts, language and theme. Prototype data only.
export default function EditProfileScreen({ s, set, toast, go }) {
  const app = useApp();
  const ed = s.ed;
  const [profiles] = useProfiles();
  const me = profiles.find((x) => x.type === "Self");
  const setEd = (p) => set((x) => ({ ed: { ...x.ed, ...p } }));
  const fileRef = useRef(null);
  // Photo: pick a file from this device; JPG, PNG or WEBP; counted against the shared upload total (data/uploadLimits.js).
  const pickPhoto = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
    if (PHOTO_TYPES.indexOf(f.type) < 0) { setEd({ photoErr: "Choose a JPG, PNG or WEBP picture." }); return; }
    { const tErr = totalErr(0, f); if (tErr) { setEd({ photoErr: tErr }); return; } }
    if (ed.photoUrl && ed.photoUrl !== s.photoUrl) URL.revokeObjectURL(ed.photoUrl);
    setEd({ photo: true, photoUrl: URL.createObjectURL(f), photoErr: "" }); toast("New photo selected. Save to keep it.");
  };
  const save = () => {
    if (!ed.name.trim()) { set({ nameErr: true }); return; }
    // Gender, date of birth and place of birth are kept on the My Self birth profile.
    const vals = { gender: ed.gender, dob: ed.dob, place: ed.place.trim() };
    if (me) setProfiles((l) => l.map((x) => (x.id === me.id ? { ...x, ...vals } : x)));
    else if (ed.dob && vals.place) { const rec = { id: "n" + Date.now(), type: "Self", rel: "Self", name: ed.name.trim(), time: "", unk: true, sample: false, ...vals }; setProfiles((l) => l.concat([rec])); setDocs((d) => ({ ...d, [rec.id]: [] })); }
    app.saveProfile(ed.name.trim(), app.profile);
    set({ lang: ed.lang, photo: ed.photo, photoUrl: ed.photoUrl, nameErr: false });
    if ((ed.theme === "Dark") !== !!app.isDark) app.toggleTheme();
    toast("Profile updated"); go("/profile");
  };
  return (
    <>
      <Group>
        <div className={PAD + "items-center gap-[16px]"}>
          <div className={AVATAR + "size-[72px] text-[24px]"}>{ed.photoUrl ? <img className={PHOTO} src={ed.photoUrl} alt="Your profile photo" /> : ed.photo ? ini(ed.name || app.pname) : "+"}</div>
          <div><div className={TEXT}>Profile photo</div>
            <input ref={fileRef} type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={pickPhoto} tabIndex={-1} aria-hidden="true" />
            <div className={BTNS}><button className={BTN2} onClick={() => fileRef.current && fileRef.current.click()}><Ic n="camera" size={16} />Upload photo</button><button className={BTN2} onClick={() => setEd({ photo: false, photoUrl: "", photoErr: "" })}>Remove</button></div>
            <div className={MUTED}>{"JPG, PNG or WEBP. " + limitText}</div>
            {ed.photoErr ? <div className={ERROR}>{ed.photoErr}</div> : null}</div>
        </div>
      </Group>
      <Group>
        <div className={PAD + "flex-col gap-[12px]"}>
          <Field id="pf-e1" label="Full name"><input id="pf-e1" className={INPUT + " min-h-[48px] w-full"} value={ed.name} onChange={(e) => { setEd({ name: e.target.value }); set({ nameErr: false }); }} /></Field>
          {s.nameErr ? <div className={ERROR}>Full name is required.</div> : null}
        </div>
        <Row icon="phone" label={<span className={MUTED}>Mobile number</span>} sub={s.mobile ? mobM(s.mobile) : "Not added"} right={<button className={BTN2} onClick={() => set(verifyStart(s, "mobile"))}>{s.mobile ? "Change" : "Add"}</button>} />
        <Row icon="mail" label={<span className={MUTED}>Email address</span>} sub={s.email ? emM(s.email) : "Not added"} right={<button className={BTN2} onClick={() => set(verifyStart(s, "email"))}>{s.email ? "Change" : "Add"}</button>} />
        <div className={PAD + "flex-col gap-[12px]"}>
          <Field id="pf-e4" label="Gender"><select id="pf-e4" className={INPUT + " min-h-[48px] w-full"} value={ed.gender} onChange={(e) => setEd({ gender: e.target.value })}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></Field>
          <Field id="pf-e5" label="Date of birth"><input id="pf-e5" type="date" className={INPUT + " min-h-[48px] w-full"} max={new Date().toISOString().slice(0, 10)} value={ed.dob} onChange={(e) => setEd({ dob: e.target.value })} /></Field>
          <PlaceField id="pf-e6" value={ed.place} onChange={(v) => setEd({ place: v })} wrapClass={FIELD} labelClass={LABEL} inputClass={INPUT + " min-h-[48px] w-full"} />
          <div className={MUTED}>{me ? "Gender, date of birth and place of birth come from your My Self birth profile." : "Add a date and place of birth to create your My Self birth profile."}</div>
        </div>
        <div className={PAD + "flex-col gap-[12px]"}>
          <Field id="pf-e3" label="Language"><select id="pf-e3" className={INPUT + " min-h-[48px] w-full"} value={ed.lang} onChange={(e) => setEd({ lang: e.target.value })}>{LANGS.map((l) => (<option key={l}>{l}</option>))}</select></Field>
          <div className={FIELD}><span className={LABEL}>Theme</span>
            <div className="inline-flex gap-[4px] self-start rounded-[12px] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] p-[4px]">{["Light", "Dark"].map((t) => (<button key={t} className={segButton(ed.theme === t)} aria-pressed={ed.theme === t} onClick={() => setEd({ theme: t })}>{t}</button>))}</div></div>
        </div>
      </Group>
      <div className={BTNS + " justify-end"}><button className={BTN2} onClick={() => go("/profile")}>Cancel</button><button className={BTN} onClick={save}>Save Changes</button></div>
    </>
  );
}
