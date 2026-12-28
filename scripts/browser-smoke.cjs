"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const projects = [
  ["HTML-Runner", "HTML Runner", null, "1.3.2"],
  ["HTML-Editor", "HTML Editor", null, "2.0.5"],
  ["Scanner", "Scanner", null, "1.1.2"],
  ["File-Manager", "File Manager", null, "1.1.3"],
  ["Numora", "Numora", null, "1.1.1"],
  ["Weather", "قندیل", "Android", "4.1.0"],
  ["Qandil", "قندیل", "Windows", "2.0.2"],
  ["ARAZO", "ARAZO", "Android", "3.0.4"],
  ["Huawei-News", "Huawei News", "Android", "0.8.0"],
  ["Grand-Conquest", "Grand Conquest", null, "1.1.4"],
  ["Swift-Share", "Swift Share", "Android + Windows", "4.2.5"]
];

const snapshot = {
  schema_version: 2,
  generated_at: "2026-12-20T18:00:00.000Z",
  owner: "Mobinshr",
  projects: projects.map(([repo, name, platforms, version], index) => ({
    repo,
    name,
    platforms,
    currentSha: "test-sha-" + index,
    currentCommitMessage: "Browser smoke test fixture",
    currentCommitDate: "2026-12-20T23:30:00.000Z",
    currentCommitAuthor: "test",
    version,
    quality: "success",
    build: "success",
    releaseDate: "2026-12-20T12:00:00.000Z",
    releaseUrl: "https://github.com/Mobinshr/" + repo + "/releases/tag/v" + version,
    releaseTag: "v" + version,
    releaseAssets: [{
      name: "sample.apk",
      size: 1048576,
      downloads: 7,
      contentType: "application/vnd.android.package-archive",
      downloadUrl: "https://github.com/Mobinshr/" + repo + "/releases/download/v" + version + "/sample.apk"
    }],
    releases: [{
      name: name + " " + version,
      tag: "v" + version,
      version,
      date: "2026-12-20T12:00:00.000Z",
      url: "https://github.com/Mobinshr/" + repo + "/releases/tag/v" + version,
      body: "Browser smoke test changelog",
      prerelease: false,
      draft: false,
      assets: [{
        name: "sample.apk",
        size: 1048576,
        downloads: 7,
        contentType: "application/vnd.android.package-archive",
        downloadUrl: "https://github.com/Mobinshr/" + repo + "/releases/download/v" + version + "/sample.apk"
      }]
    }],
    runHistory: [{
      id: index + 1,
      name: "Build and verify test project",
      status: "completed",
      conclusion: "success",
      state: "success",
      date: "2026-12-20T23:30:00.000Z",
      updatedAt: "2026-12-20T23:35:00.000Z",
      url: "https://github.com/Mobinshr/Mobinshr-Dashboard/actions",
      sha: "test-sha-" + index,
      event: "push",
      number: index + 1
    }],
    commitHistory: [{
      sha: "test-commit-" + index,
      shortSha: "test-" + index,
      message: "Browser smoke test fixture",
      author: "test",
      date: "2026-12-20T23:30:00.000Z",
      url: "https://github.com/Mobinshr/Mobinshr-Dashboard/commit/main"
    }],
    issues: [],
    openIssuesCount: 0,
    lastRun: "2026-12-20T23:35:00.000Z",
    qualityUrl: "https://github.com/Mobinshr/" + repo + "/actions",
    buildUrl: "https://github.com/Mobinshr/" + repo + "/actions",
    actionsUrl: "https://github.com/Mobinshr/" + repo + "/actions",
    repoUrl: "https://github.com/Mobinshr/" + repo,
    source: "live",
    runSource: "live",
    releaseSource: "live",
    runError: null,
    releaseError: null
  }))
};

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".js") || filePath.endsWith(".cjs")) return "text/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".svg")) return "image/svg+xml";
  return "application/octet-stream";
}

