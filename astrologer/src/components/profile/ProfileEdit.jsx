import { Fragment, useState } from 'react';
import { navigate } from '@/lib/router.js';
import { hasVisibility, isVisible, profileActions, visKey } from '@/hooks/useProfile.js';
import { lastTab, stepOf, tabOf } from './ProfileTabs.jsx';
import VerificationCard from './VerificationCard.jsx';
import { ServiceList } from './ProfileOverview.jsx';
import { Location, TagInput } from './ProfileInputs.jsx';
import { MAX_CHARS, MAX_DOC_BYTES, MAX_DOC_MB } from '@/data/mockProfile.js';
import { CERTIFICATION_OPTIONS, EDUCATION_OPTIONS, SPECIALIZATION_OPTIONS } from '@/data/profileOptions.js';

// Display names in the form (stored labels stay the same, so saved values and approval rules keep working).
export const FIELD_NAME = { Certification: 'Certifications', 'Certificates / Qualification Documents': 'Qualification documents', 'Supporting Documents': 'Supporting documents', Mobile: 'Mobile Number', Email: 'Email Address' };
const nameOf = (label) => FIELD_NAME[label] || label;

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

// File picker with the document size limit (MAX_DOC_MB). Larger files are refused with a message.
function FileInput({ id, value, onChange }) {
  const [err, setErr] = useState('');
  const pick = (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (file.size > MAX_DOC_BYTES) { setErr(`“${file.name}” is larger than ${MAX_DOC_MB * 1024} KB. Choose a smaller file.`); return; }
    setErr(''); onChange(file.name);
  };
  return (
    <>
      <span className="pf-file">
        <span className="pf-file__name">{value}</span>
        <label className="btn btn-o sm pf-filebtn">
          Choose file
          <input type="file" id={id} className="sr" onChange={pick} />
        </label>
      </span>
      {err ? <span className="pf-file__err" role="alert">{err}</span> : <span className="pf-file__hint">Max {MAX_DOC_MB * 1024} KB</span>}
    </>
  );
}

function FieldInput({ f, i, value, onChange }) {
  if (f.kind === 'location') return <Location id={idOf(i)} value={value} onChange={onChange} />;
  if (f.label === 'Education') return <TagInput id={idOf(i)} value={value} onChange={onChange} options={EDUCATION_OPTIONS} placeholder="Type and press Enter, e.g. B.A." />;
  if (f.label === 'Certification') return <TagInput id={idOf(i)} value={value} onChange={onChange} options={CERTIFICATION_OPTIONS} placeholder="Type and press Enter, e.g. Jyotish Visharad" />;
  if (f.label === 'Specialization') return <TagInput id={idOf(i)} value={value} onChange={onChange} options={SPECIALIZATION_OPTIONS} placeholder="Type and press Enter, e.g. Vedic" />;
  if (f.kind === 'long') {
    const max = MAX_CHARS[f.label];
    const len = (value || '').length;
    return (
      <>
        <textarea className="short" id={idOf(i)} value={value} maxLength={max} onChange={(e) => onChange(max ? e.target.value.slice(0, max) : e.target.value)} />
        {max && <span className={`pf-count${len >= max ? ' is-max' : ''}`} aria-live="polite">{len} / {max}</span>}
      </>
    );
  }
  if (f.kind === 'file') return <FileInput id={idOf(i)} value={value} onChange={onChange} />;
  return <input id={idOf(i)} value={value} disabled={f.kind === 'locked'} onChange={(e) => onChange(e.target.value)} />;
}

