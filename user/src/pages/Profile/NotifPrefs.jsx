import React from "react";
import { SOURCES, DEFAULT_CATS, ALL_OFF, CRITICAL } from "./profileData";
import { Group, H, Note, Switch, ROW_TEXT, MUTED, TEXT, ROW } from "./ui";

// Notification preferences. Every source can be switched off by hand, one by one or all at once; the channels are push and in-app.
export default function NotifPrefs({ s, set, toast }) {
  const anyOn = SOURCES.some(([k]) => !CRITICAL.includes(k) && s.cats[k]);
  const row = (key, label, desc, on, fn, warn, locked) => (
    <div className={ROW} key={key}>
      <span className={ROW_TEXT}><span className={TEXT}>{label}</span>{desc ? <span className={"text-[14px]/[1.4] " + (warn ? "text-gold" : "text-muted")}>{desc}</span> : null}</span>
      {locked ? <span className={MUTED}>Always on</span> : null}
      <Switch on={on} label={label} onClick={fn} locked={locked} />
    </div>
  );
  // One switch for everything: off remembers the current choices, on brings them back.
  const toggleAll = () => {
    if (anyOn) { set({ prevCats: { ...s.cats }, cats: { ...ALL_OFF } }); toast("All notification sources turned off"); }
    else {
      const back = s.prevCats && Object.entries(s.prevCats).some(([k, v]) => v && !CRITICAL.includes(k)) ? s.prevCats : DEFAULT_CATS;
      set({ cats: { ...back }, prevCats: null }); toast("Notifications turned back on");
    }
  };
  const toggle = (k) => { if (!CRITICAL.includes(k)) set({ cats: { ...s.cats, [k]: !s.cats[k] } }); };
  const reset = () => { set({ push: true, inapp: true, cats: { ...DEFAULT_CATS }, prevCats: null }); toast("Notification preferences reset to defaults"); };
  return (
    <>
      <H>All notifications</H>
      <Group>
        {row("all", "All optional sources", anyOn ? "Turn this off to stop every optional source at once." : "Every optional source is off. Turn this on to bring your choices back.", anyOn, toggleAll)}
      </Group>
      {anyOn ? null : <Note tone="w">All optional sources are off. Always-on alerts still reach you.</Note>}
      <H>Channels</H>
      <Group>
        {row("push", "Push notifications", "", s.push, () => set({ push: !s.push }))}
        {row("inapp", "In-app notifications", "", s.inapp, () => set({ inapp: !s.inapp }))}
      </Group>
      <Note>{(s.push ? "" : "Push is off: no push alerts are sent. ") + (s.inapp ? "Updates still appear in your Notifications inbox." : "In-app is off: updates will not appear in the inbox.")}</Note>
      <H>Notification sources</H>
      <Group>
        {SOURCES.map(([k, label, warn]) => CRITICAL.includes(k) ? row(k, label, "", true, () => {}, false, true) : row(k, label, !s.cats[k] && warn ? warn : "", !!s.cats[k], () => toggle(k), true))}
      </Group>
      <Note>Appointment, question, payment and wallet, subscription, security and account alerts are always on. The other sources can be turned off on their own.</Note>
      <div><button className="btn-g" onClick={reset}>Reset to defaults</button></div>
    </>
  );
}
