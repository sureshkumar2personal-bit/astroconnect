import { Fragment, useState } from 'react';
import { navigate } from '@/lib/router.js';
import { hasVisibility, isVisible, profileActions, visKey } from '@/hooks/useProfile.js';
import { lastTab, stepOf, tabOf } from './ProfileTabs.jsx';
import VerificationCard from './VerificationCard.jsx';
import { ServiceList } from './ProfileOverview.jsx';

// Edit Profile: one section at a time (AD-79, PRF-01), chosen with the horizontal tabs.
// Fields per section: AD-80 – AD-83. Saving may put "important" changes on hold for Platform Admin
// approval (AD-87; which ones: AP-04-02). Required fields, lengths and file formats are not defined
// in the spec, so none are enforced. File pickers are prototype only: only the file name is kept.
//
// Unsaved edits are kept per tab while Edit Profile is open, so switching tabs loses nothing.
// Save Changes saves only the section on screen (AD-79); Cancel discards all unsaved edits.
export const drafts = {};
export const clearDrafts = () => { Object.keys(drafts).forEach((k) => delete drafts[k]); };

const idOf = (i) => `pf${i}`;

function FieldInput({ f, i, value, onChange }) {
  if (f.kind === 'long') {
    return <textarea className="short" id={idOf(i)} value={value} onChange={(e) => onChange(e.target.value)} />;
  }
  if (f.kind === 'file') {
    return (
      <span className="pf-file">
        <span className="pf-file__name">{value}</span>
        <label className="btn btn-o sm pf-filebtn">
          Choose file
          <input type="file" id={idOf(i)} className="sr" onChange={(e) => { const n = e.target.files?.[0]?.name; if (n) onChange(n); }} />
        </label>
      </span>
    );
  }
  return <input id={idOf(i)} value={value} disabled={f.kind === 'locked'} onChange={(e) => onChange(e.target.value)} />;
}

// Visible to Users / Hidden from Users switch. Hiding never deletes the value.
function VisToggle({ on, onChange, name }) {
  return (
    <div className={`pf-vis${on ? ' on' : ''}`}>
      <button type="button" role="switch" aria-checked={on} aria-label={`${name}: ${on ? 'Visible to Users' : 'Hidden from Users'}`} className="pf-switch" onClick={() => onChange(!on)}><span /></button>
      <span className="pf-vis__t">{on ? 'Visible to Users' : 'Hidden from Users'}</span>
    </div>
  );
}

function SectionForm({ sectionKey, section, ui, vis0 }) {
  const [vis, setVis] = useState(() => drafts[`vis:${sectionKey}`] || vis0);
  const setV = (label, v) => setVis((s) => {
    const next = { ...s, [label]: v };
    drafts[`vis:${sectionKey}`] = next;
    return next;
  });
  const [values, setValues] = useState(
    () => drafts[sectionKey] || Object.fromEntries(section.fields.map((f) => [f.label, f.value])),
  );
  const set = (label, v) => setValues((s) => {
    const next = { ...s, [label]: v };
    drafts[sectionKey] = next;
    return next;
  });
  const save = () => {
    profileActions.saveSection(sectionKey, values, Object.fromEntries(Object.entries(vis).map(([l, v]) => [visKey(sectionKey, l), v])));
    delete drafts[sectionKey];
    delete drafts[`vis:${sectionKey}`];
    ui.toast('Section saved');
    lastTab.key = sectionKey;
    navigate('/profile');
  };
  const cancel = () => {
    clearDrafts();
    lastTab.key = sectionKey;
    navigate('/profile');
  };
  return (
    <>
      <div className="pf-form">
        {section.fields.map((f, i) => (
          <Fragment key={f.label}>{sectionKey === 'professional' && f.kind === 'file' && section.fields.findIndex((x) => x.kind === 'file') === i && <h3 className="pf-field--wide pf-subh">Document Upload</h3>}
          <div className={`pf-field${f.kind === 'long' ? ' pf-field--wide' : ''}${f.label in vis ? ` pf-vcard${vis[f.label] ? '' : ' is-hidden'}` : ''}`}>
            <label htmlFor={idOf(i)}>{f.label}{f.kind === 'locked' && <span className="muted"> · cannot be changed</span>}</label>
            <FieldInput f={f} i={i} value={values[f.label]} onChange={(v) => set(f.label, v)} />
            {f.label in vis && <VisToggle name={f.label} on={vis[f.label]} onChange={(v) => setV(f.label, v)} />}
          </div></Fragment>
        ))}
      </div>
      <p className="muted sm pf-formnote">Some important changes need Platform Admin approval; until then users see the previously verified details.</p>
      <div className="pf-actions">
        <button type="button" className="btn btn-o" onClick={cancel}>Cancel</button>
        <button type="button" className="btn pf-btn-p" onClick={save}>Save Changes</button>
      </div>
    </>
  );
}

// Services tab: one switch for the whole Consultation Services card shown on the public profile.
function ServicesVisibility({ s, ui, done }) {
  const k = visKey('services', 'Consultation Services');
  const [on, setOn] = useState(() => drafts[`vis:services`] ?? isVisible(s, 'services', 'Consultation Services'));
  const change = (v) => { drafts['vis:services'] = v; setOn(v); };
  const save = () => {
    profileActions.saveVisibility({ [k]: on });
    delete drafts['vis:services'];
    ui.toast('Section saved');
    done();
  };
  const cancel = () => { clearDrafts(); done(); };
  return (
    <>
      <div className={`pf-field pf-vcard${on ? '' : ' is-hidden'}`}>
        <label>Consultation Services on your public profile</label>
        <VisToggle name="Consultation Services" on={on} onChange={change} />
      </div>
      <div className="pf-actions">
        <button type="button" className="btn btn-o" onClick={cancel}>Cancel</button>
        <button type="button" className="btn pf-btn-p" onClick={save}>Save Changes</button>
      </div>
    </>
  );
}


