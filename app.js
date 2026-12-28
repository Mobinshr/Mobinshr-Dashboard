"use strict";

const OWNER = "Mobinshr";
const INITIAL_PROJECTS = [
  { repo:"HTML-Runner", name:"HTML Runner", icon:"⌘", accent:"#79aaff" },
  { repo:"HTML-Editor", name:"HTML Editor", icon:"✎", accent:"#b49aff" },
  { repo:"Scanner", name:"Scanner", icon:"▦", accent:"#72d8c0" },
  { repo:"File-Manager", name:"File Manager", icon:"▤", accent:"#e4b66b" },
  { repo:"Numora", name:"Numora", icon:"∑", accent:"#91a3ff" },
  { repo:"Weather", name:"قندیل", icon:"☁", accent:"#6ebbe8", platforms:"Android", buildLabel:"ساخت APK اندروید" },
  { repo:"Qandil", name:"قندیل", icon:"▧", accent:"#a49af2", platforms:"Windows", buildLabel:"ساخت و نصب ویندوز" },
  { repo:"ARAZO", name:"ARAZO", icon:"◎", accent:"#82a9e8", platforms:"Android", buildLabel:"ساخت APK اندروید" },
  { repo:"Huawei-News", name:"Huawei News", icon:"✦", accent:"#df7785", platforms:"Android", buildLabel:"ساخت APK اندروید" },
  { repo:"Grand-Conquest", name:"Grand Conquest", icon:"♜", accent:"#e18c9a" },
  { repo:"Swift-Share", name:"Swift Share", icon:"⇄", accent:"#77c8dc", platforms:"Android + Windows", buildLabel:"ساخت اندروید و ویندوز" }
];

const QA_CASES = {
  "Weather": [
    ["install","نصب تازه و اجرای اولیه بدون کرش"],["cities","جست‌وجوی شهرها و انتخاب موقعیت GPS"],["forecast","بررسی پیش‌بینی ساعتی و هفت‌روزه"],["alerts","مجوز و اعلان هشدار بارش"],["offline","نمایش آخرین داده پس از قطع اینترنت"],["update","به‌روزرسانی داخلی و حفظ امضای APK"]
  ],
  "Qandil": [
    ["install","نصب Windows Setup و اجرای برنامه"],["window","واکنش‌گرایی در اندازه‌های مختلف پنجره"],["weather","بارگذاری هوا، کیفیت هوا و منبع داده"],["rain","نمایش مقدار و زمان بارش"],["search","تغییر شهر و جلوگیری از نمایش پاسخ قدیمی"],["update","ارتقا از نسخهٔ قبلی و نشانگر به‌روزرسانی"]
  ],
  "ARAZO": [
    ["install","نصب ARAZO 3.0.4 و اجرای اولیه روی Android 10/API 29"],
    ["browse","بازکردن نشانی HTTPS و جست‌وجو از نوار نشانی"],
    ["navigation","آزمایش بازگشت، جلو، تازه‌سازی و نوار پیشرفت صفحه"],
    ["tabs","ایجاد، جابه‌جایی و بستن چند زبانه"],
    ["bookmarks","افزودن، بازکردن و حذف نشانک‌ها"],
    ["history-downloads","بازکردن تاریخچه و بررسی مدیریت دانلودها"],
    ["menu","بررسی منوی چهار‌نقطه‌ای و اجرای گزینه‌های اصلی"],
    ["privacy-theme","آزمایش حالت خصوصی، حالت شب و نمایش دسکتاپ"],
    ["settings","تغییر تنظیمات مرورگر و بررسی ماندگاری پس از راه‌اندازی دوباره"],
    ["update","بررسی به‌روزرسانی داخلی و حفظ امضای Mobin Apps"]
  ],
  "Huawei-News": [
    ["install","نصب تازه و اجرای برنامه روی Android 10 به بالا"],["feed","دریافت خبرها از پیش‌نمایش عمومی کانال و حذف موارد تکراری"],["offline","بازکردن خبرهای ذخیره‌شده پس از قطع اینترنت"],["sync","تازه‌سازی دستی و همگام‌سازی پس‌زمینه با فاصلهٔ انتخاب‌شده"],["language","تشخیص زبان و جلوگیری از ترجمهٔ خبر غیرانگلیسی به‌عنوان انگلیسی"],["model","دانلود، استفاده و حذف مدل ترجمهٔ فارسی با Wi-Fi"],["huawei","آزمایش دانلود و اجرای مدل ترجمه روی Huawei بدون Google Play Services"],["backup","خروجی و بازیابی JSON شامل خبرها، علاقه‌مندی‌ها و تنظیمات"],["update","به‌روزرسانی داخلی و حفظ امضای نسخه"]
  ],
  "Swift-Share": [
    ["pair","اتصال Android و Windows از طریق هات‌اسپات"],["chat-a","ارسال پیام Android به Windows"],["chat-b","ارسال پاسخ Windows به Android"],["file-a","ارسال فایل از Android به Windows"],["file-b","ارسال فایل از Windows به Android"],["cards","نمایش و بازکردن کارت فایل در گفتگو"],["reconnect","قطع Wi-Fi و اتصال مجدد"],["session","تأیید رفتار تاریخچهٔ گفتگوی نشست"]
  ],
  "HTML-Runner": [
    ["html","بازکردن یک فایل HTML مستقل"],["saf","انتخاب پوشهٔ پروژه از طریق SAF"],["assets","بارگذاری CSS، تصویر و منابع محلی"],["javascript","اجرای JavaScript و DOM Storage"],["vite","بازکردن خروجی React/Vite از پوشهٔ dist"]
  ],
  "HTML-Editor": [
    ["saf","بازکردن و ذخیرهٔ فایل از طریق SAF"],["typing","تایپ طولانی و صفحه‌کلید فارسی/انگلیسی"],["syntax","هایلایت Syntax و تکمیل کد"],["preview","پیش‌نمایش HTML و بازگشت به ویرایشگر"],["large","بازکردن فایل حجیم و بررسی روانی"]
  ],
  "Scanner": [
    ["permission","رفتار مجوز دوربین"],["qr","اسکن QR و بارکد در نور مناسب و کم"],["focus","فوکوس و چراغ‌قوه"],["gallery","اسکن تصویر از گالری"],["history","تاریخچه، کپی و اشتراک‌گذاری"]
  ],
  "File-Manager": [
    ["saf","انتخاب پوشه و حفظ مجوز SAF"],["files","کپی، انتقال، تغییر نام و حذف"],["hidden","فایل‌های مخفی و علاقه‌مندی‌ها"],["zip","ساخت و استخراج ZIP"],["large","فایل حجیم و لغو عملیات"]
  ],
  "Numora": [
    ["order","تقدم عملیات و پرانتز"],["numbers","اعداد منفی و اعشاری"],["percent","درصد و تغییر علامت"],["history","تاریخچهٔ محاسبات"],["clipboard","کپی نتیجه و تقسیم بر صفر"]
  ],
  "Grand-Conquest": [
    ["launch","نصب و اجرای اولیه در حالت افقی"],["map","بارگذاری نقشه و انتخاب کشور"],["touch","زوم و جابه‌جایی نقشه با لمس"],["game","حرکت یگان و اجرای سناریو"],["save","ذخیره و بارگذاری بازی"],["performance","FPS، دما و حافظه در اجرای طولانی"]
  ]
};

