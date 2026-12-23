import Icon from '@/components/ui/Icon.jsx';
import { usePublicProfile } from '@/lib/publicProfile.js';
import { availabilityChip, initials } from './ProfileOverview.jsx';

// Profile Preview (AD-86): the public profile record (lib/publicProfile.js) — the same data the User App gets (reference "Profile Preview ·
// User App view"). Changes waiting for Platform Admin approval are not shown — users keep seeing the
// verified values (AD-87, PRF-06). During DND the profile is hidden from all users (AD-74, PRF-07).
// The Follow / Subscribe / service buttons are shown as in the User App but are disabled here.
const EMPTY = '—';
const PREVIEW_ONLY = 'Preview only — available to users in the User App';

function ChipRow({ label, items, last }) {
  return (
    <div className={`pv-group${last ? ' pv-group--last' : ''}`}>
      <div className="pv-label">{label}</div>
      {items.length ? <div className="pf-chips">{items.map((t) => <span key={t} className="pf-chip">{t}</span>)}</div> : <span className="muted sm">Not added</span>}
    </div>
  );
}

export default function ProfilePreview({ s, ctx }) {
  // Everything shown comes from the public profile record — the same data the User App receives.
  const P = usePublicProfile(ctx);
  const a = ctx?.availability;
  const name = P.name;
  const chip = availabilityChip(a, 'Online now');
  const types = P.specialization;
  const years = P.experienceYears;
  const langs = P.languages.join(', ');
  const bio = P.bio;
  const avg = P.rating.average;
  const pub = { length: P.rating.count };
  const services = P.services.map((x) => ({ name: x.name, price: x.price, on: x.available }));
  const quals = [['Education', P.education], ['Certification', P.certification], ['Experience', P.experience]].filter(([, val]) => val);
  const chips = types.length ? [['Specialization', types]] : [];

  return (
    <div className="pfx pv">
      <div className="pv-bar">
        <Icon name="eye" size={17} />
        <span><b>Profile preview</b> · This is how User App visitors see your profile.</span>
      </div>
      {Object.keys(s.pending).length > 0 && <p className="pf-note"><Icon name="info" size={16} /><span>Pending changes are not shown until approved.</span></p>}
      {a?.dnd && <p className="pf-note pf-note--warn"><Icon name="alert" size={16} /><span>DND is on — your profile is hidden from all users.</span></p>}

      <section className="pf-card pv-top" aria-label="Astrologer summary">
        <span className="pf-av pf-av--lg" role="img" aria-label={`Photo of ${name}`}>{initials(name)}</span>
        <div className="pv-top__id">
          <div className="pv-top__name">
            <h2 className="pf-name pf-name--lg">{name}</h2>
            {chip && <span className={`pf-pill pf-pill--${chip.kind}`}><span className="pf-pill__dot" aria-hidden="true" />{chip.text}</span>}
          </div>
          <div className="pv-facts">
            {types.length > 0 && <span><b>{types.slice(0, 2).join(' · ')}</b></span>}
            {years && years !== EMPTY && <span><b>{/^\d+$/.test(years.trim()) ? `${years.trim()} years` : years}</b> experience</span>}
            {langs && langs !== EMPTY && <span>Speaks <b>{langs}</b></span>}
          </div>
          <div className="pv-rating">
            {avg ? <><span className="pv-star" aria-hidden="true">★</span><b>{avg}</b> ({pub.length} review{pub.length > 1 ? 's' : ''})</> : <b>No reviews yet</b>}
            <span className="muted"> · rating counts Published reviews only</span>
          </div>
        </div>
        <div className="pv-cta">
          <button type="button" className="btn pf-btn-p" disabled title={PREVIEW_ONLY}>Follow</button>
          <button type="button" className="btn btn-o" disabled title={PREVIEW_ONLY}>Subscribe</button>
          <button type="button" className="pv-link" disabled title={PREVIEW_ONLY}>Subscription terms</button>
        </div>
      </section>

      <div className="pv-cols">
        <section className="pf-card pv-main" aria-labelledby="pv-exp">
          {bio && bio !== EMPTY && (
            <>
              <h2 className="pv-h">About</h2>
              <p className="pv-bio">{bio}</p>
            </>
          )}
          {chips.length > 0 && (
            <>
              <h2 id="pv-exp" className="pv-h">Expertise</h2>
              {chips.map(([l, items], i) => <ChipRow key={l} label={l} items={items} last={i === chips.length - 1} />)}
            </>
          )}
          {quals.length > 0 && (
            <>
              <h2 className={`pv-h${chips.length ? ' pv-h--gap' : ''}`}>Qualifications</h2>
              {quals.map(([l, val], i) => (
                <div key={l} className={`pv-q${i === quals.length - 1 ? ' pv-q--last' : ''}`}><span className="muted">{l}</span><b>{val}</b></div>
              ))}
            </>
          )}
        </section>

        {services.length > 0 && <section className="pf-card pv-side" aria-labelledby="pv-svc">
          <h2 id="pv-svc" className="pv-h">Services</h2>
          {services.map((x) => (
            <div key={x.name} className="pv-svc pv-svc--btn">
              <div className="pv-svc__info">
                <div className="pv-svc__t">
                  <b className={x.on === false ? 'muted' : ''}>{x.name}</b>
                  {x.on !== undefined && <span className={`pv-avail${x.on ? ' on' : ''}`}>{x.on ? 'Available' : 'Unavailable'}</span>}
                </div>
                <span className="muted sm">{x.price}</span>
              </div>
              <button type="button" className="btn btn-o sm" disabled title={PREVIEW_ONLY} aria-label={`Start ${x.name} (preview only)`}>Start</button>
            </div>
          ))}
        </section>}
      </div>
    </div>
  );
}
