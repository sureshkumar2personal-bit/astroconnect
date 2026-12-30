import React from "react";
import { LANGS } from "./profileData";
import { Group, TEXT, CHECK_ROW } from "./ui";

// Default Language: one choice, saved at once. Prototype data only.
export default function LanguageScreen({ s, set, toast }) {
  return (
    <Group>
      {LANGS.map((l) => (
        <label className={CHECK_ROW} key={l}>
          <input type="radio" name="pf-lang" checked={s.lang === l} onChange={() => { set({ lang: l }); toast("Default language set to " + l); }} />
          <span className={TEXT}>{l}</span>
        </label>
      ))}
    </Group>
  );
}
