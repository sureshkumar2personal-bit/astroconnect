// Saved astrologers: a bookmark on a whole astrologer profile. Independent of Follow, Subscribe and of saved posts (journalStore).
// Saved in the browser (localStorage). Prototype data only.
import { useSyncExternalStore } from "react";

const KEY = "ac-saved-astros-v1";
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1 && Array.isArray(s.ids)) return s; } catch (e) { /* unreadable storage */ }
  return { v: 1, ids: [1] }; // one saved astrologer to start with, so the Saved label is visible in the prototype
};
let state = load();
const listeners = new Set();
const commit = (next) => { state = next; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };

export const useSavedAstros = () => useSyncExternalStore(subscribe, () => state).ids;
// Saves or removes one astrologer; returns true when now saved. Never touches follows, subscriptions or saved posts.
export const toggleSavedAstro = (id) => {
  const on = !state.ids.includes(id);
  commit({ ...state, ids: on ? state.ids.concat([id]) : state.ids.filter((x) => x !== id) });
  return on;
};
