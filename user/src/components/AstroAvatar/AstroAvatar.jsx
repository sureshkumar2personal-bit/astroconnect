import React from "react";
import drRani from "../../assets/astrologers/dr-rani.png";
import arjunSharma from "../../assets/astrologers/arjun-sharma.png";
import nandiniKapoor from "../../assets/astrologers/nandini-kapoor.png";
import acharyaMeena from "../../assets/astrologers/acharya-meena.png";
import priyaSharma from "../../assets/astrologers/priya-sharma.png";
import devMalhotra from "../../assets/astrologers/dev-malhotra.png";
import ishitaSen from "../../assets/astrologers/ishita-sen.png";

// Every astrologer has a photo. Seven were supplied (with a status dot in the corner, cropped by a slight zoom);
// the rest reuse them, matched by gender. Any id not listed falls back to one of the seven by id.
const PHOTOS = { 0: drRani, 1: arjunSharma, 2: nandiniKapoor, 3: acharyaMeena, 4: priyaSharma, 5: devMalhotra, 6: ishitaSen, 7: arjunSharma, 8: nandiniKapoor, 9: devMalhotra, 10: priyaSharma, 11: acharyaMeena, 12: ishitaSen, 13: arjunSharma };
const ALL = [drRani, arjunSharma, nandiniKapoor, acharyaMeena, priyaSharma, devMalhotra, ishitaSen];
import "./AstroAvatar.css";

export const photoOf = (id) => PHOTOS[id] || ALL[Math.abs(Number(id) || 0) % ALL.length];

// Portrait for an astrologer. With a status ("Online", "Busy" or "Offline") it has a coloured ring and a dot; size includes the ring.
// The status word is not shown on the cards, so it is given as the tooltip and in the image description.
function AstroAvatar({ id, size = 52, name = "", status = "" }) {
  const photo = photoOf(id);
  if (status) {
    const inner = size - 10; // 3 px ring and 2 px gap on each side
    const dot = Math.min(18, Math.round(size * 0.22));
    return (
      <span className={"astro-st " + status.toLowerCase()} style={{ width: size, height: size }} title={status}>
        <span className="astro-avatar astro-photo" style={{ width: inner, height: inner }}>
          <img src={photo} width={inner} height={inner} alt={(name ? name + " portrait" : "Astrologer portrait") + ", " + status} />
        </span>
        <i className="astro-st-dot" style={{ width: dot, height: dot }} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="astro-avatar astro-photo" style={{ width: size, height: size }}>
      <img src={photo} width={size} height={size} alt={name ? name + " portrait" : "Astrologer portrait"} />
    </span>
  );
}

export default AstroAvatar;
