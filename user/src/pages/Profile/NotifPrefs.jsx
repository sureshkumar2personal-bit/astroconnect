import React from "react";
import { SOURCES, DEFAULT_CATS, ALL_OFF } from "./profileData";
import { Group, H, Note, Switch } from "./ui";

// Notification preferences. Every source can be switched off by hand, one by one or all at once; the channels are push and in-app.
export default function NotifPrefs({ s, set, toast }) {
  const anyOn = SOURCES.some(([k]) => s.cats[k]);
  const row = (key, label, desc, on, fn, warn) => (
    <div className="pf-row" key={key}>
      <span className="pf-rt"><span className="pf-t">{label}</span>{desc ? <span className={"pf-mut" + (warn ? " pf-warn" : "")}>{desc}</span> : null}</span>
      <Switch on={on} label={label} onClick={fn} />
    </div>
  );
  // One switch for everything: off remembers the current choices, on brings them back.
  const toggleAll = () => {
    if (anyOn) { set({ prevCats: { ...s.cats }, cats: { ...ALL_OFF } }); toast("All notification sources turned off"); }
    else {
      const back = s.prevCats && Object.values(s.prevCats).some(Boolean) ? s.prevCats : DEFAULT_CATS;
      set({ cats: { ...back }, prevCats: null }); toast("Notifications turned back on");
    }
  };
  const toggle = (k) => set({ cats: { ...s.cats, [k]: !s.cats[k] } });
  const reset = () => { set({ push: true, inapp: true, cats: { ...DEFAULT_CATS }, prevCats: null }); toast("Notification preferences reset to defaults"); };
  return (
    <>
      <H>All notifications</H>
      <Group>
        {row("all", "All notification sources", anyOn ? "Turn this off to stop every source at once." : "Every source is off. Turn this on to bring your choices back.", anyOn, toggleAll)}
      </Group>
      {anyOn ? null : <Note tone="w">All sources are off, so you will not receive any notifications.</Note>}
      <H>Channels</H>
      <Group>
        {row("push", "Push notifications", "", s.push, () => set({ push: !s.push }))}
        {row("inapp", "In-app notifications", "", s.inapp, () => set({ inapp: !s.inapp }))}
      </Group>
      <Note>{(s.push ? "" : "Push is off: no push alerts are sent. ") + (s.inapp ? "Updates still appear in your Notifications inbox." : "In-app is off: updates will not appear in the inbox.")}</Note>
      <H>Notification sources</H>
      <Group>
        {SOURCES.map(([k, label, warn]) => row(k, label, !s.cats[k] && warn ? warn : "", !!s.cats[k], () => toggle(k), true))}
      </Group>
      <Note>Each source can be turned off on its own. A source that is off sends nothing through any channel.</Note>
      <div><button className="btn-g" onClick={reset}>Reset to defaults</button></div>
    </>
  );
}
