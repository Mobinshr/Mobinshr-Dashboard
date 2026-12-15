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

function classifyWorkflowRuns(runs) {
  const sorted = [...(Array.isArray(runs) ? runs : [])].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );
  const integrated = sorted.find(isIntegratedPipeline) || null;
  const quality = sorted.find(run => /quality gate/.test(workflowName(run))) || integrated;
  const build = sorted.find(isBuildWorkflow) || integrated;
  return {
    quality,
    build,
    latest: sorted[0] || null
  };
}

const DashboardLogic = { classifyWorkflowRuns };

if (typeof module !== "undefined" && module.exports) {
  module.exports = DashboardLogic;
}
if (typeof window !== "undefined") {
  window.DashboardLogic = DashboardLogic;
}
