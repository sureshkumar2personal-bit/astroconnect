// Single source of truth for Atonement / Remedy progress. Home, the Atonement list and the remedy details page all call remedyView()
// on the same stored remedy record, so day states, counts and the overall status can never disagree.
// A remedy record stores only facts: startDate (midnight IST), days, completedDays (day indexes), doneAts (completion time per day) and proofs.
const DAY = 86400000;
export const dayStart = (t) => Math.floor((t + 19800000) / DAY) * DAY - 19800000; // midnight IST

// Day states: Completed (a completion record exists), Skipped (its date has passed without one), Due Today, Upcoming.
// Overall status: Pending (no day started), In Progress, Successfully Completed (every day done, and the final photo proof when required).
export function remedyView(r, nowT) {
  const n = r.days;
  const comp = new Set(r.completedDays || []);
  const ats = r.doneAts || {};
  const pr = r.proofs || {};
  const todayI = Math.floor((dayStart(nowT) - r.startDate) / DAY);
  const days = [...Array(n)].map((_, i) => {
    const done = comp.has(i);
    return { i, n: i + 1, dt: r.startDate + i * DAY, done, state: done ? "Completed" : i < todayI ? "Skipped" : i === todayI ? "Due Today" : "Upcoming", doneAt: done ? ats[i] || null : null, proof: pr[i] || null };
  });
  const doneN = days.filter((d) => d.done).length;
  const skippedN = days.filter((d) => d.state === "Skipped").length;
  const last = n - 1;
  const proofReq = r.proofReq === undefined ? n > 1 : !!r.proofReq; // the final day needs a photo proof
  const proofOk = !proofReq || !!pr[last];
  const status = doneN === 0 ? "Pending" : doneN === n && proofOk ? "Successfully Completed" : "In Progress";
  const dueI = days.findIndex((d) => d.state === "Due Today");
  const dayNow = Math.min(Math.max(todayI + 1, 1), n); // "Day 3 of 5"
  return { id: r.id, n, days, doneN, skippedN, status, dueI, due: dueI >= 0 ? days[dueI] : null, last, proofReq, proofOk, todayI, dayNow,
    startDate: r.startDate, endDate: r.startDate + last * DAY, started: todayI >= 0,
    pct: doneN === n && !proofOk ? 99 : Math.round((doneN / n) * 100) };
}
// Order on the Atonement page: 0 In Progress and due today, 1 other In Progress, 2 Pending, 3 Successfully Completed.
export const remedyGroup = (v) => (v.status === "Successfully Completed" ? 3 : v.status === "Pending" ? 2 : v.dueI >= 0 ? 0 : 1);
// Progress line for a card: "Day 3 of 5 · 2 completed", "Starts 3 Dec", or "5 of 5 days completed".
export const progressText = (v, fmt) => (v.status === "Successfully Completed" ? v.n + " of " + v.n + " days completed" : !v.started ? "Starts " + fmt(v.startDate) : "Day " + v.dayNow + " of " + v.n + " · " + v.doneN + " completed");
