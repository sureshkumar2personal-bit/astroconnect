// The six profile sections, shown as three grouped tabs (reference "AstroConnect – Astrologer My Profile").
// Shared by the profile view and Edit Profile. When they do not fit in one row, the tabs wrap onto further rows.
// Section structure: AD-79 – AD-85 (docs/02-astrologer-app/04_PROFILE_AND_VERIFICATION.md).
export const PROFILE_TABS = [
  { key: 'personal', label: 'Personal Information', desc: '' },
  { key: 'professional', label: 'Professional Information', desc: 'Your background and qualifications, shown to visitors.' },
  { key: 'expertise', label: 'Astrology Expertise', desc: 'What you practise, the topics you advise on and the languages you consult in.' },
  { key: 'media', label: 'Profile Media', desc: 'Your profile photo, optional introduction video and documents.' },
  { key: 'verification', label: 'Verification Documents', desc: 'Your verification status and the documents you have submitted.' },
  { key: 'services', label: 'Service Overview', desc: 'Shortcuts to your services. Pricing and availability are managed in each service.' },
];

// The six sections are grouped into three tabs so the page needs fewer clicks.
// Each section keeps its own card and its own Edit screen (AD-79).
export const PROFILE_GROUPS = [
  { key: 'about', label: 'About', sections: ['personal', 'professional', 'expertise'] },
  { key: 'documents', label: 'Media & Documents', sections: ['media', 'verification'] },
  { key: 'services', label: 'Services', sections: ['services'] },
];

export const tabOf = (key) => PROFILE_TABS.find((t) => t.key === key) || null;
export const groupOf = (key) => PROFILE_GROUPS.find((g) => g.key === key || g.sections.includes(key)) || PROFILE_GROUPS[0];
export const stepOf = (key) => groupOf(key).label;

/** The tab shown when the profile is opened again (e.g. after Save Changes or Cancel). */
export const lastTab = { key: 'about' };

/** current: a group key or section key. flags: { [groupKey]: title } — a small dot on that tab. */
export default function ProfileTabs({ current, onPick, flags = {} }) {
  const active = groupOf(current).key;
  return (
    <div className="pf-tabs" role="tablist" aria-label="Profile sections">
      {PROFILE_GROUPS.map((t) => {
        const on = t.key === active;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`pf-tab-${t.key}`}
            aria-selected={on}
            aria-controls="pf-panel"
            className={`pf-tab${on ? ' on' : ''}`}
            onClick={() => onPick(t.key)}
          >
            <span>{t.label}</span>
            {flags[t.key] && <span className="pf-tab__dot" title={flags[t.key]} aria-label={flags[t.key]} />}
          </button>
        );
      })}
    </div>
  );
}
