import React from "react";
import { activeSessions, mobM, emM, openPassword, pwScore, pwOK, verifyStart } from "./profileData";
import { Group, Row, H, Badge, Field, MUTED, PAD, BTNS, BTN, BTN2, ERROR, INPUT, LINK } from "./ui";

// Login & Security: contacts, password, login methods and activity. Everything is simulated.
export default function Security({ s, set, toast }) {
  const active = activeSessions(s), others = active.filter((x) => !x.cur).length;
  const startVerify = (type) => set(verifyStart(s, type));
  const savePw = () => {
    const e = !s.pwCur ? "Enter your current password." : pwOK(s.pwNew, s.pwConf);
    if (e) { set({ pwErr: e }); return; }
    set({ pwErr: "", pwCur: "", pwNew: "", pwConf: "", pwOpen: false }); toast("Password updated");
  };
  return (
    <>
      <H>Contact information</H>
      <Group>
        <Row focus="sec-mobile" icon="phone" label={<span className={MUTED}>Mobile number</span>} sub={s.mobile ? mobM(s.mobile) : "Not added"} right={<button className={BTN2} onClick={() => startVerify("mobile")}>{s.mobile ? "Change" : "Add"}</button>} />
        <Row icon="mail" label={<span className={MUTED}>Email address</span>} sub={s.email ? emM(s.email) : "Not added"} right={<button className={BTN2} onClick={() => startVerify("email")}>{s.email ? "Change" : "Add"}</button>} />
        <Row label="Lost access to your mobile or email?" onClick={() => set({ modal: "recover" })} chev />
      </Group>
      <H>Password &amp; recovery</H>
      <Group>
        <Row icon="key" label="Change password" sub="Last changed 3 months ago" onClick={() => set({ pwOpen: !s.pwOpen })} chev expanded={s.pwOpen} />
        {s.pwOpen ? (
          <div className={PAD + "max-w-[520px] flex-col gap-[12px]"}>
            <Field id="pf-p1" label="Current password"><input id="pf-p1" type="password" className={INPUT + " min-h-[48px] w-full"} value={s.pwCur} onChange={(e) => set({ pwCur: e.target.value })} /></Field>
            <Field id="pf-p2" label="New password"><input id="pf-p2" type="password" className={INPUT + " min-h-[48px] w-full"} value={s.pwNew} onChange={(e) => set({ pwNew: e.target.value })} /><span className={MUTED}>{"Strength: " + pwScore(s.pwNew) + " · min 8 characters with a number"}</span></Field>
            <Field id="pf-p3" label="Confirm new password"><input id="pf-p3" type="password" className={INPUT + " min-h-[48px] w-full"} value={s.pwConf} onChange={(e) => set({ pwConf: e.target.value })} /></Field>
            {s.pwErr ? <div className={ERROR}>{s.pwErr}</div> : null}
            <div className={BTNS}><button className={BTN} onClick={savePw}>Update password</button></div>
          </div>
        ) : null}
        <Row icon="lock" label="Forgot / reset password" onClick={() => set({ modal: "reset", rStep: 1, rCode: "", rPw: "", rPw2: "", rErr: "" })} chev />
      </Group>
      <H>Login methods</H>
      <Group>
        <Row icon="device" label="Mobile number" sub={s.mobile ? mobM(s.mobile) + " · with your password" : "Not added"} right={<Badge tone={s.mobile ? "ok" : "nt"}>{s.mobile ? "On" : "Off"}</Badge>} onClick={() => (s.mobile ? set({ modal: "mobileLogin" }) : startVerify("mobile"))} chev />
        <Row icon="google" label="Google" sub={s.google.length ? (s.google.length > 1 ? s.google.length + " accounts" : s.google[0]) + " · one tap" : "Sign in with one tap, no password"} right={<Badge tone={s.google.length ? "ok" : "nt"}>{s.google.length ? "Linked" : "Not linked"}</Badge>} onClick={() => set({ modal: "google", gView: "list", gPick: "", vVal: "", vCode: "", vErr: "" })} chev />
        {s.email ? <div className={PAD + "flex-col gap-[12px] " + MUTED}>You can also use your email with the same password.</div> : null}
      </Group>
      <H>Login activity</H>
      <Group>
        {active.map((x) => (
          <Row key={x.id} focus={x.cur ? "sec-login" : undefined} icon={x.kind} label={x.device} sub={x.loc + " · " + x.last} right={x.cur ? <Badge tone="ok">This device</Badge> : <button className={BTN2} aria-label={"Log out " + x.device} onClick={() => set({ modal: "sessionOut", outId: x.id })}>Log out</button>} />
        ))}
        {s.outTip ? <div className={PAD + "flex-wrap items-center gap-[14px] " + MUTED} role="status"><span>Was it not you?</span><button className={LINK + " min-h-[36px] px-[6px] text-acc"} onClick={() => openPassword(set)}>Change your password</button></div> : null}
        {others > 0 ? <div className={PAD + "flex-col gap-[12px]"}><button className={BTN2} onClick={() => set({ modal: "sessionOut", outId: 0 })}>Log out from other sessions</button></div> : <div className={PAD + "flex-col gap-[12px] " + MUTED}>No other active sessions.</div>}
      </Group>
    </>
  );
}
