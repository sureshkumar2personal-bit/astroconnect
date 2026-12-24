import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';
import { navigate } from '@/lib/router.js';
import { PendingTag } from '@/components/ui/sectionKit.jsx';
import ProfileTabs, { PROFILE_GROUPS, groupOf, lastTab, tabOf } from './ProfileTabs.jsx';
const PROFILE_GROUPS_N = PROFILE_GROUPS.length;
import ProfileEdit, { clearDrafts } from './ProfileEdit.jsx';
import VerificationCard from './VerificationCard.jsx';

// My Profile (reference "AstroConnect – Astrologer My Profile"), themed Royal Burgundy + Champagne Gold.
// Header (identity, completion — AD-86, Profile Preview), three grouped tabs, and one card per
// section (AD-79 – AD-85), each with its own Edit button. Editing one section uses ProfileEdit.
const EMPTY = '—';
const isEmpty = (v) => !v || v.trim() === '' || v === EMPTY;
const list = (v) => (isEmpty(v) ? [] : v.split(',').map((x) => x.trim()).filter(Boolean));
export const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'A';
const INTRO = 'Introduction Video (optional)';

/** Availability chip from the shared availability state (AD-04 – AD-08). */
export function availabilityChip(a, online = 'Online') {
  if (!a) return null;
  if (a.dnd) return { kind: 'warn', text: 'DND on' };
  if (a.mode === 'online') return { kind: 'ok', text: online };
  if (a.mode === 'offline') return { kind: 'off', text: 'Offline' };
  return null;
}

// Service shortcuts only — pricing and availability live in each module (AD-84, PRF-02).
const SERVICES = [
  { name: 'Written Guidance', href: '#/work/questions' },
  { name: 'Appointments', href: '#/work/appointments' },
  { name: 'Instant Call', href: '#/calls', sw: 'call' },
  { name: 'Instant Chat', href: '#/calls', sw: 'chat' },
];

export function ServiceList({ ctx }) {
  return (
    <>
      {SERVICES.map((x) => {
        return (
          <div key={x.name} className="pf-srow">
            <b className="pf-srow__name">{x.name}</b>
            <span className="pf-srow__end">
              <a className="pf-link" href={x.href}>Open<Icon name="chevronRight" size={14} stroke={2.2} /></a>
            </span>
          </div>
        );
      })}
      <p className="muted sm pf-foot">Pricing and availability are managed in each service.</p>
    </>
  );
}

function Row({ label, hint, children, pending }) {
  return (
    <div className="pf-lv">
      <div className="pf-lv__l">{label}{hint && <div className="pf-lv__hint">{hint}</div>}</div>
      <div className="pf-lv__v">{children}{pending && <span className="pf-pill pf-pill--warn pf-await">Awaiting approval</span>}</div>
    </div>
  );
}

function FileValue({ value, ok = 'Uploaded' }) {
  if (isEmpty(value)) return <span className="muted">Not uploaded</span>;
  return <span className="pf-okval"><Icon name="check" size={16} stroke={2.2} />{ok}<span className="muted sm">{value}</span></span>;
}

function Chips({ items, alt }) {
  if (!items.length) return <span className="muted">Not added</span>;
  return <span className="pf-chips">{items.map((t) => <span key={t} className={`pf-chip${alt ? ' pf-chip--alt' : ''}`}>{t}</span>)}</span>;
}

function IntroVideo({ value }) {
  if (!isEmpty(value)) return <FileValue value={value} />;
  return (
    <div className="pf-drop">
      <span className="pf-drop__ic"><Icon name="live" size={22} stroke={1.7} /></span>
      <div className="pf-drop__t"><b>Introduction video · optional</b><span className="muted sm">A short introduction helps visitors get to know you before a consultation.</span></div>
      <button type="button" className="btn btn-o sm" onClick={() => navigate('/profile/edit')}><Icon name="paperclip" size={15} />Upload video</button>
    </div>
  );
}

