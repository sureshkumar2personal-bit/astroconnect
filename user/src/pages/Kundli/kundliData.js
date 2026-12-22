// Sample (prototype) data and helpers for Birth Profiles & Kundli. Chart data is mock, not a real horoscope calculation.
export const PLACES = [["Chennai", "Tamil Nadu"], ["Coimbatore", "Tamil Nadu"], ["Kochi", "Kerala"], ["Mumbai", "Maharashtra"], ["Hyderabad", "Telangana"], ["Bengaluru", "Karnataka"]];
// Suggestions for the Place of birth search (India). Any other place can still be typed and used as entered.
export const CITIES = ["Visakhapatnam, Andhra Pradesh","Vijayawada, Andhra Pradesh","Guntur, Andhra Pradesh","Tirupati, Andhra Pradesh","Nellore, Andhra Pradesh","Kurnool, Andhra Pradesh","Rajahmundry, Andhra Pradesh","Kakinada, Andhra Pradesh","Anantapur, Andhra Pradesh","Kadapa, Andhra Pradesh","Guwahati, Assam","Silchar, Assam","Dibrugarh, Assam","Jorhat, Assam","Patna, Bihar","Gaya, Bihar","Bhagalpur, Bihar","Muzaffarpur, Bihar","Darbhanga, Bihar","Chandigarh, Chandigarh","Raipur, Chhattisgarh","Bhilai, Chhattisgarh","Bilaspur, Chhattisgarh","New Delhi, Delhi","Delhi, Delhi","Panaji, Goa","Margao, Goa","Vasco da Gama, Goa","Ahmedabad, Gujarat","Surat, Gujarat","Vadodara, Gujarat","Rajkot, Gujarat","Bhavnagar, Gujarat","Jamnagar, Gujarat","Gandhinagar, Gujarat","Junagadh, Gujarat","Gurugram, Haryana","Faridabad, Haryana","Panipat, Haryana","Ambala, Haryana","Karnal, Haryana","Hisar, Haryana","Rohtak, Haryana","Shimla, Himachal Pradesh","Dharamshala, Himachal Pradesh","Manali, Himachal Pradesh","Srinagar, Jammu and Kashmir","Jammu, Jammu and Kashmir","Ranchi, Jharkhand","Jamshedpur, Jharkhand","Dhanbad, Jharkhand","Bokaro, Jharkhand","Bengaluru, Karnataka","Mysuru, Karnataka","Mangaluru, Karnataka","Hubballi, Karnataka","Belagavi, Karnataka","Davangere, Karnataka","Ballari, Karnataka","Udupi, Karnataka","Shivamogga, Karnataka","Thiruvananthapuram, Kerala","Kochi, Kerala","Kozhikode, Kerala","Thrissur, Kerala","Kollam, Kerala","Kannur, Kerala","Alappuzha, Kerala","Palakkad, Kerala","Kottayam, Kerala","Malappuram, Kerala","Bhopal, Madhya Pradesh","Indore, Madhya Pradesh","Gwalior, Madhya Pradesh","Jabalpur, Madhya Pradesh","Ujjain, Madhya Pradesh","Sagar, Madhya Pradesh","Mumbai, Maharashtra","Pune, Maharashtra","Nagpur, Maharashtra","Nashik, Maharashtra","Aurangabad, Maharashtra","Thane, Maharashtra","Solapur, Maharashtra","Kolhapur, Maharashtra","Amravati, Maharashtra","Navi Mumbai, Maharashtra","Imphal, Manipur","Shillong, Meghalaya","Bhubaneswar, Odisha","Cuttack, Odisha","Rourkela, Odisha","Puri, Odisha","Sambalpur, Odisha","Puducherry, Puducherry","Ludhiana, Punjab","Amritsar, Punjab","Jalandhar, Punjab","Patiala, Punjab","Bathinda, Punjab","Jaipur, Rajasthan","Jodhpur, Rajasthan","Udaipur, Rajasthan","Kota, Rajasthan","Ajmer, Rajasthan","Bikaner, Rajasthan","Gangtok, Sikkim","Chennai, Tamil Nadu","Coimbatore, Tamil Nadu","Madurai, Tamil Nadu","Tiruchirappalli, Tamil Nadu","Salem, Tamil Nadu","Tirunelveli, Tamil Nadu","Erode, Tamil Nadu","Vellore, Tamil Nadu","Thoothukudi, Tamil Nadu","Thanjavur, Tamil Nadu","Tiruppur, Tamil Nadu","Dindigul, Tamil Nadu","Kanchipuram, Tamil Nadu","Nagercoil, Tamil Nadu","Karur, Tamil Nadu","Hosur, Tamil Nadu","Cuddalore, Tamil Nadu","Kumbakonam, Tamil Nadu","Namakkal, Tamil Nadu","Sivakasi, Tamil Nadu","Rameswaram, Tamil Nadu","Hyderabad, Telangana","Warangal, Telangana","Nizamabad, Telangana","Karimnagar, Telangana","Khammam, Telangana","Agartala, Tripura","Lucknow, Uttar Pradesh","Kanpur, Uttar Pradesh","Varanasi, Uttar Pradesh","Agra, Uttar Pradesh","Prayagraj, Uttar Pradesh","Meerut, Uttar Pradesh","Ghaziabad, Uttar Pradesh","Noida, Uttar Pradesh","Gorakhpur, Uttar Pradesh","Mathura, Uttar Pradesh","Bareilly, Uttar Pradesh","Aligarh, Uttar Pradesh","Ayodhya, Uttar Pradesh","Dehradun, Uttarakhand","Haridwar, Uttarakhand","Rishikesh, Uttarakhand","Nainital, Uttarakhand","Kolkata, West Bengal","Howrah, West Bengal","Durgapur, West Bengal","Siliguri, West Bengal","Asansol, West Bengal"];
// Full place text for a profile. Demo profiles store an index into PLACES; everything else stores the text.
export const placeStr = (p) => { const v = String(p.place == null ? "" : p.place).trim(); if (/^\d+$/.test(v)) { const pl = PLACES[Number(v)]; return pl ? pl.join(", ") + ", India" : ""; } return v; };
// A small number from the place text, used only by the mock chart.
const placeSeed = (p) => { const v = String(p.place == null ? "" : p.place); if (/^\d+$/.test(v)) return +v; let h = 0; for (const c of v) h = (h * 31 + c.charCodeAt(0)) % 6; return h; };
export const RELS = ["Son", "Daughter", "Husband", "Wife", "Father", "Mother", "Brother", "Sister", "Others"];
export const CHARTS = ["Rasi", "Navamsa", "Hora", "Drekkana", "Chandra"];
export const TYPES = ["Self", "Family Member", "Other"];
export const SEED_PROFILES = [
  { id: "p1", type: "Self", rel: "Self", gender: "Female", name: "Priya Raman", dob: "1992-03-14", time: "06:42", unk: false, place: "0", sample: true },
  { id: "p2", type: "Family Member", rel: "Daughter", gender: "Female", name: "Sanu", dob: "2019-08-21", time: "09:10", unk: false, place: "2", sample: true },
  { id: "p3", type: "Other", rel: "Friend", gender: "Male", name: "Arun", dob: "1989-12-05", time: "22:15", unk: false, place: "4", sample: true },
];
export const SEED_DOCS = { p1: [{ name: "birth_certificate.pdf", size: "210 KB" }], p2: [], p3: [] };
export const SEED_SHARES = [
  { pid: "p1", astro: "Acharya Ravi Shankar", svc: "Appointment – 45 min", at: "12 Nov 2026, 5:30 PM", status: "Active" },
  { pid: "p1", astro: "Pt. Venkat Sharma", svc: "Instant Call", at: "20 Oct 2026, 8:10 PM", status: "Revoked" },
  { pid: "p2", astro: "Smt. Lakshmi Iyer", svc: "Text Question", at: "02 Nov 2026, 11:05 AM", status: "Expired" },
];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const ini = (n) => (n || "?").split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
export const fmtD = (s) => { if (!s) return "—"; const p = s.split("-"); return +p[2] + " " + MON[+p[1] - 1] + " " + p[0]; };
export const fmtT = (p) => { if (p.unk) return "Time unknown"; if (!p.time) return "—"; let [h, m] = p.time.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
export const typeLbl = (p) => (p.type === "Self" ? "Self" : p.type === "Family Member" ? "Family · " + p.rel : "Other" + (p.rel && p.rel !== "Other" ? " · " + p.rel : ""));
// Birth certificate, birth chart and horoscope files: JPG, PNG or PDF (D-13), up to DOC_MAX_MB. Returns an error text, or "" when the file is allowed.
export const DOC_MAX_MB = 5;
export const docFileErr = (f) => (!/\.(jpe?g|png|pdf)$/i.test(f.name) ? "Only JPG, PNG or PDF files are allowed." : f.size > DOC_MAX_MB * 1048576 ? "That file is larger than " + DOC_MAX_MB + " MB." : "");
export const fsize = (f) => (f.size > 1048576 ? (f.size / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(f.size / 1024)) + " KB");

// Derived (mock) Kundli details for one profile.
export function describe(p) {
  const pi = placeSeed(p), full = placeStr(p);
  return {
    place: full.split(",")[0] || "Not given", placeFull: full || "Not given", gender: p.gender || "Not specified",
    moon: ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya"][(p.name.length + pi) % 6],
    lagna: p.unk ? "Approximate" : ["Tula", "Dhanu", "Makara", "Kumbha", "Meena", "Simha"][(p.name.length + pi) % 6],
    nak: ["Ashwini", "Rohini", "Pushya", "Hasta", "Anuradha", "Revati"][((p.dob || "").length + (p.name.length % 6) - 1 + 6) % 6] || "Pushya",
  };
}
// 12 outer boxes of a North-style 4x4 chart, with mock planet placements.
const SIGNS = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const LAYOUT = [[11, 0, 0], [0, 0, 1], [1, 0, 2], [2, 0, 3], [10, 1, 0], [3, 1, 3], [9, 2, 0], [4, 2, 3], [8, 3, 0], [7, 3, 1], [6, 3, 2], [5, 3, 3]];
const CO = { Rasi: [0, 5], Navamsa: [3, 7], Hora: [1, 11], Drekkana: [6, 5], Chandra: [2, 7] };
export function chartCells(p, chart) {
  const co = CO[chart], pi = placeSeed(p), seed = p.name.length + pi;
  const hs = SIGNS.map(() => []);
  ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke", "As"].forEach((pl, i) => hs[(i * co[1] + co[0] + seed) % 12].push(pl));
  return LAYOUT.map(([i, r, c]) => ({ sign: SIGNS[i], pl: hs[i].join(" "), r: r + 1, c: c + 1 }));
}