const LABELS = { success:"موفق", failure:"ناموفق", running:"در حال اجرا", cancelled:"لغوشده", unknown:"نامشخص" };
const QA_STATE_LABELS = { pending:"در انتظار", pass:"قبول", fail:"رد", blocked:"مسدود" };
let projects = INITIAL_PROJECTS.map(p => ({
  ...p, version:"—", quality:"unknown", build:"unknown",
  releaseUrl:`https://github.com/${OWNER}/${p.repo}/releases`,
  repoUrl:`https://github.com/${OWNER}/${p.repo}`,
  actionsUrl:`https://github.com/${OWNER}/${p.repo}/actions`,
  releases:[], runHistory:[], commitHistory:[], issues:[], openIssuesCount:0,
  source:"snapshot", runSource:"snapshot", releaseSource:"snapshot"
}));
let snapshotGeneratedAt = null;
let activeFilter = "all";
let isRefreshing = false;
let activeProject = null;
let activeDetailTab = "overview";
let qaStore = loadQaStore();

const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[ch]));
const dateText = value => {
  if (!value) return "نامشخص";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "نامشخص";
  return new Intl.DateTimeFormat("fa-IR", { dateStyle:"medium", timeStyle:"short" }).format(date);
};
const shortDate = value => {
  if (!value) return "—";
  const date = window.DashboardLogic.parseLocalDate(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("fa-IR", { month:"short", day:"numeric" }).format(date);
};
const relativeAge = value => {
  if (!value) return "نامشخص";
  const hours = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 3600000));
  if (hours < 1) return "کمتر از یک ساعت";
  if (hours < 24) return `${hours} ساعت پیش`;
  const days = Math.floor(hours / 24);
  return `${days} روز پیش`;
};
const statusLabel = status => LABELS[status] || LABELS.unknown;
const numberFa = value => new Intl.NumberFormat("fa-IR").format(Number(value || 0));
const formatBytes = value => {
  const bytes = Number(value || 0);
  if (!bytes) return "—";
  const units = ["B","KB","MB","GB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 1 ? 1 : 0)} ${units[i]}`;
};
const overallStatus = p => {
  if (p.source !== "live") return "unknown";
  if (p.quality === "running" || p.build === "running") return "running";
  if (p.quality === "failure" || p.build === "failure") return "failure";
  if (p.quality === "success" && p.build === "success") return "success";
  return "unknown";
};
const overallText = p => {
  const status = overallStatus(p);
  if (p.source === "partial") return "دادهٔ ناقص";
  if (status === "success") return "همه بررسی‌ها موفق";
  if (status === "failure") return "نیازمند بررسی";
  if (status === "running") return "فرایند در حال اجرا";
  return "وضعیت نامشخص";
};
function loadQaStore() {
  try {
    const value = JSON.parse(localStorage.getItem("mobinshr-dashboard-qa-v1") || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
function saveQaStore() {
  try { localStorage.setItem("mobinshr-dashboard-qa-v1", JSON.stringify(qaStore)); }
  catch { setConnectionMessage("فضای ذخیره‌سازی مرورگر در دسترس نیست؛ از خروجی JSON برای پشتیبان‌گیری استفاده کن.", true); }
}
function qaProjectData(repo) {
  if (!qaStore[repo] || typeof qaStore[repo] !== "object") qaStore[repo] = { device:"", version:"", tests:{} };
  if (!qaStore[repo].tests) qaStore[repo].tests = {};
  return qaStore[repo];
}
function qaState(repo, testId) {
  const state = qaProjectData(repo).tests[testId]?.state;
  return ["pending","pass","fail","blocked"].includes(state) ? state : "pending";
}
function testCounts(repo) {
  const tests = QA_CASES[repo] || [];
  const passed = tests.filter(([id]) => qaState(repo,id) === "pass").length;
  const failed = tests.filter(([id]) => qaState(repo,id) === "fail").length;
  const blocked = tests.filter(([id]) => qaState(repo,id) === "blocked").length;
  return { total:tests.length, passed, failed, blocked, completed:passed+failed+blocked };
}
function renderQaList(repo, targetId) {
  const target = $(targetId);
  if (!target) return;
  const meta = qaProjectData(repo);
  target.innerHTML = (QA_CASES[repo] || []).map(([id,title]) => {
    const record = meta.tests[id] || {};
    const state = ["pending","pass","fail","blocked"].includes(record.state) ? record.state : "pending";
    const history = window.DashboardLogic.qaHistoryEntries(record, { device:meta.device, version:meta.version });
    const historyHtml = history.length ? `<details class="qa-history">
      <summary>تاریخچهٔ آزمون · ${numberFa(history.length)} نوبت</summary>
      <div class="qa-history-list">${history.slice().reverse().map(item => `<article class="qa-history-item">
        <strong class="qa-history-state ${escapeHtml(item.state || "pending")}">${escapeHtml(QA_STATE_LABELS[item.state] || "نامشخص")}</strong>
        <small>${escapeHtml(item.device || "دستگاه ثبت نشده")} · نسخهٔ ${escapeHtml(item.version || "نامشخص")} · ${dateText(item.updatedAt)}</small>
        ${item.note ? `<p>${escapeHtml(item.note)}</p>` : ""}
        ${item.legacy ? '<small>وضعیت ثبت‌شده از نسخهٔ قبلی داشبورد</small>' : ""}
      </article>`).join("")}</div>
    </details>` : "";
    return `<div class="qa-entry"><div class="qa-row">
      <div class="qa-case"><strong>${escapeHtml(title)}</strong><small>${record.updatedAt ? `آخرین ثبت: ${dateText(record.updatedAt)}` : "هنوز ثبت نشده"}</small>
        <input type="text" data-qa-note data-repo="${escapeHtml(repo)}" data-test="${escapeHtml(id)}" value="${escapeHtml(record.note || "")}" placeholder="یادداشت یا جزئیات خطا (اختیاری)">
      </div>
      <select class="qa-state ${state}" data-qa-state data-repo="${escapeHtml(repo)}" data-test="${escapeHtml(id)}" aria-label="وضعیت آزمون ${escapeHtml(title)}">
        <option value="pending" ${state==="pending"?"selected":""}>در انتظار</option>
        <option value="pass" ${state==="pass"?"selected":""}>قبول</option>
        <option value="fail" ${state==="fail"?"selected":""}>رد</option>
        <option value="blocked" ${state==="blocked"?"selected":""}>مسدود</option>
      </select>
    </div>${historyHtml}</div>`;
  }).join("") || '<p class="muted">برای این پروژه آزمونی تعریف نشده است.</p>';
}
function updateQaProgress(repo) {
  const counts = testCounts(repo);
  const percent = counts.total ? Math.round(counts.passed / counts.total * 100) : 0;
  if ($("qaProgressText")) $("qaProgressText").textContent = `${numberFa(counts.passed)} از ${numberFa(counts.total)} آزمون موفق`;
  if ($("qaProgressPercent")) $("qaProgressPercent").textContent = `${numberFa(percent)}٪`;
  if ($("qaProgressBar")) $("qaProgressBar").style.width = `${percent}%`;
  const all = Object.keys(QA_CASES).reduce((acc, key) => {
    const c = testCounts(key); acc.total += c.total; acc.completed += c.completed; acc.passed += c.passed; return acc;
  }, {total:0,completed:0,passed:0});
  if ($("qaOverall")) $("qaOverall").textContent = `${numberFa(all.completed)} از ${numberFa(all.total)} آزمون ثبت‌شده`;
}
function renderQaPanel() {
  const repo = $("qaProjectSelect")?.value || "Weather";
  const meta = qaProjectData(repo);
  $("qaDeviceInput").value = meta.device || "";
  $("qaVersionInput").value = meta.version || "";
  renderQaList(repo,"qaList");
  updateQaProgress(repo);
}
function renderQaHtmlForDetail(repo) {
  const counts = testCounts(repo);
  return `<div class="detail-callout"><strong>${numberFa(counts.passed)} از ${numberFa(counts.total)} آزمون موفق</strong><p>وضعیت آزمون‌ها در قسمت «آزمون دستگاه‌ها» قابل ویرایش است. نتایج در مرورگر فعلی ذخیره می‌شوند.</p><button class="primary-button" type="button" data-go-qa="${escapeHtml(repo)}">رفتن به بخش آزمون دستگاه</button></div>`;
}
function renderProjectCard(p) {
  const overall = overallStatus(p);
  const counts = testCounts(p.repo);
  return `<article class="project-card" style="--card-accent:${escapeHtml(p.accent)};--icon-bg:${escapeHtml(p.accent)}1d">
    <div class="card-top">
      <div class="project-identity"><div class="project-icon" aria-hidden="true">${escapeHtml(p.icon)}</div><div>
        <h3 class="project-name">${escapeHtml(p.name)}</h3><div class="project-repo">${escapeHtml(p.repo)}</div>
        ${p.platforms ? `<div class="project-repo">${escapeHtml(p.platforms)}</div>` : ""}
      </div></div>
      <span class="version-chip">${p.version && p.version!=="—" ? "v"+escapeHtml(p.version) : "بدون Release"}</span>
    </div>
    <div class="health-row"><span class="health-label">وضعیت کلی</span><span class="health-value ${overall}"><i class="health-bullet"></i>${overallText(p)}</span></div>
    <div class="check-grid">
      <div class="check-item"><span>کنترل کیفیت</span><strong class="check-status ${p.quality}">${statusLabel(p.quality)}</strong></div>
      <div class="check-item"><span>${escapeHtml(p.buildLabel || "Build")}</span><strong class="check-status ${p.build}">${statusLabel(p.build)}</strong></div>
    </div>
    <div class="card-meta"><span>Commit: ${escapeHtml(String(p.currentSha || "—").slice(0,7))}</span><span>آزمون واقعی: ${numberFa(counts.passed)}/${numberFa(counts.total)}</span></div>
    <div class="card-links"><a href="${p.repoUrl}" target="_blank" rel="noreferrer">مخزن ↗</a><a href="${p.actionsUrl}" target="_blank" rel="noreferrer">Actions ↗</a><a href="${p.releaseUrl}" target="_blank" rel="noreferrer">نسخه‌ها ↗</a><button type="button" data-open-project="${escapeHtml(p.repo)}">جزئیات پروژه ←</button></div>
  </article>`;
}
function renderProjects() {
  const query = ($("searchInput").value || "").trim().toLocaleLowerCase();
  const filtered = projects.filter(p => {
    const matchesText = `${p.name} ${p.repo} ${p.version} ${p.platforms || ""}`.toLocaleLowerCase().includes(query);
    const overall = overallStatus(p);
    const matchesFilter = activeFilter === "all" ||
      (activeFilter === "healthy" ? overall === "success" :
       overall === "failure" || overall === "running" || overall === "unknown");
    return matchesText && matchesFilter;
  });
  $("projectGrid").innerHTML = filtered.map(renderProjectCard).join("");
  $("emptyState").hidden = filtered.length !== 0;
  $("projectCount").textContent = `${numberFa(filtered.length)} پروژه`;
  $("heroProjectCount").textContent = numberFa(projects.length);
  $("totalProjects").textContent = numberFa(projects.length);
  $("qualityCount").textContent = numberFa(projects.filter(p => p.quality === "success").length);
  $("buildCount").textContent = numberFa(projects.filter(p => p.build === "success").length);
  $("releaseCount").textContent = numberFa(projects.reduce((sum,p)=>sum+(p.releases||[]).filter(r=>!r.prerelease).length,0));
}
function renderMonitoring() {
  const allRuns = projects.flatMap(p => p.runHistory || []);
  const failures = allRuns.filter(run => run.state === "failure").length;
  const issueCount = projects.reduce((sum,p)=>sum+(p.openIssuesCount || (p.issues||[]).length),0);
  const commitCount = projects.reduce((sum,p)=>sum+(p.commitHistory||[]).length,0);
  const healthy = projects.filter(p=>overallStatus(p)==="success").length;
  const updated = snapshotGeneratedAt ? dateText(snapshotGeneratedAt) : "نامشخص";
  const ageHours = snapshotGeneratedAt ? (Date.now()-new Date(snapshotGeneratedAt).getTime())/3600000 : Infinity;
  $("monitorGrid").innerHTML = [
    ["پروژه‌های سالم",numberFa(healthy),`از ${numberFa(projects.length)} پروژه`,"good"],
    ["اجرای ناموفق Actions",numberFa(failures),"در تاریخچهٔ ذخیره‌شده","bad"],
    ["Issueهای باز فهرست‌شده",numberFa(issueCount),"حداکثر ۱۰ مورد اخیر هر مخزن","warn"],
    ["Commitهای اخیر",numberFa(commitCount),"تا ۳۰ مورد اخیر هر مخزن","info"]
  ].map(([title,value,sub,tone])=>`<article class="monitor-card ${tone}"><span>${title}</span><strong>${value}</strong><small>${sub}</small></article>`).join("");
  $("snapshotAge").textContent = ageHours < 1 ? "تازه" : ageHours < 2 ? "کمتر از ۲ ساعت" : `${numberFa(Math.max(1,Math.floor(ageHours/24)))} روز از آخرین snapshot`;
  $("snapshotAge").classList.toggle("stale",ageHours>2);
  $("monitorFoot").textContent = `آخرین snapshot: ${updated}. دادهٔ CI فقط برای اجرای ثبت‌شده روی SHA فعلی در وضعیت سلامت استفاده می‌شود؛ تاریخچه برای تحلیل روند است.`;
}
function assetLink(asset) {
  if (!asset.downloadUrl) return "";
  return `<a class="download-link" href="${escapeHtml(asset.downloadUrl)}" target="_blank" rel="noreferrer" download>دانلود <span>↓</span></a>`;
}
function releaseCompareLink(p,release) {
  if (release.prerelease) return "";
  const stable=(p.releases||[]).filter(item=>!item.prerelease);
  const index=stable.findIndex(item=>item.tag===release.tag);
  const previous=stable[index+1];
  if(!previous||!previous.tag||!release.tag)return "";
  const href=`https://github.com/${OWNER}/${p.repo}/compare/${encodeURIComponent(previous.tag)}...${encodeURIComponent(release.tag)}`;
  return `<a class="compare-link" href="${href}" target="_blank" rel="noreferrer">مقایسه با ${escapeHtml(previous.version)} ↗</a>`;
}
function changelogHtml(release) {
  if(!release.body)return "";
  return `<details class="changelog"><summary>مشاهدهٔ تغییرات نسخه</summary><pre>${escapeHtml(release.body)}</pre></details>`;
}
function renderReleases() {
  const all=projects.flatMap(p=>(p.releases||[]).slice().sort((a,b)=>new Date(b.date||0)-new Date(a.date||0)).slice(0,2).map(release=>({project:p,release})))
    .sort((a,b)=>new Date(b.release.date||0)-new Date(a.release.date||0)).slice(0,18);
  $("releaseGrid").innerHTML=all.map(({project:p,release:r})=>`
    <article class="release-card">
      <div class="release-top"><div><span class="release-project">${escapeHtml(p.name)} · ${escapeHtml(p.platforms||p.repo)}</span><h3>${escapeHtml(r.name)}</h3></div><span class="release-version ${r.prerelease?"beta":""}">${r.prerelease?"Preview":"Stable"} · ${escapeHtml(r.version)}</span></div>
      <div class="release-date">${dateText(r.date)} · ${numberFa(r.assets.length)} فایل</div>
      <div class="asset-list">${r.assets.length?r.assets.map(asset=>`<div class="asset-row"><div><strong>${escapeHtml(asset.name)}</strong><small>${formatBytes(asset.size)} · ${numberFa(asset.downloads)} دانلود</small></div>${assetLink(asset)}</div>`).join(""):'<p class="muted">این Release فایل پیوست ندارد.</p>'}</div>
      <div class="release-extra">${releaseCompareLink(p,r)}${changelogHtml(r)}</div>
      <a class="release-source" href="${escapeHtml(r.url||p.releaseUrl)}" target="_blank" rel="noreferrer">جزئیات Release در GitHub ↗</a>
    </article>`).join("")||'<div class="empty-state">هنوز Releaseای برای نمایش وجود ندارد.</div>';
}
function chartDays(days) {
  return window.DashboardLogic.buildChartDays(days);
}
function renderBuildChart() {
  const days=chartDays(14), tally=Object.fromEntries(days.map(day=>[day,{success:0,failure:0}]));
  projects.flatMap(p=>p.runHistory||[]).filter(run=>/(build|release|apk|installer|package)/i.test(run.name))
    .forEach(run=>{const key=window.DashboardLogic.localDateKey(run.date);if(tally[key]){if(run.state==="success")tally[key].success++;else if(run.state==="failure")tally[key].failure++;}});
  const max=Math.max(1,...days.map(day=>tally[day].success+tally[day].failure));
  $("buildChart").innerHTML=`<div class="bar-chart">${days.map(day=>{
    const v=tally[day],s=v.success/max*100,f=v.failure/max*100;
    return `<div class="bar-day" title="${day}: ${v.success} موفق، ${v.failure} ناموفق"><div class="bars"><i class="bar-ok" style="height:${s}%"></i><i class="bar-bad" style="height:${f}%"></i></div><small>${shortDate(day)}</small></div>`;
  }).join("")}</div><div class="chart-foot"><span>کل موفق: ${numberFa(days.reduce((s,d)=>s+tally[d].success,0))}</span><span>کل ناموفق: ${numberFa(days.reduce((s,d)=>s+tally[d].failure,0))}</span></div>`;
}
function renderCommitChart() {
  const days=chartDays(14), tally=Object.fromEntries(days.map(day=>[day,0]));
  projects.flatMap(p=>p.commitHistory||[]).forEach(commit=>{const key=window.DashboardLogic.localDateKey(commit.date);if(tally[key]!==undefined)tally[key]++;});
  const max=Math.max(1,...Object.values(tally));
  $("commitChart").innerHTML=`<div class="bar-chart commit-bars">${days.map(day=>`<div class="bar-day" title="${day}: ${tally[day]} Commit"><div class="bars"><i class="bar-commit" style="height:${tally[day]/max*100}%"></i></div><small>${shortDate(day)}</small></div>`).join("")}</div><div class="chart-foot"><span>کل Commitها: ${numberFa(Object.values(tally).reduce((a,b)=>a+b,0))}</span><span>در ۱۴ روز اخیر</span></div>`;
}
function renderActivitySummary() {
  const latest=projects.map(p=>({p,c:p.commitHistory?.[0]})).filter(x=>x.c).sort((a,b)=>new Date(b.c.date||0)-new Date(a.c.date||0)).slice(0,5);
  $("activitySummary").innerHTML=`<div class="activity-head"><h3>آخرین تغییرات مخازن</h3><span>۵ Commit جدید</span></div>${latest.map(({p,c})=>`<a class="activity-row" href="${escapeHtml(c.url)}" target="_blank" rel="noreferrer"><span class="activity-project">${escapeHtml(p.name)}</span><span class="activity-message">${escapeHtml(c.message)}</span><code>${escapeHtml(c.shortSha)}</code><time>${shortDate(c.date)}</time></a>`).join("") || '<p class="muted">هنوز تاریخچهٔ Commit دریافت نشده است.</p>'}`;
}
function renderDetailOverview(p) {
  const counts=testCounts(p.repo);
  return `<div class="detail-stats">
    <div><span>نسخهٔ پایدار</span><strong>${escapeHtml(p.version||"—")}</strong></div>
    <div><span>Quality Gate</span><strong class="${p.quality}">${statusLabel(p.quality)}</strong></div>
    <div><span>Build</span><strong class="${p.build}">${statusLabel(p.build)}</strong></div>
    <div><span>Issueهای اخیر</span><strong>${numberFa(p.openIssuesCount||0)}</strong></div>
  </div>
  <div class="detail-callout"><span class="muted">آخرین Commit</span><strong>${escapeHtml(p.currentCommitMessage||"پیام Commit در دسترس نیست")}</strong><p>${escapeHtml(p.currentCommitAuthor||"")} · ${dateText(p.currentCommitDate)}</p><code>${escapeHtml(String(p.currentSha||"").slice(0,12))}</code></div>
  <div class="detail-links"><a href="${p.repoUrl}" target="_blank" rel="noreferrer">مخزن GitHub ↗</a><a href="${p.actionsUrl}" target="_blank" rel="noreferrer">اجرای Actions ↗</a><a href="${p.releaseUrl}" target="_blank" rel="noreferrer">تمام نسخه‌ها ↗</a></div>
  <p class="local-note">آخرین snapshot: ${dateText(snapshotGeneratedAt)}. دادهٔ نمودار و لیست‌ها بر اساس تاریخچهٔ محدود دریافت‌شده از GitHub است.</p>`;
}
function renderDetailReleases(p) {
  return (p.releases||[]).map(r=>`<article class="detail-list-item"><div class="list-item-top"><strong>${escapeHtml(r.name)}</strong><span class="release-version ${r.prerelease?"beta":""}">${r.prerelease?"Preview":"Stable"} · ${escapeHtml(r.version)}</span></div><small>${dateText(r.date)} · ${numberFa(r.assets.length)} فایل</small><div class="asset-list">${r.assets.map(a=>`<div class="asset-row"><div><strong>${escapeHtml(a.name)}</strong><small>${formatBytes(a.size)} · ${numberFa(a.downloads)} دانلود</small></div>${assetLink(a)}</div>`).join("")}</div><div class="release-extra">${releaseCompareLink(p,r)}${changelogHtml(r)}</div><a href="${escapeHtml(r.url)}" target="_blank" rel="noreferrer">مشاهده در GitHub ↗</a></article>`).join("")||'<p class="muted">Releaseای ثبت نشده است.</p>';
}
function renderDetailBuilds(p) {
  return (p.runHistory||[]).map(run=>`<a class="detail-list-item run-item" href="${escapeHtml(run.url)}" target="_blank" rel="noreferrer"><div class="list-item-top"><strong>${escapeHtml(run.name)}</strong><span class="check-status ${run.state}">${statusLabel(run.state)}</span></div><small>${dateText(run.date)} · ${escapeHtml(run.event||"")} · ${escapeHtml(String(run.sha||"").slice(0,7))}</small></a>`).join("")||'<p class="muted">تاریخچهٔ اجرای Actions در دسترس نیست.</p>';
}
function renderDetailCommits(p) {
  return (p.commitHistory||[]).map(c=>`<a class="detail-list-item" href="${escapeHtml(c.url)}" target="_blank" rel="noreferrer"><div class="list-item-top"><strong>${escapeHtml(c.message)}</strong><code>${escapeHtml(c.shortSha)}</code></div><small>${escapeHtml(c.author)} · ${dateText(c.date)}</small></a>`).join("")||'<p class="muted">تاریخچهٔ Commit در دسترس نیست.</p>';
}
function renderDetailIssues(p) {
  return (p.issues||[]).map(issue=>`<a class="detail-list-item" href="${escapeHtml(issue.url)}" target="_blank" rel="noreferrer"><div class="list-item-top"><strong>#${numberFa(issue.number)} · ${escapeHtml(issue.title)}</strong><span class="check-status ${issue.state==="open"?"running":"success"}">${issue.state==="open"?"باز":"بسته"}</span></div><small>${dateText(issue.date)}</small><div class="issue-labels">${issue.labels.map(tag=>`<span>${escapeHtml(tag)}</span>`).join("")}</div></a>`).join("")||'<p class="muted">در فهرست اخیر، Issue بازی ثبت نشده است.</p>';
}
function showDetail(repo) {
  activeProject=projects.find(p=>p.repo===repo);
  if(!activeProject)return;
  activeDetailTab="overview";
  $("detailTitle").textContent=activeProject.name;
  $("detailSubtitle").textContent=`${activeProject.repo} · ${activeProject.platforms||"GitHub"}`;
  $("detailModal").hidden=false;
  document.body.classList.add("modal-open");
  renderDetail();
}
function renderDetail() {
  if(!activeProject)return;
  $("detailTabs").querySelectorAll("button").forEach(button=>button.classList.toggle("active",button.dataset.detailTab===activeDetailTab));
  const p=activeProject;
  const renderers={
    overview:()=>renderDetailOverview(p),
    releases:()=>renderDetailReleases(p),
    builds:()=>renderDetailBuilds(p),
    commits:()=>renderDetailCommits(p),
    issues:()=>renderDetailIssues(p),
    qa:()=>renderQaHtmlForDetail(p.repo)
  };
  $("detailContent").innerHTML=(renderers[activeDetailTab]||renderers.overview)();
}
function closeDetail() {
  $("detailModal").hidden=true;
  document.body.classList.remove("modal-open");
  activeProject=null;
}
function setConnectionMessage(message, warning=false) {
  $("connectionText").textContent=message;
  $("connectionText").previousElementSibling?.classList.toggle("warning-dot",warning);
}
async function refreshAll() {
  if(isRefreshing)return;
  isRefreshing=true;
  $("refreshButton").disabled=true;
  $("refreshButton").querySelector(".refresh-symbol").classList.add("spinning");
  setConnectionMessage("در حال دریافت snapshot تأییدشده از GitHub Actions...");
  try {
    const response=await fetch(`./status.json?refresh=${Date.now()}`,{headers:{"Accept":"application/json"},cache:"no-store"});
    if(!response.ok)throw new Error(`فایل وضعیت در دسترس نیست: HTTP ${response.status}`);
    const snapshot=await response.json();
    if(![1,2].includes(snapshot?.schema_version)||!Array.isArray(snapshot.projects))throw new Error("ساختار فایل وضعیت معتبر نیست");
    snapshotGeneratedAt=snapshot.generated_at||null;
    const byRepo=new Map(snapshot.projects.map(item=>[item.repo,item]));
    projects=INITIAL_PROJECTS.map(original=>{
      const live=byRepo.get(original.repo);
      return live?{...original,...live}:{
        ...original,source:"partial",quality:"unknown",build:"unknown",
        runHistory:[],releases:[],commitHistory:[],issues:[],openIssuesCount:0
      };
    });
    renderAll();
    const available=projects.filter(p=>p.source==="live").length;
    setConnectionMessage(`دادهٔ ${numberFa(available)} از ${numberFa(projects.length)} پروژه کاملاً تأیید شده است؛ جزئیات هر پروژه در کارت آن موجود است.`,available!==projects.length);
    $("lastUpdated").textContent=snapshotGeneratedAt?`آخرین snapshot: ${dateText(snapshotGeneratedAt)}`:"زمان snapshot نامشخص";
  } catch(error) {
    renderAll();
    setConnectionMessage(`دریافت snapshot ناموفق بود: ${error?.message||"خطای ناشناخته"}`,true);
  } finally {
    $("refreshButton").disabled=false;
    $("refreshButton").querySelector(".refresh-symbol").classList.remove("spinning");
    isRefreshing=false;
  }
}
function renderAll() {
  renderProjects();
  renderMonitoring();
  renderReleases();
  renderBuildChart();
  renderCommitChart();
  renderActivitySummary();
  renderQaPanel();
}
function exportQa() {
  const payload={schema_version:1,exported_at:new Date().toISOString(),owner:OWNER,tests:qaStore};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;anchor.download=`mobinshr-device-tests-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(anchor);anchor.click();anchor.remove();URL.revokeObjectURL(url);
}
function importQaFile(file) {
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    try {
      const data=JSON.parse(String(reader.result||""));
      if(data.schema_version!==1||!data.tests||typeof data.tests!=="object")throw new Error("فرمت فایل آزمون شناخته‌شده نیست.");
      qaStore=data.tests;saveQaStore();renderQaPanel();renderProjects();
      setConnectionMessage("اطلاعات آزمون دستگاه از فایل JSON وارد شد.");
    } catch(error) { setConnectionMessage(error.message||"ورود فایل ناموفق بود.",true); }
  };
  reader.onerror=()=>setConnectionMessage("خواندن فایل JSON ناموفق بود.",true);
  reader.readAsText(file);
}

$("refreshButton").addEventListener("click",refreshAll);
$("searchInput").addEventListener("input",renderProjects);
document.querySelectorAll(".filter-tab").forEach(button=>button.addEventListener("click",()=>{
  activeFilter=button.dataset.filter;
  document.querySelectorAll(".filter-tab").forEach(tab=>tab.classList.toggle("active",tab===button));
  renderProjects();
}));
$("themeToggle").addEventListener("click",()=>{
  const next=document.body.dataset.theme==="light"?"dark":"light";
  document.body.dataset.theme=next;
  try{localStorage.setItem("mobinshr-dashboard-theme",next);}catch{}
});
try{if(localStorage.getItem("mobinshr-dashboard-theme")==="light")document.body.dataset.theme="light";}catch{}
$("projectGrid").addEventListener("click",event=>{
  const button=event.target.closest("[data-open-project]");
  if(button)showDetail(button.dataset.openProject);
});
$("detailTabs").addEventListener("click",event=>{
  const button=event.target.closest("[data-detail-tab]");
  if(button){activeDetailTab=button.dataset.detailTab;renderDetail();}
});
$("detailContent").addEventListener("click",event=>{
  const button=event.target.closest("[data-go-qa]");
  if(button){closeDetail();$("qaProjectSelect").value=button.dataset.goQa;renderQaPanel();$("qa").scrollIntoView({behavior:"smooth"});}
});
$("closeDetailButton").addEventListener("click",closeDetail);
$("detailModal").addEventListener("click",event=>{if(event.target===$("detailModal"))closeDetail();});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("detailModal").hidden)closeDetail();});
$("qaProjectSelect").innerHTML=INITIAL_PROJECTS.map(p=>`<option value="${escapeHtml(p.repo)}">${escapeHtml(p.name)} · ${escapeHtml(p.platforms||p.repo)}</option>`).join("");
$("qaProjectSelect").addEventListener("change",renderQaPanel);
$("qaDeviceInput").addEventListener("change",()=>{
  const data=qaProjectData($("qaProjectSelect").value);data.device=$("qaDeviceInput").value;saveQaStore();
});
$("qaVersionInput").addEventListener("change",()=>{
  const data=qaProjectData($("qaProjectSelect").value);data.version=$("qaVersionInput").value;saveQaStore();
});
$("qaList").addEventListener("change",event=>{
  const target=event.target;
  if(target.matches("[data-qa-state]")){
    const data=qaProjectData(target.dataset.repo);
    const current=data.tests[target.dataset.test]||{};
    const updatedAt=new Date().toISOString();
    const history=window.DashboardLogic.appendQaHistory(current,{
      state:target.value,
      note:current.note||"",
      device:data.device||"",
      version:data.version||"",
      updatedAt
    },{device:data.device,version:data.version});
    data.tests[target.dataset.test]={...current,state:target.value,updatedAt,history};
    saveQaStore();renderQaList(target.dataset.repo,"qaList");updateQaProgress(target.dataset.repo);renderProjects();
  }
  if(target.matches("[data-qa-note]")){
    const data=qaProjectData(target.dataset.repo);
    const current=data.tests[target.dataset.test]||{};
    const updatedAt=new Date().toISOString();
    const history=window.DashboardLogic.qaHistoryEntries(current,{device:data.device,version:data.version});
    if(history.length){
      history[history.length-1]={...history[history.length-1],note:target.value,updatedAt};
    }
    data.tests[target.dataset.test]={...current,note:target.value,updatedAt,...(history.length?{history}:{})};
    saveQaStore();renderQaList(target.dataset.repo,"qaList");updateQaProgress(target.dataset.repo);
  }
});
$("exportQaButton").addEventListener("click",exportQa);
$("importQaButton").addEventListener("click",()=>$("importQaInput").click());
$("importQaInput").addEventListener("change",event=>{
  importQaFile(event.target.files?.[0]);event.target.value="";
});

renderAll();
refreshAll();
