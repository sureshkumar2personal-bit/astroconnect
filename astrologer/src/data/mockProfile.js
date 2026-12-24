// Illustrative mock data only — Profile & Verification (spec 04_PROFILE_AND_VERIFICATION.md, AD-79 – AD-87).
// Sample values come from the reference prototype ("04 Profile & Verification").
// Same astrologer as astrologerProfile in mockTextQuestions.js ("Ananya R." / "A").

// Field kinds: 'text' (input), 'long' (textarea), 'file' (prototype file picker — nothing is uploaded),
// 'locked' (shown but not editable).
const f = (label, value, kind = 'text') => ({ label, value, kind });

export const profileSeed = {
  id: 'AST-1042',
  verified: true, // Verified Astrologer (AD-112); verification steps are AP-04-01
  sections: {
    // AD-80
    personal: {
      title: 'Personal Information',
      fields: [
        f('Full Name', 'Ananya Ramesh'),
        f('Profile Photo', '—', 'photo'), // managed from the My Profile avatar (data URL; '—' = no photo → initials)
        f('Date of Birth', '14 Jun 1988'),
        f('Gender', 'Female'),
        f('Mobile', '+91 98400 12345'),
        f('Email', 'ananya@astroconverse.in'),
        f('City / State / Country', 'Chennai, Tamil Nadu, India', 'location'),
        f('Languages', 'Tamil, English'),
        f('About Me / Bio', 'Vedic astrologer helping families with career and marriage guidance for 12 years.', 'long'),
      ],
    },
    // AD-81 (amended 2026-12-23): Specialization · Experience · Education · Certification · Document Upload.
    // Astrology Expertise (AD-82) and Profile Media (AD-83) are folded in here; Languages moved to Personal Information.
    professional: {
      title: 'Professional Information',
      fields: [
        // Order: Education · Experience · Certification; Specialization is its own section below.
        // Education, Certification and Specialization hold several values, comma-separated.
        f('Education', 'M.A. Jyotish Shastra', 'multi'),
        f('Experience', '12 years · Specialised in marriage matching and career timing.', 'long'),
        f('Certification', 'Jyotish Visharad', 'multi'),
        f('Specialization', 'Vedic, KP, Numerology, Marriage, Career, Finance, Muhurtham, Horoscope matching', 'multi'),
        // Document Upload
        f('Certificates / Qualification Documents', 'jyotish-visharad.pdf', 'file'),
        f('Supporting Documents', '—', 'file'),
      ],
    },
  },
  // AD-85. Status values are illustrative — AP-04-01 is still open.
  verification: [
    { label: 'KYC status', status: 'Approved' },
    { label: 'Identity verification', status: 'Approved' },
    { label: 'Certificate verification', status: 'Under review' },
  ],
  // Changes waiting for Platform Admin approval: { 'Full Name': previously verified value } (AD-87).
  pending: {},
};

// Sample of "selected important changes" taken from the reference. Which changes really need
// approval is PENDING DISCUSSION (AP-04-02); the UI shows that tag wherever this is used.
export const APPROVAL_FIELDS = ['Full Name', 'Experience', 'Certification', 'Specialization'];

// Which profile details users can see (the astrologer decides in Edit Profile). Key = `${section}:${label}`.
// Defaults keep today's public profile exactly as it is: details already shown start Visible, the others start Hidden.
// Name, the internal astrologer id, files and documents are never part of this (Name is always shown).
export const VISIBILITY_DEFAULTS = {
  'personal:About Me / Bio': true,
  'personal:Languages': true,
  // Private details stay hidden unless the astrologer turns them on.
  'personal:Date of Birth': false,
  'personal:Gender': false,
  'personal:Mobile': false,
  'personal:Email': false,
  'professional:Specialization': true,
  'professional:Experience': true,
  'professional:Education': true,
  'professional:Certification': true,
  'services:Consultation Services': true,
};

// Service prices shown in the User App preview (managed in their own modules — AD-84, AD-106).
// Reference sample values; Appointment price comes from the Appointments settings.
export const TQ_FROM_PRICE = 149;
export const CALL_CHAT_PACKAGES = {
  call: [{ m: 5, p: 75 }, { m: 10, p: 140 }, { m: 20, p: 260 }],
  chat: [{ m: 5, p: 60 }, { m: 15, p: 160 }],
};

// Maximum size for profile document uploads (Qualification / Supporting documents and re-uploads).
export const MAX_DOC_MB = 5;
export const MAX_DOC_BYTES = MAX_DOC_MB * 1024 * 1024;

// Character limits for the description boxes in Edit Profile.
export const MAX_CHARS = { 'About Me / Bio': 300, Experience: 200 };
