export const ACCOUNTS_KEY = 'astroconnect.demo.accounts';
export const SESSION_KEY = 'astroconnect.demo.session';

export const ROLES = [
  { id: 'admin', label: 'Platform Admin' },
  { id: 'user', label: 'User' },
  { id: 'astrologer', label: 'Astrologer' },
];

export const ROLE_LABELS = {
  admin: 'Platform Admin',
  user: 'User',
  astrologer: 'Astrologer',
};

export const ROLE_HOME = {
  admin: '/admin/#/dashboard',
  user: '/user/',
  astrologer: '/astrologer/#/',
};

const DEMO_ACCOUNTS = [
  {
    id: 'admin-shared-demo',
    role: 'admin',
    fullName: 'Platform Admin',
    email: 'admin@astroconnect.demo',
    salt: 'aa11bb22cc33dd44ee55ff6677889900',
    passwordHash: '3b4392f578f86e8aee865681752b317d4f1d29baa6c6730f0d5bff13c78eecea',
    createdAt: '2026-11-30T00:00:00.000Z',
    demo: true,
  },
  {
    id: 'user-priya-sharma',
    role: 'user',
    fullName: 'Priya Sharma',
    email: 'priya.sharma@astroconnect.demo',
    salt: '11aa22bb33cc44dd55ee6677889900aa',
    passwordHash: 'dece61c24667aa34730269b93978301f280478e582e0b9e970b0a814303a1999',
    createdAt: '2026-11-30T00:00:00.000Z',
    demo: true,
  },
  {
    id: 'astrologer-ananya',
    role: 'astrologer',
    fullName: 'Ananya',
    email: 'ananya@astroconnect.demo',
    salt: '99aa88bb77cc66dd55ee4433221100aa',
    passwordHash: 'a79a1cc6b355c20dd41803932aa251a5d4394d69824ded731e800d9cab45be81',
    createdAt: '2026-11-30T00:00:00.000Z',
    demo: true,
  },
];

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function normaliseEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function toSession(account) {
  return {
    accountId: account.id,
    role: account.role,
    fullName: account.fullName,
    email: account.email,
    signedInAt: new Date().toISOString(),
  };
}

function readAccounts() {
  const stored = read(ACCOUNTS_KEY, []);
  const accounts = Array.isArray(stored) ? stored : [];
  let changed = false;
  for (const demo of DEMO_ACCOUNTS) {
    const exists = accounts.some((a) => a.role === demo.role && a.email === demo.email);
    if (!exists) {
      accounts.push({ ...demo });
      changed = true;
    }
  }
  if (changed) write(ACCOUNTS_KEY, accounts);
  return accounts;
}

export async function signUp({ role, fullName, email, password }) {
  const accounts = readAccounts();
  const normalised = normaliseEmail(email);
  if (accounts.some((a) => a.role === role && a.email === normalised)) {
    return {
      ok: false,
      error: `An ${ROLE_LABELS[role]} account with this email already exists. Sign in instead.`,
    };
  }
  const salt = randomHex(16);
  const account = {
    id: `${role}-${randomHex(6)}`,
    role,
    fullName: String(fullName).trim(),
    email: normalised,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };
  if (!write(ACCOUNTS_KEY, [...accounts, account])) {
    return { ok: false, error: 'This browser blocked storage, so the demo account could not be saved.' };
  }
  const session = toSession(account);
  write(SESSION_KEY, session);
  return { ok: true, session };
}

export async function signIn({ role, identifier, password }) {
  const demoIdentifier = String(identifier || '').trim();
  if ((role === 'user' || role === 'astrologer') && demoIdentifier && String(password || '')) {
    const session = {
      accountId: `demo-${role}-${demoIdentifier}`,
      role,
      fullName: ROLE_LABELS[role],
      email: demoIdentifier,
      signedInAt: new Date().toISOString(),
    };
    write(SESSION_KEY, session);
    return { ok: true, session };
  }
  const accounts = readAccounts();
  const normalised = normaliseEmail(identifier);
  const account = accounts.find((a) => a.role === role && a.email === normalised);
  const hash = account ? await hashPassword(password, account.salt) : null;
  if (!account || hash !== account.passwordHash) {
    return { ok: false, error: `Incorrect email or password for the ${ROLE_LABELS[role]} role.` };
  }
  const session = toSession(account);
  write(SESSION_KEY, session);
  return { ok: true, session };
}

export function getSession() {
  return read(SESSION_KEY, null);
}

export function getSessionForRole(role) {
  const session = getSession();
  return session && session.role === role ? session : null;
}

export function signOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    return;
  }
}

export function getRoleHome(role) {
  return ROLE_HOME[role] || '/login';
}

export function redirectToRoleHome(role) {
  window.location.assign(getRoleHome(role));
  return getRoleHome(role);
}
