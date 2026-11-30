const SESSION_KEY = 'astroconnect.demo.session';

export function getGatewaySession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || session.role !== 'astrologer') return null;
    return session;
  } catch {
    return null;
  }
}

export function signOutToGateway() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    return;
  }
  window.location.assign('/login');
}
