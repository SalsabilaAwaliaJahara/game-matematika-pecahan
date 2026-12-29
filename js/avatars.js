/* =========================================================
   SVG Character Avatars (Cewek & Cowo) + Boss Monster
   ========================================================= */

const Avatars = (() => {
  const OUTFITS = {
    teal:  { shirt: "#0d9488", dark: "#0f766e", trim: "#99f6e4", hat: "#14b8a6" },
    coral: { shirt: "#f43f5e", dark: "#be123c", trim: "#fecdd3", hat: "#fb7185" },
    ocean: { shirt: "#2563eb", dark: "#1d4ed8", trim: "#bfdbfe", hat: "#3b82f6" },
    amber: { shirt: "#d97706", dark: "#b45309", trim: "#fde68a", hat: "#f59e0b" },
    plum:  { shirt: "#9333ea", dark: "#7e22ce", trim: "#f3e8ff", hat: "#a855f7" },
  };

  function getFace(mood = "happy") {
    const eyes =
      mood === "cheer"
        ? `<path d="M38 52 Q42 46 46 52" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
           <path d="M54 52 Q58 46 62 52" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>`
        : mood === "sad"
        ? `<circle cx="42" cy="52" r="3.4" fill="#1e293b"/>
           <circle cx="58" cy="52" r="3.4" fill="#1e293b"/>
           <path d="M37 45 L46 47" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
           <path d="M63 45 L54 47" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>`
        : `<circle cx="42" cy="51" r="3.6" fill="#1e293b"/>
           <circle cx="43.2" cy="49.7" r="1.2" fill="#fff"/>
           <circle cx="58" cy="51" r="3.6" fill="#1e293b"/>
           <circle cx="59.2" cy="49.7" r="1.2" fill="#fff"/>`;

    const mouth =
      mood === "cheer"
        ? `<path d="M43 60 Q50 70 57 60 Z" fill="#e11d48" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round"/>`
        : mood === "sad"
        ? `<path d="M44 65 Q50 59 56 65" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>`
        : `<path d="M43 60 Q50 67 57 60" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>`;

    const cheeks =
      `<circle cx="35" cy="58" r="3.8" fill="#fda4af" opacity="0.65"/>
       <circle cx="65" cy="58" r="3.8" fill="#fda4af" opacity="0.65"/>`;

    return eyes + cheeks + mouth;
  }

  function render(gender = "girl", color = "teal", mood = "happy") {
    const o = OUTFITS[color] || OUTFITS.teal;
    const face = getFace(mood);

    if (gender === "boy") {
      return `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Karakter Cowo">
        <!-- Soft badge bg -->
        <circle cx="50" cy="52" r="44" fill="${o.trim}" opacity="0.45"/>
        <!-- Backpack straps -->
        <rect x="27" y="70" width="8" height="20" rx="4" fill="#92400e"/>
        <rect x="65" y="70" width="8" height="20" rx="4" fill="#92400e"/>
        <!-- Body / Explorer Vest -->
        <path d="M24 94 C24 74 36 69 50 69 C64 69 76 74 76 94 Z" fill="${o.shirt}"/>
        <path d="M42 70 L50 82 L58 70" fill="${o.trim}"/>
        <!-- Scarf -->
        <path d="M35 71 Q50 79 65 71 L62 77 Q50 85 38 77 Z" fill="#f59e0b"/>
        <!-- Ears -->
        <circle cx="28" cy="52" r="6" fill="#fed7aa"/>
        <circle cx="72" cy="52" r="6" fill="#fed7aa"/>
        <!-- Head -->
        <ellipse cx="50" cy="52" rx="22" ry="23" fill="#fed7aa"/>
        <!-- Hair -->
        <path d="M28 47 C27 25 73 25 72 47 C68 38 59 34 50 37 C42 33 33 38 28 47 Z" fill="#3f2718"/>
        <!-- Explorer Cap -->
        <path d="M26 39 C26 20 74 20 74 39 Z" fill="${o.hat}"/>
        <rect x="24" y="36" width="52" height="7" rx="3.5" fill="${o.dark}"/>
        <path d="M56 36 L80 41 L74 44 L54 41 Z" fill="${o.dark}"/>
        <circle cx="50" cy="29" r="5" fill="#fef08a"/>
        ${face}
      </svg>`;
    }

    // Girl avatar (Cewek)
    return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Karakter Cewek">
      <circle cx="50" cy="52" r="44" fill="${o.trim}" opacity="0.48"/>
      <!-- Back Hair / Ponytail -->
      <path d="M23 48 C18 66 24 80 33 82 L67 82 C76 80 82 66 77 48 Z" fill="#4a2511"/>
      <ellipse cx="78" cy="40" rx="9" ry="12" transform="rotate(20 78 40)" fill="#4a2511"/>
      <!-- Ribbon -->
      <path d="M68 31 L79 26 L75 38 Z" fill="${o.hat}"/>
      <circle cx="71" cy="34" r="4" fill="#fde047"/>
      <!-- Body / Tunic -->
      <path d="M26 94 C26 74 37 69 50 69 C63 69 74 74 74 94 Z" fill="${o.shirt}"/>
      <path d="M40 70 Q50 80 60 70" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Necklace star -->
      <circle cx="50" cy="77" r="3.6" fill="#fbbf24"/>
      <!-- Ears -->
      <circle cx="28" cy="52" r="5.5" fill="#fde2c4"/>
      <circle cx="72" cy="52" r="5.5" fill="#fde2c4"/>
      <!-- Head -->
      <ellipse cx="50" cy="52" rx="22" ry="22.5" fill="#fde2c4"/>
      <!-- Hair Bangs -->
      <path d="M27 49 C26 24 74 24 73 49 C67 39 58 37 50 40 C42 36 33 40 27 49 Z" fill="#4a2511"/>
      <!-- Adventurer Headband -->
      <path d="M28 36 Q50 26 72 36" fill="none" stroke="${o.hat}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="50" cy="31" r="4.2" fill="#fef08a"/>
      ${face}
    </svg>`;
  }

  function renderBoss(hurt = false) {
    return `
    <svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bos Naga Pecahan">
      <!-- Wings -->
      <path d="M18 58 L4 34 L30 44 Z" fill="${hurt ? "#fb7185" : "#7c2d12"}"/>
      <path d="M92 58 L106 34 L80 44 Z" fill="${hurt ? "#fb7185" : "#7c2d12"}"/>
      <!-- Horns -->
      <path d="M35 30 L26 10 L46 25 Z" fill="#fbbf24"/>
      <path d="M75 30 L84 10 L64 25 Z" fill="#fbbf24"/>
      <!-- Crown -->
      <path d="M40 27 L44 14 L55 23 L66 14 L70 27 Z" fill="#fde047" stroke="#b45309" stroke-width="2"/>
      <!-- Body/Head -->
      <rect x="24" y="26" width="62" height="62" rx="26" fill="${hurt ? "#f43f5e" : "#dc2626"}" stroke="#7f1d1d" stroke-width="3"/>
      <!-- Belly badge -->
      <circle cx="55" cy="76" r="14" fill="#fef3c7"/>
      <text x="55" y="74" text-anchor="middle" font-size="9" font-weight="900" fill="#b45309">1/2</text>
      <text x="55" y="83" text-anchor="middle" font-size="8" font-weight="900" fill="#b45309">BOSS</text>
      <!-- Fierce Eyes -->
      <ellipse cx="42" cy="48" rx="7" ry="6" fill="#fef08a"/>
      <ellipse cx="68" cy="48" rx="7" ry="6" fill="#fef08a"/>
      <circle cx="43" cy="49" r="3.2" fill="#1e293b"/>
      <circle cx="67" cy="49" r="3.2" fill="#1e293b"/>
      <path d="M32 39 L49 44" stroke="#450a0a" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M78 39 L61 44" stroke="#450a0a" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Mouth -->
      <path d="M39 61 Q55 55 71 61" fill="none" stroke="#450a0a" stroke-width="3" stroke-linecap="round"/>
      <path d="M44 60 L47 65 L50 59 M60 59 L63 65 L66 60" fill="#fff"/>
    </svg>`;
  }

  return { render, renderBoss, OUTFITS };
})();
