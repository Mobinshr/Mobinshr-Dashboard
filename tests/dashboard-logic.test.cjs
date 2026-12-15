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
