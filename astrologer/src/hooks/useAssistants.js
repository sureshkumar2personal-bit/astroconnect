import { createStore, useStore } from '@/lib/store.js';
import { EXPIRY_LABEL, MODULES, OTHER_ACCOUNTS, TODAY_LABEL, cloneP, preset, seedAssistants } from '@/data/mockAssistants.js';

// My Assistants state and rules (prototype; reference "My Assistants"). No emails are sent and there is no backend.
// The list is kept in this browser's local storage so an invitation link copied by the astrologer works when opened
// in another tab of the same browser, and the astrologer's tab updates live when the assistant accepts (AD-174).
const KEY = 'astro-assistants-v1';
const SESSION_KEY = 'astro-assistant-session';
const load = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.assistants)) return v; } catch { /* storage unavailable */ }
  return { assistants: seedAssistants(), nextNum: 10, lastId: null };
};
export const assistantStore = createStore(load());
let syncing = false;
assistantStore.subscribe(() => { if (syncing) return; try { localStorage.setItem(KEY, JSON.stringify(assistantStore.get())); } catch { /* storage unavailable: this tab only */ } });
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY && e.newValue) { try { syncing = true; assistantStore.set(JSON.parse(e.newValue)); } catch { /* ignore */ } finally { syncing = false; } }
    if (e.key === SESSION_KEY) sessionStore.set(readSession());
  });
}
export const useAssistants = () => useStore(assistantStore);

/** Invitation codes: a fresh unique link per invitation / resend, and a 6-digit email verification code (prototype). */
const rand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
export const newToken = () => rand(16);
export const newCode = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
/** The invitation link the astrologer copies and shares (this app's address + #/invite/<token>). */
export const inviteLink = (token) => `${window.location.origin}${window.location.pathname}#/invite/${token}`;
/** Prototype-only password fingerprint (not secure; a real backend hashes passwords). */
const fp = (pw) => { let h = 5381; for (const c of String(pw)) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return 'h' + h.toString(36); };

/** What an invitation link points to: { state: 'valid' | 'expired' | 'revoked' | 'replaced' | 'accepted' | 'unknown', a }. */
export function inviteState(token) {
  const list = assistantStore.get().assistants;
  const a = list.find((x) => x.token === token);
  if (a) {
    if (a.status === 'pending') return { state: 'valid', a };
    if (a.status === 'expired') return { state: 'expired', a };
    if (a.status === 'removed' && a.revoked) return { state: 'revoked', a };
    return { state: 'accepted', a };
  }
  const old = list.find((x) => (x.oldTokens || []).includes(token));
  return old ? { state: 'replaced', a: old } : { state: 'unknown', a: null };
}

/** Assistant portal sign-in session (this browser). */
const readSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; } catch { return null; } };
export const sessionStore = createStore(readSession());
const setSession = (v) => { sessionStore.set(v); try { if (v) localStorage.setItem(SESSION_KEY, JSON.stringify(v)); else localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } };
export const usePortalSession = () => useStore(sessionStore);

export const roleLabel = (r) => (r === 'editor' ? 'Editor' : r === 'assistant' ? 'Assistant' : '—');
export const initials = (n) => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
const norm = (p) => JSON.stringify(Object.keys(p || {}).filter((k) => p[k] && p[k].length).sort().map((k) => [k, p[k].slice().sort()]));
const nowHM = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** Preset / customised label for a permission set (reference permState). */
export function permState(perms, base) {
  const isPreset = base && norm(perms) === norm(preset(base));
  return {
    isPreset,
    label: isPreset ? `Preset: ${roleLabel(base)}` : `Customised · based on ${roleLabel(base)}`,
    short: isPreset ? `${roleLabel(base)} preset` : `Custom (from ${roleLabel(base)})`,
    count: `${Object.keys(perms).length} of ${MODULES.length} modules enabled`,
  };
}
export const samePerms = (a, b) => norm(a) === norm(b);

/** Validate the invitation form; returns { field: message }. */
export function validateInvite(f, list) {
  const e = {};
  const nm = (f.name || '').trim();
  if (nm.length < 2) e.name = nm ? 'Enter the full name (at least 2 characters).' : 'Enter the assistant’s full name.';
  const em = (f.email || '').trim().toLowerCase();
  if (!em) e.email = 'Enter an email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) e.email = 'Enter a valid email address, like name@example.com.';
  else {
    const hit = list.find((a) => a.email.toLowerCase() === em);
    if (hit && hit.status === 'removed') e.email = `This email belonged to a removed assistant (${hit.id}) and can’t be reused.`;
    else if (hit) e.email = `This email already has an assistant account (${hit.id}).`;
    else if (OTHER_ACCOUNTS.includes(em)) e.email = 'This email is already linked to another AstroConnect account.';
  }
  const digits = (f.mobile || '').replace(/\D/g, '');
  if (!digits) e.mobile = 'Enter a mobile number.';
  else if (!/^[6-9]\d{9}$/.test(digits)) e.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (!f.role) e.role = 'Select a role: Assistant or Editor.';
  else if (!Object.keys(f.perms || {}).length) e.perms = 'Give access to at least one module.';
  return e;
}

