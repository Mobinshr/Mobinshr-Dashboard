const OWNER = "Mobinshr";
const INITIAL_PROJECTS = [
  { repo:"HTML-Runner", name:"HTML Runner", icon:"⌘", version:"—", accent:"#79aaff", quality:"unknown", build:"unknown" },
  { repo:"HTML-Editor", name:"HTML Editor", icon:"✎", version:"—", accent:"#b49aff", quality:"unknown", build:"unknown" },
  { repo:"Scanner", name:"Scanner", icon:"▦", version:"—", accent:"#72d8c0", quality:"unknown", build:"unknown" },
  { repo:"File-Manager", name:"File Manager", icon:"▤", version:"—", accent:"#e4b66b", quality:"unknown", build:"unknown" },
  { repo:"Numora", name:"Numora", icon:"∑", version:"—", accent:"#91a3ff", quality:"unknown", build:"unknown" },
  { repo:"Weather", name:"قندیل", icon:"☁", version:"—", accent:"#6ebbe8", quality:"unknown", build:"unknown", platforms:"Android", buildLabel:"ساخت APK اندروید" },
  { repo:"Qandil", name:"قندیل", icon:"▧", version:"—", accent:"#a49af2", quality:"unknown", build:"unknown", platforms:"Windows", buildLabel:"ساخت و نصب ویندوز" },
  { repo:"Grand-Conquest", name:"Grand Conquest", icon:"♜", version:"—", accent:"#e18c9a", quality:"unknown", build:"unknown" },
  { repo:"Swift-Share", name:"Swift Share", icon:"⇄", version:"—", accent:"#77c8dc", quality:"unknown", build:"unknown", platforms:"Android + Windows", buildLabel:"ساخت اندروید و ویندوز" }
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
      <div class="check-item"><span>${escapeHtml(p.buildLabel || "ساخت APK")}</span><strong class="check-status ${p.build}">${label(p.build)}</strong></div>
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

async function refreshAll() {
  if (isRefreshing) return;
  isRefreshing = true;
  $("refreshButton").disabled = true;
  $("refreshButton").querySelector(".refresh-symbol").classList.add("spinning");
  $("connectionText").textContent = "در حال دریافت snapshot تأییدشده از GitHub Actions...";

  try {
    const response = await fetch(`./status.json?refresh=${Date.now()}`, {
      headers: { "Accept": "application/json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`فایل وضعیت در دسترس نیست: HTTP ${response.status}`);

    const snapshot = await response.json();
    if (snapshot?.schema_version !== 1 || !Array.isArray(snapshot.projects)) {
      throw new Error("ساختار فایل وضعیت معتبر نیست");
    }

    const byRepo = new Map(snapshot.projects.map(item => [item.repo, item]));
    projects = projects.map(original => {
      const live = byRepo.get(original.repo);
      if (!live) {
        return {
          ...original,
          source: "partial",
          runSource: "error",
          releaseSource: "error",
          runError: "مخزن در snapshot پیدا نشد",
          releaseError: "دادهٔ انتشار پیدا نشد"
        };
      }
      return {
        ...original,
        ...live,
        source: live.source || "partial",
        runSource: live.runSource || "partial",
        releaseSource: live.releaseSource || "partial"
      };
    });

    render();
    const available = projects.filter(p => p.source === "live").length;
    const total = projects.length;
    const generatedAt = snapshot.generated_at || null;
    $("lastUpdated").textContent = generatedAt
      ? `زمان تهیه داده‌ها: ${dateText(generatedAt)}`
      : "زمان تهیه داده‌ها نامشخص";
    $("connectionText").textContent = available === total
      ? `وضعیت هر ${new Intl.NumberFormat("fa-IR").format(total)} مخزن از snapshot تأییدشده دریافت شد`
      : `دادهٔ کامل ${new Intl.NumberFormat("fa-IR").format(available)} از ${new Intl.NumberFormat("fa-IR").format(total)} مخزن موجود است؛ موارد ناقص نیازمند بررسی‌اند`;
    $("connectionText").previousElementSibling?.classList.toggle("warning-dot", available !== total);
  } catch (error) {
    render();
    $("connectionText").textContent = `دریافت snapshot ناموفق بود: ${error?.message || "خطای ناشناخته"}`;
    $("connectionText").previousElementSibling?.classList.add("warning-dot");
  } finally {
    $("refreshButton").disabled = false;
    $("refreshButton").querySelector(".refresh-symbol").classList.remove("spinning");
    isRefreshing = false;
  }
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