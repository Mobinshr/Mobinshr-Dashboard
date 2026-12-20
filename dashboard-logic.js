"use strict";

function workflowName(run) {
  return String(run?.name || "").toLowerCase();
}

function isIntegratedPipeline(run) {
  return /build.*(?:test|verify).*release|(?:test|verify).*build.*release|build.*(?:test|verify)|(?:test|verify).*build/.test(workflowName(run));
}

function isBuildWorkflow(run) {
  const name = workflowName(run);
  return /(build|release|apk|installer|package)/.test(name) &&
    !/(forecast|accuracy|preview|restore|deploy|pages|quality gate)/.test(name);
}

function classifyWorkflowRuns(runs, expectedSha = null) {
  const sorted = [...(Array.isArray(runs) ? runs : [])].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );
  const current = expectedSha
    ? sorted.filter(run => run?.head_sha === expectedSha)
    : sorted;
  const integrated = current.find(isIntegratedPipeline) || null;
  const quality = current.find(run => /quality gate/.test(workflowName(run))) || integrated;
  const build = current.find(isBuildWorkflow) || integrated;
  const checks = [quality, build].filter(Boolean).sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );
  return { quality, build, latest: checks[0] || null, latestAny: current[0] || null };
}

function statusOf(run) {
  if (!run) return "unknown";
  if (run.status && run.status !== "completed") return "running";
  if (run.conclusion === "success") return "success";
  if (["failure", "timed_out", "startup_failure", "action_required"].includes(run.conclusion)) return "failure";
  if (["cancelled", "skipped", "neutral"].includes(run.conclusion)) return "cancelled";
  return "unknown";
}

function versionFromRelease(release) {
  const source = `${release?.name || ""} ${release?.tag_name || ""}`;
  const match = source.match(/v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?/);
  return match ? match[0].replace(/^v/, "") : "—";
}

function mapRelease(release) {
  return {
    name: release.name || release.tag_name || "Release",
    tag: release.tag_name || "",
    version: versionFromRelease(release),
    date: release.published_at || release.created_at || null,
    url: release.html_url || "",
    body: String(release.body || "").slice(0, 5000),
    prerelease: Boolean(release.prerelease),
    draft: Boolean(release.draft),
    assets: (Array.isArray(release.assets) ? release.assets : []).map(asset => ({
      name: asset.name || "Download",
      size: Number(asset.size || 0),
      downloads: Number(asset.download_count || 0),
      contentType: asset.content_type || "",
      downloadUrl: asset.browser_download_url || ""
    }))
  };
}

function mapRun(run) {
  return {
    id: run.id,
    name: run.name || run.display_title || "GitHub Actions",
    status: run.status || "unknown",
    conclusion: run.conclusion || null,
    state: statusOf(run),
    date: run.created_at || null,
    updatedAt: run.updated_at || null,
    url: run.html_url || "",
    sha: run.head_sha || "",
    event: run.event || "",
    number: run.run_number || null
  };
}

function mapCommit(item) {
  const message = String(item?.commit?.message || "").split("\n")[0];
  const date = item?.commit?.author?.date || item?.commit?.committer?.date || null;
  return {
    sha: item?.sha || "",
    shortSha: String(item?.sha || "").slice(0, 7),
    message: message.slice(0, 180),
    author: item?.author?.login || item?.commit?.author?.name || "Unknown",
    date,
    url: item?.html_url || ""
  };
}

function mapIssue(issue) {
  return {
    number: issue.number,
    title: String(issue.title || "Untitled issue").slice(0, 200),
    state: issue.state || "open",
    date: issue.created_at || null,
    updatedAt: issue.updated_at || null,
    url: issue.html_url || "",
    labels: (Array.isArray(issue.labels) ? issue.labels : []).map(label => label.name).slice(0, 5)
  };
}

function buildProjectSnapshot({
  repo, name, platforms = null, commit, runs, releases, commits = [], issues = []
}) {
  if (!repo || !commit?.sha) {
    throw new TypeError("A repository name and current main commit SHA are required.");
  }

  const workflowRuns = Array.isArray(runs) ? runs : [];
  const releaseItems = (Array.isArray(releases) ? releases : []).filter(item => !item?.draft).map(mapRelease);
  const stableRelease = releaseItems.find(item => !item.prerelease) || null;
  const selected = classifyWorkflowRuns(workflowRuns, commit.sha);
  const quality = selected.quality;
  const build = selected.build;
  const hasRuns = Boolean(quality && build);
  const source = hasRuns && stableRelease ? "live" : (hasRuns || stableRelease ? "partial" : "snapshot");
  const currentCommitDate = commit.commit?.author?.date || commit.commit?.committer?.date || null;
  const commitHistory = (Array.isArray(commits) ? commits : []).map(mapCommit);
  const issueHistory = (Array.isArray(issues) ? issues : [])
    .filter(issue => !issue.pull_request)
    .map(mapIssue);

  return {
    repo,
    name: name || repo,
    platforms,
    currentSha: commit.sha,
    currentCommitMessage: String(commit.commit?.message || "").split("\n")[0].slice(0, 180),
    currentCommitDate,
    currentCommitAuthor: commit.author?.login || commit.commit?.author?.name || "Unknown",
    version: stableRelease?.version || "—",
    prerelease: false,
    quality: statusOf(quality),
    build: statusOf(build),
    releaseDate: stableRelease?.date || null,
    releaseUrl: stableRelease?.url || `https://github.com/Mobinshr/${repo}/releases`,
    releaseTag: stableRelease?.tag || null,
    releaseAssets: stableRelease?.assets || [],
    releases: releaseItems.slice(0, 10),
    runHistory: workflowRuns.map(mapRun).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 30),
    commitHistory: commitHistory.slice(0, 30),
    issues: issueHistory.slice(0, 10),
    openIssuesCount: issueHistory.length,
    lastRun: selected.latest?.updated_at || selected.latest?.created_at || null,
    qualityUrl: quality?.html_url || `https://github.com/Mobinshr/${repo}/actions`,
    buildUrl: build?.html_url || `https://github.com/Mobinshr/${repo}/actions`,
    actionsUrl: `https://github.com/Mobinshr/${repo}/actions`,
    repoUrl: `https://github.com/Mobinshr/${repo}`,
    source,
    runSource: hasRuns ? "live" : "partial",
    releaseSource: stableRelease ? "live" : "partial",
    runError: hasRuns ? null : "برای کامیت فعلی، هر دو بررسی کیفیت و ساخت پیدا نشدند",
    releaseError: stableRelease ? null : "انتشار پایدار پیدا نشد"
  };
}

const DashboardLogic = {
  classifyWorkflowRuns, statusOf, versionFromRelease, mapRelease, mapRun,
  mapCommit, mapIssue, buildProjectSnapshot
};

if (typeof module !== "undefined" && module.exports) module.exports = DashboardLogic;
if (typeof window !== "undefined") window.DashboardLogic = DashboardLogic;
