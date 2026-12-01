import React from "react";
import { Group, H, Note, Switch } from "./ui";

// Reminder Preferences: Daily Insight time, and the Atonement / Remedy reminder switch and time. Prototype data only.
export default function ReminderPrefs({ s, set, toast }) {
  const time = (id, label, value, key, disabled) => (
    <div className="pf-row">
      <label className="pf-rt" htmlFor={id}><span className="pf-t">{label}</span></label>
      <input id={id} type="time" className="pf-inp pf-time" value={value} disabled={disabled} onChange={(e) => { if (e.target.value) { set({ [key]: e.target.value }); toast("Reminder time saved"); } }} />
    </div>
  );
  return (
    <>
      <H>Daily Insight</H>
      <Group>{time("pf-rd", "Reminder time", s.dailyTime, "dailyTime")}</Group>
      <H>Atonement / Remedy</H>
      <Group>
        <div className="pf-row">
          <span className="pf-rt"><span className="pf-t">Atonement / Remedy reminder</span><span className="pf-mut">{s.remedyOn ? "On" : "Off: you will not be reminded to do your atonement."}</span></span>
          <Switch on={s.remedyOn} label="Atonement / Remedy reminder" onClick={() => { set({ remedyOn: !s.remedyOn }); toast("Atonement reminder turned " + (s.remedyOn ? "off" : "on")); }} />
        </div>
        {time("pf-rr", "Reminder time", s.remedyTime, "remedyTime", !s.remedyOn)}
      </Group>
      <Note>Reminders arrive through the notification channels you have switched on.</Note>
    </>
  );
}
