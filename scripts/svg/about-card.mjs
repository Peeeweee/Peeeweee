/**
 * Generates assets/about-{light|dark}.svg — Original "About & Currently Building"
 * 2-column Bento card (760px wide, mobile-friendly typography).
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildAboutCardSVG(config, theme) {
  const W = 760;
  const H = 196;
  const t = theme;
  const about = config.about;

  const statusRows = (about.currently || [])
    .map((row, idx) => {
      const y = 70 + idx * 36;
      const delay = (idx * 0.45).toFixed(2);
      return `
      <g>
        <rect x="404" y="${y}" width="332" height="28" rx="7" fill="${t.surfaceAlt}" stroke="${t.border}"/>
        <circle cx="418" cy="${y + 14}" r="3.5" fill="${t.violetNeon}" class="status-dot" style="animation-delay:${delay}s"/>
        <text x="429" y="${y + 18}" fill="${t.violetCore}" class="tag-txt">${escapeXml(row.tag)}</text>
        <text x="506" y="${y + 18}" fill="${t.textPrimary}" class="row-txt">${escapeXml(row.text)}</text>
      </g>`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    @keyframes dotBeat {
      0%, 100% { opacity: 0.4; transform: scale(0.9); }
      50% { opacity: 1; transform: scale(1.25); }
    }
    .status-dot {
      transform-box: fill-box;
      transform-origin: center;
      animation: dotBeat 2.2s ease-in-out infinite;
    }
    .hdr-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 13.5px;
      font-weight: 800;
      letter-spacing: 1px;
    }
    .hdr-sub {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 11.5px;
      font-weight: 600;
    }
    .lead-txt {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 16px;
      font-weight: 700;
    }
    .body-txt {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 13px;
      font-weight: 500;
    }
    .uni-txt {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 11.5px;
      font-weight: 700;
    }
    .tag-txt {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.5px;
    }
    .row-txt {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 12px;
      font-weight: 600;
    }
  </style>

  <!-- Outer Card -->
  <rect width="${W}" height="${H}" rx="14" fill="${t.bg}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Header -->
  <rect x="24" y="20" width="10" height="10" rx="2" fill="${t.violetNeon}"/>
  <text x="42" y="30" fill="${t.textPrimary}" class="hdr-title">ABOUT ME</text>
  <text x="136" y="30" fill="${t.textMuted}" class="hdr-sub">// STORY &amp; NOW</text>

  <text x="404" y="30" fill="${t.textPrimary}" class="hdr-title">CURRENTLY</text>
  <text x="502" y="30" fill="${t.textMuted}" class="hdr-sub">// LIVE FOCUS</text>

  <line x1="24" y1="44" x2="${W - 24}" y2="44" stroke="${t.border}" stroke-opacity="0.75"/>

  <!-- Left Column: Story -->
  <rect x="24" y="58" width="362" height="118" rx="10" fill="${t.surface}" stroke="${t.border}"/>
  <text x="40" y="84" fill="${t.textPrimary}" class="lead-txt">Full-stack builder &amp; creative dev</text>
  <text x="40" y="106" fill="${t.textSecondary}" class="body-txt">Turning ideas into sharp web apps, AI tools,</text>
  <text x="40" y="124" fill="${t.textSecondary}" class="body-txt">and interactive data visualizations.</text>

  <!-- University Pill -->
  <rect x="40" y="138" width="326" height="24" rx="6" fill="${t.surfaceAlt}" stroke="${t.border}"/>
  <rect x="48" y="146" width="6" height="8" rx="1.5" fill="${t.violetCore}"/>
  <text x="62" y="154" fill="${t.violetCore}" class="uni-txt">${escapeXml(config.university)}</text>

  <!-- Right Column: Currently Building Rows -->
  ${statusRows}
</svg>`;
}
