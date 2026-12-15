const OWNER = "Mobinshr";
const INITIAL_PROJECTS = [
  { repo:"HTML-Runner", name:"HTML Runner", icon:"⌘", version:"—", accent:"#79aaff", quality:"unknown", build:"unknown" },
  { repo:"HTML-Editor", name:"HTML Editor", icon:"✎", version:"—", accent:"#b49aff", quality:"unknown", build:"unknown" },
  { repo:"Scanner", name:"Scanner", icon:"▦", version:"—", accent:"#72d8c0", quality:"unknown", build:"unknown" },
  { repo:"File-Manager", name:"File Manager", icon:"▤", version:"—", accent:"#e4b66b", quality:"unknown", build:"unknown" },
  { repo:"Numora", name:"Numora", icon:"∑", version:"—", accent:"#91a3ff", quality:"unknown", build:"unknown" },
  { repo:"Weather", name:"Qandil Weather", icon:"☁", version:"—", accent:"#6ebbe8", quality:"unknown", build:"unknown" },
  { repo:"Grand-Conquest", name:"Grand Conquest", icon:"♜", version:"—", accent:"#e18c9a", quality:"unknown", build:"unknown" },
  { repo:"Swift-Share", name:"Swift Share", icon:"⇄", version:"—", accent:"#77c8dc", quality:"unknown", build:"unknown", platforms:"Android + Windows" }
];
const LABELS = { success:"موفق", failure:"ناموفق", running:"در حال اجرا", cancelled:"لغوشده", unknown:"نامشخص" };
let projects = INITIAL_PROJECTS.map(p => ({...p, releaseUrl:`https://github.com/${OWNER}/${p.repo}/releases`, repoUrl:`https://github.com/${OWNER}/${p.repo}`, actionsUrl:`https://github.com/${OWNER}/${p.repo}/actions`, qualityUrl:`https://github.com/${OWNER}/${p.repo}/actions`, buildUrl:`https://github.com/${OWNER}/${p.repo}/actions`, releaseDate:null, lastRun:null, runSource:"snapshot", releaseSource:"snapshot", source:"snapshot"}));
let activeFilter = "all";
let isRefreshing = false;

const $ = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const dateText = (value) => {
  if (!value) return "نامشخص";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "نامشخص";
  return new Intl.DateTimeFormat("fa-IR", { dateStyle:"medium", timeStyle:"short" }).format(date);
};
const statusOf = (run) => {
  if (!run) return "unknown";
  if (run.status && run.status !== "completed") return "running";
  if (run.conclusion === "success") return "success";
  if (run.conclusion === "failure" || run.conclusion === "timed_out" || run.conclusion === "startup_failure") return "failure";
  if (run.conclusion === "cancelled" || run.conclusion === "skipped" || run.conclusion === "neutral") return "cancelled";
  return "unknown";
};
const getVersion = (release, fallback) => {
  const source = `${release?.name || ""} ${release?.tag_name || ""}`;
  const match = source.match(/v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?/);
  return match ? match[0].replace(/^v/, "") : fallback;
};
const overallStatus = (p) => {
  if (p.source !== "live") return "unknown";
  if (p.quality === "running" || p.build === "running") return "running";
  if (p.quality === "failure" || p.build === "failure") return "failure";
  if (p.quality === "success" && p.build === "success") return "success";
  return "unknown";
};
const label = (status) => LABELS[status] || LABELS.unknown;

