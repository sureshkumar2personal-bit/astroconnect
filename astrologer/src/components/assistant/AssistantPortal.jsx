import { useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';
import Logo from '@/components/ui/Logo.jsx';
import { ME } from '@/data/mockCalls.js';
import { LOCKED_MODULES, MODULES } from '@/data/mockAssistants.js';
import { assistantActions, roleLabel, useAssistants, usePortalSession } from '@/hooks/useAssistants.js';

// Assistant portal (AD-186): what an invited assistant sees after accepting the invitation, outside the
// astrologer's app. Sign in with the email and password set while accepting. The first page after sign-in is the
// Installation Dashboard (AD-188): every app module with who has access, at what level, the restrictions, and what
// this assistant already has versus still needs — all from the My Assistants records (no invented permissions).
// The module screens themselves open from here once the real access rules are confirmed (AP-20-01).
// Prototype: this browser only, no backend.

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

  return (
    <PortalFrame theme={theme} onToggleTheme={onToggleTheme} onSignOut={signOut}>
      <InstallDashboard a={a} assistants={assistants} />
    </PortalFrame>
  );
}

const MOD_ICON = { home: 'home', mywork: 'briefcase', live: 'live', earnings: 'coins', profile: 'user', callchat: 'phone', audience: 'users', reviews: 'star', content: 'edit', analytics: 'chart', remedy: 'lotus', notifications: 'bell', services: 'grid' };
const LOCK_ICON = { 'My Assistants': 'userplus', Settings: 'settings' };
const STATUS_TXT = { active: 'Active', pending: 'Invitation pending', expired: 'Invitation expired', suspended: 'Suspended', removed: 'Removed' };
const Chips = ({ list, cls = '' }) => <span className="asp-acts">{list.map((x) => <span key={x} className={'asp-chip ' + cls}>{ACT[x] || x}</span>)}</span>;

/**
 * Installation Dashboard (AD-188): one card per app module (the "designs" an assistant works with) from the My
 * Assistants records — who has access and at what level, restrictions, what this assistant already has, and what is
 * still required. Other team members are shown by name, role and access level only (no contact details).
 */
