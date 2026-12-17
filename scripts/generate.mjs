import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { fetchGitHubData } from "./fetch-github.mjs";
import { buildHeroSVG } from "./svg/hero.mjs";
import { buildAboutCardSVG } from "./svg/about-card.mjs";
import { buildBlueprintSVG } from "./svg/blueprint.mjs";
import { buildProjectCardSVG } from "./svg/projects.mjs";
import { buildLoadoutSVG } from "./svg/loadout.mjs";
import { buildConnectButtonSVG } from "./svg/connect.mjs";
import { buildFooterSVG } from "./svg/footer.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

async function main() {
  const configPath = path.join(rootDir, "config", "profile.json");
  const portraitPath = path.join(rootDir, "config", "portrait-grid.json");

  const config = JSON.parse((await fs.readFile(configPath, "utf8")).replace(/^\uFEFF/, ""));
  const portrait = JSON.parse((await fs.readFile(portraitPath, "utf8")).replace(/^\uFEFF/, ""));

  console.log(`[generate] Fetching live GitHub data for @${config.username}...`);
  const data = await fetchGitHubData(config.username);
  console.log(
    `[generate] Loaded (${data.source}): ${data.totalContributions} contributions, ` +
      `${data.publicRepos} repos, streak ${data.currentStreak}d (best ${data.longestStreak}d).`
  );

  const assetsDir = path.join(rootDir, "assets");
  await fs.mkdir(assetsDir, { recursive: true });

  const outputs = [];
  for (const mode of ["light", "dark"]) {
    const theme = config.themes[mode];
    outputs.push([`hero-${mode}.svg`, buildHeroSVG(config, theme, portrait, data)]);
    outputs.push([`about-${mode}.svg`, buildAboutCardSVG(config, theme)]);
    outputs.push([`blueprint-${mode}.svg`, buildBlueprintSVG(config, theme, data)]);
    outputs.push([`loadout-${mode}.svg`, buildLoadoutSVG(config, theme, data)]);
    outputs.push([`footer-${mode}.svg`, buildFooterSVG(config, theme)]);

    (config.featuredProjects || []).forEach((proj, idx) => {
      outputs.push([`project-${idx + 1}-${mode}.svg`, buildProjectCardSVG(proj, idx, theme)]);
    });

    (config.socials || []).forEach((social, idx) => {
      outputs.push([`connect-${social.id}-${mode}.svg`, buildConnectButtonSVG(social, idx, theme)]);
    });
  }

  await Promise.all(
    outputs.map(async ([filename, svg]) => {
      const outPath = path.join(assetsDir, filename);
      await fs.writeFile(outPath, svg, "utf8");
      const kb = (Buffer.byteLength(svg, "utf8") / 1024).toFixed(1);
      console.log(`[generate] Wrote assets/${filename} (${kb} KB)`);
    })
  );

  console.log(`[generate] Done! Generated ${outputs.length} reactive SVG files.`);
}

main().catch((err) => {
  console.error("[generate] Fatal error:", err);
  process.exit(1);
});
