import React from "react";
import { Group, Note, Ic, ROW_TEXT, MUTED, TEXT, PAD, BTN3, LINK, ICON, ICON_ROW } from "./ui";

// Deactivate (temporary). A second confirmation sheet follows. Simulated: nothing is changed.
export default function DeactivateAccount({ s, set, toast }) {
  return (
    <>
      {s.deactivated ? <Note tone="w">Account deactivated. Log in again to reactivate. <button className={LINK + " min-h-[36px] px-[6px] text-acc"} onClick={() => { set({ deactivated: false }); toast("Account reactivated"); }}>Reactivate now</button></Note> : null}
      <Note tone="e">Deactivating hides your profile from astrologers and others until you log in again. Nothing is deleted.</Note>
      <Group><div className={PAD + "flex-wrap items-center gap-[14px]"}><span className={ICON + ICON_ROW + "bg-[rgba(var(--gd),.2)] text-gold"}><Ic n="pause" /></span><div className={ROW_TEXT}><div className={TEXT}>Take a break, keep your account</div><div className={MUTED}>You can reactivate at any time by logging in.</div></div><button className={BTN3} disabled={s.deactivated} onClick={() => set({ modal: "deact" })}>Deactivate account</button></div></Group>
    </>
  );
}
