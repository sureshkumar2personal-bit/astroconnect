import React from "react";
import { DATA_LABELS } from "./profileData";
import { Group, Row, H, Note, Switch } from "./ui";

// Privacy & Visibility: controls, blocked accounts, data and Kundli consent (D-37). Prototype only.
export default function Privacy({ s, set, toast, later }) {
  const sw = (on, label, desc, fn) => (<div className="pf-row" key={label}><span className="pf-rt"><span className="pf-t">{label}</span>{desc ? <span className="pf-mut">{desc}</span> : null}</span><Switch on={on} label={label} onClick={fn} /></div>);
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
        {sw(s.kundliPaid, "Share Kundli only for selected paid services", "", () => (s.kundliPaid ? set({ kundliPaid: false }) : set({ modal: "consent", consentOn: false })))}
        <Row icon="trash" tone="d" label="Blocked accounts" sub={s.blocked.length + " blocked"} onClick={() => set({ blkOpen: !s.blkOpen })} chev expanded={s.blkOpen} />
        {s.blkOpen ? (
          <div>
            {s.blocked.map((b) => (<div className="pf-row" key={b.id}><span className="pf-rt"><span className="pf-t">{b.name}</span><span className="pf-mut">{b.type}</span></span><button className="pf-btn2" onClick={() => { set({ blocked: s.blocked.filter((x) => x.id !== b.id) }); toast(b.name + " unblocked"); }}>Unblock</button></div>))}
            {s.blocked.length === 0 ? <div className="pf-pad pf-mut">No blocked accounts.</div> : null}
          </div>
        ) : null}
      </Group>
      <Note>Wallet, payments and account details are never visible to others.</Note>
      <H>Data &amp; consent</H>
      <Group>
        {sw(s.analytics, "Usage analytics", "", () => set({ analytics: !s.analytics }))}
        {sw(s.personalised, "Personalised recommendations", "Use your activity to suggest astrologers and content.", () => set({ personalised: !s.personalised }))}
        {sw(s.marketing, "Marketing communications", "", () => set({ marketing: !s.marketing }))}
        <div className="pf-row"><span className="pf-rt"><span className="pf-t">Kundli sharing consent</span>{s.kundliPaid ? <span className="pf-mut">Given for selected paid services only.</span> : null}</span>{s.kundliPaid ? <button className="pf-btn2" onClick={() => { set({ kundliPaid: false }); toast("Consent withdrawn"); }}>Withdraw</button> : null}</div>
        <div className="pf-row"><span className="pf-rt"><span className="pf-t">Download my data</span>{s.dataStatus > 0 ? <span className="pf-mut">{"Status: " + DATA_LABELS[s.dataStatus]}</span> : null}</span><button className="pf-btn2" disabled={s.dataStatus === 1 || s.dataStatus === 2} onClick={reqData}>Request</button></div>
      </Group>
    </>
  );
}
