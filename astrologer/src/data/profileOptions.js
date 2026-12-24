// Suggestion lists for Edit Profile (searchable fields). Astrologers can still type a value that is not listed.

export const EDUCATION_OPTIONS = [
  'B.A.', 'B.A. Astrology', 'B.A. Sanskrit', 'B.Sc.', 'B.Sc. Mathematics', 'B.Com.', 'B.Tech.', 'B.E.', 'B.B.A.', 'B.C.A.', 'B.Ed.',
  'M.A.', 'M.A. Jyotish Shastra', 'M.A. Astrology', 'M.A. Sanskrit', 'M.Sc.', 'M.Sc. Astrology', 'M.Com.', 'M.Tech.', 'M.B.A.', 'M.C.A.',
  'Ph.D.', 'Ph.D. Jyotish', 'Acharya (Jyotish)', 'Shastri (Jyotish)', 'Diploma in Astrology', 'Diploma in Vastu Shastra',
  'Post Graduate Diploma in Astrology', 'Higher Secondary (12th)', 'Secondary (10th)',
];

export const CERTIFICATION_OPTIONS = [
  'Jyotish Visharad', 'Jyotish Praveen', 'Jyotish Acharya', 'Jyotish Ratna', 'Jyotish Bhushan', 'Jyotish Shiromani',
  'Certified Vedic Astrologer', 'Certified KP Astrologer', 'Certified Numerologist', 'Certified Tarot Reader',
  'Certified Vastu Consultant', 'Certified Palmist', 'Certified Face Reader', 'Certificate in Nadi Astrology',
  'Certificate in Lal Kitab', 'Certificate in Prashna Shastra', 'Certificate in Muhurtha', 'Reiki Practitioner',
];

// Astrology specializations. The first group are the categories already used on this profile.
export const SPECIALIZATION_OPTIONS = [
  'Vedic', 'KP', 'Numerology', 'Marriage', 'Career', 'Finance', 'Muhurtham', 'Horoscope matching',
  'Vedic Astrology', 'Vastu Shastra', 'KP Astrology', 'Nadi Astrology', 'Numerology', 'Tarot Reading', 'Lal Kitab',
  'Palmistry', 'Face Reading', 'Prashna Shastra', 'Western Astrology', 'Chinese Astrology', 'Gemology', 'Remedies',
  'Kundli Matching', 'Love & Relationships', 'Health', 'Education', 'Business', 'Child Astrology', 'Medical Astrology',
  'Feng Shui', 'Reiki Healing', 'Angel Cards', 'Psychic Reading',
].filter((x, i, a) => a.indexOf(x) === i);
