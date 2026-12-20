/**
 * Fetches live GitHub stats & 52-week contribution calendar for the configured user.
 * - With GITHUB_TOKEN (GitHub Actions): uses official GitHub GraphQL API.
 * - Without GITHUB_TOKEN (local dev): uses public REST API + public contributions calendar,
 *   with a deterministic fallback if offline.
 */

const GRAPHQL_QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: UPDATED_AT, direction: DESC }) {
      totalCount
      nodes {
        stargazerCount
        primaryLanguage { name }
      }
    }
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
`;

/**
 * Returns YYYY-MM-DD date range anchored to Asia/Manila (UTC+8)
 * so midnight–8AM PH commits aren't cut off by GitHub's UTC clock.
 */
function getManilaDateRange() {
  const nowPH = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const toDate = nowPH.toISOString().slice(0, 10);
  const fromObj = new Date(nowPH.getTime());
  fromObj.setUTCFullYear(fromObj.getUTCFullYear() - 1);
  fromObj.setUTCDate(fromObj.getUTCDate() + 1);
  const fromDate = fromObj.toISOString().slice(0, 10);
  return { fromDate, toDate };
}

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4
};

function computeStreaks(weeks) {
  const { toDate } = getManilaDateRange();
  const days = weeks
    .flatMap((w) => w.contributionDays)
    .filter((d) => !d.date || d.date <= toDate);
  let longest = 0;
  let running = 0;
  let peakDayCount = 0;

  for (const d of days) {
    if (d.count > peakDayCount) peakDayCount = d.count;
    if (d.count > 0 || d.level > 0) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  // Current streak: count backwards from today (or yesterday if today is 0)
  let current = 0;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0 && days[idx].level === 0) {
    idx--;
  }
  while (idx >= 0 && (days[idx].count > 0 || days[idx].level > 0)) {
    current++;
    idx--;
  }

  const last7DaysCount = days.slice(-7).reduce((sum, d) => sum + (d.count || 0), 0);

  return { currentStreak: current, longestStreak: longest, peakDayCount, last7DaysCount };
}

function buildFallbackWeeks() {
  const weeks = [];
  let total = 0;
  // Deterministic retro wave pattern for offline preview
  for (let w = 0; w < 52; w++) {
    const contributionDays = [];
    for (let d = 0; d < 7; d++) {
      const hash = ((w * 37 + d * 17 + (w ^ d) * 13) % 100);
      let level = 0;
      if (hash > 84) level = 4;
      else if (hash > 68) level = 3;
      else if (hash > 48) level = 2;
      else if (hash > 32) level = 1;
      const count = level === 0 ? 0 : level * 2;
      total += count;
      contributionDays.push({ date: "", count, level });
    }
    weeks.push({ contributionDays });
  }
  return { totalContributions: total, weeks };
}

async function fetchViaGraphQL(username, token) {
  const { fromDate, toDate } = getManilaDateRange();
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "peeeweee-profile-generator"
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: {
        login: username,
        from: `${fromDate}T00:00:00Z`,
        to: `${toDate}T23:59:59Z`
      }
    })
  });

  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}`);
  }

  const json = await res.json();
  if (json.errors) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }

  const user = json.data.user;
  const cal = user.contributionsCollection.contributionCalendar;
  const weeks = cal.weeks.slice(-53).map((week) => ({
    contributionDays: week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0
    }))
  }));

  const langCounts = {};
  let totalStars = 0;
  for (const repo of user.repositories.nodes) {
    totalStars += repo.stargazerCount || 0;
    const lang = repo.primaryLanguage?.name;
    if (lang) langCounts[lang] = (langCounts[lang] || 0) + 1;
  }

  const topLanguages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  return {
    source: "graphql",
    publicRepos: user.repositories.totalCount,
    followers: user.followers.totalCount,
    totalStars,
    topLanguages,
    totalContributions: cal.totalContributions,
    weeks,
    ...computeStreaks(weeks)
  };
}

