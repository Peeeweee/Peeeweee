/**
 * Generates clickable Featured Project SVG cards:
 * assets/project-1-{light|dark}.svg .. project-4-{light|dark}.svg (374 x 134 px each)
 * Arranged 2-per-row in README.md wrapped in <a href="...">.
 */

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapText(text, maxChars = 42) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let curr = "";
  for (const w of words) {
    if ((curr + " " + w).trim().length > maxChars) {
      if (curr) lines.push(curr);
      curr = w;
    } else {
      curr = (curr + " " + w).trim();
    }
  }
  if (curr) lines.push(curr);
  return lines.slice(0, 2);
}

export function buildProjectCardSVG(project, index, theme) {
  const W = 374;
  const H = 136;
  const t = theme;
  const lines = wrapText(project.desc || "", 44);
  const delay = (index * 0.4).toFixed(2);
  const numStr = `0${index + 1}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    @keyframes barGlide {
      0%, 100% { opacity: 0.35; }
      40% { opacity: 1; }
      75% { opacity: 0.35; }
    }
    .accent-bar { animation: barGlide 3.8s ease-in-out infinite; }
    .num-txt {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 11px;
      font-weight: 800;
    }
    .badge-txt {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.6px;
    }
    .title-txt {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 16.5px;
      font-weight: 800;
      letter-spacing: -0.2px;
    }
    .desc-txt {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif;
      font-size: 12.5px;
      font-weight: 500;
    }
    .meta-txt {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 11px;
      font-weight: 700;
    }
  </style>

  <!-- Card Container -->
  <rect width="${W}" height="${H}" rx="12" fill="${t.bg}"/>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="12" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Animated Top Violet Sheen -->
  <rect x="20" y="0.75" width="${W - 40}" height="2.5" rx="1.25" fill="${t.violetNeon}" class="accent-bar" style="animation-delay:${delay}s"/>

  <!-- Top Row: Number Pill + Category Badge -->
  <rect x="18" y="16" width="28" height="20" rx="5" fill="${t.violetCore}"/>
  <text x="32" y="30" text-anchor="middle" fill="#FFFFFF" class="num-txt">${numStr}</text>

  <rect x="54" y="16" width="84" height="20" rx="5" fill="${t.surfaceAlt}" stroke="${t.border}"/>
  <text x="96" y="30" text-anchor="middle" fill="${t.violetCore}" class="badge-txt">${escapeXml(project.badge || "PROJECT")}</text>

  <!-- Right Arrow Indicator -->
  <text x="${W - 18}" y="30" text-anchor="end" fill="${t.textMuted}" class="meta-txt">VIEW ↗</text>

  <!-- Repo Title -->
  <text x="18" y="60" fill="${t.textPrimary}" class="title-txt">${escapeXml(project.title)}</text>

  <!-- Description (2 lines max) -->
  <text x="18" y="80" fill="${t.textSecondary}" class="desc-txt">${escapeXml(lines[0] || "")}</text>
  ${lines[1] ? `<text x="18" y="96" fill="${t.textSecondary}" class="desc-txt">${escapeXml(lines[1])}</text>` : ""}

  <!-- Bottom Language Pill -->
  <rect x="18" y="106" width="102" height="20" rx="10" fill="${t.surface}" stroke="${t.border}"/>
  <rect x="27" y="112" width="8" height="8" rx="2" fill="${t.violetNeon}"/>
  <text x="41" y="120" fill="${t.textPrimary}" class="meta-txt">${escapeXml(project.lang || "Code")}</text>
</svg>`;
}
