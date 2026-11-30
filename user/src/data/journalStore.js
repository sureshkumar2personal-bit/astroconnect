// Saved Astro Journals. Kept separate from Saved Posts, and saving never follows or subscribes to the astrologer.
// Saved in the browser (localStorage). Prototype data only.
import { useSyncExternalStore } from "react";

const KEY = "ac-journals-v1";
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1 && Array.isArray(s.ids)) return s; } catch (e) { /* unreadable storage */ }
  return { v: 1, ids: [] };
};
let state = load();
const listeners = new Set();
const commit = (next) => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };

export const useSavedJournals = () => useSyncExternalStore(subscribe, () => state).ids;
// Saves or removes one journal; returns true when it is now saved.
export const toggleJournal = (id) => {
  const on = !state.ids.includes(id);
  commit({ ...state, ids: on ? state.ids.concat([id]) : state.ids.filter((x) => x !== id) });
  return on;
};
