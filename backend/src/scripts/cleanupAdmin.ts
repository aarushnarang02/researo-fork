import { PrismaClient } from "@prisma/client";
import express from "express";

const prisma = new PrismaClient();
const app = express();
app.use(express.json());

// ─── Data API ────────────────────────────────────────────────────────────────

app.get("/api/data", async (_req, res) => {
  const [students, professors, businesses, projects, posts, discussions, blogs] =
    await Promise.all([
      prisma.student.findMany({
        select: { id: true, fullName: true, email: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.professor.findMany({
        select: { id: true, fullName: true, email: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.business.findMany({
        select: { id: true, companyName: true, email: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.project.findMany({
        select: { id: true, topic: true, type: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.post.findMany({
        select: { id: true, content: true, postType: true, authorType: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.discussion.findMany({
        select: { id: true, title: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.blog.findMany({
        select: { id: true, title: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

  res.json({ students, professors, businesses, projects, posts, discussions, blogs });
});

// ─── Delete API ───────────────────────────────────────────────────────────────

app.post("/api/delete", async (req, res) => {
  const { type, ids }: { type: string; ids: string[] } = req.body;
  if (!ids?.length) return res.json({ deleted: 0 });

  try {
    let deleted = 0;

    if (type === "student") {
      for (const id of ids) {
        await prisma.notification.deleteMany({ where: { studentId: id } });
        await prisma.post.deleteMany({ where: { studentId: id } });
        await prisma.student.delete({ where: { id } });
        deleted++;
      }
    } else if (type === "professor") {
      for (const id of ids) {
        await prisma.notification.deleteMany({ where: { professorId: id } });
        await prisma.post.deleteMany({ where: { professorId: id } });
        await prisma.professor.delete({ where: { id } });
        deleted++;
      }
    } else if (type === "business") {
      for (const id of ids) {
        await prisma.notification.deleteMany({ where: { businessId: id } });
        await prisma.post.deleteMany({ where: { businessId: id } });
        await prisma.business.delete({ where: { id } });
        deleted++;
      }
    } else if (type === "project") {
      await prisma.project.deleteMany({ where: { id: { in: ids } } });
      deleted = ids.length;
    } else if (type === "post") {
      await prisma.post.deleteMany({ where: { id: { in: ids } } });
      deleted = ids.length;
    } else if (type === "discussion") {
      await prisma.discussion.deleteMany({ where: { id: { in: ids } } });
      deleted = ids.length;
    } else if (type === "blog") {
      await prisma.blog.deleteMany({ where: { id: { in: ids } } });
      deleted = ids.length;
    } else {
      return res.status(400).json({ error: "Unknown type" });
    }

    res.json({ deleted });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ─── HTML UI ─────────────────────────────────────────────────────────────────

const html = /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Researo — Data Cleanup</title>
<script src="https://cdn.tailwindcss.com"></script>
<style>
  body { font-family: 'Inter', sans-serif; background: #0f0f11; color: #e2e8f0; }
  .card { background: #1a1a24; border: 1px solid #2d2d3d; }
  .row:hover { background: #22223a; }
  .row.selected { background: #1e1e3a; border-left: 3px solid #ef4444; }
  .badge { font-size: 11px; padding: 2px 8px; border-radius: 999px; }
  input[type=checkbox] { accent-color: #ef4444; width: 16px; height: 16px; cursor: pointer; }
  ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #1a1a24; }
  ::-webkit-scrollbar-thumb { background: #3d3d5c; border-radius: 3px; }
</style>
</head>
<body class="min-h-screen p-6">

<div class="max-w-5xl mx-auto">
  <!-- Header -->
  <div class="flex items-center justify-between mb-8">
    <div>
      <h1 class="text-2xl font-bold text-white">Researo Data Cleanup</h1>
      <p class="text-slate-400 text-sm mt-1">Select records to delete before launch. Deletions are permanent.</p>
    </div>
    <button onclick="deleteSelected()" id="deleteBtn"
      class="hidden bg-red-600 hover:bg-red-700 text-white font-semibold px-5 py-2.5 rounded-lg transition flex items-center gap-2">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
      Delete Selected (<span id="selectedCount">0</span>)
    </button>
  </div>

  <!-- Toast -->
  <div id="toast" class="fixed top-5 right-5 hidden bg-green-700 text-white px-5 py-3 rounded-lg shadow-xl z-50 text-sm font-medium"></div>

  <!-- Error toast -->
  <div id="errToast" class="fixed top-5 right-5 hidden bg-red-700 text-white px-5 py-3 rounded-lg shadow-xl z-50 text-sm font-medium"></div>

  <div id="app" class="space-y-6">
    <div class="text-center py-20 text-slate-500">Loading data...</div>
  </div>
</div>

<script>
let data = {};
let selected = {}; // { "student:id": true, ... }

const SECTION_LABELS = {
  students:    { label: "Students",    type: "student",    color: "bg-blue-900 text-blue-300" },
  professors:  { label: "Professors",  type: "professor",  color: "bg-purple-900 text-purple-300" },
  businesses:  { label: "Businesses",  type: "business",   color: "bg-yellow-900 text-yellow-300" },
  projects:    { label: "Projects",    type: "project",    color: "bg-green-900 text-green-300" },
  posts:       { label: "Posts",       type: "post",       color: "bg-pink-900 text-pink-300" },
  discussions: { label: "Discussions", type: "discussion", color: "bg-orange-900 text-orange-300" },
  blogs:       { label: "Blogs",       type: "blog",       color: "bg-teal-900 text-teal-300" },
};

function getName(type, item) {
  if (type === "student" || type === "professor") return item.fullName;
  if (type === "business") return item.companyName;
  if (type === "project") return item.topic || "(no topic)";
  if (type === "post") return (item.content || "").slice(0, 80) + (item.content?.length > 80 ? "…" : "");
  if (type === "discussion") return item.title;
  if (type === "blog") return item.title;
}

function getSubtext(type, item) {
  if (type === "student" || type === "professor") return item.email;
  if (type === "business") return item.email;
  if (type === "project") return item.type.replace(/_/g, " ");
  if (type === "post") return item.postType + " · " + item.authorType;
  return "";
}

function toggle(key) {
  if (selected[key]) delete selected[key];
  else selected[key] = true;
  updateUI();
}

function toggleAll(sectionKey) {
  const cfg = SECTION_LABELS[sectionKey];
  const items = data[sectionKey] || [];
  const keys = items.map(i => cfg.type + ":" + i.id);
  const allSelected = keys.every(k => selected[k]);
  keys.forEach(k => { if (allSelected) delete selected[k]; else selected[k] = true; });
  updateUI();
}

function updateUI() {
  const count = Object.keys(selected).length;
  document.getElementById("selectedCount").textContent = count;
  document.getElementById("deleteBtn").classList.toggle("hidden", count === 0);

  // update row styles
  Object.keys(SECTION_LABELS).forEach(sectionKey => {
    const cfg = SECTION_LABELS[sectionKey];
    const items = data[sectionKey] || [];
    items.forEach(item => {
      const key = cfg.type + ":" + item.id;
      const row = document.getElementById("row-" + key);
      const cb = document.getElementById("cb-" + key);
      if (row) row.className = "row px-4 py-3 flex items-center gap-4 cursor-pointer border-l-2 transition " + (selected[key] ? "selected border-red-500" : "border-transparent");
      if (cb) cb.checked = !!selected[key];
    });

    // update selectAll checkbox
    const allCb = document.getElementById("all-" + sectionKey);
    if (allCb) {
      const keys = items.map(i => cfg.type + ":" + i.id);
      allCb.checked = keys.length > 0 && keys.every(k => selected[k]);
      allCb.indeterminate = !allCb.checked && keys.some(k => selected[k]);
    }
  });
}

function renderSection(sectionKey) {
  const cfg = SECTION_LABELS[sectionKey];
  const items = data[sectionKey] || [];
  if (!items.length) return "";

  const rows = items.map((item, i) => {
    const key = cfg.type + ":" + item.id;
    const date = item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";
    const sub = getSubtext(cfg.type, item);
    return \`
      <div id="row-\${key}" class="row px-4 py-3 flex items-center gap-4 cursor-pointer border-l-2 border-transparent transition"
           onclick="toggle('\${key}')">
        <span class="text-slate-500 text-sm w-6 text-right select-none">\${i + 1}</span>
        <input type="checkbox" id="cb-\${key}" onclick="event.stopPropagation();toggle('\${key}')" />
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-white truncate">\${getName(cfg.type, item)}</div>
          \${sub ? \`<div class="text-xs text-slate-400 truncate mt-0.5">\${sub}</div>\` : ""}
        </div>
        <div class="text-xs text-slate-500 shrink-0">\${date}</div>
      </div>\`;
  }).join("<hr class='border-slate-800'/>");

  return \`
    <div class="card rounded-xl overflow-hidden">
      <div class="px-4 py-3 flex items-center justify-between border-b border-slate-800">
        <div class="flex items-center gap-3">
          <input type="checkbox" id="all-\${sectionKey}" onclick="toggleAll('\${sectionKey}')" />
          <span class="font-semibold text-white">\${cfg.label}</span>
          <span class="badge \${cfg.color}">\${items.length}</span>
        </div>
        <span class="text-xs text-slate-500">Click row or checkbox to select</span>
      </div>
      \${rows}
    </div>\`;
}

async function loadData() {
  const res = await fetch("/api/data");
  data = await res.json();
  document.getElementById("app").innerHTML =
    Object.keys(SECTION_LABELS).map(renderSection).filter(Boolean).join("") ||
    '<div class="text-center py-20 text-slate-500">No data found.</div>';
}

async function deleteSelected() {
  const count = Object.keys(selected).length;
  if (!count) return;
  if (!confirm(\`Permanently delete \${count} selected record(s)? This cannot be undone.\`)) return;

  // group by type
  const byType = {};
  Object.keys(selected).forEach(key => {
    const [type, ...rest] = key.split(":");
    const id = rest.join(":");
    if (!byType[type]) byType[type] = [];
    byType[type].push(id);
  });

  let totalDeleted = 0;
  let errors = [];

  for (const [type, ids] of Object.entries(byType)) {
    try {
      const res = await fetch("/api/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ids }),
      });
      const json = await res.json();
      if (json.error) errors.push(type + ": " + json.error);
      else totalDeleted += json.deleted;
    } catch (e) {
      errors.push(type + ": " + e.message);
    }
  }

  selected = {};
  await loadData();

  if (errors.length) {
    showToast(document.getElementById("errToast"), "Errors: " + errors.join("; "));
  } else {
    showToast(document.getElementById("toast"), \`\${totalDeleted} record(s) deleted successfully.\`);
  }
  updateUI();
}

function showToast(el, msg) {
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 4000);
}

loadData();
</script>
</body>
</html>`;

app.get("/", (_req, res) => res.send(html));

const PORT = 4321;
app.listen(PORT, () => {
  console.log(`\n  Cleanup admin running at http://localhost:${PORT}\n`);
  console.log("  Select records in the browser and click Delete Selected.");
  console.log("  Press Ctrl+C when done.\n");
});
