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

export function photoForAstro(id) {
  const s = String(id || '');
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return ASTRO_PHOTOS[h % ASTRO_PHOTOS.length];
}
