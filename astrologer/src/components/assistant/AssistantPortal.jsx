import { useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';
import Logo from '@/components/ui/Logo.jsx';
import { ME } from '@/data/mockCalls.js';
import { LOCKED_MODULES, MODULES } from '@/data/mockAssistants.js';
import { assistantActions, roleLabel, useAssistants, usePortalSession } from '@/hooks/useAssistants.js';

// Assistant portal (AD-174): what an invited assistant sees after accepting the invitation, outside the
// astrologer's app. Sign in with the email and password set while accepting; the home page lists only the modules
// and actions the astrologer granted. The module screens themselves open from here once the real access rules
// are confirmed (AP-20-01). Prototype: this browser only, no backend.

const ACT = { view: 'View', create: 'Create', edit: 'Edit', manage: 'Manage', delete: 'Delete' };

/** Full-screen frame for the assistant pages (logo, theme switch, optional sign-out). */
export function PortalFrame({ theme, onToggleTheme, onSignOut, children }) {
  return (
    <div className="asp tq">
      <header className="asp-top">
        <div className="asp-brand"><Logo theme={theme} className="asp-logo" /><span className="asp-tag">Assistant portal</span></div>
        <div className="asp-top__r">
          <button type="button" className="asp-icon" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /></button>
          {onSignOut && <button type="button" className="btn btn-o sm" onClick={onSignOut}><Icon name="logout" size={16} />Sign out</button>}
        </div>
      </header>
      <main className="asp-main">{children}</main>
    </div>
  );
}

function SignIn() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const submit = (e) => { e.preventDefault(); setErr(assistantActions.signIn(email, pw)); };
  return (
    <form className="asp-card asp-narrow" onSubmit={submit} noValidate>
      <h1 className="asp-h1">Sign in</h1>
      <p className="asp-muted">Use the email address you were invited with and the password you set when you accepted.</p>
      <label className="asp-f">Email address<input className="as-input" type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} /></label>
      <label className="asp-f">Password<input className="as-input" type="password" autoComplete="current-password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} /></label>
      {err && <p className="as-err" role="alert">{err}</p>}
      <button type="submit" className="btn as-btn asp-block">Sign in</button>
      <p className="as-hint">New here? Open the invitation link the astrologer shared with you to set up your account.</p>
    </form>
  );
}

export default function AssistantPortal({ theme, onToggleTheme }) {
  const session = usePortalSession();
  const { assistants } = useAssistants();
  const a = session ? assistants.find((x) => x.id === session.id) : null;
  const signOut = () => assistantActions.signOut();

  if (!a) return <PortalFrame theme={theme} onToggleTheme={onToggleTheme}><SignIn /></PortalFrame>;

  if (a.status !== 'active') {
    const msg = a.status === 'suspended' ? 'Your access has been suspended by the astrologer. Your account and permissions are kept; contact the astrologer to restore access.' : 'Your access has been removed by the astrologer. This account can no longer be used.';
    return (
      <PortalFrame theme={theme} onToggleTheme={onToggleTheme} onSignOut={signOut}>
        <section className="asp-card asp-narrow"><h1 className="asp-h1">Access unavailable</h1><p className="as-note as-note--bad">{msg}</p></section>
      </PortalFrame>
    );
  }

  const mods = MODULES.filter((m) => (a.perms[m.id] || []).length);
  return (
    <PortalFrame theme={theme} onToggleTheme={onToggleTheme} onSignOut={signOut}>
      <section className="asp-card asp-hero">
        <div>
          <h1 className="asp-h1">Welcome, {a.name.split(' ')[0]}</h1>
          <p className="asp-muted">{roleLabel(a.role)} for {ME.name} · {a.email}</p>
        </div>
        <dl className="asp-facts">
          <div><dt>Assistant ID</dt><dd>{a.id}</dd></div>
          <div><dt>Role</dt><dd>{roleLabel(a.role)}</dd></div>
          <div><dt>Status</dt><dd><span className="asp-ok">Active</span></dd></div>
          <div><dt>Joined</dt><dd>{a.joined}</dd></div>
        </dl>
      </section>
      <section className="asp-card">
        <h2 className="asp-h2">Your access</h2>
        <ul className="asp-mods">
          {mods.map((m) => (
            <li key={m.id} className="asp-mod">
              <b>{m.label}</b>
              <span className="asp-acts">{a.perms[m.id].map((x) => <span key={x} className="asp-chip">{ACT[x] || x}</span>)}</span>
              {m.note && <span className="as-hint">{m.note}</span>}
            </li>
          ))}
        </ul>
        <p className="as-hint">Not available to assistants: {LOCKED_MODULES.map((l) => l.label).join(', ')}. Wallet transfers and withdrawals can’t be granted. Your access changes as soon as the astrologer updates your permissions.</p>
        <p className="as-note">These modules will open from here in a later version of the portal.</p>
      </section>
    </PortalFrame>
  );
}
