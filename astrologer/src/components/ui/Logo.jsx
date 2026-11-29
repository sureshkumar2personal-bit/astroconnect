import { themeAssets } from '@/config/themeAssets.js';

export default function Logo({ theme, className = '' }) {
  return <img src={themeAssets[theme].logo} alt="AstroConnect — Astrologer" className={`ac-logo ${className}`} />;
}
