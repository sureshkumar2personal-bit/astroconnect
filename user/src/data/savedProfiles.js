// Saved birth profiles shared by Birth Profiles & Kundli and by Appointment booking.
// Prototype data: it lives in memory and starts from the sample profiles.
import { useSyncExternalStore } from "react";
import { SEED_PROFILES, SEED_DOCS, PLACES } from "../pages/Kundli/kundliData";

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

// "Chennai, Tamil Nadu" for a profile (its place is an index into PLACES).
export const placeText = (p) => { const pl = PLACES[Number(p.place)]; return pl ? pl.join(", ") : ""; };
// Finds a listed place from free text such as "Chennai" or "chennai, tamil nadu"; -1 when there is no match.
export const placeIndexOf = (text) => {
  const t = (text || "").trim().toLowerCase(); if (!t) return -1;
  return PLACES.findIndex((pl) => t === pl.join(", ").toLowerCase() || t === pl[0].toLowerCase() || t.startsWith(pl[0].toLowerCase() + ","));
};
export const addProfileFromDetails = ({ name, dob, time, unk, pob }) => {
  const hasSelf = profiles.some((p) => p.type === "Self");
  const rec = { id: "n" + Date.now(), type: hasSelf ? "Other" : "Self", rel: hasSelf ? "Other" : "Self", gender: "", name: name.trim(), dob, time: unk ? "" : time, unk: !!unk, place: String(placeIndexOf(pob)), sample: false };
  setProfiles((l) => l.concat([rec])); setDocs((d) => ({ ...d, [rec.id]: [] }));
  return rec;
};
export { PLACES };
