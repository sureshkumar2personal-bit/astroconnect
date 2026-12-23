import { signOutToGateway } from './gatewaySession.js';
import { goOfflineForLogout } from './presence.js';

const SESSION_KEY = 'ac-session';
const AVAIL_KEY = 'ac-availability';

const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };

export const isFreshLogin = (() => {
  const active = safe(() => sessionStorage.getItem(SESSION_KEY) === '1', false);
  safe(() => sessionStorage.setItem(SESSION_KEY, '1'));
  return !active;
})();

export const loadAvailability = () => safe(() => JSON.parse(localStorage.getItem(AVAIL_KEY) || 'null'), null);
export const saveAvailability = (state) => safe(() => localStorage.setItem(AVAIL_KEY, JSON.stringify(state)));

export function logout() {
  goOfflineForLogout(); // presence goes Offline before leaving
  safe(() => sessionStorage.removeItem(SESSION_KEY));
  signOutToGateway();
}
