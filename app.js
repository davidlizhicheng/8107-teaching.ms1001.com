const STORAGE_KEY = "ms1001_teaching_v1";
const defaultData = {
  courses: [
    { id: "c1", name: "AI 智能体开发实训", teacher: "李之城", students: 32, progress: 68, next: "第 8 周：Agent 工具调用与评估" },
    { id: "c2", name: "企业管理拼图训练课", teacher: "教务组", students: 24, progress: 45, next: "第 5 周：SOP 排序竞赛" },
    { id: "c3", name: "品牌传播与案例研究", teacher: "品牌学会", students: 18, progress: 82, next: "第 10 周：城市品牌榜答辩" },
  ],
  homework: [
    { id: "h1", course: "AI 智能体开发实训", title: "提交 Agent 角色卡与提示词", due: "周五 18:00", status: "待提交" },
    { id: "h2", course: "品牌传播与案例研究", title: "上传企业品牌案例一页纸", due: "周四 12:00", status: "已提交" },
    { id: "h3", course: "企业管理拼图训练课", title: "完成流程拼图正式交卷", due: "周三 21:00", status: "批改中" },
  ],
  reports: [
    { id: "r1", student: "张同学", course: "AI 智能体开发实训", summary: "提示词结构清晰，工具调用步骤完整，建议补充失败重试策略。", score: 88 },
    { id: "r2", student: "王同学", course: "品牌传播与案例研究", summary: "案例拆解到位，品牌影响力维度可再量化。", score: 91 },
  ],
};

function load() {
  try {
    return { ...defaultData, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return structuredClone(defaultData);
  }
}
function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let data = load();
let tab = "courses";

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function link(local, prod) {
  const h = location.hostname;
  return h === "localhost" || h === "127.0.0.1" ? local : prod;
}

function render() {
  const root = document.getElementById("app");
  root.innerHTML = `
    <header class="top">
      <div>
        <p class="eyebrow">TEACHING MS1001</p>
        <h1>教务网 · 教学管理工作台</h1>
        <p class="lead">课程资料、作业周报、AI 质询反馈与教学管理。数据保存在本机浏览器，可与制课网、AI 面试官、品牌网联动。</p>
      </div>
      <div class="actions">
        <a class="btn ghost" href="${link("http://127.0.0.1:3000/", "https://ai.ms1001.com/")}">总门户</a>
        <a class="btn ghost" href="${link("http://127.0.0.1:8103/hub.html", "https://course.ms1001.com/hub.html")}">制课网</a>
        <button class="btn primary" id="exportBtn">导出 JSON</button>
      </div>
    </header>
    <nav class="tabs">
      ${["courses", "homework", "reports", "manage"].map((t) => `<button class="tab ${tab === t ? "active" : ""}" data-tab="${t}">${{ courses: "课程中心", homework: "作业周报", reports: "AI 审计报告", manage: "新增记录" }[t]}</button>`).join("")}
    </nav>
    <section class="grid">
      <article class="panel"><h2>在授课程</h2>${data.courses.map((c) => `<div class="card"><strong>${esc(c.name)}</strong><span>教师 ${esc(c.teacher)} · ${c.students} 人 · 进度 ${c.progress}%<br/>下节：${esc(c.next)}</span></div>`).join("")}</article>
      <article class="panel"><h2>待办作业</h2><ul class="list">${data.homework.map((h) => `<li><span>${esc(h.title)}<br/><small>${esc(h.course)} · 截止 ${esc(h.due)}</small></span><span class="badge ${h.status === "已提交" ? "done" : ""}">${esc(h.status)}</span></li>`).join("")}</ul></article>
      <article class="panel"><h2>快捷入口</h2>
        <div class="actions" style="flex-direction:column;align-items:stretch">
          <a class="btn ghost" href="${link("http://127.0.0.1:8101/ai-chat.html", "https://hr.ms1001.com/ai-chat.html")}">AI 面试官</a>
          <a class="btn ghost" href="${link("http://127.0.0.1:8103/hub.html", "https://course.ms1001.com/hub.html")}">AI 制课</a>
          <a class="btn ghost" href="${link("http://127.0.0.1:8032/", "https://ip.ms1001.com/")}">全球品牌创新研究案例库</a>
          <a class="btn ghost" href="${link("http://127.0.0.1:8022/", "https://learning.ms1001.com/")}">自学网对话</a>
        </div>
      </article>
    </section>
    ${tab === "reports" ? `<section class="panel" style="margin-top:14px"><h2>AI 审计报告</h2>${data.reports.map((r) => `<div class="card"><strong>${esc(r.student)} · ${esc(r.course)} · ${r.score} 分</strong><span>${esc(r.summary)}</span></div>`).join("")}</section>` : ""}
    ${tab === "manage" ? `<section class="grid2"><article class="panel"><h2>新增作业</h2>
      <div class="form-row"><input id="hwCourse" placeholder="课程名称" /><input id="hwTitle" placeholder="作业标题" /></div>
      <div class="form-row"><input id="hwDue" placeholder="截止时间" /><select id="hwStatus"><option>待提交</option><option>已提交</option><option>批改中</option></select></div>
      <button class="btn primary" id="addHw">保存作业</button></article>
      <article class="panel"><h2>新增 AI 报告</h2>
      <div class="form-row"><input id="rpStudent" placeholder="学生" /><input id="rpCourse" placeholder="课程" /></div>
      <textarea id="rpSummary" placeholder="AI 审计摘要"></textarea>
      <div class="form-row"><input id="rpScore" type="number" placeholder="分数" min="0" max="100" /><span></span></div>
      <button class="btn primary" id="addRp">保存报告</button></article></section>` : ""}
  `;
  root.querySelectorAll("[data-tab]").forEach((btn) => btn.addEventListener("click", () => { tab = btn.dataset.tab; render(); }));
  document.getElementById("exportBtn")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "teaching-export.json";
    a.click();
  });
  document.getElementById("addHw")?.addEventListener("click", () => {
    data.homework.unshift({
      id: "h" + Date.now(),
      course: document.getElementById("hwCourse").value,
      title: document.getElementById("hwTitle").value,
      due: document.getElementById("hwDue").value,
      status: document.getElementById("hwStatus").value,
    });
    save(data); tab = "homework"; render();
  });
  document.getElementById("addRp")?.addEventListener("click", () => {
    data.reports.unshift({
      id: "r" + Date.now(),
      student: document.getElementById("rpStudent").value,
      course: document.getElementById("rpCourse").value,
      summary: document.getElementById("rpSummary").value,
      score: Number(document.getElementById("rpScore").value || 0),
    });
    save(data); tab = "reports"; render();
  });
}

render();
