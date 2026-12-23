import { useSyncExternalStore } from 'react';
import { getGatewaySession } from './gatewaySession.js';

/**
 * Automatic Online / Offline presence (WhatsApp-style; replaces the manual Online/Offline switch).
 *
 * Online while ALL of these hold: the app tab is open and visible, the device has a network connection,
 * the astrologer has used the app (pointer, key, touch, scroll) within IDLE_MS, and they have not logged out.
 * Offline when the tab is hidden for HIDDEN_GRACE_MS, the tab/window closes, the network drops, they log out
 * or go idle. Presence never changes Instant Call, Instant Chat, DND or Planned Unavailability.
 *
 * Shared record (for other apps on the same origin, e.g. the User App, to show the astrologer's status):
 *   localStorage key  `astroconnect.presence.<astrologer account id>`
 *   value             { status: 'online' | 'offline', lastBeat: <ms epoch>, since: <ms epoch> }
 *   BroadcastChannel  'astroconnect-presence' → the same object plus { id }
 * While Online the record is re-written every HEARTBEAT_MS. A reader must treat a record whose lastBeat is
 * older than STALE_MS as Offline (crash, killed tab or lost connection without a clean "offline" write);
 * use readPresence(id) below.
 */
export const HEARTBEAT_MS = 15000;
export const STALE_MS = 45000;
export const IDLE_MS = 5 * 60 * 1000;
export const HIDDEN_GRACE_MS = 10000;
const KEY_PREFIX = 'astroconnect.presence.';
const CHANNEL = 'astroconnect-presence';

const hasDom = typeof window !== 'undefined' && typeof document !== 'undefined';
const accountId = () => getGatewaySession()?.accountId || 'astrologer';
export const presenceKey = (id = accountId()) => KEY_PREFIX + id;

/** Read another tab's / app's view of an astrologer's presence, applying the heartbeat timeout. */
export function readPresence(id = accountId(), now = Date.now()) {
  try {
    const r = JSON.parse(localStorage.getItem(presenceKey(id)) || 'null');
    if (!r) return { status: 'offline', lastBeat: 0 };
    return r.status === 'online' && now - r.lastBeat <= STALE_MS ? r : { ...r, status: 'offline' };
  } catch { return { status: 'offline', lastBeat: 0 }; }
}

const st = { visible: true, network: true, active: true, loggedOut: false };
let online = false;
let since = Date.now();
let lastInput = Date.now();
let hideTimer = null;
const listeners = new Set();
const channel = hasDom && 'BroadcastChannel' in window ? new BroadcastChannel(CHANNEL) : null;

function publish() {
  const rec = { status: online ? 'online' : 'offline', lastBeat: Date.now(), since };
  try { localStorage.setItem(presenceKey(), JSON.stringify(rec)); } catch { /* storage unavailable */ }
  try { channel?.postMessage({ id: accountId(), ...rec }); } catch { /* channel closed */ }
}

function update() {
  const next = st.visible && st.network && st.active && !st.loggedOut;
  if (next !== online) {
    online = next; since = Date.now();
    publish();
    listeners.forEach((l) => l());
  }
}

if (hasDom) {
  st.visible = document.visibilityState !== 'hidden';
  st.network = navigator.onLine !== false;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(hideTimer);
    if (document.visibilityState === 'hidden') {
      hideTimer = setTimeout(() => { st.visible = false; update(); }, HIDDEN_GRACE_MS);
    } else { st.visible = true; lastInput = Date.now(); st.active = true; update(); }
  });
  window.addEventListener('online', () => { st.network = true; update(); });
  window.addEventListener('offline', () => { st.network = false; update(); });
  // Closing the tab/window: write Offline synchronously (localStorage is synchronous).
  window.addEventListener('pagehide', () => { st.visible = false; online = true; update(); });
  const touch = () => { lastInput = Date.now(); if (!st.active) { st.active = true; update(); } };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((e) => window.addEventListener(e, touch, { passive: true, capture: true }));
  // Heartbeat + idle check.
  setInterval(() => {
    if (st.active && Date.now() - lastInput > IDLE_MS) { st.active = false; update(); }
    if (online) publish();
  }, Math.min(HEARTBEAT_MS, 5000));
  update();
}

/** Logout: publish Offline before leaving (lib/session.js). */
export function goOfflineForLogout() { st.loggedOut = true; update(); }

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
const snap = () => online;
/** true while the astrologer is automatically Online. */
export default function usePresence() { return useSyncExternalStore(subscribe, snap, snap); }
