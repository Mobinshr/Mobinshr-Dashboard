"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { classifyWorkflowRuns } = require("../dashboard-logic.js");

test("forecast accuracy workflow is not mistaken for an APK build", () => {
  const result = classifyWorkflowRuns([
    { name: "Piranshahr Forecast Accuracy Check", created_at: "2026-12-14T17:43:09Z" },
    { name: "Build Native Qandil Weather APK", created_at: "2026-12-07T22:31:12Z" },
    { name: "Quality Gate", created_at: "2026-12-07T22:28:33Z" }
  ]);
  assert.equal(result.quality.name, "Quality Gate");
  assert.equal(result.build.name, "Build Native Qandil Weather APK");
  assert.equal(result.latest.name, "Piranshahr Forecast Accuracy Check");
});

test("integrated Swift Share pipeline supplies both quality and build status", () => {
  const run = { name: "Build, test and release Swift Share", created_at: "2026-12-15T00:08:12Z" };
  const result = classifyWorkflowRuns([run]);
  assert.equal(result.quality, run);
  assert.equal(result.build, run);
  assert.equal(result.latest, run);
});

test("quality and build workflows are selected independently by recency", () => {
  const oldBuild = { name: "Android APK build", created_at: "2026-12-01T10:00:00Z" };
  const newBuild = { name: "Android APK build", created_at: "2026-12-02T10:00:00Z" };
  const quality = { name: "Quality Gate", created_at: "2026-12-03T10:00:00Z" };
  const result = classifyWorkflowRuns([oldBuild, newBuild, quality]);
  assert.equal(result.quality, quality);
  assert.equal(result.build, newBuild);
});

test("non-array workflow responses produce empty classifications", () => {
  const result = classifyWorkflowRuns(null);
  assert.equal(result.quality, null);
  assert.equal(result.build, null);
  assert.equal(result.latest, null);
});
