"use strict";

function workflowName(run) {
  return String(run?.name || "").toLowerCase();
}

function isIntegratedPipeline(run) {
  return /build.*(?:test|verify).*release|(?:test|verify).*build.*release|build.*(?:test|verify)|(?:test|verify).*build/.test(workflowName(run));
}

function isBuildWorkflow(run) {
  const name = workflowName(run);
  return /(build|release|apk|installer)/.test(name) &&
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
  return {
    quality,
    build,
    latest: checks[0] || null,
    latestAny: current[0] || null
  };
}

function statusOf(run) {
  if (!run) return "unknown";
  if (run.status && run.status !== "completed") return "running";
  if (run.conclusion === "success") return "success";
  if (["failure", "timed_out", "startup_failure"].includes(run.conclusion)) return "failure";
  if (["cancelled", "skipped", "neutral"].includes(run.conclusion)) return "cancelled";
  return "unknown";
}

function versionFromRelease(release) {
  const source = `${release?.name || ""} ${release?.tag_name || ""}`;
  const match = source.match(/v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?/);
  return match ? match[0].replace(/^v/, "") : "—";
}

function buildProjectSnapshot({ repo, name, platforms = null, commit, runs, releases }) {
  if (!repo || !commit?.sha) {
    throw new TypeError("A repository name and current main commit SHA are required.");
  }

  const selected = classifyWorkflowRuns(runs, commit.sha);
  const release = (Array.isArray(releases) ? releases : [])
    .find(item => !item?.draft && !item?.prerelease) || null;
  const quality = selected.quality;
  const build = selected.build;
  const hasRuns = Boolean(quality && build);
  const source = hasRuns && release ? "live" : (hasRuns || release ? "partial" : "snapshot");

  return {
    repo,
    name: name || repo,
    platforms,
    currentSha: commit.sha,
    version: release ? versionFromRelease(release) : "—",
    prerelease: false,
    quality: statusOf(quality),
    build: statusOf(build),
    releaseDate: release?.published_at || release?.created_at || null,
    releaseUrl: release?.html_url || `https://github.com/Mobinshr/${repo}/releases`,
    releaseTag: release?.tag_name || null,
    releaseAssets: Array.isArray(release?.assets)
      ? release.assets.map(asset => ({ name: asset.name, size: asset.size }))
      : [],
    lastRun: selected.latest?.updated_at || selected.latest?.created_at || null,
    qualityUrl: quality?.html_url || `https://github.com/Mobinshr/${repo}/actions`,
    buildUrl: build?.html_url || `https://github.com/Mobinshr/${repo}/actions`,
    actionsUrl: `https://github.com/Mobinshr/${repo}/actions`,
    repoUrl: `https://github.com/Mobinshr/${repo}`,
    source,
    runSource: hasRuns ? "live" : "partial",
    releaseSource: release ? "live" : "partial",
    runError: hasRuns ? null : "برای کامیت فعلی، هر دو بررسی کیفیت و ساخت پیدا نشدند",
    releaseError: release ? null : "انتشار پایدار پیدا نشد"
  };
}

const DashboardLogic = { classifyWorkflowRuns, statusOf, versionFromRelease, buildProjectSnapshot };

if (typeof module !== "undefined" && module.exports) {
  module.exports = DashboardLogic;
}
if (typeof window !== "undefined") {
  window.DashboardLogic = DashboardLogic;
}
