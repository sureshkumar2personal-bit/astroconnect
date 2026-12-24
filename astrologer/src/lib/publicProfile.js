import { useEffect, useMemo } from 'react';
import { inr } from '@/lib/format.js';
import { CALL_CHAT_PACKAGES, TQ_FROM_PRICE } from '@/data/mockProfile.js';
import useProfile, { fieldOf, isVisible, publicValue } from '@/hooks/useProfile.js';
import useReviews, { publishedOnly } from '@/hooks/useReviews.js';
import { audienceCounts, audienceStore } from '@/hooks/useAudience.js';
import { useStore } from '@/lib/store.js';
import { getGatewaySession } from '@/lib/gatewaySession.js';

/**
 * The astrologer's PUBLIC profile — the single output of "Profile input → Profile Preview → User App profile".
 * Built only from saved inputs and module data; Profile Preview renders it and App publishes it for the User App.
 *
 * Shared record (same origin, so the User App can read it):
 *   localStorage key  `astroconnect.public-profile.<astrologer account id>`  (e.g. astrologer-ananya)
 *   value             see buildPublicProfile() below; `updatedAt` = ms epoch of the last publish.
 * Never included: hidden details (Edit Profile visibility), values still waiting for approval (the previously
 * verified value is used, AD-87), private details (date of birth, gender, mobile and email unless turned on; city) and verification
 * documents. During DND `dnd: true` — the User App hides the profile (AD-74).
 */
export const PUBLIC_KEY_PREFIX = 'astroconnect.public-profile.';
const EMPTY = '—';
const clean = (v) => (v && v !== EMPTY ? v : '');
const split = (v) => clean(v).split(',').map((x) => x.trim()).filter(Boolean);
const initialsOf = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'A';

export function buildPublicProfile({ s, reviews, audience, availability, p15 }) {
  const v = (key, label) => (isVisible(s, key, label) ? clean(publicValue(s, fieldOf(s, key, label))) : '');
  const name = clean(publicValue(s, fieldOf(s, 'personal', 'Full Name')));
  const exp = v('professional', 'Experience');
  const pub = publishedOnly(reviews);
  const avg = pub.length ? Number((pub.reduce((t, r) => t + r.stars, 0) / pub.length).toFixed(1)) : null;
  const counts = audienceCounts(audience);
  const a = availability || {};
  const live = (sw) => !!a[sw] && a.mode === 'online' && !a.dnd;
  return {
    id: s.id,
    name,
    initials: initialsOf(name),
    photo: clean(fieldOf(s, 'personal', 'Profile Photo')?.value) || null,
    // Contact details only when the astrologer turned them on (Edit Profile); off by default.
    dob: v('personal', 'Date of Birth'),
    gender: v('personal', 'Gender'),
    mobile: v('personal', 'Mobile'),
    email: v('personal', 'Email'),
    bio: v('personal', 'About Me / Bio'),
    languages: split(v('personal', 'Languages')),
    specialization: split(v('professional', 'Specialization')),
    experience: exp,
    experienceYears: exp ? exp.split(' · ')[0] : '',
    // Qualification switch (Edit Profile → Education): OFF, or no saved qualification, hides the whole Qualifications section.
    showQualifications: !!v('professional', 'Education'),
    education: v('professional', 'Education'),
    certification: v('professional', 'Certification'),
    followers: counts.followers,
    subscribers: counts.active,
    rating: { average: avg, count: pub.length },
    reviews: pub.map((r) => ({ id: r.id, stars: r.stars, service: r.svc, text: r.text || '' })),
    services: isVisible(s, 'services', 'Consultation Services') ? [
      { id: 'text', name: 'Text Question', price: `from ${inr(TQ_FROM_PRICE)}` },
      { id: 'appointment', name: 'Appointment', price: `${inr(p15)} / 15 min` },
      { id: 'call', name: 'Instant Call', price: CALL_CHAT_PACKAGES.call.map((x) => `${x.m}m ${inr(x.p)}`).join(' · '), packages: CALL_CHAT_PACKAGES.call, available: live('call') },
      { id: 'chat', name: 'Instant Chat', price: CALL_CHAT_PACKAGES.chat.map((x) => `${x.m}m ${inr(x.p)}`).join(' · '), packages: CALL_CHAT_PACKAGES.chat, available: live('chat') },
    ] : [],
    online: a.mode === 'online',
    dnd: !!a.dnd,
  };
}

const keyOf = () => PUBLIC_KEY_PREFIX + (getGatewaySession()?.accountId || 'astrologer');

/** The current public profile (used by Profile Preview and by App to publish). */
export function usePublicProfile({ availability, apt } = {}) {
  const s = useProfile();
  const { list } = useReviews();
  const { list: audience } = useStore(audienceStore);
  const p15 = apt?.settings?.p15 ?? 300;
  const { mode, call, chat, dnd } = availability || {};
  return useMemo(() => buildPublicProfile({ s, reviews: list, audience, availability: { mode, call, chat, dnd }, p15 }), [s, list, audience, mode, call, chat, dnd, p15]);
}

/** Publish the public profile to shared storage whenever it changes (mounted once in App). */
export function usePublishPublicProfile(ctx) {
  const pub = usePublicProfile(ctx);
  useEffect(() => {
    try { localStorage.setItem(keyOf(), JSON.stringify({ ...pub, updatedAt: Date.now() })); } catch { /* storage unavailable */ }
  }, [pub]);
  return pub;
}