// One Edit Profile page for all profile information (#/profile/edit): Bio, Personal Information,
// Professional Information, Specialization and Document Upload, saved together with one Save Changes.
const KEYS = ['personal', 'professional'];
const BIO = 'About Me / Bio';
const SPEC = 'Specialization';
function UnifiedForm({ s, ui }) {
  const init = (k) => drafts[k] || Object.fromEntries(s.sections[k].fields.map((f) => [f.label, f.value]));
  const vinit = (k) => drafts[`vis:${k}`] || Object.fromEntries(s.sections[k].fields.filter((f) => hasVisibility(k, f.label)).map((f) => [f.label, isVisible(s, k, f.label)]));
  const [values, setValues] = useState(() => Object.fromEntries(KEYS.map((k) => [k, init(k)])));
  const [vis, setVis] = useState(() => Object.fromEntries(KEYS.map((k) => [k, vinit(k)])));
  const set = (k, label, v) => setValues((x) => { const n = { ...x, [k]: { ...x[k], [label]: v } }; drafts[k] = n[k]; return n; });
  const setV = (k, label, v) => setVis((x) => { const n = { ...x, [k]: { ...x[k], [label]: v } }; drafts[`vis:${k}`] = n[k]; return n; });
  const save = () => {
    KEYS.forEach((k) => profileActions.saveSection(k, values[k], Object.fromEntries(Object.entries(vis[k]).map(([l, v]) => [visKey(k, l), v]))));
    clearDrafts();
    ui.toast('Profile saved');
    navigate('/profile');
  };
  const cancel = () => { clearDrafts(); navigate('/profile'); };
  let n = 0;
  const field = (k, f) => {
    const i = n++;
    const on = f.label in vis[k];
    return (
      <div key={`${k}:${f.label}`} className={`pf-field${f.kind === 'long' ? ' pf-field--wide' : ''}${on ? ` pf-vcard${vis[k][f.label] ? '' : ' is-hidden'}` : ''}`}>
        <label htmlFor={idOf(i)}>{f.label}{f.kind === 'locked' && <span className="muted"> · cannot be changed</span>}</label>
        <FieldInput f={f} i={i} value={values[k][f.label]} onChange={(v) => set(k, f.label, v)} />
        {on && <VisToggle name={f.label} on={vis[k][f.label]} onChange={(v) => setV(k, f.label, v)} />}
      </div>
    );
  };
  const P = s.sections.personal.fields;
  const R = s.sections.professional.fields;
  const groups = [
    [BIO, 'personal', P.filter((f) => f.label === BIO)],
    [tabOf('personal').label, 'personal', P.filter((f) => f.label !== BIO)],
    [tabOf('professional').label, 'professional', R.filter((f) => f.kind !== 'file' && f.label !== SPEC)],
    [SPEC, 'professional', R.filter((f) => f.label === SPEC)],
    ['Document Upload', 'professional', R.filter((f) => f.kind === 'file')],
  ].filter(([, , fs]) => fs.length);
  return (
    <>
      {groups.map(([title, k, fs]) => (
        <div key={title} className="pf-esec">
          <h3 className="pf-subh">{title}</h3>
          <div className="pf-form">{fs.map((f) => field(k, f))}</div>
        </div>
      ))}
      <p className="muted sm pf-formnote">Some important changes need Platform Admin approval; until then users see the previously verified details.</p>
      <div className="pf-actions">
        <button type="button" className="btn btn-o" onClick={cancel}>Cancel</button>
        <button type="button" className="btn pf-btn-p" onClick={save}>Save Changes</button>
      </div>
    </>
  );
}

export default function ProfileEdit({ sectionKey, s, ui, ctx }) {
  if (sectionKey === 'edit') {
    return (
      <section className="pf-card pf-uedit" aria-labelledby="pf-uedit-h">
        <div className="pf-card__b"><h2 id="pf-uedit-h" className="sr">Edit Profile</h2><UnifiedForm s={s} ui={ui} /></div>
      </section>
    );
  }
  const tab = tabOf(sectionKey);
  const section = s.sections[sectionKey];
  const done = () => { lastTab.key = sectionKey; navigate('/profile'); };
  return (
    <section className="pf-card" role="tabpanel" id="pf-panel" aria-labelledby={`pf-tab-${sectionKey}`}>
      <div className="pf-card__h">
        <div className="pf-card__t">
          <div className="pf-eyebrow">Edit · {stepOf(sectionKey)}</div>
          <h2>{tab.label}</h2>
          <p>{tab.desc}</p>
        </div>
      </div>
      <div className="pf-card__b">
        {section ? (
          <SectionForm key={sectionKey} sectionKey={sectionKey} section={section} ui={ui}
            vis0={Object.fromEntries(section.fields.filter((f) => hasVisibility(sectionKey, f.label)).map((f) => [f.label, isVisible(s, sectionKey, f.label)]))} />
        ) : (
          <>
            {sectionKey === 'verification' ? <VerificationCard s={s} ui={ui} /> : <ServiceList ctx={ctx} />}
            {sectionKey === 'services' ? <ServicesVisibility s={s} ui={ui} done={done} /> : (
              <div className="pf-actions">
                <button type="button" className="btn btn-o" onClick={done}>Done</button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