function InstallDashboard({ a, assistants }) {
  const [filter, setFilter] = useState('all');
  const team = assistants.filter((x) => x.status !== 'removed');
  const rows = MODULES.map((m) => {
    const mine = (a.perms[m.id] || []).filter((x) => m.actions.includes(x));
    const missing = m.actions.filter((x) => !mine.includes(x));
    const holders = team.filter((x) => (x.perms[m.id] || []).length).map((x) => ({ id: x.id, me: x.id === a.id, name: x.name, role: roleLabel(x.role), status: x.status, acts: x.perms[m.id] }));
    const state = !mine.length ? 'none' : missing.length ? 'partial' : 'full';
    return { m, mine, missing, holders, state };
  });
  const counts = { has: rows.filter((r) => r.mine.length).length, missing: rows.filter((r) => r.missing.length).length, locked: LOCKED_MODULES.length };
  const show = rows.filter((r) => filter === 'all' || (filter === 'has' && r.mine.length) || (filter === 'missing' && r.missing.length));
  const STATE = { full: ['Full access', 'ok'], partial: ['Partial access', 'warn'], none: ['No access', 'none'] };
  const FILTERS = [['all', `All modules · ${MODULES.length + LOCKED_MODULES.length}`], ['has', `I have access · ${counts.has}`], ['missing', `Missing access · ${counts.missing}`], ['locked', `Locked · ${counts.locked}`]];

  return (
    <>
      <section className="asp-card asp-hero">
        <div>
          <h1 className="asp-h1">Installation Dashboard</h1>
          <p className="asp-muted">{a.name} · {roleLabel(a.role)} for {ME.name} · {a.id}</p>
        </div>
        <dl className="asp-facts">
          <div><dt>Modules with access</dt><dd>{counts.has} of {MODULES.length}</dd></div>
          <div><dt>Modules missing access</dt><dd>{counts.missing}</dd></div>
          <div><dt>Locked to the astrologer</dt><dd>{counts.locked}</dd></div>
          <div><dt>Joined</dt><dd>{a.joined || '—'}</dd></div>
        </dl>
      </section>

      <section className="asp-card">
        <h2 className="asp-h2">Account requirements</h2>
        <ul className="asp-req">
          <li className="ok"><Icon name="check" size={16} stroke={2.4} />Email verified</li>
          <li className="ok"><Icon name="check" size={16} stroke={2.4} />Password set and invitation accepted</li>
          <li className="ok"><Icon name="check" size={16} stroke={2.4} />Account status: Active</li>
        </ul>
        <p className="as-hint">Access works only while your account is Active. The astrologer can change, suspend or remove it at any time, and changes apply immediately. Wallet transfers and withdrawals can never be granted.</p>
      </section>

      <div className="asp-filters" role="group" aria-label="Filter modules">
        {FILTERS.map(([id, label]) => <button key={id} type="button" className={filter === id ? 'on' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
      </div>

      {filter !== 'locked' && (
        <ul className="asp-mgrid">
          {show.map(({ m, mine, missing, holders, state }) => (
            <li key={m.id} className={'asp-mcard st-' + state}>
              <div className="asp-mhead">
                <span className="asp-mic" aria-hidden="true"><Icon name={MOD_ICON[m.id] || 'grid'} size={20} /></span>
                <div className="asp-mtitle"><b>{m.label}</b><span className="asp-sub">Available actions: {m.actions.map((x) => ACT[x]).join(', ')}</span></div>
                <span className={'asp-state ' + STATE[state][1]}>{STATE[state][0]}</span>
              </div>
              {m.note && <p className="asp-restrict"><Icon name="info" size={14} />Restriction: {m.note}</p>}
              <div className="asp-split">
                <div className="asp-have">
                  <span className="asp-lbl">You already have</span>
                  {mine.length ? <Chips list={mine} cls="have" /> : <span className="asp-none">Nothing yet</span>}
                </div>
                <div className="asp-need">
                  <span className="asp-lbl">Still required</span>
                  {missing.length ? <><Chips list={missing} cls="need" /><span className="asp-sub">Ask {ME.name} to grant {missing.length > 1 ? 'these' : 'this'} in My Assistants.</span></> : <span className="asp-none">Nothing — you have every action</span>}
                </div>
              </div>
              <div className="asp-who">
                <span className="asp-lbl">Who has access</span>
                {holders.length ? (
                  <ul>
                    {holders.map((h) => (
                      <li key={h.id} className={h.status === 'active' ? '' : 'off'}>
                        <span className="asp-wn">{h.name}{h.me ? ' (you)' : ''} <span className="asp-sub">· {h.role}</span></span>
                        <Chips list={h.acts} />
                        {h.status !== 'active' && <span className="asp-off">{STATUS_TXT[h.status]} · no effective access</span>}
                      </li>
                    ))}
                  </ul>
                ) : <span className="asp-none">No team member has this module yet.</span>}
                <span className="asp-sub">{ME.name} (astrologer) has full access.</span>
              </div>
              <p className="asp-deps"><b>Tools, resources and setup:</b> none recorded beyond an Active account.</p>
            </li>
          ))}
          {!show.length && <li className="asp-empty">No modules match this filter.</li>}
        </ul>
      )}
      {(filter === 'all' || filter === 'locked') && (
        <section className="asp-card">
          <h2 className="asp-h2">Locked to the astrologer</h2>
          <ul className="asp-locked">
            {LOCKED_MODULES.map((l) => (
              <li key={l.label}><span className="asp-mic" aria-hidden="true"><Icon name={LOCK_ICON[l.label] || 'settings'} size={20} /></span><div><b>{l.label}</b><span className="asp-sub">{l.why}. It can’t be granted to assistants.</span></div><span className="asp-state none">Not available</span></li>
            ))}
          </ul>
        </section>
      )}
      <p className="as-hint asp-foot">The module screens open from this portal in a later version. Your access shown here always matches what the astrologer has set.</p>
    </>
  );
}
