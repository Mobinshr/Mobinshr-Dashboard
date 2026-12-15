"use strict";

function workflowName(run) {
  return String(run?.name || "").toLowerCase();
}

function isIntegratedPipeline(run) {
  return /build.*test.*release|test.*build.*release/.test(workflowName(run));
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

const DashboardLogic = { classifyWorkflowRuns };

if (typeof module !== "undefined" && module.exports) {
  module.exports = DashboardLogic;
}
if (typeof window !== "undefined") {
  window.DashboardLogic = DashboardLogic;
}