function renderCard(p) {
  const overall = overallStatus(p);
  const overallText = p.source === "snapshot" ? "در انتظار دریافت داده" : p.source === "partial" ? "داده ناقص؛ بررسی لازم است" : overall === "success" ? "همه بررسی‌ها موفق" : overall === "failure" ? "نیازمند بررسی" : overall === "running" ? "فرایند در حال اجرا" : "وضعیت ناقص";
  const repo = escapeHtml(p.repo);
  const version = escapeHtml(p.version);
  const releaseDate = p.releaseDate ? dateText(p.releaseDate) : "اطلاعات انتشار";
  const runDate = p.lastRun ? dateText(p.lastRun) : "هنوز دریافت نشده";
  return `<article class="project-card" style="--card-accent:${escapeHtml(p.accent)};--icon-bg:${escapeHtml(p.accent)}1d">
    <div class="card-top">
      <div class="project-identity">
        <div class="project-icon" aria-hidden="true">${escapeHtml(p.icon)}</div>
        <div>
          <h3 class="project-name">${escapeHtml(p.name)}</h3>
          <div class="project-repo">${repo}</div>
          ${p.platforms ? `<div class="project-repo">${escapeHtml(p.platforms)}</div>` : ""}
        </div>
      </div>
      <span class="version-chip">${p.prerelease ? "BETA · " : "v"}${version}</span>
    </div>
    <div class="health-row">
      <span class="health-label">وضعیت کلی</span>
      <span class="health-value ${overall}"><i class="health-bullet"></i>${overallText}</span>
    </div>
    <div class="check-grid">
      <div class="check-item"><span>کنترل کیفیت</span><strong class="check-status ${p.quality}">${label(p.quality)}</strong></div>
      <div class="check-item"><span>ساخت APK</span><strong class="check-status ${p.build}">${label(p.build)}</strong></div>
    </div>
    <div class="monitoring-row">
      <span>گزارش‌گیری ابری</span>
      <strong class="check-status unknown">غیرفعال؛ گزارش محلی</strong>
    </div>
    ${p.runError || p.releaseError ? `<div class="monitoring-row"><span>وضعیت دریافت</span><strong class="check-status failure">${escapeHtml([p.runError, p.releaseError].filter(Boolean).join(" · "))}</strong></div>` : ""}
    <div class="card-meta"><span>آخرین اجرا: ${runDate}</span><span>انتشار: ${releaseDate}</span></div>
    <nav class="card-links" aria-label="پیوندهای ${escapeHtml(p.name)}">
      <a href="${p.repoUrl}" target="_blank" rel="noreferrer">مخزن ↗</a>
      <a href="${p.qualityUrl}" target="_blank" rel="noreferrer">Actions ↗</a>
      <a class="release-link" href="${p.releaseUrl}" target="_blank" rel="noreferrer">نسخه‌ها ↗</a>
    </nav>
  </article>`;
}

function render() {
  const query = ($("searchInput").value || "").trim().toLocaleLowerCase();
  const filtered = projects.filter(p => {
    const matchesText = `${p.name} ${p.repo} ${p.version}`.toLocaleLowerCase().includes(query);
    const overall = overallStatus(p);
    const matchesFilter = activeFilter === "all" || (activeFilter === "healthy" ? overall === "success" : overall === "failure" || overall === "running" || overall === "unknown");
    return matchesText && matchesFilter;
  });
  $("projectGrid").innerHTML = filtered.map(renderCard).join("");
  $("emptyState").hidden = filtered.length !== 0;
  $("projectCount").textContent = `${new Intl.NumberFormat("fa-IR").format(filtered.length)} پروژه`;
  $("totalProjects").textContent = new Intl.NumberFormat("fa-IR").format(projects.length);
  $("qualityCount").textContent = new Intl.NumberFormat("fa-IR").format(projects.filter(p => p.quality === "success").length);
  $("buildCount").textContent = new Intl.NumberFormat("fa-IR").format(projects.filter(p => p.build === "success").length);
  $("releaseCount").textContent = new Intl.NumberFormat("fa-IR").format(projects.filter(p => !p.prerelease).length);
}

async function fetchJson(url) {
  const response = await fetch(url, { headers:{ "Accept":"application/vnd.github+json" }, cache:"no-store" });
  if (!response.ok) {
    if (response.status === 403 || response.status === 429) throw new Error("محدودیت موقت API گیت‌هاب");
    throw new Error(`GitHub API: ${response.status}`);
  }
  return response.json();
}

