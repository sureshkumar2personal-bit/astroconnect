import React from "react";
import { activeSessions, openPassword, pwOK, mobM, emM, verifyStart } from "./profileData";
import { Sheet, Field, MUTED, TEXT, BTNS, BTN, BTN2, BTN3, ERROR, INPUT, LINK, CHECK_ROW, segButton } from "./ui";
import GoogleSheet from "./GoogleSheet";

// Modal sheets for the Profile section. All flows are simulated.
export default function Sheets({ s, set, toast, onLogout }) {
  const close = () => set({ modal: "" });
  const m = s.modal;
  if (!m) return null;
  const Btns = ({ children }) => <div className={BTNS + " justify-end"}>{children}</div>;

  if (m === "verify") {
    const mob = s.vType === "mobile";
    const has = mob ? s.mobile : s.email;
    const codeOk = () => /^\d{4,6}$/.test(s.vCode);
    // 0 confirm it is you (send a code to the current contact) -> 1 enter that code -> 2 new value, Send code -> 3 enter the new code, Verify.
    const next = () => {
      if (s.vStep === 0) { set({ vStep: 1, vCode: "", vErr: "" }); toast("Code sent to " + (mob ? mobM(s.mobile) : emM(s.email))); return; }
      if (s.vStep === 1) { if (!codeOk()) { set({ vErr: "Enter the 4–6 digit code." }); return; } set({ vStep: 2, vCode: "", vErr: "" }); return; }
      if (s.vStep === 2) {
        const ok = mob ? /^\d{10}$/.test(s.vVal.replace(/\s/g, "")) : /^\S+@\S+\.\S+$/.test(s.vVal);
        if (!ok) { set({ vErr: mob ? "Enter a valid 10-digit number." : "Enter a valid email address." }); return; }
        set({ vStep: 3, vCode: "", vErr: "" }); toast("Code sent to the new " + (mob ? "number" : "email address")); return;
      }
      if (!codeOk()) { set({ vErr: "Enter the 4–6 digit code." }); return; }
      set({ [s.vType]: mob ? s.vVal.replace(/\s/g, "") : s.vVal, modal: "" }); toast((mob ? "Mobile number" : "Email") + " verified and updated");
    };
    const what = mob ? "mobile number" : "email address";
    const stepNo = has ? (s.vStep <= 1 ? 1 : 2) : 1, stepOf = has ? 2 : 1;
    const heading = s.vStep <= 1 ? "Confirm it’s you" : (has ? "New " : "Add ") + what;
    const btn = s.vStep === 0 ? "Send code" : s.vStep === 1 ? "Verify" : s.vStep === 2 ? "Send code" : "Verify";
    return (
      <Sheet title={(has ? "Change " : "Add ") + what} onClose={close} label="Verify contact">
        <div className={MUTED}>{has ? "Step " + stepNo + " of " + stepOf + " · " : ""}{heading}</div>
        {s.vStep === 0 ? <div className={MUTED}>{"To keep your account safe, we’ll send a code to your current " + what + " (" + (mob ? mobM(s.mobile) : emM(s.email)) + ")."}</div> : null}
        {s.vStep === 2 ? <Field id="pf-v1" label={mob ? "New mobile number (10 digits)" : "New email address"}><input id="pf-v1" className={INPUT + " min-h-[48px] w-full"} value={s.vVal} onChange={(e) => set({ vVal: e.target.value, vErr: "" })} /></Field> : null}
        {s.vStep === 1 || s.vStep === 3 ? (
          <>
            <div className={MUTED}>{s.vStep === 1 ? "Enter the 4–6 digit code sent to your current " + what + "." : "A verification code was sent to the new " + what + ". Enter the 4–6 digit code."}</div>
            <Field id="pf-v2" label="Verification code"><input id="pf-v2" inputMode="numeric" className={INPUT + " min-h-[48px] w-full"} value={s.vCode} onChange={(e) => set({ vCode: e.target.value.replace(/\D/g, ""), vErr: "" })} /></Field>
            <button className={LINK + " min-h-[36px] px-[6px] text-acc"} onClick={() => toast("Code resent")}>Resend code</button>
          </>
        ) : null}
        {s.vErr ? <div className={ERROR}>{s.vErr}</div> : null}
        <Btns><button className={BTN2} onClick={close}>Cancel</button><button className={BTN} onClick={next}>{btn}</button></Btns>
      </Sheet>
    );
  }
  if (m === "recover") return (
    <Sheet title="Lost access to a contact?" onClose={close} label="Account recovery">
      <div className={MUTED}>If you still have another verified contact, use it to confirm it’s you and add a new one. If you have neither, the Platform team can review your request.</div>
      <div className="flex flex-col flex-wrap items-stretch gap-[10px]">
        <button className={BTN} onClick={() => { close(); toast("Code sent to your other verified contact"); }}>Verify with my other contact</button>
        <button className={BTN2} onClick={() => { close(); toast("Request sent to Platform Support"); }}>Contact Platform Support</button>
        <button className={BTN2} onClick={close}>Close</button>
      </div>
    </Sheet>
  );
  if (m === "reset") {
    const next = () => {
      if (s.rStep === 1) { set({ rStep: 2, rErr: "" }); return; }
      const e = !/^\d{4,6}$/.test(s.rCode) ? "Enter the 4–6 digit code." : pwOK(s.rPw, s.rPw2);
      if (e) { set({ rErr: e }); return; }
      set({ modal: "" }); toast("Password reset");
    };
    return (
      <Sheet title="Reset password" onClose={close} label="Reset password">
        {s.rStep === 1 ? (
          <><div className={MUTED}>We’ll send a reset code to your verified contact.</div>
            <div className="inline-flex gap-[4px] self-start rounded-[12px] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] p-[4px]">{["Mobile", "Email"].map((v) => (<button key={v} className={segButton(s.rVia === v)} onClick={() => set({ rVia: v })}>{v}</button>))}</div></>
        ) : (
          <><Field id="pf-r1" label="Code (any 4–6 digits)"><input id="pf-r1" inputMode="numeric" className={INPUT + " min-h-[48px] w-full"} value={s.rCode} onChange={(e) => set({ rCode: e.target.value.replace(/\D/g, ""), rErr: "" })} /></Field>
            <Field id="pf-r2" label="New password"><input id="pf-r2" type="password" className={INPUT + " min-h-[48px] w-full"} value={s.rPw} onChange={(e) => set({ rPw: e.target.value, rErr: "" })} /></Field>
            <Field id="pf-r3" label="Confirm new password"><input id="pf-r3" type="password" className={INPUT + " min-h-[48px] w-full"} value={s.rPw2} onChange={(e) => set({ rPw2: e.target.value, rErr: "" })} /></Field></>
        )}
        {s.rErr ? <div className={ERROR}>{s.rErr}</div> : null}
        <Btns><button className={BTN2} onClick={close}>Cancel</button><button className={BTN} onClick={next}>{s.rStep === 1 ? "Send code" : "Reset password"}</button></Btns>
      </Sheet>
    );
  }
  if (m === "mobileLogin") return (
    <Sheet title="Mobile number login" onClose={close} label="Mobile number login">
      <div><div className={TEXT}>{mobM(s.mobile)}</div><div className={MUTED}>You sign in with this number and your password. It always stays on, so you can’t be locked out.</div></div>
      <div className="flex flex-col flex-wrap items-stretch gap-[10px]">
        <button className={BTN} onClick={() => set(verifyStart(s, "mobile"))}>Change number</button>
        <button className={BTN2} onClick={() => openPassword(set)}>Change password</button>
        <button className={BTN2} onClick={close}>Close</button>
      </div>
    </Sheet>
  );
  if (m === "google") return <GoogleSheet s={s} set={set} toast={toast} close={close} />;
  // Log out one device (outId) or, with outId 0, every device except this one.
  if (m === "sessionOut") {
    const others = activeSessions(s).filter((x) => !x.cur);
    const one = others.find((x) => x.id === s.outId);
    const ids = one ? [one.id] : others.map((x) => x.id);
    const out = () => { set({ out: [...s.out, ...ids], outTip: true, modal: "" }); toast(one ? one.device + " logged out" : "Logged out from other sessions"); };
    return (
      <Sheet title={one ? "Log out " + one.device + "?" : "Log out from other sessions?"} onClose={close} label="Confirm device logout">
        <div className={MUTED}>{one ? one.loc + " · " + one.last + ". This device will need to sign in again." : others.map((x) => x.device).join(", ") + " will need to sign in again. You stay logged in here."}</div>
        <Btns><button className={BTN2} onClick={close}>Cancel</button><button className={BTN3} onClick={out}>Log out</button></Btns>
      </Sheet>
    );
  }
  if (m === "logout") return (
    <Sheet title="Log out of AstroConnect?" onClose={close} label="Confirm logout">
      <div className={MUTED}>You’ll need to log in again to access your account.</div>
      <Btns><button className={BTN2} onClick={close}>Cancel</button><button className={BTN} onClick={() => { close(); onLogout(); }}>Log out</button></Btns>
    </Sheet>
  );
  if (m === "deact") return (
    <Sheet title="Deactivate your account?" onClose={close} label="Confirm deactivation">
      <div className={MUTED}>Your profile will be hidden. You can reactivate by logging in again.</div>
      <Btns><button className={BTN2} onClick={close}>Cancel</button><button className={BTN} onClick={() => set({ modal: "", deactivated: true })}>Deactivate</button></Btns>
    </Sheet>
  );
  if (m === "delfinal") return (
    <Sheet title="Final confirmation" onClose={close} label="Final confirmation">
      <div className={MUTED}>Type DELETE to submit your deletion request.</div>
      <input aria-label="Type DELETE" className={INPUT + " min-h-[48px] w-full"} value={s.delType} onChange={(e) => set({ delType: e.target.value })} />
      <Btns><button className={BTN2} onClick={close}>Cancel</button><button className={BTN3} disabled={s.delType !== "DELETE"} onClick={() => set({ modal: "", delDone: true, dStep: 0, delAck: false })}>Submit request</button></Btns>
    </Sheet>
  );
  if (m === "consent") return (
    <Sheet title="Share Kundli for selected paid services?" onClose={close} label="Kundli sharing consent">
      <div className={MUTED}>Your Kundli is shared only with the astrologer you book, and only for that paid service.</div>
      <label className={CHECK_ROW}><input type="checkbox" checked={s.consentOn} onChange={() => set({ consentOn: !s.consentOn })} /><span className={TEXT}>I consent to this.</span></label>
      <Btns><button className={BTN2} onClick={close}>Cancel</button><button className={BTN} disabled={!s.consentOn} onClick={() => { set({ kundliPaid: true, modal: "" }); toast("Kundli sharing allowed for selected paid services"); }}>Allow</button></Btns>
    </Sheet>
  );
  return null;
}
