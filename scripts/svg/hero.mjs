import { renderPixelText } from "./pixel-font.mjs";

/**
 * Generates assets/hero-{light|dark}.svg — Original mobile-friendly (760px)
 * Pixel-Zine Identity Card:
 * - Top HUD bar: PEEEWEEE pixel mark + live location/status pill + total commits badge
 * - Left:  Pixel-mosaic portrait framed inside a stepped viewfinder with subtle scanner gleam
 * - Right: Bold personal identity + tagline + chunky 15x7 animated contribution squares
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildHeroSVG(config, theme, portrait, data) {
  const W = 760;
  const H = 336;
  const t = theme;
  const pShades = t.portraitShades;
  const cShades = t.contributionShades;

  // --- 1. LEFT: Pixel-Mosaic Portrait inside Viewfinder (36 x 38 at 5px + 1px gap = 215 x 227) ---
  const grid = portrait.grid || [];
  const pCell = 5;
  const pGap = 1;
  const pStep = pCell + pGap; // 6px
  const pCols = portrait.cols || 36;
  const pRows = portrait.rows || 38;
  const portraitW = pCols * pStep - pGap; // 215px
  const portraitH = pRows * pStep - pGap; // 227px

  const frameX = 24;
  const frameY = 72;
  const frameW = 240;
  const frameH = 240;
  const px0 = frameX + Math.round((frameW - portraitW) / 2);
  const py0 = frameY + Math.round((frameH - portraitH) / 2);

  const portraitRects = [];
  for (let r = 0; r < grid.length; r++) {
    const rowStr = grid[r];
    for (let c = 0; c < rowStr.length; c++) {
      const lvl = parseInt(rowStr[c], 10);
      if (!lvl || lvl <= 0) continue;
      const x = px0 + c * pStep;
      const y = py0 + r * pStep;
      const fill = pShades[Math.min(lvl, pShades.length - 1)];

      if (lvl >= 5) {
        const delay = ((c * 0.09 + r * 0.06) % 4.4).toFixed(2);
        portraitRects.push(
          `<rect x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="1" fill="${fill}" class="p-hi" style="animation-delay:${delay}s"/>`
        );
      } else {
        portraitRects.push(
          `<rect x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="1" fill="${fill}"/>`
        );
      }
    }
  }

  // --- 2. RIGHT: Chunky Mobile-Friendly Contribution Squares (17 cols x 7 rows) ---
  // Aligned flush with the portrait viewfinder bottom (y = 312px, 24px bottom margin)
  const numCols = 17;
  const numRows = 7;
  const sqSize = 21;
  const sqGap = 4;
  const sqStep = sqSize + sqGap; // 25px
  const matrixW = numCols * sqStep - sqGap; // 421px
  const mx0 = 294;
  const my0 = 141; // 141 + 7*25 - 4 = 312px (flush with frameY + frameH = 312px!)

  const recentWeeks = (data.weeks || []).slice(-numCols);
  const isLight = t.bg === "#FFFFFF";
  const matrixRects = [];

  for (let col = 0; col < numCols; col++) {
    const week = recentWeeks[col]?.contributionDays || [];
    for (let row = 0; row < numRows; row++) {
      const day = week[row];
      const realLvl = day ? Math.max(0, Math.min(4, day.level ?? 0)) : 0;
      const count = day?.count ?? 0;
      const dateStr = day?.date || "";
      const x = mx0 + col * sqStep;
      const y = my0 + row * sqStep;
      const fill = cShades[realLvl];
      const delay = ((col * 0.12 + row * 0.16) % 4.6).toFixed(2);
      const tip = dateStr ? `${dateStr}: ${count} contribution${count === 1 ? "" : "s"}` : `${count} commits`;

      if (realLvl === 0) {
        matrixRects.push(
          `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="4" fill="${fill}" class="sq-0" style="animation-delay:${delay}s"><title>${tip}</title></rect>`
        );
      } else {
        const cls = realLvl >= 3 ? "sq-hi" : "sq-mid";
        // High-contrast label color inside each active square for both Light & Dark themes
        const numFill = isLight
          ? (realLvl >= 2 ? "#FFFFFF" : "#2E1065")
          : (realLvl >= 4 ? "#150A2B" : "#F5F3FF");
        const countLabel = count > 99 ? "99+" : String(count);
        const cx = x + sqSize / 2;
        const cy = y + sqSize / 2 + 3;

        matrixRects.push(
          `<g class="${cls}" style="animation-delay:${delay}s">` +
            `<title>${tip}</title>` +
            `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" rx="4" fill="${fill}"/>` +
            (count > 0
              ? `<text x="${cx}" y="${cy}" text-anchor="middle" fill="${numFill}" class="sq-num">${countLabel}</text>`
              : "") +
          `</g>`
        );
      }
    }
  }

  const totalStr = (data.totalContributions ?? 0).toLocaleString("en-US");
  const streakStr = `${data.currentStreak ?? 0}D STREAK`;
  const peakStr = data.peakDayCount ? `PEAK ${data.peakDayCount}/D · ` : "";
  const bestStr = `${peakStr}${data.longestStreak ?? 0}D BEST`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <defs>
    <radialGradient id="aura" cx="0.22" cy="0.58" r="0.45">
      <stop offset="0%" stop-color="${t.violetNeon}" stop-opacity="${t.auraOpacity}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="portrait-clip">
      <rect x="${frameX + 2}" y="${frameY + 2}" width="${frameW - 4}" height="${frameH - 4}" rx="10"/>
    </clipPath>
  </defs>

  <style>
    @keyframes portraitPulse {
      0%, 100% { opacity: 0.9; }
      50% { opacity: 1; }
    }
    @keyframes scanBar {
      0% { transform: translateY(${frameY}px); opacity: 0; }
      15% { opacity: 0.4; }
      85% { opacity: 0.4; }
      100% { transform: translateY(${frameY + frameH}px); opacity: 0; }
    }
    @keyframes waveZero {
      0%, 100% { opacity: 0.65; }
      22% { opacity: 1; }
      45% { opacity: 0.65; }
    }
    @keyframes waveMid {
      0%, 100% { opacity: 0.72; }
      22% { opacity: 1; filter: brightness(1.35); }
      45% { opacity: 0.78; }
    }
    @keyframes waveHi {
      0%, 100% { opacity: 0.85; }
      22% { opacity: 1; filter: brightness(1.48) drop-shadow(0 0 6px ${t.violetNeon}); }
      45% { opacity: 0.88; }
    }
    @keyframes dotPulse {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 1; }
    }
    .p-hi { animation: portraitPulse 4.2s ease-in-out infinite; }
    .scan-line { animation: scanBar 5.2s linear infinite; }
    .sq-0 { animation: waveZero 4.6s ease-in-out infinite; }
    .sq-mid { animation: waveMid 4.6s ease-in-out infinite; }
    .sq-hi { animation: waveHi 4.6s ease-in-out infinite; }
    .live-dot { animation: dotPulse 1.8s ease-in-out infinite; }
    .name-text {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 23px;
      font-weight: 800;
      letter-spacing: -0.4px;
    }
    .bio-text {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 13.5px;
      font-weight: 500;
    }
    .pill-text {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .sq-num {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 8.5px;
      font-weight: 800;
    }
  </style>

  <!-- Base Card -->
  <rect width="${W}" height="${H}" rx="14" fill="${t.bg}"/>
  <rect width="${W}" height="${H}" rx="14" fill="url(#aura)"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Top Signature Strip -->
  <rect x="24" y="20" width="10" height="10" rx="2" fill="${t.violetNeon}"/>
  ${renderPixelText(config.handle, {
    x: 42,
    y: 19,
    pixelSize: 2,
    letterSpacing: 1,
    fill: t.textPrimary
  })}

  <!-- Location Status Pill -->
  <rect x="180" y="16" width="146" height="24" rx="12" fill="${t.surface}" stroke="${t.border}"/>
  <circle cx="195" cy="28" r="3.5" fill="${t.violetNeon}" class="live-dot"/>
  <text x="206" y="32" fill="${t.textSecondary}" class="pill-text">${escapeXml(config.location)}</text>

  <!-- Right Live Telemetry Pills -->
  <rect x="488" y="16" width="128" height="24" rx="12" fill="${t.surface}" stroke="${t.border}"/>
  <text x="552" y="32" text-anchor="middle" fill="${t.violetCore}" class="pill-text">${totalStr} COMMITS</text>

  <rect x="624" y="16" width="112" height="24" rx="12" fill="${t.violetCore}"/>
  <text x="680" y="32" text-anchor="middle" fill="#FFFFFF" class="pill-text">${streakStr}</text>

  <!-- Subtle Top Divider -->
  <line x1="24" y1="54" x2="${W - 24}" y2="54" stroke="${t.border}" stroke-opacity="0.75"/>

  <!-- Left: Portrait Viewfinder Frame -->
  <rect x="${frameX}" y="${frameY}" width="${frameW}" height="${frameH}" rx="12" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <!-- Corner L-Brackets -->
  <path d="M${frameX + 8} ${frameY + 18}V${frameY + 8}H${frameX + 18}" stroke="${t.violetNeon}" stroke-width="2.5" stroke-linecap="square"/>
  <path d="M${frameX + frameW - 18} ${frameY + 8}H${frameX + frameW - 8}V${frameY + 18}" stroke="${t.violetNeon}" stroke-width="2.5" stroke-linecap="square"/>
  <path d="M${frameX + 8} ${frameY + frameH - 18}V${frameY + frameH - 8}H${frameX + 18}" stroke="${t.violetNeon}" stroke-width="2.5" stroke-linecap="square"/>
  <path d="M${frameX + frameW - 18} ${frameY + frameH - 8}H${frameX + frameW - 8}V${frameY + frameH - 18}" stroke="${t.violetNeon}" stroke-width="2.5" stroke-linecap="square"/>

  <!-- Pixel-Mosaic Portrait -->
  <g clip-path="url(#portrait-clip)">
    ${portraitRects.join("\n    ")}
    <rect x="${frameX}" y="0" width="${frameW}" height="3" fill="${t.violetNeon}" class="scan-line"/>
  </g>

  <!-- Right: Identity Header + Tagline -->
  <text x="${mx0}" y="96" fill="${t.textPrimary}" class="name-text">${escapeXml(config.displayName)}</text>
  <text x="${mx0}" y="121" fill="${t.violetCore}" class="bio-text">&quot;${escapeXml(config.bio)}&quot;</text>
  <text x="${mx0 + matrixW}" y="121" text-anchor="end" fill="${t.textMuted}" class="pill-text">${bestStr}</text>

  <!-- Right: Chunky 15x7 Animated Contribution Grid -->
  <g>
    ${matrixRects.join("\n    ")}
  </g>
</svg>`;
}
