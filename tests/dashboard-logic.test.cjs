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


test("detailed snapshot retains downloadable release assets and history", () => {
  const { buildProjectSnapshot } = require("../dashboard-logic.js");
  const sha = "main-current";
  const snapshot = buildProjectSnapshot({
    repo: "Demo",
    name: "Demo",
    platforms: "Android",
    commit: {
      sha,
      commit: {
        message: "Add release view",
        author: { name: "Mobin", date: "2026-12-20T10:00:00Z" }
      },
      author: { login: "mobin" }
    },
    runs: [
      {
        id: 77,
        name: "Build and verify Demo",
        status: "completed",
        conclusion: "success",
        head_sha: sha,
        created_at: "2026-12-20T10:01:00Z",
        html_url: "https://github.com/Mobinshr/Demo/actions/runs/77",
        event: "push",
        run_number: 12
      }
    ],
    releases: [
      {
        name: "Demo 1.2.0",
        tag_name: "v1.2.0",
        prerelease: false,
        draft: false,
        published_at: "2026-12-20T11:00:00Z",
        html_url: "https://github.com/Mobinshr/Demo/releases/tag/v1.2.0",
        assets: [{
          name: "demo.apk",
          size: 1048576,
          download_count: 15,
          content_type: "application/vnd.android.package-archive",
          browser_download_url: "https://github.com/Mobinshr/Demo/releases/download/v1.2.0/demo.apk"
        }]
      },
      {
        name: "Demo 1.3.0 beta",
        tag_name: "v1.3.0-beta",
        prerelease: true,
        draft: false,
        published_at: "2026-12-21T11:00:00Z",
        html_url: "https://github.com/Mobinshr/Demo/releases/tag/v1.3.0-beta",
        assets: []
      }
    ],
    commits: [{
      sha: "abcdef123456789",
      html_url: "https://github.com/Mobinshr/Demo/commit/abcdef123456789",
      commit: {
        message: "Add release view\n\nDetails",
        author: { name: "Mobin", date: "2026-12-20T10:00:00Z" }
      },
      author: { login: "mobin" }
    }],
    issues: [
      { number: 2, title: "Open item", state: "open", created_at: "2026-12-20T12:00:00Z", html_url: "https://github.com/Mobinshr/Demo/issues/2", labels: [{name:"bug"}] },
      { number: 3, title: "A pull request", state: "open", pull_request: { url: "https://api.github.com/pulls/3" } }
    ]
  });

  assert.equal(snapshot.version, "1.2.0");
  assert.equal(snapshot.releaseAssets[0].downloadUrl, "https://github.com/Mobinshr/Demo/releases/download/v1.2.0/demo.apk");
  assert.equal(snapshot.releaseAssets[0].size, 1048576);
  assert.equal(snapshot.releases.length, 2);
  assert.equal(snapshot.runHistory[0].state, "success");
  assert.equal(snapshot.runHistory[0].number, 12);
  assert.equal(snapshot.commitHistory[0].shortSha, "abcdef1");
  assert.equal(snapshot.commitHistory[0].message, "Add release view");
  assert.equal(snapshot.issues.length, 1);
  assert.equal(snapshot.issues[0].number, 2);
  assert.equal(snapshot.openIssuesCount, 1);
});


test("chart dates use local calendar days instead of UTC date slicing", () => {
  const previousTz = process.env.TZ;
  process.env.TZ = "Europe/Zurich";
  try {
    const { parseLocalDate, localDateKey, buildChartDays } = require("../dashboard-logic.js");
    assert.equal(localDateKey("2026-12-20T23:30:00.000Z"), "2026-12-21");
    assert.equal(parseLocalDate("2026-12-21").getDate(), 21);
    assert.equal(parseLocalDate("2026-12-21").getMonth(), 11);
    assert.ok(Number.isNaN(parseLocalDate("2026-02-30").getTime()));
    assert.deepEqual(
      buildChartDays(3, new Date(2026, 11, 21, 0, 15, 0)),
      ["2026-12-19", "2026-12-20", "2026-12-21"]
    );
    assert.equal(localDateKey("not-a-date"), null);
    assert.deepEqual(buildChartDays(0), []);
  } finally {
    if (previousTz === undefined) delete process.env.TZ;
    else process.env.TZ = previousTz;
  }
});