async function fetchPublicContributions(username) {
  const { fromDate, toDate } = getManilaDateRange();
  const res = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions?from=${fromDate}&to=${toDate}`,
    {
      headers: { "User-Agent": "peeeweee-profile-generator" }
    }
  );
  if (!res.ok) throw new Error(`Contributions page HTTP ${res.status}`);
  const html = await res.text();

  // Extract total contributions heading if present (works for both default & custom date range)
  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+(?:the\s+last\s+year|\d{4})/i);
  const parsedTotal = totalMatch ? parseInt(totalMatch[1].replace(/,/g, ""), 10) : null;

  // Parse <tool-tip for="contribution-day-component-...">N contributions on ...</tool-tip>
  const tipCountById = new Map();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  let tm;
  while ((tm = tipRegex.exec(html)) !== null) {
    const id = tm[1];
    const txt = tm[2].trim();
    const numMatch = txt.match(/^(\d+)\s+contribution/i);
    tipCountById.set(id, numMatch ? parseInt(numMatch[1], 10) : 0);
  }

  // Extract day cells: id="..." ... data-date="YYYY-MM-DD" ... data-level="0..4"
  const tdRegex = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g;
  const daysByDate = new Map();
  let m;
  while ((m = tdRegex.exec(html)) !== null) {
    const tag = m[0];
    const date = m[1];
    const lvlMatch = tag.match(/data-level="(\d)"/);
    const idMatch = tag.match(/id="([^"]+)"/);
    const level = lvlMatch ? parseInt(lvlMatch[1], 10) : 0;
    const count = idMatch && tipCountById.has(idMatch[1])
      ? tipCountById.get(idMatch[1])
      : (level === 0 ? 0 : level);
    daysByDate.set(date, { level, count });
  }

  if (daysByDate.size < 28) {
    throw new Error("Could not parse enough contribution cells from public HTML");
  }

  // Only keep dates up to today in Asia/Manila (GitHub custom date ranges can pad through Dec 31)
  const sortedDates = [...daysByDate.keys()].filter((d) => d <= toDate).sort();
  const weeks = [];
  let currentWeek = [];
  let estimatedTotal = 0;

  for (const date of sortedDates) {
    const { level, count } = daysByDate.get(date);
    estimatedTotal += count;
    const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (dayOfWeek === 0 && currentWeek.length > 0) {
      weeks.push({ contributionDays: currentWeek });
      currentWeek = [];
    }
    currentWeek.push({ date, count, level });
  }
  if (currentWeek.length > 0) {
    weeks.push({ contributionDays: currentWeek });
  }

  return {
    totalContributions: parsedTotal ?? estimatedTotal,
    weeks: weeks.slice(-53)
  };
}

async function fetchViaPublicAPI(username) {
  const headers = { "User-Agent": "peeeweee-profile-generator" };
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`, { headers })
  ]);

  if (!userRes.ok) throw new Error(`REST user HTTP ${userRes.status}`);
  const user = await userRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];

  const langCounts = {};
  let totalStars = 0;
  for (const repo of repos) {
    if (repo.fork) continue;
    totalStars += repo.stargazers_count || 0;
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
    }
  }

  const topLanguages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  let cal;
  try {
    cal = await fetchPublicContributions(username);
  } catch (err) {
    console.warn(`[warn] Public contributions scrape failed (${err.message}); using fallback grid.`);
    cal = buildFallbackWeeks();
  }

  return {
    source: "public-rest",
    publicRepos: user.public_repos ?? repos.length,
    followers: user.followers ?? 0,
    totalStars,
    topLanguages,
    totalContributions: cal.totalContributions,
    weeks: cal.weeks,
    ...computeStreaks(cal.weeks)
  };
}

export async function fetchGitHubData(username) {
  const token = process.env.GITHUB_TOKEN;

  if (token) {
    try {
      return await fetchViaGraphQL(username, token);
    } catch (err) {
      console.warn(`[warn] GraphQL fetch failed (${err.message}); falling back to public REST.`);
    }
  }

  try {
    return await fetchViaPublicAPI(username);
  } catch (err) {
    console.warn(`[warn] Public API fetch failed (${err.message}); using offline fallback data.`);
    const fallback = buildFallbackWeeks();
    return {
      source: "fallback",
      publicRepos: 61,
      followers: 7,
      totalStars: 8,
      topLanguages: [
        { name: "TypeScript", count: 19 },
        { name: "JavaScript", count: 14 },
        { name: "Jupyter Notebook", count: 3 },
        { name: "HTML", count: 3 },
        { name: "Python", count: 2 },
        { name: "Java", count: 2 }
      ],
      totalContributions: fallback.totalContributions,
      weeks: fallback.weeks,
      ...computeStreaks(fallback.weeks)
    };
  }
}
