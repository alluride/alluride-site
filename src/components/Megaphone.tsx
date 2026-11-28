/** Megaphone "sticker" graphic for the employer band. Decorative; gently shakes (off for reduced motion). */
export function Megaphone({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 260" className={`mega overflow-visible ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="mega-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="3" fill="#ffffff" fillOpacity="0.55" />
        </pattern>
        <radialGradient id="mega-fade" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="mega-mask">
          <rect width="300" height="260" fill="url(#mega-fade)" />
        </mask>
        <linearGradient id="mega-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#C9C9D1" />
        </linearGradient>
      </defs>
      <rect x="60" y="0" width="240" height="200" fill="url(#mega-dots)" mask="url(#mega-mask)" />
      <g transform="rotate(-28 150 140)">
        <g fill="#ffffff" stroke="#ffffff" strokeWidth="22" strokeLinejoin="round" style={{ filter: "drop-shadow(0 14px 18px rgba(22,22,22,0.35))" }}>
          <rect x="44" y="118" width="62" height="54" rx="10" />
          <path d="M62 168 L52 228 L84 228 L92 168 Z" />
          <path d="M104 112 L224 62 L224 228 L104 178 Z" />
          <ellipse cx="226" cy="145" rx="30" ry="84" />
        </g>
        <path d="M62 168 L52 228 L84 228 L92 168 Z" fill="#8A8A94" />
        <rect x="44" y="118" width="62" height="54" rx="10" fill="url(#mega-body)" />
        <rect x="58" y="118" width="7" height="54" fill="#8A8A94" />
        <rect x="72" y="118" width="7" height="54" fill="#8A8A94" />
        <path d="M104 112 L224 62 L224 228 L104 178 Z" fill="url(#mega-body)" />
        <path d="M104 112 L224 62 L224 80 L104 124 Z" fill="#ffffff" />
        <ellipse cx="226" cy="145" rx="30" ry="84" fill="#E4E4EA" />
        <ellipse cx="230" cy="145" rx="22" ry="70" fill="#3A3A42" />
        <ellipse cx="236" cy="145" rx="9" ry="22" fill="#9A9AA4" />
        <g fill="none" stroke="#CDFC58" strokeWidth="9" strokeLinecap="round">
          <path className="mega-wave" d="M278 105 Q298 145 278 185" />
          <path className="mega-wave mega-wave-2" d="M300 82 Q330 145 300 208" />
        </g>
      </g>
    </svg>
  );
}
