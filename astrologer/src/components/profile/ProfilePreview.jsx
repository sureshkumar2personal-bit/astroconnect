import Icon from '@/components/ui/Icon.jsx';
import { usePublicProfile } from '@/lib/publicProfile.js';
import { initials } from './ProfileOverview.jsx';
import { useState } from 'react';
import usePresence from '@/lib/presence.js';
import { AvatarFace } from './ProfilePhoto.jsx';

// Profile Preview (AD-86): the public profile record (lib/publicProfile.js) — the same data the User App gets (reference "Profile Preview ·
// User App view"). Changes waiting for Platform Admin approval are not shown — users keep seeing the
// verified values (AD-87, PRF-06). During DND the profile is hidden from all users (AD-74, PRF-07).
// The Follow / Subscribe / service buttons are shown as in the User App but are disabled here.
const EMPTY = '—';
const Q_IC = { Education: 'book', Certification: 'crown', Experience: 'briefcase' };
const svcIcon = (n) => (/call/i.test(n) ? 'phone' : /chat/i.test(n) ? 'chat' : /appoint/i.test(n) ? 'calendar' : 'file');
const PREVIEW_ONLY = 'Preview only — available to users in the User App';

// First two chips, then "+N more" to reveal the rest.
function ChipRow({ label, items, last }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, 2);
  const more = items.length - shown.length;
  return (
    <div className={`pv-group${last ? ' pv-group--last' : ''}`}>
      <div className="pv-label">{label}</div>
      {items.length ? (
        <div className="pf-chips">
          {shown.map((t) => <span key={t} className="pf-chip">{t}</span>)}
          {more > 0 && <button type="button" className="pf-chip pv-more" onClick={() => setAll(true)} aria-label={`Show ${more} more ${label.toLowerCase()}`}>+{more} more</button>}
        </div>
      ) : <span className="muted sm">Not added</span>}
    </div>
  );
}

export default function ProfilePreview({ s, ctx }) {
  // Everything shown comes from the public profile record — the same data the User App receives.
  const P = usePublicProfile(ctx);
  const a = ctx?.availability;
  const name = P.name;
  const online = usePresence(); // same automatic presence as the header avatar
  const types = P.specialization;
  const years = P.experienceYears;
  const langs = P.languages.join(', ');
  const bio = P.bio;
  const avg = P.rating.average;
  const pub = { length: P.rating.count };
  const services = P.services.map((x) => ({ name: x.name, price: x.price, on: x.available }));
  const quals = !P.showQualifications ? [] : [['Education', P.education], ['Experience', P.experience], ['Certification', P.certification]].filter(([, val]) => val);
  const chips = types.length ? [['Specialization', types]] : [];

  return (
    <div className="pfx pv pv2">
      <div className="pv-bar">
        <Icon name="eye" size={17} />
        <span><b>Profile preview</b> · This is how User App visitors see your profile.</span>
      </div>
      {a?.dnd && <p className="pf-note pf-note--warn"><Icon name="alert" size={16} /><span>DND is on — your profile is hidden from all users.</span></p>}

      <section className="pv-top" aria-label="Astrologer summary">
        <span className="pv-av-w"><span className="pf-av pf-av--lg" role="img" aria-label={`Photo of ${name}`}><AvatarFace photo={P.photo} text={initials(name)} /></span>{online && <span className="pv-online" role="img" aria-label="Online" />}<span className="pv-av-lotus" aria-hidden="true"><Icon name="lotus" size={22} /></span></span>
        <div className="pv-top__id">
          <div className="pv-top__name">
            <h2 className="pf-name pf-name--lg">{name}</h2>
          </div>
          {types.length > 0 && <span className="pv-type"><Icon name="lotus" size={18} /><b>{types.slice(0, 2).join(' · ')}</b></span>}
          <div className="pv-facts">
            {years && years !== EMPTY && <span><Icon name="briefcase" size={17} /><span><b>{/^\d+$/.test(years.trim()) ? `${years.trim()} years` : years}</b> experience</span></span>}
            {langs && langs !== EMPTY && <span><Icon name="chat" size={17} /><span><b>{langs}</b></span></span>}
            {P.gender && <span><Icon name="user" size={17} /><span><b>{P.gender}</b></span></span>}
            {P.dob && <span><Icon name="calendar" size={17} /><span>Born <b>{P.dob}</b></span></span>}
            {P.mobile && <span><Icon name="phone" size={17} /><span><b>{P.mobile}</b></span></span>}
            {P.email && <span><Icon name="send" size={17} /><span><b>{P.email}</b></span></span>}
          </div>
          <div className="pv-rating">
            {avg ? <><span className="pv-star" aria-hidden="true">★</span><b>{avg}</b> ({pub.length} review{pub.length > 1 ? 's' : ''})</> : <b>No reviews yet</b>}
            <span className="muted"> · rating counts Published reviews only</span>
          </div>
          <div className="pv-cta">
            <button type="button" className="btn pf-btn-p" disabled title={PREVIEW_ONLY}>Follow</button>
            <button type="button" className="btn btn-o" disabled title={PREVIEW_ONLY}>Subscribe</button>
            <button type="button" className="pv-link" disabled title={PREVIEW_ONLY}>Subscription terms</button>
          </div>
        </div>
      </section>

      {bio && bio !== EMPTY && (
        <section className="pv-sec">
          <h2 className="pv-h">About</h2>
          <p className="pv-bio">{bio}</p>
        </section>
      )}
      {chips.length > 0 && (
        <section className="pv-sec" aria-labelledby="pv-exp">
          <h2 id="pv-exp" className="pv-h">Expertise</h2>
          {chips.map(([l, items], i) => <ChipRow key={l} label={l} items={items} last={i === chips.length - 1} />)}
        </section>
      )}
      {quals.length > 0 && (
        <section className="pv-sec">
          <h2 className="pv-h">Qualifications</h2>
          <div className="pv-qs">
            {quals.map(([l, val], i) => (
              <div key={l} className={`pv-q${i === quals.length - 1 ? ' pv-q--last' : ''}`}><Icon name={Q_IC[l]} size={18} /><span className="muted">{l}</span><b>{val}</b></div>
            ))}
          </div>
        </section>
      )}
      {services.length > 0 && <section className="pv-sec" aria-labelledby="pv-svc">
        <h2 id="pv-svc" className="pv-h">Services</h2>
        <div className="pv-svcs">
          {services.map((x) => (
            <div key={x.name} className={`pv-svc pv-svc--btn${x.on === false ? ' is-off' : ''}`}>
              <span className="pv-svc__ic"><Icon name={svcIcon(x.name)} size={20} /></span>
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
        </div>
      </section>}
    </div>
  );
}