async function main() {
  const server = http.createServer((request, response) => {
    console.log("HTTP GET " + request.url);
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
      if (pathname === "/status.json") {
        response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        response.end(JSON.stringify(snapshot));
        return;
      }
      const relative = pathname === "/" ? "index.html" : (pathname.startsWith("/") ? pathname.slice(1) : pathname);
      const filePath = path.resolve(ROOT, relative);
      if (!filePath.startsWith(ROOT + path.sep)) {
        response.writeHead(403).end("Forbidden");
        return;
      }
      fs.readFile(filePath, (error, contents) => {
        if (error) {
          response.writeHead(404).end("Not found");
          return;
        }
        response.writeHead(200, { "Content-Type": contentType(filePath), "Cache-Control": "no-store" });
        response.end(contents);
      });
    } catch {
      response.writeHead(400).end("Bad request");
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  const baseUrl = "http://127.0.0.1:" + address.port;
  let browser;

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      timezoneId: "Europe/Zurich",
      locale: "fa-IR"
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", error => {
      pageErrors.push(error.message);
      console.log("PAGE ERROR: " + error.message);
    });
    page.on("console", message => console.log("BROWSER " + message.type() + ": " + message.text()));
    page.on("requestfailed", request => console.log("REQUEST FAILED " + request.url() + ": " + (request.failure()?.errorText || "unknown")));
    page.on("response", response => {
      if (response.status() >= 400) console.log("HTTP " + response.status() + " " + response.url());
    });
    await context.route("https://fonts.googleapis.com/**", route => route.fulfill({
      status: 200,
      contentType: "text/css",
      body: ""
    }));
    await context.route("https://fonts.gstatic.com/**", route => route.abort());
    const mainResponse = await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    if (!mainResponse || !mainResponse.ok()) throw new Error("Dashboard HTML did not load successfully.");
    try {
      await page.locator("#projectGrid .project-card").first().waitFor({ timeout: 15000 });
    } catch (error) {
      const diagnostic = await page.evaluate(() => ({
        readyState: document.readyState,
        dashboardLogic: typeof window.DashboardLogic,
        connection: document.querySelector("#connectionText")?.textContent || "missing",
        projectCards: document.querySelectorAll("#projectGrid .project-card").length,
        scripts: Array.from(document.scripts).map(script => script.src),
        pageErrors: window.__dashboardTestErrors || [],
        dashboardLogicMethods: Object.keys(window.DashboardLogic || {}),
        refreshFunction: typeof window.refreshAll,
        renderFunction: typeof window.renderAll
      }));
      console.error("DASHBOARD DIAGNOSTIC " + JSON.stringify(diagnostic));
      throw error;
    }
    assert.equal(await page.locator("#projectGrid .project-card").count(), 11, "all eleven projects should render");
    assert.equal(await page.locator("#projectGrid .project-name").filter({ hasText: "قندیل" }).count(), 2, "Android and Windows Qandil should both be listed");
    assert.equal(await page.locator("#projectGrid .project-name").filter({ hasText: "ARAZO" }).count(), 1, "ARAZO should be listed");
    assert.equal(await page.locator("#qaProjectSelect option[value='ARAZO']").count(), 1, "ARAZO should have an Android device-test selector");
    await page.locator("#qaProjectSelect").selectOption("ARAZO");
    assert.equal(await page.locator("#qaList").getByText("نصب ARAZO 3.0.4 و اجرای اولیه روی Android 10/API 29").count(), 1, "ARAZO should expose its Android browser QA checklist");
    await page.locator("#qaProjectSelect").selectOption("Weather");
    assert.equal(await page.locator("#projectGrid .project-name").filter({ hasText: "Huawei News" }).count(), 1, "Huawei News should be listed");
    assert.equal(await page.locator("#qaProjectSelect option[value='Huawei-News']").count(), 1, "Huawei News should have a device-test selector");
    assert.equal(await page.locator(".release-card").count(), 11, "release cards should render for all fixture projects");
    assert.ok((await page.locator("#connectionText").textContent()).includes("۱۱ از ۱۱"), "snapshot status should report all projects using Persian digits");

    const refreshWorkflow = page.locator(".refresh-workflow-link");
    assert.ok((await refreshWorkflow.getAttribute("href")).endsWith("/actions/workflows/deploy.yml"), "manual run link should open the deploy workflow");
    assert.equal(await page.locator("#refreshButton").count(), 1, "snapshot reload control should remain available");

    await page.locator('[data-open-project="Weather"]').click();
    await page.locator('[data-detail-tab="releases"]').click();
    assert.equal(await page.locator("#detailContent .download-link").count(), 1, "project release detail should expose its download asset");
    await page.locator("#closeDetailButton").click();

    await page.locator("#searchInput").fill("قندیل");
    assert.equal(await page.locator("#projectGrid .project-card").count(), 2, "search should retain both Qandil platform entries");
    await page.locator("#searchInput").fill("");
    await page.locator('[data-filter="healthy"]').click();
    assert.equal(await page.locator("#projectGrid .project-card").count(), 11, "healthy filter should include all successful projects");
    await page.locator('[data-filter="all"]').click();

    const localDates = await page.evaluate(() => ({
      key: window.DashboardLogic.localDateKey("2026-12-20T23:30:00.000Z"),
      days: window.DashboardLogic.buildChartDays(3, new Date(2026, 11, 21, 0, 15, 0))
    }));
    assert.equal(localDates.key, "2026-12-21", "Zurich local date should not be shifted to the previous UTC date");
    assert.deepEqual(localDates.days, ["2026-12-19", "2026-12-20", "2026-12-21"], "chart day labels should use local calendar dates");

    await page.locator("#qaProjectSelect").selectOption("Weather");
    await page.locator("#qaDeviceInput").fill("Huawei Y8p · Android 10");
    await page.locator("#qaDeviceInput").press("Tab");
    await page.locator("#qaVersionInput").fill("4.1.0");
    await page.locator("#qaVersionInput").press("Tab");
    await page.locator("#qaList [data-qa-state]").first().selectOption("pass");
    await page.locator("#qaList [data-qa-state]").first().selectOption("fail");
    assert.equal(await page.locator("#qaList .qa-history-item").count(), 2, "QA history should preserve both test attempts");
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("mobinshr-dashboard-qa-v1")));
    const history = stored.Weather.tests.install.history;
    assert.equal(history.length, 2, "both test attempts should persist locally");
    assert.equal(history[0].state, "pass");
    assert.equal(history[1].state, "fail");
    assert.equal(history[0].device, "Huawei Y8p · Android 10");
    assert.equal(history[0].version, "4.1.0");

    const downloadPromise = page.waitForEvent("download");
    await page.locator("#exportQaButton").click();
    const download = await downloadPromise;
    assert.ok(download.suggestedFilename().startsWith("mobinshr-device-tests-") && download.suggestedFilename().endsWith(".json"), "QA history should be exportable as JSON");

    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      timezoneId: "Europe/Zurich",
      locale: "fa-IR"
    });
    const mobile = await mobileContext.newPage();
    await mobileContext.route("https://fonts.googleapis.com/**", route => route.fulfill({
      status: 200,
      contentType: "text/css",
      body: ""
    }));
    await mobileContext.route("https://fonts.gstatic.com/**", route => route.abort());
    await mobile.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await mobile.locator("#projectGrid .project-card").first().waitFor();
    const shellWidth = await mobile.locator(".shell").evaluate(element => element.getBoundingClientRect().width);
    assert.ok(shellWidth <= 390, "dashboard shell should fit a 390px mobile viewport");
    assert.equal(await mobile.locator("#projectGrid .project-card").count(), 11, "mobile viewport should render all project cards");
    await mobileContext.close();

    assert.deepEqual(pageErrors, [], "browser should not emit uncaught page errors: " + pageErrors.join("; "));
    console.log("Browser smoke passed: projects, releases, details, filters, local-date analytics, QA history, JSON export, and mobile layout.");
    await context.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
