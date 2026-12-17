/**
 * Generates clickable Pixel Social Connect buttons:
 * assets/connect-{id}-{light|dark}.svg (182 x 58 px each)
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const SOCIAL_ICONS = {
  email: [
    "..........",
    ".33333333.",
    "3444444443",
    "3433443343",
    "3434334343",
    "3433443343",
    "3433333343",
    "3444444443",
    ".33333333.",
    ".........."
  ],
  linkedin: [
    "2222222222",
    "2111111112",
    "2141111112",
    "2111111112",
    "2141444412",
    "2141411412",
    "2141411412",
    "2141411412",
    "2111111112",
    "2222222222"
  ],
  instagram: [
    ".33333333.",
    "3222222223",
    "3211111423",
    "3213443123",
    "3214114123",
    "3214114123",
    "3213443123",
    "3211111123",
    "3222222223",
    ".33333333."
  ],
  github: [
    "..33..33..",
    ".34433443.",
    ".34444443.",
    "3444444443",
    "3444444443",
    ".34444443.",
    "..344443..",
    ".3344443..",
    "33.3443...",
    "...3..3..."
  ]
};

function renderMiniIcon(id, x, y, pixelSize, palette) {
  const grid = SOCIAL_ICONS[id] || SOCIAL_ICONS.github;
  const map = {
    "1": palette.violetDark,
    "2": palette.violetCore,
    "3": palette.violetNeon,
    "4": palette.lavender
  };
  const rects = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const ch = grid[r][c];
      if (map[ch]) {
        rects.push(
          `<rect x="${x + c * pixelSize}" y="${y + r * pixelSize}" width="${pixelSize}" height="${pixelSize}" fill="${map[ch]}" shape-rendering="crispEdges"/>`
        );
      }
    }
  }
  return rects.join("");
}

export function buildConnectButtonSVG(social, index, theme) {
  const W = 182;
  const H = 58;
  const t = theme;
  const delay = (index * 0.35).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    @keyframes pillSheen {
      0%, 100% { opacity: 0.25; }
      35% { opacity: 1; }
      70% { opacity: 0.25; }
    }
    .sheen { animation: pillSheen 4s ease-in-out infinite; }
    .lbl {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.8px;
    }
    .hdl {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 11.5px;
      font-weight: 600;
    }
  </style>

  <rect width="${W}" height="${H}" rx="11" fill="${t.bg}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="11" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="16" y="0.75" width="${W - 32}" height="2" rx="1" fill="${t.violetNeon}" class="sheen" style="animation-delay:${delay}s"/>

  <!-- Icon Socket -->
  <rect x="12" y="13" width="32" height="32" rx="7" fill="${t.surfaceAlt}" stroke="${t.border}"/>
  ${renderMiniIcon(social.id, 18, 19, 2, t.iconPalette)}

  <!-- Label + Handle -->
  <text x="54" y="26" fill="${t.violetCore}" class="lbl">${escapeXml(social.label)}</text>
  <text x="54" y="42" fill="${t.textPrimary}" class="hdl">${escapeXml(social.handle)}</text>
</svg>`;
}
