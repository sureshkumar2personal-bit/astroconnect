import React from "react";
import { MAX_GOOGLE, emM, googleErr, mobM, openPassword, verifyStart } from "./profileData";
import { Field, GoogleLogo, Ic, Sheet, ROW_TEXT, MUTED, TEXT, BTNS, BTN, BTN2, BTN3, ERROR, INPUT, LINK, ICON, ICON_PLAIN, ICON_BTN } from "./ui";

// Google accounts used to sign in: list -> add, or list -> remove -> code. Simulated; the real app opens Google's own account chooser.
export default function GoogleSheet({ s, set, toast, close }) {
  const full = s.google.length >= MAX_GOOGLE;
  const back = () => set({ gView: "list", gPick: "", vVal: "", vCode: "", vErr: "" });
  const Btns = ({ children }) => <div className={BTNS + " justify-end"}>{children}</div>;
  const err = s.vErr ? <div className={ERROR} role="alert">{s.vErr}</div> : null;

  if (s.gView === "add") {
    const add = (e) => {
      e.preventDefault();
      const a = s.vVal.trim().toLowerCase(), bad = googleErr(s.google, a);
      if (bad) { set({ vErr: bad }); return; }
      set({ google: [...s.google, a], gView: "list", vVal: "", vErr: "" }); toast("Google account added");
    };
    return (
      <Sheet title="Add Google account" onClose={close} label="Add Google account">
        <form className="flex flex-col gap-[14px]" onSubmit={add} noValidate>
          <Field id="pf-g0" label="Gmail address"><input id="pf-g0" type="email" autoFocus autoComplete="email" placeholder="name@gmail.com" className={INPUT + " min-h-[48px] w-full"} value={s.vVal} onChange={(e) => set({ vVal: e.target.value, vErr: "" })} /></Field>
          {err}
          <Btns><button type="button" className={BTN2} onClick={back}>Cancel</button><button type="submit" className={BTN}>Add account</button></Btns>
        </form>
      </Sheet>
    );
  }

  if (s.gView === "remove" || s.gView === "code") {
    // The last account needs a mobile number to stay able to sign in. The code goes to the mobile number, or to the email when there is none.
    const last = s.google.length === 1, blocked = !s.mobile && (last || !s.email);
    const to = s.mobile ? mobM(s.mobile) : emM(s.email);
    const send = () => { set({ gView: "code", vCode: "", vErr: "" }); toast("Code sent to " + to); };
    const remove = (e) => {
      e.preventDefault();
      if (!/^\d{4,6}$/.test(s.vCode)) { set({ vErr: "Enter the 4–6 digit code." }); return; }
      set({ google: s.google.filter((a) => a !== s.gPick), gView: "list", gPick: "", vCode: "", vErr: "" }); toast("Google account removed");
    };
    return (
      <Sheet title="Remove this account?" onClose={close} label="Remove Google account">
        <div className={TEXT + " [overflow-wrap:anywhere]"}>{s.gPick}</div>
        {blocked ? (
          <><div className={ERROR}>Add a mobile number first, so you can still sign in after removing this account.</div>
            <Btns><button className={BTN2} onClick={back}>Cancel</button><button className={BTN} onClick={() => set(verifyStart(s, "mobile"))}>Add mobile number</button></Btns></>
        ) : s.gView === "remove" ? (
          <><div className={MUTED}>{(last ? "You will sign in with your mobile number and password instead. " : "You can no longer sign in with this account. ") + "Your AstroConnect data stays the same. To confirm it’s you, we’ll send a code to " + to + "."}</div>
            <Btns><button className={BTN2} onClick={back}>Cancel</button><button className={BTN} onClick={send}>Send code</button></Btns></>
        ) : (
          <form className="flex flex-col gap-[14px]" onSubmit={remove} noValidate>
            <Field id="pf-g1" label={"Code sent to " + to + " (4–6 digits)"}><input id="pf-g1" autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={INPUT + " min-h-[48px] w-full"} value={s.vCode} onChange={(e) => set({ vCode: e.target.value.replace(/\D/g, ""), vErr: "" })} /></Field>
            <button type="button" className={LINK + " min-h-[36px] px-[6px] text-acc"} onClick={() => toast("Code resent")}>Resend code</button>
            {err}
            <Btns><button type="button" className={BTN2} onClick={back}>Cancel</button><button type="submit" className={BTN3}>Remove account</button></Btns>
          </form>
        )}
      </Sheet>
    );
  }

  const plus = <button className={ICON_BTN} aria-label="Add Google account" title={full ? "You can add up to " + MAX_GOOGLE + " accounts" : "Add Google account"} disabled={full} onClick={() => set({ gView: "add", vVal: "", vErr: "" })}><Ic n="plus" /></button>;
  return (
    <Sheet title="Google login" onClose={close} label="Google login" action={plus}>
      {s.google.length ? (
        <ul className="m-0 flex list-none flex-col p-0 [&>li+li]:border-t [&>li+li]:border-t-[rgba(var(--ln),.18)]">
          {s.google.map((a) => (
            <li key={a} className="flex items-center gap-[12px] py-[10px] to-560:gap-[10px]"><span className={ICON + "size-[38px] rounded-[12px] " + ICON_PLAIN}><GoogleLogo /></span><span className={ROW_TEXT}><span className={TEXT + " [overflow-wrap:anywhere] to-560:text-[14px]"}>{a}</span><span className={MUTED}>One tap, no password</span></span>
              <button className={LINK + " min-h-[36px] px-[6px] text-acc to-560:px-0 to-560:text-[14px]!"} aria-label={"Remove " + a} onClick={() => set({ gView: "remove", gPick: a, vCode: "", vErr: "" })}>Remove</button></li>
          ))}
        </ul>
      ) : <div className={MUTED}>No Google account. Tap + to add one and sign in with one tap.</div>}
      {full ? <div className={MUTED}>{"You can add up to " + MAX_GOOGLE + " accounts."}</div> : null}
      <div className="flex flex-col flex-wrap items-stretch gap-[10px]">
        <button className={BTN} onClick={() => openPassword(set)}>Change password</button>
        <div className={MUTED}>This is your AstroConnect password, not your Google password.</div>
        <button className={BTN2} onClick={close}>Close</button>
      </div>
    </Sheet>
  );
}
