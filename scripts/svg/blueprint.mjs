/**
 * Generates assets/blueprint-{light|dark}.svg — Original 3-pillar Bento Card
 * (01 CRAFT / 02 LAB / 03 SHIP) + live pixelated language spectrum bar.
 * Compact 760px width with large, mobile-friendly typography.
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const SHORT_LANG_NAMES = {
  "Jupyter Notebook": "Jupyter",
  "Objective-C": "Obj-C",
  "Visual Basic .NET": "VB.NET"
};

export function buildBlueprintSVG(config, theme, data) {
  const W = 760;
  const H = 228;
  const t = theme;
  const pillars = config.pillars || [];

  // 3 Bento Cards across 712px (24px margins, 14px gaps -> 228px each)
  const cardW = 228;
  const cardH = 104;
  const cardGap = 14;
  const startX = 24;
  const cardY = 24;

  const cardsMarkup = pillars
    .map((item, idx) => {
      const x = startX + idx * (cardW + cardGap);
      const delay = (idx * 0.45).toFixed(2);
      return `
      <g>
        <rect x="${x}" y="${cardY}" width="${cardW}" height="${cardH}" rx="12" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
        <rect x="${x + 14}" y="${cardY + 14}" width="32" height="22" rx="6" fill="${t.violetCore}" class="badge-pulse" style="animation-delay:${delay}s"/>
        <text x="${x + 30}" y="${cardY + 29}" text-anchor="middle" fill="#FFFFFF" class="num-badge">${escapeXml(item.num)}</text>
        <text x="${x + 56}" y="${cardY + 30}" fill="${t.textPrimary}" class="card-title">${escapeXml(item.title)}</text>
        <text x="${x + 14}" y="${cardY + 62}" fill="${t.textSecondary}" class="card-body">${escapeXml(item.line1)}</text>
        <text x="${x + 14}" y="${cardY + 84}" fill="${t.textMuted}" class="card-sub">${escapeXml(item.line2)}</text>
      </g>`;
    })
    .join("\n");

  // Live Pixelated Language Spectrum Bar (48 blocks across 712px)
  const topLangs = (data.topLanguages || []).slice(0, 5);
  const totalLangRepos = topLangs.reduce((acc, l) => acc + l.count, 0) || 1;
  const langColors = [t.violetCore, t.violetNeon, t.violetBright, t.lavender, t.borderStrong];

  const totalBlocks = 45;
  const blockW = 12;
  const blockGap = 3.9;
  const barX = 24;
  const barY = 152;

  const blockFills = [];
  topLangs.forEach((lang, idx) => {
    const share = Math.max(1, Math.round((lang.count / totalLangRepos) * totalBlocks));
    for (let k = 0; k < share && blockFills.length < totalBlocks; k++) {
      blockFills.push(langColors[idx % langColors.length]);
    }
  });
  while (blockFills.length < totalBlocks) {
    blockFills.push(langColors[langColors.length - 1]);
  }

  const spectrumBlocks = blockFills
    .map((fill, i) => {
      const x = barX + i * (blockW + blockGap);
      const delay = (i * 0.05).toFixed(2);
      return `<rect x="${x}" y="${barY}" width="${blockW}" height="14" rx="3" fill="${fill}" class="spec-blk" style="animation-delay:${delay}s"/>`;
    })
    .join("");

  // Clean Language Legend (evenly spaced across 712px)
  const legendStep = Math.floor(712 / Math.max(1, topLangs.length));
  const legendMarkup = topLangs
    .map((lang, idx) => {
      const lx = 24 + idx * legendStep;
      const pct = Math.round((lang.count / totalLangRepos) * 100);
      const shortName = SHORT_LANG_NAMES[lang.name] || lang.name;
      return `
      <g>
        <rect x="${lx}" y="186" width="10" height="10" rx="2.5" fill="${langColors[idx % langColors.length]}"/>
        <text x="${lx + 16}" y="195" fill="${t.textSecondary}" class="legend-text">${escapeXml(shortName)} <tspan fill="${t.textMuted}">${pct}%</tspan></text>
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    @keyframes specWave {
      0%, 100% { opacity: 0.82; }
      25% { opacity: 1; filter: brightness(1.18); }
      50% { opacity: 0.84; }
    }
    @keyframes badgeGlow {
      0%, 100% { opacity: 0.9; }
      50% { opacity: 1; }
    }
    .spec-blk { animation: specWave 4.6s ease-in-out infinite; }
    .badge-pulse { animation: badgeGlow 3.2s ease-in-out infinite; }
    .num-badge {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 12px;
      font-weight: 800;
    }
    .card-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 0.8px;
    }
    .card-body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 13.5px;
      font-weight: 600;
    }
    .card-sub {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 12px;
    }
    .legend-text {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 12px;
      font-weight: 600;
    }
  </style>

  <!-- Outer Card -->
  <rect width="${W}" height="${H}" rx="14" fill="${t.bg}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" stroke="${t.border}" stroke-width="1.5"/>

  <!-- 3 Focus Bento Cards -->
  ${cardsMarkup}

  <!-- Live Pixelated Language Spectrum -->
  ${spectrumBlocks}
  ${legendMarkup}
</svg>`;
}
