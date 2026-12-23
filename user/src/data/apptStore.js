// Appointments the user booked, and their changes to any appointment (refund, new time, cancellation, rating).
// Saved in the browser (localStorage), like the Wallet balance, so a paid booking or a refund is never forgotten.
// Prototype data: nothing here is a real payment or booking.
const KEY = "ac-appts-v1";

export const loadAppts = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && Array.isArray(s.newAppts) && s.overrides && typeof s.overrides === "object") return { newAppts: s.newAppts, overrides: s.overrides };
  } catch (e) { /* unreadable storage */ }
  return { newAppts: [], overrides: {} };
};
export const saveAppts = (newAppts, overrides) => {
  try { localStorage.setItem(KEY, JSON.stringify({ newAppts, overrides })); } catch (e) { /* storage unavailable */ }
};