// Visible to Users / Hidden from Users switch. Hiding never deletes the value.
function VisToggle({ on, onChange, name, disabled, note, title, compact }) {
  return (
    <div className={`pf-vis${on ? ' on' : ''}${disabled ? ' is-disabled' : ''}${compact ? ' pf-vis--sm' : ''}`}>
      <button type="button" role="switch" aria-checked={on} disabled={disabled} aria-label={`${name}: ${on ? 'Visible to Users' : 'Hidden from Users'}`} className="pf-switch" onClick={() => onChange(!on)}><span /></button>
      <span className="pf-vis__t">{compact ? (on ? 'Visible' : 'Hidden') : <>{title ? `${title} · ` : ''}{on ? 'Visible to Users' : 'Hidden from Users'}</>}{note && <span className="muted"> · {note}</span>}</span>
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
            <label htmlFor={idOf(i)}>{f.kind === 'location' ? 'Location' : nameOf(f.label)}{f.kind === 'locked' && <span className="muted"> · cannot be changed</span>}</label>
            <FieldInput f={f} i={i} value={values[f.label]} onChange={(v) => set(f.label, v)} />
            {f.label in vis && <VisToggle name={f.label} on={vis[f.label]} onChange={(v) => setV(f.label, v)} />}
          </div></Fragment>
        ))}
      </div>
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
const EDU = 'Education';
const filledV = (v) => !!v && v.trim() !== '' && v !== '—';
function UnifiedForm({ s, ui }) {
  // The Qualification switch works only once a qualification has been saved.
  const eduSaved = filledV(s.sections.professional.fields.find((f) => f.label === EDU)?.value);
  const init = (k) => drafts[k] || Object.fromEntries(s.sections[k].fields.map((f) => [f.label, f.value]));
  const vinit = (k) => drafts[`vis:${k}`] || Object.fromEntries(s.sections[k].fields.filter((f) => hasVisibility(k, f.label)).map((f) => [f.label, isVisible(s, k, f.label)]));
  const [values, setValues] = useState(() => Object.fromEntries(KEYS.map((k) => [k, init(k)])));
  const [vis, setVis] = useState(() => Object.fromEntries(KEYS.map((k) => [k, vinit(k)])));
  const set = (k, label, v) => setValues((x) => { const n = { ...x, [k]: { ...x[k], [label]: v } }; drafts[k] = n[k]; return n; });
  const setV = (k, label, v) => setVis((x) => { const n = { ...x, [k]: { ...x[k], [label]: v } }; drafts[`vis:${k}`] = n[k]; return n; });
  const save = () => {
    // No qualification left → the Qualification switch turns OFF.
    // A first qualification is saved with the switch OFF; the astrologer can then turn it on.
    if (!eduSaved || !filledV(values.professional[EDU])) vis.professional[EDU] = false;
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
    const sw = on && (f.label === EDU
      ? <VisToggle compact name="Qualification" title="Qualification" on={eduSaved && vis[k][f.label]} disabled={!eduSaved} onChange={(v) => setV(k, f.label, v)} />
      : <VisToggle compact name={nameOf(f.label)} on={vis[k][f.label]} onChange={(v) => setV(k, f.label, v)} />);
    return (
      <div key={`${k}:${f.label}`} className={`pf-field${(f.kind === 'long' || f.kind === 'multi') && ![EDU, 'Experience', 'Certification'].includes(f.label) ? ' pf-field--wide' : ''}`}>
        <div className="pf-field__h">
          <label htmlFor={idOf(i)}>{f.kind === 'location' ? 'Location' : nameOf(f.label)}{f.kind === 'locked' && <span className="muted"> · cannot be changed</span>}</label>
          {sw}
        </div>
        <FieldInput f={f} i={i} value={values[k][f.label]} onChange={(v) => set(k, f.label, v)} />
        {f.label === EDU && !eduSaved && <span className="muted sm">Add and save a qualification to show it to users.</span>}
      </div>
    );
  };
  const P = s.sections.personal.fields;
  const R = s.sections.professional.fields;
  const groups = [
    [BIO, 'personal', P.filter((f) => f.label === BIO)],
    [tabOf('personal').label, 'personal', P.filter((f) => f.label !== BIO && f.kind !== 'photo')],
    [tabOf('professional').label, 'professional', R.filter((f) => f.kind !== 'file' && f.label !== SPEC)],
    [SPEC, 'professional', R.filter((f) => f.label === SPEC)],
    ['Document Upload', 'professional', R.filter((f) => f.kind === 'file')],
  ].filter(([, , fs]) => fs.length);
  return (
    <>
      {groups.map(([title, k, fs]) => (
        <div key={title} className={`pf-esec${title === tabOf('personal').label ? ' pf-esec--personal' : ''}`}>
          <h3 className="pf-subh">{title}</h3>
          <div className="pf-form">{fs.map((f) => field(k, f))}</div>
        </div>
      ))}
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