function SectionView({ k, s, ui, ctx, pick }) {
  const pend = (label) => label in s.pending;
  const fields = s.sections[k]?.fields || [];
  if (k === 'personal' || k === 'professional') {
    const info = k === 'professional' ? fields.filter((f) => f.kind !== 'file') : fields;
    const docs = k === 'professional' ? fields.filter((f) => f.kind === 'file') : [];
    return (
      <>
        {info.map((f) => (
          <Row key={f.label} label={f.label} pending={pend(f.label)}>
            {f.kind === 'file' ? <FileValue value={f.value} /> : f.label === 'Specialization' ? <Chips items={list(f.value)} /> : (
              <span className={isEmpty(f.value) ? 'muted' : 'pf-val'}>{isEmpty(f.value) ? 'Not added' : f.value}</span>
            )}
          </Row>
        ))}
        {docs.length > 0 && (
          <Row label="Document Upload">
            <ul className="pf-docs">
              {docs.map((f) => (
                <li key={f.label} className="pf-docs__i">
                  {f.label === INTRO ? <IntroVideo value={f.value} /> : (
                    <><span className="pf-docs__l">{f.label}</span><FileValue value={f.value} ok="On file" />{pend(f.label) && <span className="pf-pill pf-pill--warn pf-await">Awaiting approval</span>}</>
                  )}
                </li>
              ))}
            </ul>
          </Row>
        )}
      </>
    );
  }
  if (k === 'verification') return <VerificationCard s={s} ui={ui} />;
  return <ServiceList ctx={ctx} />;
}

function SectionCard({ k, s, ui, ctx, pick }) {
  const tab = tabOf(k);
  return (
    <section className="pf-card pf-sec" aria-labelledby={`pf-sec-${k}`}>
      <div className="pf-card__h">
        <h2 id={`pf-sec-${k}`}>{tab.label}</h2>
        {k === 'services' ? (
          <a className="btn pf-btn-p sm" href="#/services">Manage Services<Icon name="chevronRight" size={15} stroke={2.2} /></a>
        ) : k !== 'verification' && (
          <a className="btn btn-o sm" href={`#/profile/${k}`} aria-label={`Edit ${tab.label}`}><Icon name="edit" size={15} />Edit</a>
        )}
      </div>
      <div className="pf-card__b"><SectionView k={k} s={s} ui={ui} ctx={ctx} pick={pick} /></div>
    </section>
  );
}


