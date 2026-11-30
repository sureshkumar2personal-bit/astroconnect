import React from "react";
import { Group, Note, Ic } from "./ui";

// Deactivate (temporary). A second confirmation sheet follows. Simulated: nothing is changed.
export default function DeactivateAccount({ s, set, toast }) {
  return (
    <>
      {s.deactivated ? <Note tone="w">Account deactivated. Log in again to reactivate. <button className="pf-link" onClick={() => { set({ deactivated: false }); toast("Account reactivated"); }}>Reactivate now</button></Note> : null}
      <Note tone="e">Deactivating hides your profile from astrologers and others until you log in again. Nothing is deleted.</Note>
      <Group><div className="pf-pad pf-act"><span className="pf-ico w"><Ic n="pause" /></span><div className="pf-rt"><div className="pf-t">Take a break, keep your account</div><div className="pf-mut">You can reactivate at any time by logging in.</div></div><button className="pf-btn3" disabled={s.deactivated} onClick={() => set({ modal: "deact" })}>Deactivate account</button></div></Group>
    </>
  );
}
