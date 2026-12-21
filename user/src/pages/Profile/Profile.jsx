import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useProfiles } from "../../data/savedProfiles";
import { INIT, ini, mobM, loadPrefs, savePrefs } from "./profileData";
import { Group, Row, Back } from "./ui";
import EditProfileScreen from "./EditProfileScreen";
import NotifPrefs from "./NotifPrefs";
import Security from "./Security";
import Privacy from "./Privacy";
import LanguageScreen from "./LanguageScreen";
import ReminderPrefs from "./ReminderPrefs";
import DeactivateAccount from "./DeactivateAccount";
import DeleteAccount from "./DeleteAccount";
import Sheets from "./Sheets";
import "./Profile.css";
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
  useEffect(() => { savePrefs(s); }, [s.lang, s.dailyTime, s.remedyOn, s.remedyTime]);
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
  useEffect(() => { if (screen === "edit") set({ ed: { name: app.pname, lang: s.lang, theme: app.isDark ? "Dark" : "Light", photo: s.photo }, nameErr: false }); }, [screen]);

  // Small cue when the account holder's own birth details are not complete.
  const self = profiles.find((p) => p.type === "Self");
  const cue = !self ? { t: "Add your birth details", to: "/kundli/new" } : self.unk || !self.time ? { t: "Add your birth time", to: "/kundli/" + self.id + "/edit" } : null;

  const ctx = { s, set, toast: showToast, go, later };
  return (
    <div className="profile-page page">
      <div className="pfp">
        <main className="pf-wrap">
          {screen !== "hub" && TITLES[screen] ? <Back title={TITLES[screen]} onBack={goBack} /> : null}

          {screen === "hub" ? (
            <>
              <BackButton fallback="/" />
              <section className="pf-hero pf-flat">
                <div className="pf-av">{s.photo ? ini(app.pname) : "+"}</div>
                <div className="pf-rt"><h1 className="pf-name">{app.pname}</h1><div className="pf-mut">{mobM(s.mobile)} · <span className="pf-ver">✓ Verified</span></div></div>
                <button className="pf-btn2" onClick={() => go("/profile/edit")}>Edit Profile</button>
              </section>
              {cue ? <div className="pf-cue">Birth details incomplete. <button className="pf-link" onClick={() => go(cue.to)}>{cue.t}</button></div> : null}
              <Group>
                <Row icon="star" label="Birth Profiles & Kundli" onClick={() => go("/kundli")} chev />
                <Row icon="help" label="Help & Support" onClick={() => go("/help")} chev />
              </Group>
              <h2 className="pf-hc">My Activity</h2>
              <Group>
                <Row icon="plans" label="Subscriptions & Plans" onClick={() => go("/perks/plans")} chev />
                <Row icon="bookmark" label="Saved Posts" onClick={() => go("/perks/contents")} chev />
                <Row icon="book" label="Saved Astro Journals" onClick={() => go("/journals")} chev />
                <Row icon="heart" label="My Astrologers" onClick={() => go("/follow")} chev />
                <Row icon="gift" label="Benefits & Contents" onClick={() => go("/perks/benefits")} chev />
              </Group>
              <h2 className="pf-hc">Account Settings</h2>
              <Group>
                <Row icon="bell" label="Notification Preferences" onClick={() => go("/profile/notifications")} chev />
                <Row icon="lock" label="Login & Security" onClick={() => go("/profile/security")} chev />
                <Row icon="eye" label="Privacy & Visibility" onClick={() => go("/profile/privacy")} chev />
                <Row icon="globe" label="Default Language" sub={s.lang} onClick={() => go("/profile/language")} chev />
                <Row icon="clock" label="Reminder Preferences" onClick={() => go("/profile/reminders")} chev />
              </Group>
              <div className="pf-grp pf-danger">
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
          {!SCREENS.includes(screen) ? <div className="pf-note pf-note-i">This screen was not found.</div> : null}
        </main>
        <Sheets s={s} set={set} toast={showToast} onLogout={app.logout} />
        {toast ? <div role="status" className="pf-toast">{toast}</div> : null}
      </div>
    </div>
  );
}

export default Profile;