test("device QA history preserves prior runs and migrates legacy single-result entries", () => {
  const { qaHistoryEntries, appendQaHistory } = require("../dashboard-logic.js");
  const legacy = {
    state: "pass",
    note: "Installed successfully",
    updatedAt: "2026-12-19T10:00:00.000Z"
  };
  const migrated = qaHistoryEntries(legacy, { device: "Huawei Y8p", version: "4.0.4" });
  assert.equal(migrated.length, 1);
  assert.equal(migrated[0].legacy, true);
  assert.equal(migrated[0].device, "Huawei Y8p");

  const next = appendQaHistory(legacy, {
    state: "fail",
    note: "App closed after launch",
    device: "Huawei Y8p",
    version: "4.0.5",
    updatedAt: "2026-12-20T10:00:00.000Z"
  }, { device: "Huawei Y8p", version: "4.0.4" });
  assert.equal(next.length, 2);
  assert.equal(next[0].state, "pass");
  assert.equal(next[1].state, "fail");
  assert.equal(next[1].version, "4.0.5");
});

test("device QA history is bounded to the latest configured entries", () => {
  const { appendQaHistory } = require("../dashboard-logic.js");
  const existing = {
    history: [
      { state: "pass", updatedAt: "2026-12-18T10:00:00.000Z" },
      { state: "fail", updatedAt: "2026-12-19T10:00:00.000Z" }
    ]
  };
  const result = appendQaHistory(existing, {
    state: "pass",
    updatedAt: "2026-12-20T10:00:00.000Z"
  }, {}, 2);
  assert.equal(result.length, 2);
  assert.equal(result[0].state, "fail");
  assert.equal(result[1].state, "pass");
});


test("dashboard project registry covers the eleven active app repositories without duplicates", () => {
  const { PROJECTS } = require("../scripts/refresh-dashboard-data.cjs");
  const repos = PROJECTS.map(project => project.repo);
  assert.equal(PROJECTS.length, 11);
  assert.equal(new Set(repos).size, 11);
  for (const repo of [
    "HTML-Runner", "HTML-Editor", "Scanner", "File-Manager", "Numora",
    "Weather", "Qandil", "ARAZO", "Huawei-News", "Grand-Conquest", "Swift-Share"
  ]) {
    assert.ok(repos.includes(repo), "Missing dashboard project: " + repo);
  }
  assert.equal(PROJECTS.find(project => project.repo === "ARAZO").platforms, "Android");
  assert.equal(PROJECTS.find(project => project.repo === "Huawei-News").platforms, "Android");
});

test("ARAZO Android CI and Android Release are classified independently on the current main SHA", () => {
  const sha = "arazo-main";
  const androidCi = { name: "Android CI", head_sha: sha, status: "completed", conclusion: "success", created_at: "2026-12-28T19:35:04Z" };
  const release = { name: "Android Release", head_sha: sha, status: "completed", conclusion: "success", event: "workflow_run", created_at: "2026-12-28T19:38:38Z" };
  const staleRelease = { name: "Android Release", head_sha: "older-main", status: "completed", conclusion: "failure", created_at: "2026-12-28T19:00:00Z" };
  const result = classifyWorkflowRuns([staleRelease, release, androidCi], sha);
  assert.equal(result.quality, androidCi);
  assert.equal(result.build, release);
  assert.equal(result.latest, release);
  assert.equal(result.latestAny, release);
});

test("ARAZO snapshot uses the current Android CI, release and stable app version", () => {
  const { buildProjectSnapshot } = require("../dashboard-logic.js");
  const sha = "arazo-main";
  const snapshot = buildProjectSnapshot({
    repo: "ARAZO",
    name: "ARAZO",
    platforms: "Android",
    commit: { sha },
    runs: [
      { name: "Android CI", head_sha: sha, status: "completed", conclusion: "success", created_at: "2026-12-28T19:35:04Z" },
      { name: "Android Release", head_sha: sha, status: "completed", conclusion: "success", created_at: "2026-12-28T19:38:38Z" }
    ],
    releases: [
      { name: "ARAZO 3.0.4", tag_name: "v3.0.4", prerelease: false, draft: false, published_at: "2026-12-27T15:41:40Z", html_url: "https://github.com/Mobinshr/ARAZO/releases/tag/v3.0.4" }
    ]
  });
  assert.equal(snapshot.source, "live");
  assert.equal(snapshot.name, "ARAZO");
  assert.equal(snapshot.platforms, "Android");
  assert.equal(snapshot.version, "3.0.4");
  assert.equal(snapshot.quality, "success");
  assert.equal(snapshot.build, "success");
});
test("Huawei News Android CI and stable publish are classified separately", () => {
  const sha = "huawei-news-main";
  const androidCi = {
    name: "Android CI",
    head_sha: sha,
    status: "completed",
    conclusion: "success",
    created_at: "2026-12-23T18:04:23Z"
  };
  const publish = {
    name: "Build and publish stable APK",
    head_sha: sha,
    status: "completed",
    conclusion: "success",
    created_at: "2026-12-23T18:04:24Z"
  };
  const result = classifyWorkflowRuns([publish, androidCi], sha);
  assert.equal(result.quality, androidCi);
  assert.equal(result.build, publish);
  assert.equal(result.latest, publish);
});
