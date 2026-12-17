import { renderPixelIcon } from "./pixel-icons.mjs";

/**
 * Generates assets/loadout-{light|dark}.svg — Original mobile-friendly 2x5
 * Pixel Loadout Grid (5 spacious tiles per row so icons & labels stay large on phones).
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildLoadoutSVG(config, theme, data) {
  const W = 760;
  const H = 270;
  const t = theme;
  const items = config.stack || [];

  const cols = 5;
  const padX = 24;
  const gapX = 12;
  const gapY = 12;
  const tileW = Math.floor((W - padX * 2 - gapX * (cols - 1)) / cols); // 132px
  const tileH = 92;
  const startY = 58;

  const tilesMarkup = items
    .map((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = padX + col * (tileW + gapX);
      const y = startY + row * (tileH + gapY);
      const cx = x + Math.round(tileW / 2);
      const delay = ((col * 0.22 + row * 0.35)).toFixed(2);

      // 5 mini pixel mastery pips centered below label
      const pipCount = 5;
      const pipW = 10;
      const pipGap = 4;
      const pipsTotalW = pipCount * pipW + (pipCount - 1) * pipGap;
      const pipStartX = cx - Math.round(pipsTotalW / 2);
      const pipY = y + 76;
      const activePips = item.pips ?? 4;

      const pips = Array.from({ length: pipCount }, (_, pi) => {
        const px = pipStartX + pi * (pipW + pipGap);
        const fill = pi < activePips ? t.violetNeon : t.border;
        return `<rect x="${px}" y="${pipY}" width="${pipW}" height="4" rx="1.5" fill="${fill}"/>`;
      }).join("");

      return `
      <g>
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
        <rect x="${x + 20}" y="${y}" width="${tileW - 40}" height="2" rx="1" fill="${t.violetNeon}" class="top-sheen" style="animation-delay:${delay}s"/>
        ${renderPixelIcon(item.id, {
          x: cx - 15,
          y: y + 13,
          pixelSize: 3,
          palette: t.iconPalette
        })}
        <text x="${cx}" y="${y + 64}" text-anchor="middle" fill="${t.textPrimary}" class="tile-label">${escapeXml(item.label)}</text>
        ${pips}
      </g>`;
    })
    .join("\n");

  // Animated violet equalizer accent on header right
  const eqBars = Array.from({ length: 10 }, (_, i) => {
    const x = W - 24 - (10 - i) * 8;
    const delay = (i * 0.12).toFixed(2);
    return `<rect x="${x}" y="20" width="5" height="14" rx="1.5" fill="${
      i % 2 === 0 ? t.violetNeon : t.violetCore
    }" class="eq" style="animation-delay:${delay}s; transform-origin:${x + 2.5}px 34px;"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    @keyframes sheenWave {
      0%, 100% { opacity: 0.25; }
      28% { opacity: 1; }
      55% { opacity: 0.25; }
    }
    @keyframes eqMove {
      0%, 100% { transform: scaleY(0.3); }
      50% { transform: scaleY(1); }
    }
    .top-sheen { animation: sheenWave 4.2s ease-in-out infinite; }
    .eq { animation: eqMove 1.4s ease-in-out infinite; }
    .hdr-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 1px;
    }
    .hdr-sub {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 12px;
      font-weight: 600;
    }
    .tile-label {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 12px;
      font-weight: 700;
    }
  </style>

  <!-- Outer Card -->
  <rect width="${W}" height="${H}" rx="14" fill="${t.bg}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Header -->
  <rect x="24" y="21" width="10" height="10" rx="2" fill="${t.violetNeon}"/>
  <text x="42" y="31" fill="${t.textPrimary}" class="hdr-title">TECH LOADOUT</text>
  <text x="166" y="31" fill="${t.textMuted}" class="hdr-sub">// ${items.length} TOOLS · ${data.publicRepos ?? 61} PUBLIC REPOS</text>
  ${eqBars}

  <!-- Subtle Header Rule -->
  <line x1="24" y1="44" x2="${W - 24}" y2="44" stroke="${t.border}" stroke-opacity="0.75"/>

  <!-- 2x5 Mobile-Friendly Pixel Tile Grid -->
  ${tilesMarkup}
</svg>`;
}