async function refreshProject(p) {
  const base = `https://api.github.com/repos/${OWNER}/${p.repo}`;
  const [runsResult, releasesResult] = await Promise.allSettled([
    fetchJson(`${base}/actions/runs?per_page=30&branch=main`),
    fetchJson(`${base}/releases?per_page=10`)
  ]);

  p.runError = null;
  p.releaseError = null;

  if (runsResult.status === "fulfilled") {
    const runs = runsResult.value.workflow_runs || [];
    const sorted = [...runs].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    const workflowName = run => (run.name || "").toLowerCase();
    const isIntegratedPipeline = run => /build.*test.*release|test.*build.*release/.test(workflowName(run));
    const isBuildWorkflow = run => {
      const name = workflowName(run);
      return /(build|release|apk|installer)/.test(name) &&
        !/(forecast|accuracy|preview|restore|deploy|pages|quality gate)/.test(name);
    };
    const quality = sorted.find(run => /quality gate/.test(workflowName(run))) ||
      sorted.find(isIntegratedPipeline);
    const build = sorted.find(isBuildWorkflow) || sorted.find(isIntegratedPipeline);

    p.quality = quality ? statusOf(quality) : "unknown";
    p.build = build ? statusOf(build) : "unknown";
    if (quality) p.qualityUrl = quality.html_url || p.actionsUrl;
    if (build) p.buildUrl = build.html_url || p.actionsUrl;
    p.lastRun = sorted[0]?.updated_at || sorted[0]?.created_at || null;
    p.runSource = "live";
  } else {
    p.runSource = "error";
    p.quality = "unknown";
    p.build = "unknown";
    p.runError = runsResult.reason?.message || "خواندن وضعیت Actions ناموفق بود";
  }

  if (releasesResult.status === "fulfilled") {
    const release = (releasesResult.value || []).find(item => !item.draft && !item.prerelease);
    if (release) {
      p.version = getVersion(release, "—");
      p.prerelease = false;
      p.releaseUrl = release.html_url || p.releaseUrl;
      p.releaseDate = release.published_at || release.created_at || null;
    } else {
      p.version = "—";
      p.releaseDate = null;
      p.releaseError = "انتشار پایدار پیدا نشد";
    }
    p.releaseSource = "live";
  } else {
    p.releaseSource = "error";
    p.releaseError = releasesResult.reason?.message || "خواندن نسخهٔ منتشرشده ناموفق بود";
  }

  p.source = p.runSource === "live" && p.releaseSource === "live" && !p.releaseError
    ? "live"
    : (p.runSource === "live" || p.releaseSource === "live" ? "partial" : "snapshot");
  return p;
}

async function refreshAll() {
  if (isRefreshing) return;
  isRefreshing = true;
  $("refreshButton").disabled = true;
  $("refreshButton").querySelector(".refresh-symbol").classList.add("spinning");
  $("connectionText").textContent = "در حال دریافت داده‌ها از GitHub...";
  const results = await Promise.allSettled(projects.map(refreshProject));
  const ok = results.filter(r => r.status === "fulfilled" && r.value.source === "live").length;
  const failed = results.length - ok;
  render();
  const now = new Date();
  $("lastUpdated").textContent = `آخرین بررسی: ${dateText(now.toISOString())}`;
  const total = projects.length;
  $("connectionText").textContent = failed === 0
    ? `اطلاعات هر ${new Intl.NumberFormat("fa-IR").format(total)} مخزن دریافت شد`
    : `اطلاعات ${new Intl.NumberFormat("fa-IR").format(ok)} از ${new Intl.NumberFormat("fa-IR").format(total)} مخزن دریافت شد؛ برخی درخواست‌ها ناموفق بودند`;
  $("connectionText").previousElementSibling?.classList.toggle("warning-dot", failed > 0);
  $("refreshButton").disabled = false;
  $("refreshButton").querySelector(".refresh-symbol").classList.remove("spinning");
  isRefreshing = false;
}

$("refreshButton").addEventListener("click", refreshAll);
$("searchInput").addEventListener("input", render);
document.querySelectorAll(".filter-tab").forEach(button => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-tab").forEach(tab => tab.classList.toggle("active", tab === button));
  render();
}));
$("themeToggle").addEventListener("click", () => {
  const next = document.body.dataset.theme === "light" ? "dark" : "light";
  document.body.dataset.theme = next;
  try { localStorage.setItem("mobinshr-dashboard-theme", next); } catch {}
});
try {
  const savedTheme = localStorage.getItem("mobinshr-dashboard-theme");
  if (savedTheme === "light") document.body.dataset.theme = "light";
} catch {}
render();
refreshAll();