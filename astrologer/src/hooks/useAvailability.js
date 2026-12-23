import { useEffect, useMemo, useState } from 'react';
import usePresence from '@/lib/presence.js';
import { isFreshLogin, loadAvailability, saveAvailability } from '@/lib/session.js';

// Availability rules: AD-04 – AD-09 (docs/02-astrologer-app/01_HOME_SCREEN.md), shared live by
// Home, Instant Call & Chat and Profile (App passes one instance to every page).
// mode: 'online' | 'offline' — automatic presence (lib/presence.js): Online while the app is open, visible,
// connected and in use; never set by hand and never changes Call, Chat, DND or Planned Unavailability.
// pu: Planned Unavailability period { start, end } (YYYY-MM-DD) + optional { startTime, endTime } (HH:MM; none = all day) or null (AD-09).
// Daily Answer Goal: 20, 25 or 30 per day (default 20). An older saved value that isn't one of these resets to 20.
/** Confirmation shown after Instant Call / Instant Chat is switched; `on` is the new state. */
export const SERVICE_MESSAGES = {
  chat: {
    on: 'Instant Chat is now ON. You are available to receive chat requests.',
    off: 'Instant Chat is now OFF. You will not receive new chat requests.',
  },
  call: {
    on: 'Instant Call is now ON. You are available to receive call requests.',
    off: 'Instant Call is now OFF. You will not receive new call requests.',
  },
};
export const serviceMessage = (service, on) => SERVICE_MESSAGES[service][on ? 'on' : 'off'];

const GOALS = [20, 25, 30]; // the Daily Answer Goal choices on Home

export default function useAvailability(answeredToday) {
  // Login (new tab or after Logout): Online, DND off, and Instant Call and Instant Chat OFF — the
  // astrologer switches each one on from the dashboard header when ready. Refresh in the same session:
  // everything as it was. Call and Chat are independent switches (AD-04 – AD-06); requests only arrive
  // for a service that is ON while Online and not on DND (availableFor in hooks/useCalls.js).
  const [state, setState] = useState(() => {
    const base = { call: false, chat: false, dnd: false, goal: 20, pu: null };
    const saved = loadAvailability();
    if (!saved) return base;
    const goal = GOALS.includes(Number(saved.goal)) ? Number(saved.goal) : 20;
    if (isFreshLogin) return { ...base, goal, pu: saved.pu ?? null };
    const { mode: _old, ...rest } = saved; // the old manual status is no longer stored
    return { ...base, ...rest, goal };
  });
  // Saved on every change, so every page and a refresh see the same availability.
  useEffect(() => { saveAvailability(state); }, [state]);

  const actions = useMemo(
    () => ({
      toggleCall: () => setState((s) => ({ ...s, call: !s.call })),
      toggleChat: () => setState((s) => ({ ...s, chat: !s.chat })),
      toggleDnd: () => setState((s) => ({ ...s, dnd: !s.dnd })),
      setGoal: (goal) => setState((s) => ({ ...s, goal: Number(goal) })),
      setPlanned: (pu) => setState((s) => ({ ...s, pu })),
    }),
    []
  );

  const mode = usePresence() ? 'online' : 'offline';
  const { call, chat, dnd, goal, pu } = state;
  const sub = (on) => (dnd ? 'Paused by DND' : mode !== 'online' && on ? 'Not available while offline' : '');
  const left = Math.max(0, goal - answeredToday);

  // Note wording from the reference Home (AD-07 – AD-09, AD-164).
  let note;
  if (dnd) note = 'DND is on: your whole profile is hidden and no new service can be booked or submitted. Confirmed appointments stay valid; submitted questions keep their 30-day deadlines.';
  else if (mode === 'offline')
    note = 'Offline (app not active): Written Guidance and Appointments can still arrive. Instant Call and Chat cannot.';
  else note = 'DND stops all new services. Offline still allows Written Guidance and Appointments.';

  return {
    mode, call, chat, dnd, goal, pu,
    callSub: sub(call),
    chatSub: sub(chat),
    note,
    pct: Math.min(100, Math.round((answeredToday / goal) * 100)),
    goalText:
      left > 0
        ? `${left} more answer${left === 1 ? '' : 's'} to reach today’s goal`
        : 'Goal reached — no cap, keep going!',
    ...actions,
  };
}
