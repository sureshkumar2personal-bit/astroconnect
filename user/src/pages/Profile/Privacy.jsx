import React from "react";
import { DATA_LABELS } from "./profileData";
import { useBlocked, unblock } from "../../data/blockStore";
import { Group, Row, H, Note, Switch, ROW_TEXT, MUTED, TEXT, PAD, BTN2, ROW } from "./ui";

// Privacy & Visibility: controls, blocked accounts, data and Kundli consent (D-37). Prototype only.
export default function Privacy({ s, set, toast, later }) {
  const blocked = useBlocked();
  const sw = (on, label, desc, fn) => (<div className={ROW} key={label}><span className={ROW_TEXT}><span className={TEXT}>{label}</span>{desc ? <span className={MUTED}>{desc}</span> : null}</span><Switch on={on} label={label} onClick={fn} /></div>);
  const reqData = () => {
    if (s.dataStatus === 1 || s.dataStatus === 2) return;
    set({ dataStatus: 1 }); toast("Data request submitted");
    later(() => set({ dataStatus: 2 }), 1800); later(() => set({ dataStatus: 3 }), 3800);
  };
  return (
    <>
      <H>Privacy controls</H>
      <Group>
        {sw(s.onlyFirst, "Show only first name to astrologers", "", () => set({ onlyFirst: !s.onlyFirst }))}
        {sw(s.kundliPaid, "Share Kundli only for selected paid services", "", () => (s.kundliPaid ? (set({ kundliPaid: false }), toast("Consent withdrawn")) : set({ modal: "consent", consentOn: false })))}
        <Row icon="trash" tone="d" label="Blocked accounts" sub={blocked.length + " blocked"} onClick={() => set({ blkOpen: !s.blkOpen })} chev expanded={s.blkOpen} />
        {s.blkOpen ? (
          <div>
            {blocked.map((b) => (<div className={ROW} key={b.id}><span className={ROW_TEXT}><span className={TEXT}>{b.name}</span><span className={MUTED}>{b.type}</span></span><button className={BTN2} onClick={() => { unblock(b.id); toast(b.name + " unblocked"); }}>Unblock</button></div>))}
            {blocked.length === 0 ? <div className={PAD + "flex-col gap-[12px] " + MUTED}>No blocked accounts.</div> : null}
          </div>
        ) : null}
      </Group>
      <Note>Wallet, payments and account details are never visible to others.</Note>
      <H>Data &amp; consent</H>
      <Group>
        {sw(s.analytics, "Usage analytics", "", () => set({ analytics: !s.analytics }))}
        {sw(s.personalised, "Personalised recommendations", "Use your activity to suggest astrologers and content.", () => set({ personalised: !s.personalised }))}
        {sw(s.marketing, "Marketing communications", "", () => set({ marketing: !s.marketing }))}
        <div className={ROW}><span className={ROW_TEXT}><span className={TEXT}>Download my data</span>{s.dataStatus > 0 ? <span className={MUTED}>{"Status: " + DATA_LABELS[s.dataStatus]}</span> : null}</span><button className={BTN2} disabled={s.dataStatus === 1 || s.dataStatus === 2} onClick={reqData}>Request</button></div>
      </Group>
    </>
  );
}
