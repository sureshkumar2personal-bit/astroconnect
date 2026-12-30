import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useProfiles } from "../../data/savedProfiles";
import { placeStr } from "../Kundli/kundliData";
import { INIT, ini, mobM, langOf, loadPrefs, savePrefs } from "./profileData";
import { Group, Row, Back, AVATAR, ROW_TEXT, MUTED, GROUP, NOTE, NOTE_TONE, BTN2, LINK, PHOTO } from "./ui";
import EditProfileScreen from "./EditProfileScreen";
import NotifPrefs from "./NotifPrefs";
import Security from "./Security";
import Privacy from "./Privacy";
import LanguageScreen from "./LanguageScreen";
import ReminderPrefs from "./ReminderPrefs";
import DeactivateAccount from "./DeactivateAccount";
import DeleteAccount from "./DeleteAccount";
import Sheets from "./Sheets";
import BackButton, { useGoBack } from "../../components/BackButton/BackButton";

const TITLES = { edit: "Edit Profile", notifications: "Notification Preferences", security: "Login & Security", privacy: "Privacy & Visibility", language: "Default Language", reminders: "Reminder Preferences", deactivate: "Deactivate Account", delete: "Delete Account" };
const SCREENS = ["hub", ...Object.keys(TITLES)];

// Profile section: compact hub plus Edit Profile and the account settings screens.
// Routes /profile and /profile/<screen>. Prototype data only: nothing here changes the real account.
function Profile() {
  const app = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const screen = pathname.replace(/^\/profile\/?/, "").split("/")[0] || "hub";
  const [s, setS] = useState(() => ({ ...INIT, ...loadPrefs() }));
  const [profiles] = useProfiles();
  const [toast, setToastMsg] = useState("");
  const timers = useRef([]);
  const set = (p) => setS((x) => ({ ...x, ...(typeof p === "function" ? p(x) : p) }));
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); return t; };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { savePrefs(s); }, [s.lang, s.dailyTime, s.remedyOn, s.remedyTime, s.google, s.out]);
  const showToast = (msg) => { setToastMsg(msg); later(() => setToastMsg((t) => (t === msg ? "" : t)), 2600); };
  useEffect(() => {
    if (!s.modal) return undefined;
    const onKey = (e) => { if (e.key === "Escape") set({ modal: "" }); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [s.modal]);
  const go = (p) => navigate(p);
  const goBack = useGoBack("/profile");
  // The Edit screen starts from the saved values each time it opens.
  useEffect(() => { if (screen === "edit") { const me = profiles.find((x) => x.type === "Self"); set({ ed: { name: app.pname, gender: me ? me.gender || "" : "", dob: me ? me.dob || "" : "", place: me ? placeStr(me) : "", lang: langOf(s.lang), theme: app.isDark ? "Dark" : "Light", photo: s.photo, photoUrl: s.photoUrl, photoErr: "" }, nameErr: false }); } }, [screen]);

  // Small cue when the account holder's own birth details are not complete.
  const self = profiles.find((p) => p.type === "Self");
  const cue = !self ? { t: "Add your birth details", to: "/kundli/new" } : self.unk || !self.time ? { t: "Add your birth time", to: "/kundli/" + self.id + "/edit" } : null;

  const ctx = { s, set, toast: showToast, go, later };
  return (
    <div className="page">
      <div className="font-text text-ink [&_*]:box-border [&_.btn-g]:[font:inherit]">
        <main className="mx-auto my-0 flex max-w-[760px] flex-col gap-[14px] pb-[40px]">
          {screen !== "hub" && TITLES[screen] ? <Back title={TITLES[screen]} onBack={goBack} /> : null}

          {screen === "hub" ? (
            <>
              <BackButton fallback="/" />
              <section className="flex items-center gap-[14px] px-[2px] py-[4px]">
                <div className={AVATAR + "size-[56px] text-[20px]"}>{s.photoUrl ? <img className={PHOTO} src={s.photoUrl} alt="Your profile photo" /> : s.photo ? ini(app.pname) : "+"}</div>
                <div className={ROW_TEXT}><h1 className="m-0 font-heading text-[24px]/[1.1] font-bold">{app.pname}</h1><div className={MUTED}>{mobM(s.mobile)}</div></div>
                <button className={BTN2 + " to-560:px-[14px]"} onClick={() => go("/profile/edit")}>Edit Profile</button>
              </section>
              {cue ? <div className="flex flex-wrap items-center gap-[10px] rounded-[12px] bg-[rgba(var(--gd),.16)] px-[14px] py-[8px] text-[14px] text-gold">Birth details incomplete. <button className={LINK + " min-h-[32px] px-[6px] text-inherit"} onClick={() => go(cue.to)}>{cue.t}</button></div> : null}
              <Group>
                <Row icon="star" label="Birth Profiles & Kundli" onClick={() => go("/kundli")} chev />
                <Row icon="help" label="Help & Support" onClick={() => go("/help")} chev />
              </Group>
              <h2 className="m-0 font-text text-[13px] font-bold tracking-[.04em] text-muted uppercase">Account Settings</h2>
              <Group>
                <Row icon="bell" label="Notification Preferences" onClick={() => go("/profile/notifications")} chev />
                <Row icon="lock" label="Login & Security" onClick={() => go("/profile/security")} chev />
                <Row icon="eye" label="Privacy & Visibility" onClick={() => go("/profile/privacy")} chev />
              </Group>
              <div className={GROUP + "border-[rgba(240,120,120,.4)]"}>
                <Row icon="pause" tone="d" label="Deactivate Account" onClick={() => go("/profile/deactivate")} chev />
                <Row icon="trash" tone="d" label="Delete Account" onClick={() => go("/profile/delete")} chev />
              </div>
              <Group>
                <Row icon="logout" label="Logout" onClick={() => set({ modal: "logout" })} chev />
              </Group>
            </>
          ) : null}
          {screen === "edit" ? <EditProfileScreen {...ctx} /> : null}
          {screen === "notifications" ? <NotifPrefs {...ctx} /> : null}
          {screen === "security" ? <Security {...ctx} /> : null}
          {screen === "privacy" ? <Privacy {...ctx} /> : null}
          {screen === "language" ? <LanguageScreen {...ctx} /> : null}
          {screen === "reminders" ? <ReminderPrefs {...ctx} /> : null}
          {screen === "deactivate" ? <DeactivateAccount {...ctx} /> : null}
          {screen === "delete" ? <DeleteAccount {...ctx} /> : null}
          {!SCREENS.includes(screen) ? <div className={NOTE + NOTE_TONE.i}>This screen was not found.</div> : null}
        </main>
        <Sheets s={s} set={set} toast={showToast} onLogout={app.logout} />
        {toast ? <div role="status" className="fixed bottom-[24px] left-[50%] z-[80] max-w-[calc(100%-24px)] rounded-[12px] border border-[rgba(var(--ln),.35)] bg-(--surf) px-[18px] py-[12px] text-[14px] text-ink shadow-[0_8px_24px_rgba(8,4,30,.5)] [transform:translateX(-50%)]">{toast}</div> : null}
      </div>
    </div>
  );
}

export default Profile;
