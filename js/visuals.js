/* =========================================================
   Reusable SVG Fraction Visualizers
   ========================================================= */

const Visuals = (() => {
  function fracHTML(n, d, sizeClass = "") {
    if (d === 1) {
      return `<span class="frac-whole ${sizeClass}">${n}</span>`;
    }
    return `<span class="frac ${sizeClass}"><span class="frac-top">${n}</span><span class="frac-bot">${d}</span></span>`;
  }

  function mixedHTML(w, n, d, sizeClass = "") {
    if (n === 0) return `<span class="frac-whole ${sizeClass}">${w}</span>`;
    if (w === 0) return fracHTML(n, d, sizeClass);
    return `<span class="frac-mixed ${sizeClass}"><span class="frac-whole">${w}</span>${fracHTML(n, d)}</span>`;
  }

  function slicePath(cx, cy, r, startAngle, endAngle) {
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  }

  // Static Pizza / Circle chart
  function pieSVG(num, den, options = {}) {
    const size = options.size || 132;
    const fill = options.fill || "#f97316";
    const empty = options.empty || "#fef3c7";
    const stroke = options.stroke || "#78350f";
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 8;

    let paths = "";
    for (let i = 0; i < den; i++) {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / den;
      const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
      const isFilled = i < num;
      const cls = options.interactive ? "clickable-slice" : "";
      const dataAttr = options.interactive ? `data-slice="${i}"` : "";
      paths += `<path class="${cls}" ${dataAttr} d="${slicePath(cx, cy, r, a0, a1)}" fill="${isFilled ? fill : empty}" stroke="${stroke}" stroke-width="2.5" />`;
      if (isFilled && options.pizza) {
        const mid = (a0 + a1) / 2;
        const px = cx + r * 0.56 * Math.cos(mid);
        const py = cy + r * 0.56 * Math.sin(mid);
        paths += `<circle cx="${px}" cy="${py}" r="4.5" fill="#dc2626" opacity="0.85" pointer-events="none"/>`;
      }
    }

    return `<svg class="frac-pie-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="#d97706" opacity="0.22"/>
      ${paths}
    </svg>`;
  }

  // Horizontal Fraction Bar (can be interactive chocolate bar)
  function barSVG(num, den, options = {}) {
    const w = options.width || 220;
    const h = options.height || 46;
    const fill = options.fill || "#14b8a6";
    const empty = options.empty || "#f1f5f9";
    const stroke = options.stroke || "#0f172a";
    const segW = (w - 8) / den;

    let rects = "";
    for (let i = 0; i < den; i++) {
      const isFilled = i < num;
      const cls = options.interactive ? "clickable-slice" : "";
      const dataAttr = options.interactive ? `data-slice="${i}"` : "";
      rects += `<rect class="${cls}" ${dataAttr} x="${4 + i * segW}" y="4" width="${segW}" height="${h - 8}" rx="3" fill="${isFilled ? fill : empty}" stroke="${stroke}" stroke-width="2.2"/>`;
    }

    return `<svg class="frac-bar-svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      ${rects}
    </svg>`;
  }

  // Two stacked comparison bars (always same total width so fractions are visually accurate!)
  function compareBarsHTML(n1, d1, n2, d2, label1 = "", label2 = "") {
    return `
      <div class="visual-card" style="width:100%; max-width:340px; gap:10px;">
        <div style="width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <strong style="min-width:42px; text-align:center;">${label1 || fracHTML(n1, d1)}</strong>
          ${barSVG(n1, d1, { width: 230, height: 34, fill: "#3b82f6" })}
        </div>
        <div style="width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <strong style="min-width:42px; text-align:center;">${label2 || fracHTML(n2, d2)}</strong>
          ${barSVG(n2, d2, { width: 230, height: 34, fill: "#f43f5e" })}
        </div>
      </div>
    `;
  }

  // Balance scale SVG (tilts toward heavier side: tilt = -1 left heavier, 0 equal, 1 right heavier)
  function balanceScaleSVG(leftLabel, rightLabel, tilt = 0) {
    const angle = tilt * 12; // degrees
    return `
    <svg width="290" height="142" viewBox="0 0 290 142" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Timbangan Pecahan">
      <!-- Base -->
      <path d="M98 134 L192 134 L178 118 L112 118 Z" fill="#64748b"/>
      <rect x="139" y="42" width="12" height="78" rx="4" fill="#94a3b8"/>
      <!-- Beam group -->
      <g transform="rotate(${angle} 145 48)">
        <rect x="38" y="42" width="214" height="10" rx="5" fill="#0f766e"/>
        <!-- Left Pan -->
        <line x1="58" y1="50" x2="40" y2="86" stroke="#475569" stroke-width="2.5"/>
        <line x1="58" y1="50" x2="76" y2="86" stroke="#475569" stroke-width="2.5"/>
        <path d="M26 86 Q58 102 90 86 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        <text x="58" y="80" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="18" font-weight="700" fill="#1d4ed8">${leftLabel}</text>
        <!-- Right Pan -->
        <line x1="232" y1="50" x2="214" y2="86" stroke="#475569" stroke-width="2.5"/>
        <line x1="232" y1="50" x2="250" y2="86" stroke="#475569" stroke-width="2.5"/>
        <path d="M200 86 Q232 102 264 86 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        <text x="232" y="80" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="18" font-weight="700" fill="#be123c">${rightLabel}</text>
      </g>
      <!-- Pivot -->
      <circle cx="145" cy="48" r="9" fill="#f59e0b" stroke="#fff" stroke-width="3"/>
    </svg>`;
  }

  // Potion Jar SVG for Addition / Subtraction
  function potionJarSVG(num, den, color = "#8b5cf6") {
    const fillRatio = Math.max(0, Math.min(1, num / den));
    const maxH = 66;
    const fillH = fillRatio * maxH;
    const y = 92 - fillH;
    let ticks = "";
    for (let i = 1; i < den; i++) {
      const ty = 92 - (i / den) * maxH;
      ticks += `<line x1="21" y1="${ty}" x2="32" y2="${ty}" stroke="#334155" stroke-width="1.5" opacity="0.6"/>`;
    }
    return `
    <svg width="76" height="104" viewBox="0 0 76 104" xmlns="http://www.w3.org/2000/svg">
      <!-- Cork -->
      <rect x="28" y="4" width="20" height="10" rx="3" fill="#b45309"/>
      <!-- Neck -->
      <rect x="26" y="13" width="24" height="11" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
      <!-- Body Clip -->
      <defs><clipPath id="jarClip-${color.replace('#','')}-${num}-${den}"><rect x="16" y="24" width="44" height="70" rx="14"/></clipPath></defs>
      <rect x="16" y="24" width="44" height="70" rx="14" fill="#f8fafc" stroke="#334155" stroke-width="2.5"/>
      <rect x="16" y="${y}" width="44" height="${fillH + 6}" fill="${color}" opacity="0.88" clip-path="url(#jarClip-${color.replace('#','')}-${num}-${den})"/>
      ${ticks}
      <!-- Glass shine -->
      <rect x="22" y="32" width="5" height="36" rx="2.5" fill="#fff" opacity="0.5"/>
    </svg>`;
  }

  return { fracHTML, mixedHTML, pieSVG, barSVG, compareBarsHTML, balanceScaleSVG, potionJarSVG };
})();
