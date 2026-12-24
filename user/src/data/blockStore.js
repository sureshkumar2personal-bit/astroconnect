// Blocked accounts (D-53): shown in Profile > Privacy. A blocked astrologer is hidden from lists and new bookings; what is already paid goes on.
// Saved in the browser (localStorage). Prototype data only. `astro` is the id in mockData ASTRO; the two samples have none.
import { useSyncExternalStore } from "react";

const KEY = "ac-blocked-v1";
const load = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1 && Array.isArray(s.list)) return s; } catch (e) { /* unreadable storage */ }
  return { v: 1, list: [{ id: 1, name: "Pt. Mohan Das", type: "Astrologer" }, { id: 2, name: "user_9281", type: "User" }] };
};
let state = load();
const listeners = new Set();
const commit = (list) => { state = { v: 1, list }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };

export const useBlocked = () => useSyncExternalStore(subscribe, () => state).list;
export const blockAstro = (astro, name) => { if (!state.list.some((b) => b.astro === astro)) commit([{ id: "a" + astro, astro, name, type: "Astrologer" }].concat(state.list)); };
export const unblock = (id) => commit(state.list.filter((b) => b.id !== id));
