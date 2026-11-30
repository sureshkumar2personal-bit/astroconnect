import { useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';
import { navigate } from '@/lib/router.js';
import { ME } from '@/data/mockCalls.js';
import { MODULES } from '@/data/mockAssistants.js';
import { assistantActions, inviteState, roleLabel, useAssistants } from '@/hooks/useAssistants.js';
import { PortalFrame } from './AssistantPortal.jsx';

// Accept invitation (AD-173, AD-174): the page an invited assistant opens from the link the astrologer shared.
// Three steps: verify the email with the 6-digit code "sent" to it, set a password, accept. The account then turns
// Active, the astrologer sees it in My Assistants, and the Assistant portal opens. Expired, revoked, replaced, used
// or unknown links explain what happened. Prototype: no email is sent; the code is shown on screen.

const mask = (email) => { const [u, d] = email.split('@'); return (u.length <= 2 ? u[0] + '•' : u[0] + '•'.repeat(Math.min(6, u.length - 2)) + u.slice(-1)) + '@' + d; };

const MSG = {
  expired: ['This invitation has expired', 'Invitations are valid for 7 days. Ask the astrologer to resend it; you’ll get a new link.'],
  revoked: ['This invitation was cancelled', 'The astrologer revoked this invitation, so the link no longer works.'],
  replaced: ['This link has been replaced', 'The astrologer sent a newer invitation. Use the latest link you received; this one no longer works.'],
  accepted: ['This invitation has already been used', 'The account is set up. Sign in to the Assistant portal with your email and password.'],
  unknown: ['Invitation not found', 'This link isn’t valid. Check that you copied the whole link, or ask the astrologer to send it again. In the prototype, links work only in the browser where the invitation was created.'],
};

export default function InviteAccept({ token, theme, onToggleTheme }) {
  useAssistants(); // re-check the invitation when the astrologer resends or revokes it in another tab
  const { state, a } = inviteState(token);
  const [step, setStep] = useState(1);
  const [code, setCode] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');

  if (state !== 'valid') {
    const [title, text] = MSG[state];
    return (
      <PortalFrame theme={theme} onToggleTheme={onToggleTheme}>
        <section className="asp-card asp-narrow">
          <h1 className="asp-h1">{title}</h1>
          <p className="asp-muted">{text}</p>
          {state === 'accepted' && <button type="button" className="btn as-btn asp-block" onClick={() => navigate('/assistant-portal')}>Go to the Assistant portal</button>}
        </section>
      </PortalFrame>
    );
  }

  const mods = MODULES.filter((m) => (a.perms[m.id] || []).length).map((m) => m.label);
  const verify = (e) => { e.preventDefault(); if (code.trim() !== a.code) return setErr('That code doesn’t match. Check the 6-digit code in the email and try again.'); setErr(''); setStep(2); };
  const setPassword = (e) => {
    e.preventDefault();
    if (pw.length < 8) return setErr('Use at least 8 characters.');
    if (pw !== pw2) return setErr('The two passwords don’t match.');
    setErr(''); setStep(3);
  };
  const accept = () => { if (assistantActions.acceptInvite(token, pw)) navigate('/assistant-portal'); else setErr('This invitation is no longer valid.'); };
  const STEPS = ['Verify email', 'Set password', 'Accept'];

  return (
    <PortalFrame theme={theme} onToggleTheme={onToggleTheme}>
      <section className="asp-card asp-narrow">
        <h1 className="asp-h1">You’re invited to join {ME.name}’s team</h1>
        <p className="asp-muted">{ME.name} invited <b>{a.name}</b> as {roleLabel(a.role) === 'Editor' ? 'an Editor' : 'an Assistant'} on AstroConnect.</p>
        <dl className="asp-facts">
          <div><dt>Email</dt><dd>{a.email}</dd></div>
          <div><dt>Role</dt><dd>{roleLabel(a.role)}</dd></div>
          <div><dt>Valid until</dt><dd>{a.expires}</dd></div>
        </dl>
        <ol className="asp-steps" aria-label="Steps">
          {STEPS.map((l, i) => <li key={l} className={i + 1 === step ? 'on' : i + 1 < step ? 'done' : ''} aria-current={i + 1 === step ? 'step' : undefined}><span>{i + 1 < step ? <Icon name="check" size={14} stroke={2.6} /> : i + 1}</span>{l}</li>)}
        </ol>

        {step === 1 && (
          <form className="asp-form" onSubmit={verify} noValidate>
            <p className="asp-muted">We sent a 6-digit code to <b>{mask(a.email)}</b>. Enter it to verify your email address.</p>
            <p className="as-note">Prototype: no email is sent. Your code is <b>{a.code}</b>.</p>
            <label className="asp-f">Verification code<input className="as-input asp-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setErr(''); }} /></label>
            {err && <p className="as-err" role="alert">{err}</p>}
            <button type="submit" className="btn as-btn asp-block" disabled={code.length !== 6}>Verify email</button>
          </form>
        )}
        {step === 2 && (
          <form className="asp-form" onSubmit={setPassword} noValidate>
            <p className="asp-muted">Email verified. Create the password you’ll use to sign in.</p>
            <label className="asp-f">Password<input className="as-input" type="password" autoComplete="new-password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} /><span className="as-hint">At least 8 characters.</span></label>
            <label className="asp-f">Confirm password<input className="as-input" type="password" autoComplete="new-password" value={pw2} onChange={(e) => { setPw2(e.target.value); setErr(''); }} /></label>
            {err && <p className="as-err" role="alert">{err}</p>}
            <button type="submit" className="btn as-btn asp-block">Continue</button>
          </form>
        )}
        {step === 3 && (
          <div className="asp-form">
            <p className="asp-muted">You’ll get access to: <b>{mods.join(', ')}</b>. {ME.name} can change your access at any time.</p>
            {err && <p className="as-err" role="alert">{err}</p>}
            <button type="button" className="btn as-btn asp-block" onClick={accept}>Accept invitation</button>
            <button type="button" className="btn btn-o asp-block" onClick={() => setStep(2)}>Back</button>
          </div>
        )}
      </section>
    </PortalFrame>
  );
}
