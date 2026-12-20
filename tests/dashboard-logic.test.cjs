"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { classifyWorkflowRuns } = require("../dashboard-logic.js");

test("forecast accuracy workflow is not mistaken for an APK build", () => {
  const sha = "current-main";
  const result = classifyWorkflowRuns([
    { name: "Piranshahr Forecast Accuracy Check", head_sha: sha, created_at: "2026-12-14T17:43:09Z" },
    { name: "Build Native Qandil Weather APK", head_sha: sha, created_at: "2026-12-07T22:31:12Z" },
    { name: "Quality Gate", head_sha: sha, created_at: "2026-12-07T22:28:33Z" }
  ], sha);
  assert.equal(result.quality.name, "Quality Gate");
  assert.equal(result.build.name, "Build Native Qandil Weather APK");
  assert.equal(result.latest.name, "Build Native Qandil Weather APK");
  assert.equal(result.latestAny.name, "Piranshahr Forecast Accuracy Check");
});

test("integrated Swift Share pipeline supplies both quality and build status for the current SHA", () => {
  const sha = "swift-share-main";
  const run = { name: "Build, test and release Swift Share", head_sha: sha, created_at: "2026-12-15T00:08:12Z" };
  const result = classifyWorkflowRuns([run], sha);
  assert.equal(result.quality, run);
  assert.equal(result.build, run);
  assert.equal(result.latest, run);
});

test("quality and build workflows are selected independently by recency on the same SHA", () => {
  const sha = "scanner-main";
  const oldBuild = { name: "Android APK build", head_sha: sha, created_at: "2026-12-01T10:00:00Z" };
  const newBuild = { name: "Android APK build", head_sha: sha, created_at: "2026-12-02T10:00:00Z" };
  const quality = { name: "Quality Gate", head_sha: sha, created_at: "2026-12-03T10:00:00Z" };
  const result = classifyWorkflowRuns([oldBuild, newBuild, quality], sha);
  assert.equal(result.quality, quality);
  assert.equal(result.build, newBuild);
});

test("successful checks from an older main commit are not reused for the current commit", () => {
  const currentSha = "new-main";
  const oldSha = "old-main";
  const result = classifyWorkflowRuns([
    { name: "Quality Gate", head_sha: oldSha, conclusion: "success", created_at: "2026-12-15T10:00:00Z" },
    { name: "Build APK", head_sha: oldSha, conclusion: "success", created_at: "2026-12-15T10:01:00Z" },
    { name: "Quality Gate", head_sha: currentSha, conclusion: "success", created_at: "2026-12-15T10:02:00Z" }
  ], currentSha);
  assert.equal(result.quality.head_sha, currentSha);
  assert.equal(result.build, null);
  assert.equal(result.latest.name, "Quality Gate");
});

test("checks from unrelated commits are not selected when main has no matching runs", () => {
  const result = classifyWorkflowRuns([
    { name: "Quality Gate", head_sha: "old-main", conclusion: "success" },
    { name: "Build APK", head_sha: "old-main", conclusion: "success" }
  ], "current-main");
  assert.equal(result.quality, null);
  assert.equal(result.build, null);
  assert.equal(result.latest, null);
});

test("non-array workflow responses produce empty classifications", () => {
  const result = classifyWorkflowRuns(null, "current-main");
  assert.equal(result.quality, null);
  assert.equal(result.build, null);
  assert.equal(result.latest, null);
});

test("snapshot selects only the current SHA and the latest stable release", () => {
  const { buildProjectSnapshot } = require("../dashboard-logic.js");
  const currentSha = "current-main";
  const snapshot = buildProjectSnapshot({
    repo: "Demo",
    name: "Demo Project",
    commit: { sha: currentSha },
    runs: [
      { name: "Quality Gate", head_sha: currentSha, status: "completed", conclusion: "success", created_at: "2026-12-15T10:00:00Z", html_url: "https://example.test/quality" },
      { name: "Build APK", head_sha: currentSha, status: "completed", conclusion: "success", created_at: "2026-12-15T10:01:00Z", html_url: "https://example.test/build" },
      { name: "Build APK", head_sha: "old-main", status: "completed", conclusion: "failure", created_at: "2026-12-15T10:02:00Z" }
    ],
    releases: [
      { tag_name: "v9.0.0-beta", prerelease: true, draft: false },
      { tag_name: "v1.2.0", prerelease: false, draft: true },
      { tag_name: "v1.1.0", prerelease: false, draft: false, published_at: "2026-12-10T12:00:00Z", html_url: "https://example.test/release" }
    ]
  });

  assert.equal(snapshot.source, "live");
  assert.equal(snapshot.currentSha, currentSha);
  assert.equal(snapshot.quality, "success");
  assert.equal(snapshot.build, "success");
  assert.equal(snapshot.version, "1.1.0");
  assert.equal(snapshot.releaseUrl, "https://example.test/release");
});

test("snapshot refuses to claim complete health when a current-SHA build check is missing", () => {
  const { buildProjectSnapshot } = require("../dashboard-logic.js");
  const snapshot = buildProjectSnapshot({
    repo: "Demo",
    commit: { sha: "current-main" },
    runs: [
      { name: "Quality Gate", head_sha: "current-main", status: "completed", conclusion: "success" },
      { name: "Build APK", head_sha: "old-main", status: "completed", conclusion: "success" }
    ],
    releases: [
      { tag_name: "v1.0.0", prerelease: false, draft: false }
    ]
  });

  assert.equal(snapshot.quality, "success");
  assert.equal(snapshot.build, "unknown");
  assert.equal(snapshot.source, "partial");
  assert.match(snapshot.runError, /هر دو بررسی/);
});

test("workflow run statuses keep running, failed and skipped states distinct", () => {
  const { statusOf } = require("../dashboard-logic.js");
  assert.equal(statusOf({ status: "in_progress" }), "running");
  assert.equal(statusOf({ status: "completed", conclusion: "failure" }), "failure");
  assert.equal(statusOf({ status: "completed", conclusion: "skipped" }), "cancelled");
  assert.equal(statusOf(null), "unknown");
});


test("Qandil-W build-and-verify workflow supplies both quality and build status", () => {
  const sha = "qandil-w-main";
  const run = {
    name: "Build and verify Qandil-W",
    head_sha: sha,
    status: "completed",
    conclusion: "success",
    created_at: "2026-12-20T10:00:00Z"
  };
  const result = classifyWorkflowRuns([run], sha);
  assert.equal(result.quality, run);
  assert.equal(result.build, run);
  assert.equal(result.latest, run);
});

test("a release-backed project without a current-SHA CI run remains explicit partial data", () => {
  const { buildProjectSnapshot } = require("../dashboard-logic.js");
  const snapshot = buildProjectSnapshot({
    repo: "Qandil",
    name: "Qandil-W",
    platforms: "Windows",
    commit: { sha: "docs-only-main" },
    runs: [
      { name: "Build and verify Qandil-W", head_sha: "previous-main", status: "completed", conclusion: "success" }
    ],
    releases: [
      { tag_name: "v2.0.1", prerelease: false, draft: false, published_at: "2026-12-18T16:16:30Z" }
    ]
  });
  assert.equal(snapshot.source, "partial");
  assert.equal(snapshot.version, "2.0.1");
  assert.equal(snapshot.quality, "unknown");
  assert.equal(snapshot.build, "unknown");
  assert.match(snapshot.runError, /هر دو بررسی/);
});
