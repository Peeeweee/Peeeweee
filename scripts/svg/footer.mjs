/**
 * Generates assets/footer-{light|dark}.svg — Compact animated violet pixel-wave footer strip.
 */

export function buildFooterSVG(config, theme) {
  const W = 760;
  const H = 56;
  const t = theme;

  // Animated violet pixel wave blocks along the bottom edge
  const count = 38;
  const bw = 12;
  const gap = 7;
  const startX = 24;
  const waveBlocks = Array.from({ length: count }, (_, i) => {
    const x = startX + i * (bw + gap);
    const delay = (i * 0.08).toFixed(2);
    const fill = i % 3 === 0 ? t.violetNeon : i % 3 === 1 ? t.violetCore : t.lavender;
    return `<rect x="${x}" y="40" width="${bw}" height="6" rx="2" fill="${fill}" class="fw" style="animation-delay:${delay}s"/>`;
  }).join("");

  const today = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    @keyframes footWave {
      0%, 100% { opacity: 0.25; transform: translateY(0px); }
      28% { opacity: 1; transform: translateY(-3px); }
      55% { opacity: 0.3; transform: translateY(0px); }
    }
    .fw { animation: footWave 3.6s ease-in-out infinite; }
    .ft-txt {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.6px;
    }
  </style>

  <rect width="${W}" height="${H}" rx="12" fill="${t.bg}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="12" stroke="${t.border}" stroke-width="1.5"/>

  <text x="24" y="25" fill="${t.textPrimary}" class="ft-txt">${config.handle} // &quot;${config.bio.toUpperCase()}&quot;</text>
  <text x="${W - 24}" y="25" text-anchor="end" fill="${t.textMuted}" class="ft-txt">PURE SVG · REACTIVE THEME · SYNCED ${today}</text>

  ${waveBlocks}
</svg>`;
}