const log = (a, action, desc) => ({ ...a, activity: [{ d: TODAY_LABEL, t: nowHM(), age: 0, action, module: 'My Assistants', desc }, ...a.activity] });
const patch = (id, part, act) => assistantStore.patch((s) => ({ assistants: s.assistants.map((a) => (a.id === id ? (act ? log({ ...a, ...part }, act[0], act[1]) : { ...a, ...part }) : a)) }));

export const assistantActions = {
  /** Send an invitation: adds a Pending assistant and returns its id. */
  invite(f) {
    let id = '';
    assistantStore.patch((s) => {
      id = `AST-AS-${String(s.nextNum).padStart(4, '0')}`;
      const email = f.email.trim().toLowerCase();
      const a = {
        id, name: f.name.trim(), email, mobile: f.mobile.trim(), role: f.role, base: f.base || f.role, status: 'pending', invited: TODAY_LABEL, expires: EXPIRY_LABEL,
        token: newToken(), code: newCode(), oldTokens: [], pw: '',
        joined: '', removedOn: '', statusSince: '', revoked: false, perms: cloneP(f.perms), av: (s.nextNum % 4) + 1, tasks: [],
        activity: [{ d: TODAY_LABEL, t: nowHM(), age: 0, action: 'Invitation sent', module: 'My Assistants', desc: `Invitation emailed to ${email} · valid 7 days` }],
      };
      return { assistants: [...s.assistants, a], nextNum: s.nextNum + 1, lastId: id };
    });
    return id;
  },
  editDetails: (id, name, mobile) => patch(id, { name, mobile }, ['Details edited', 'Astrologer updated name or mobile number']),
  savePerms(id, perms, base) {
    const ps = permState(perms, base);
    patch(id, { perms: cloneP(perms), base }, ['Permission changed', `Astrologer updated permissions · ${ps.short}, ${Object.keys(perms).length} modules`]);
  },
  suspend: (id) => patch(id, { status: 'suspended', statusSince: TODAY_LABEL }, ['Account suspended', 'Access suspended by Astrologer']),
  reactivate: (id) => patch(id, { status: 'active', statusSince: '' }, ['Account reactivated', 'Access restored with existing permissions']),
  remove: (id) => patch(id, { status: 'removed', removedOn: TODAY_LABEL }, ['Account removed', 'Access revoked by Astrologer. Records retained; email blocked from reuse.']),
  revoke: (id) => patch(id, { status: 'removed', removedOn: TODAY_LABEL, revoked: true }, ['Invitation revoked', 'Pending invitation revoked; link invalidated']),
  resend(id, email) {
    const a = assistantStore.get().assistants.find((x) => x.id === id);
    patch(id, { status: 'pending', invited: TODAY_LABEL, expires: EXPIRY_LABEL, token: newToken(), code: newCode(), oldTokens: [...((a && a.oldTokens) || []), ...(a && a.token ? [a.token] : [])] }, ['Invitation resent', `New invitation emailed to ${email} · valid 7 days · previous link stops working`]);
  },
  /** The assistant verified their email, set a password and accepted (AD-173): the account turns Active. */
  acceptInvite(token, password) {
    const { state, a } = inviteState(token);
    if (state !== 'valid') return false;
    assistantStore.patch((s) => ({
      assistants: s.assistants.map((x) => (x.id !== a.id ? x : {
        ...x, status: 'active', joined: TODAY_LABEL, pw: fp(password),
        activity: [
          { d: TODAY_LABEL, t: nowHM(), age: 0, action: 'Invitation accepted', module: 'My Assistants', desc: 'Password set and invitation accepted · account Active' },
          { d: TODAY_LABEL, t: nowHM(), age: 0, action: 'Email verified', module: 'My Assistants', desc: `${x.email} verified with the emailed code` },
          ...x.activity,
        ],
      })),
    }));
    setSession({ id: a.id });
    return true;
  },
  /** Portal sign-in with email and password; returns an error message or ''. */
  signIn(email, password) {
    const em = String(email || '').trim().toLowerCase();
    const a = assistantStore.get().assistants.find((x) => x.email.toLowerCase() === em);
    if (!a || !a.pw || a.pw !== fp(password)) return 'Incorrect email or password.';
    if (a.status === 'suspended') return 'Your access has been suspended by the astrologer.';
    if (a.status === 'removed') return 'Your access has been removed by the astrologer.';
    if (a.status !== 'active') return 'This account is not active yet. Open your invitation link to accept it.';
    patch(a.id, {}, ['Signed in', 'Signed in to the Assistant portal']);
    setSession({ id: a.id });
    return '';
  },
  signOut: () => setSession(null),
};