// Redesigned profile view: identity card (left) + one details card with headed sections (right).
const BIO = 'About Me / Bio';
function Cell({ f, pend }) {
  return (
    <div className="pf2-cell">
      <div className="pf2-cell__l">{f.label}</div>
      <div className="pf2-cell__v">
        {f.kind === 'file' ? <FileValue value={f.value} /> : <span className={isEmpty(f.value) ? 'muted' : 'pf-val'}>{isEmpty(f.value) ? 'Not added' : f.value}</span>}
        {pend && <span className="pf-pill pf-pill--warn pf-await">Awaiting approval</span>}
      </div>
    </div>
  );
}
function Sec({ id, icon, title, edit, children }) {
  return (
    <section className="pf2-sec" aria-labelledby={id}>
      <div className="pf2-sec__h">
        <Icon name={icon} size={19} />
        <h2 id={id}>{title}</h2>
        {edit && <a className="pf2-edit" href={edit} aria-label={`Edit ${title}`}><Icon name="edit" size={15} />Edit</a>}
      </div>
      {children}
    </section>
  );
}
function ProfileView({ s }) {
  const pend = (label) => label in s.pending;
  const P = s.sections.personal.fields;
  const R = s.sections.professional.fields;
  const name = P.find((x) => x.label === 'Full Name')?.value || '';
  const bio = P.find((x) => x.label === BIO);
  const spec = R.find((x) => x.label === 'Specialization');
  const info = R.filter((f) => f.kind !== 'file' && f.label !== 'Specialization');
  const docs = R.filter((f) => f.kind === 'file');
  const tP = tabOf('personal').label;
  const tR = tabOf('professional').label;
  return (
    <div className="pf-card pf2">
      <aside className="pf2-side">
        <div className="pf2-band" aria-hidden="true" />
        <span className="pf-av pf2-av" role="img" aria-label={`Profile photo of ${name}`}>{initials(name)}</span>
        <h2 className="pf-name pf2-name">{name}</h2>
        {!s.verified && <div className="pf-meta pf2-meta"><span className="pf-pill pf-pill--off">Not verified</span></div>}
        <a className="btn pf-btn-p pf2-prev" href="#/profile/preview"><Icon name="eye" size={17} />Profile Preview</a>
        {bio && (
          <div className="pf2-about">
            <div className="pf2-sec__h">
              <Icon name="user" size={19} /><h2 id="pf2-bio">{bio.label}</h2>
              <a className="pf2-edit" href="#/profile/edit" aria-label="Edit Profile"><Icon name="edit" size={15} />Edit</a>
            </div>
            <p className={isEmpty(bio.value) ? 'muted' : ''}>{isEmpty(bio.value) ? 'Not added' : bio.value}</p>
            {pend(bio.label) && <span className="pf-pill pf-pill--warn pf-await">Awaiting approval</span>}
          </div>
        )}
      </aside>
      <div className="pf2-main">
        <Sec id="pf-sec-personal" icon="user" title={tP}>
          <div className="pf2-grid">{P.filter((f) => f.label !== BIO).map((f) => <Cell key={f.label} f={f} pend={pend(f.label)} />)}</div>
        </Sec>
        <Sec id="pf-sec-professional" icon="briefcase" title={tR}>
          <div className="pf2-grid">{info.map((f) => <Cell key={f.label} f={f} pend={pend(f.label)} />)}</div>
        </Sec>
        {spec && (
          <Sec id="pf2-spec" icon="target" title={spec.label}>
            <Chips items={list(spec.value)} />
            {pend(spec.label) && <span className="pf-pill pf-pill--warn pf-await">Awaiting approval</span>}
          </Sec>
        )}
        {docs.length > 0 && (
          <Sec id="pf2-docs" icon="file" title="Document Upload">
            <div className="pf2-grid">
              {docs.filter((f) => f.label !== INTRO).map((f) => (
                <div key={f.label} className="pf2-cell">
                  <div className="pf2-cell__l">{f.label}</div>
                  <div className="pf2-cell__v"><FileValue value={f.value} ok="On file" />{pend(f.label) && <span className="pf-pill pf-pill--warn pf-await">Awaiting approval</span>}</div>
                </div>
              ))}
            </div>
            {docs.filter((f) => f.label === INTRO).map((f) => <div key={f.label} className="pf2-intro"><IntroVideo value={f.value} /></div>)}
          </Sec>
        )}
      </div>
    </div>
  );
}

export default function ProfileOverview({ s, ui, ctx, editKey }) {
  const [viewTab, setViewTab] = useState(lastTab.key);
  const current = editKey || viewTab;
  // Back on the profile view: the edit session is over, so unsaved edits are dropped.
  // Returning from Edit Profile shows the tab that was being edited.
  useEffect(() => {
    if (!editKey) { clearDrafts(); setViewTab(lastTab.key); }
  }, [editKey]);

  // key: a group or section key. From Edit, picking a tab goes back to the profile view.
  const pick = (key) => {
    lastTab.key = key;
    if (editKey) navigate('/profile');
    else setViewTab(key);
  };
  const pending = Object.keys(s.pending);
  const group = groupOf(current);

  return (
    <div className="pfx">
      {pending.length > 0 && (
        <div className="pf-note">
          <Icon name="info" size={16} />
          <span>Waiting for Platform Admin approval: {pending.join(', ')}. Users still see your previously verified details.{' '}
            <PendingTag id="AP-04-02 which changes need approval" /></span>
        </div>
      )}
      <ProfileTabs current={current} onPick={pick} />

      {editKey ? (
        <ProfileEdit sectionKey={editKey} s={s} ui={ui} ctx={ctx} />
      ) : PROFILE_GROUPS_N > 1 ? (
        <div className="pf-stack" role="tabpanel" id="pf-panel" aria-labelledby={`pf-tab-${group.key}`}>
          {group.sections.map((k) => <SectionCard key={k} k={k} s={s} ui={ui} ctx={ctx} pick={pick} />)}
        </div>
      ) : <ProfileView s={s} />}
    </div>
  );
}
