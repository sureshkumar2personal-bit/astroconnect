// Saved birth profiles shared by Birth Profiles & Kundli and by Appointment booking.
// Prototype data: it lives in memory and starts from the sample profiles.
import { useSyncExternalStore } from "react";
import { SEED_PROFILES, SEED_DOCS, PLACES, CITIES, placeStr } from "../pages/Kundli/kundliData";

let profiles = SEED_PROFILES.slice();
let docs = { ...SEED_DOCS };
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
export const subscribeProfiles = (f) => { listeners.add(f); return () => listeners.delete(f); };

export const getProfiles = () => profiles;
export const getDocs = () => docs;
export const setProfiles = (next) => { profiles = typeof next === "function" ? next(profiles) : next; emit(); };
export const setDocs = (next) => { docs = typeof next === "function" ? next(docs) : next; emit(); };

// Same shape as useState, so the Kundli page keeps working unchanged.
export const useProfiles = () => [useSyncExternalStore(subscribeProfiles, getProfiles), setProfiles];
export const useDocs = () => [useSyncExternalStore(subscribeProfiles, getDocs), setDocs];

// Place text for a profile, e.g. "Chennai, Tamil Nadu, India" (or whatever the user typed).
export const placeText = (p) => placeStr(p);
// A listed city for free text such as "Chennai" or "kochi, kerala"; returns its full text, or the typed text itself when it is not listed ("" when empty).
export const placeFromText = (text) => {
  const t = (text || "").trim(); if (!t) return "";
  const l = t.toLowerCase().replace(/,\s*india$/, "");
  const hit = CITIES.find((c) => c.toLowerCase() === l || c.split(",")[0].toLowerCase() === l);
  return hit ? hit + ", India" : t;
};
export const addProfileFromDetails = ({ name, dob, time, unk, pob }) => {
  const hasSelf = profiles.some((p) => p.type === "Self");
  const rec = { id: "n" + Date.now(), type: hasSelf ? "Other" : "Self", rel: hasSelf ? "Other" : "Self", gender: "", name: name.trim(), dob, time: unk ? "" : time, unk: !!unk, place: placeFromText(pob), sample: false };
  setProfiles((l) => l.concat([rec])); setDocs((d) => ({ ...d, [rec.id]: [] }));
  return rec;
};
export { PLACES, CITIES };
