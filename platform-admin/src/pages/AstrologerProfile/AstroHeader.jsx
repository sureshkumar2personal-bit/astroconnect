import Icon from '../../components/icons.jsx';
import { href } from '../../router/useHashRoute.js';
import { StatusBadge } from '../Users/components/UserBits.jsx';
import { AvailabilityBadge, Rating, VerificationBadge } from '../Astrologers/components/AstroBits.jsx';
import { d, dt } from '../UserProfile/components/ui.jsx';
import acharyaMeena from '../../../../user/src/assets/astrologers/acharya-meena.png';
import arjunSharma from '../../../../user/src/assets/astrologers/arjun-sharma.png';
import devMalhotra from '../../../../user/src/assets/astrologers/dev-malhotra.png';
import drRani from '../../../../user/src/assets/astrologers/dr-rani.png';
import ishitaSen from '../../../../user/src/assets/astrologers/ishita-sen.png';
import nandiniKapoor from '../../../../user/src/assets/astrologers/nandini-kapoor.png';
import priyaSharma from '../../../../user/src/assets/astrologers/priya-sharma.png';

const ASTRO_PHOTOS = [
  acharyaMeena,
  arjunSharma,
  devMalhotra,
  drRani,
  ishitaSen,
  nandiniKapoor,
  priyaSharma,
];

function photoForAstro(id) {
  const s = String(id || '');
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return ASTRO_PHOTOS[h % ASTRO_PHOTOS.length];
}

export default function AstroHeader({ astrologer: a, rating, reviewCount }) {
  return (
    <header className="p-header">
      <div className="p-header__nav">
        <nav aria-label="Breadcrumb" className="u-crumbs">
          <ol>
            <li>
              <a href={href('/dashboard')}>Dashboard</a>
            </li>
            <li>People Management</li>
            <li>
              <a href={href('/people/astrologers')}>Astrologers</a>
            </li>
            <li aria-current="page">Astrologer Profile</li>
          </ol>
        </nav>
        <a className="u-btn p-back" href={href('/people/astrologers?view=directory')}>
          <Icon name="chevronLeft" size={16} />
          Back to Astrologers
        </a>
      </div>
      <div className="p-summary">
        <div className="p-summary__identity">
          <img
            src={photoForAstro(a.id)}
            alt={`Profile photo of ${a.name}`}
            className="u-avatar ap-avatar-img"
            style={{ width: 72, height: 72 }}
          />
          <div className="p-summary__name-block">
            <h1 className="p-summary__name">{a.name}</h1>
            <p className="p-summary__id">
              {a.id} · {a.specializations.join(', ')}
            </p>
            <div className="p-summary__badges">
              <StatusBadge status={a.status} />
              <AvailabilityBadge value={a.availability} />
              <VerificationBadge value={a.verification.kyc} label="KYC" />
              <Rating value={rating} count={reviewCount} />
            </div>
          </div>
        </div>
        <dl className="p-summary__facts">
          <div>
            <dt>Mobile Number</dt>
            <dd>{a.mobile}</dd>
          </div>
          <div>
            <dt>Email Address</dt>
            <dd className="p-break">{a.email}</dd>
          </div>
          <div>
            <dt>Joined</dt>
            <dd>{d(a.joinedAt)}</dd>
          </div>
          <div>
            <dt>Last Active</dt>
            <dd>{dt(a.lastActiveAt)}</dd>
          </div>
        </dl>
      </div>
    </header>
  );
}
