import React from "react";
import { IMPACT, DELETE_REASONS } from "./profileData";
import { useOpenTicketCount } from "../../data/supportStore";
import { useApp } from "../../context/AppContext";
import { inr } from "../Wallet/walletData";
import { Group, Row, H, Note, Badge, Field, Ic, ROW_TEXT, MUTED, TEXT, PAD, BTNS, BTN2, BTN3, INPUT, ROW, CHECK_ROW, ICON, ICON_ROW } from "./ui";

// Delete (permanent): impact review, then two more confirmations. Simulated: nothing is changed.
export default function DeleteAccount({ s, set }) {
  const open = useOpenTicketCount();
  const { walletNow } = useApp();
  const impact = IMPACT.map((r) => (r[0] === "Open support tickets" ? [r[0], open ? open + (open === 1 ? " ticket is open" : " tickets are open") : "None", open] : r[0] === "Wallet balance" ? [r[0], walletNow > 0 ? inr(walletNow) + " remaining" : "None", walletNow > 0 ? 1 : 0] : r));
  return (
    <>
      {s.delDone ? <Note tone="w">Deletion request recorded.</Note> : null}
      <Note tone="e">Deleting your account is permanent and cannot be undone.</Note>
      <Group><div className={PAD + "flex-wrap items-center gap-[14px]"}><span className={ICON + ICON_ROW + "bg-[rgba(240,120,120,.16)] text-red"}><Ic n="trash" /></span><div className={ROW_TEXT}><div className={TEXT}>Delete your account for good</div><div className={MUTED}>This cannot be undone. Financial, legal and transaction records may be kept as required.</div></div>{s.dStep === 0 ? <button className={BTN3} onClick={() => set({ dStep: 1 })}>Review account impact</button> : null}</div></Group>
      {s.dStep === 1 ? (
        <>
          <H>Account impact review</H>
          <Group>
            {impact.map(([l, d, n]) => (<div className={ROW} key={l}><span className={ROW_TEXT}><span className={TEXT}>{l}</span><span className={MUTED}>{d}</span></span><Badge tone={n === 0 || s.resolved ? "ok" : "bd"}>{n === 0 ? "Clear" : s.resolved ? "Resolved" : "Action needed"}</Badge></div>))}
            <div className={PAD + "flex-col gap-[12px]"}>{!s.resolved ? <><Note tone="e">Resolve the items above before you can continue.</Note><div className={BTNS}><button className={BTN2} onClick={() => set({ resolved: true })}>Mark all resolved</button></div></> : <div className={BTNS}><button className={BTN3} onClick={() => set({ dStep: 2 })}>Continue</button></div>}</div>
          </Group>
        </>
      ) : null}
      {s.dStep === 2 ? (
        <>
          <Note tone="e">Warning: deleting removes your profile, birth profiles, Kundli and saved documents.</Note>
          <Group><div className={PAD + "flex-col gap-[12px]"}>
            <Field id="pf-dr" label="Reason (optional)"><select id="pf-dr" className={INPUT + " min-h-[48px] w-full"} value={s.delReason} onChange={(e) => set({ delReason: e.target.value })}><option value="">Select a reason</option>{DELETE_REASONS.map((r) => (<option key={r}>{r}</option>))}</select></Field>
            <label className={CHECK_ROW}><input type="checkbox" checked={s.delAck} onChange={() => set({ delAck: !s.delAck })} /><span className={TEXT}>I understand this is permanent.</span></label>
            <div className={BTNS}><button className={BTN3} disabled={!s.delAck} onClick={() => set({ modal: "delfinal", delType: "" })}>Request deletion</button></div>
          </div></Group>
        </>
      ) : null}
    </>
  );
}
