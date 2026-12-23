"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { buildProjectSnapshot } = require("../dashboard-logic.js");

const OWNER = "Mobinshr";
const API = "https://api.github.com";
const OUTPUT = path.join(__dirname, "..", "status.json");
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

const PROJECTS = [
  { repo: "HTML-Runner", name: "HTML Runner" },
  { repo: "HTML-Editor", name: "HTML Editor" },
  { repo: "Scanner", name: "Scanner" },
  { repo: "File-Manager", name: "File Manager" },
  { repo: "Numora", name: "Numora" },
  { repo: "Weather", name: "قندیل", platforms: "Android" },
  { repo: "Qandil", name: "قندیل", platforms: "Windows" },
  { repo: "DROZEN", name: "DROZEN", platforms: "Windows" },
  { repo: "Huawei-News", name: "Huawei News", platforms: "Android" },
  { repo: "Grand-Conquest", name: "Grand Conquest" },
  { repo: "Swift-Share", name: "Swift Share", platforms: "Android + Windows" }
];

async function githubJson(url) {
  const response = await fetch(url, {
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": `Bearer ${TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Mobinshr-Dashboard-Status-Collector"
    },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API ${response.status} for ${url}: ${body.slice(0, 300).replace(/\\s+/g, " ")}`);
  }
  return response.json();
}

async function collectProject(project) {
  const base = `${API}/repos/${OWNER}/${project.repo}`;
  const [commit, runResult, releases, commits, issues] = await Promise.all([
    githubJson(`${base}/commits/main`),
    githubJson(`${base}/actions/runs?branch=main&per_page=30`),
    githubJson(`${base}/releases?per_page=10`),
    githubJson(`${base}/commits?per_page=30`),
    githubJson(`${base}/issues?state=open&per_page=10`)
  ]);
  return buildProjectSnapshot({
    ...project,
    commit,
    runs: runResult.workflow_runs || [],
    releases,
    commits,
    issues
  });
}

async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await mapper(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function main() {
  if (!TOKEN) throw new Error("GITHUB_TOKEN is required to collect project status safely.");
  const projects = await mapWithConcurrency(PROJECTS, 3, collectProject);
  const fullyVerified = projects.filter(project => project.source === "live").length;
  const unavailable = projects.filter(project => project.source === "snapshot");
  if (unavailable.length > 0) {
    throw new Error(`Refusing to publish projects without any usable CI or release data: ${unavailable.map(p => p.repo).join(", ")}`);
  }

  const snapshot = {
    schema_version: 2,
    generated_at: new Date().toISOString(),
    owner: OWNER,
    projects
  };

  const temporary = `${OUTPUT}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(snapshot, null, 2)}\n`, {
    encoding: "utf8",
    mode: 0o644
  });
  fs.renameSync(temporary, OUTPUT);
  console.log(`Collected detailed status, release, build, commit and issue history for ${projects.length} projects; ${fullyVerified} fully verified against the current main SHA.`);
  for (const project of projects) {
    console.log(`- ${project.repo}: quality=${project.quality}, build=${project.build}, version=${project.version}, runs=${project.runHistory.length}, commits=${project.commitHistory.length}, issues=${project.openIssuesCount}`);
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { PROJECTS };
