/* SOC Arena — app shell, state and page renderers */

const SITE = "SOC Arena";
const KEY = "socarena.v1";

const $ = (s, r) => (r || document).querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let params = new URLSearchParams(location.search);

/* ---------------- state ---------------- */
const fresh = () => ({ xp: 0, lessons: {}, checkpoints: {}, tests: {}, practicals: {}, notes: {}, streak: { n: 0, last: null, days: [] } });
let S = (() => {
  try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
  catch (e) { return fresh(); }
})();
S.name = S.name || "";
try {
  const pref = (window.Cloud && Cloud.email() ? Cloud.email().split("@")[0] : "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (S.name && pref && S.name.toLowerCase().replace(/[^a-z0-9]/g, "") === pref) S.name = "";
} catch (e) { /* no cloud */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };

const dayKey = (d) => { const x = d || new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };



let toastTimer;
function toast(msg) {
  let el = $("#toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), 2200);
}

/* ---------------- accounts ---------------- */
function renderAccount() {
  const slot = $("#acct");
  if (!slot) return;
  const on = window.Cloud && Cloud.ready();
  const u = on ? Cloud.user : null;
  if (!on) { slot.innerHTML = `<span class="me">SH</span>`; return; }
  slot.innerHTML = u
    ? `<a class="me" href="auth.html" title="Signed in as ${esc(Cloud.email())}">${esc(Cloud.initials())}</a>`
    : `<a class="chip" href="auth.html" style="text-decoration:none">Sign in</a>`;
}

async function syncOnBoot(rerender) {
  if (!window.Cloud || !Cloud.ready()) return;
  const u = await Cloud.init();
  renderAccount();
  Cloud.onChange(() => renderAccount());
  if (!u) return;
  try {
    const remote = await Cloud.pull();
    const empty = !remote || (!remote.lessons.length && !remote.tests.length && !remote.practicals.length && !remote.notes.length);
    if (Cloud.merge(S, remote)) { save(); rerender(); }
    if (empty && (Object.keys(S.lessons).length || Object.keys(S.notes).length || Object.keys(S.practicals).length)) {
      Cloud.pushAll(S);
      toast("Your progress is saved to your account");
    } else {
      Cloud.reconcile(S, remote);
    }
  } catch (e) { /* offline: local state still works */ }
}

/* ---------------- course helpers ---------------- */
const mods = () => COURSE.modules;
const coreMods = () => COURSE.modules.filter(m => m.num >= 1);
const getMod = (slug) => COURSE.modules.find(m => m.slug === slug);
const getModByNum = (n) => COURSE.modules.find(m => m.num === Number(n));
const phase = (id) => COURSE.phases.find(p => p.id === id);
const phaseMods = (id) => COURSE.modules.filter(m => m.phase === id);

const lkey = (m, i) => m.id + ":" + i;
const isDone = (m, i) => !!S.lessons[lkey(m, i)];
const doneCount = (m) => m.lessons.reduce((a, _, i) => a + (isDone(m, i) ? 1 : 0), 0);
const modPct = (m) => m.lessons.length ? Math.round(doneCount(m) / m.lessons.length * 100) : 0;
const testPassed = (m) => S.tests[m.id] != null && S.tests[m.id] >= m.test.pass;
const testOpen = (m) => doneCount(m) === m.lessons.length;
const totalLessons = () => coreMods().reduce((a, m) => a + m.lessons.length, 0);
const totalDone = () => coreMods().reduce((a, m) => a + doneCount(m), 0);
const overallPct = () => Math.round(totalDone() / totalLessons() * 100);
const practicalDone = (p) => !!S.practicals[p.slug];


function currentPhase() {
  for (const p of COURSE.phases) {
    const list = phaseMods(p.id);
    if (list.some(m => modPct(m) < 100)) return p;
  }
  return COURSE.phases[COURSE.phases.length - 1];
}

function currentModule() {
  for (const m of coreMods()) if (modPct(m) < 100) return m;
  return coreMods()[coreMods().length - 1];
}

function nextLesson(m) {
  for (let i = 0; i < m.lessons.length; i++) if (!isDone(m, i)) return i;
  return m.lessons.length - 1;
}

function nextPractical() {
  for (const m of coreMods()) if (!practicalDone(m.practical) && modPct(m) > 0) return m;
  for (const m of coreMods()) if (!practicalDone(m.practical)) return m;
  return coreMods()[0];
}

const lessonUrl = (m, i) => "lesson.html?m=" + m.slug + "&l=" + i;
const modUrl = (m) => "module.html?m=" + m.slug;
const pracUrl = (m) => "practical.html?p=" + m.practical.slug;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/* ---------------- chrome ---------------- */

/* ---------- banner motion (replaces the badge) ---------- */
const _fxq = new URLSearchParams(location.search);
const BANNER_FX = (_fxq.get("fx") || "dots"); // "code" | "dots"
const BANNER_FXO = Math.max(0.2, Math.min(3, parseFloat(_fxq.get("fxo") || "1.7"))); // intensity dial
function startBannerFX() {
  const cv = document.querySelector(".topbar .banner-fx");
  if (!cv) return;
  const bar = cv.parentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let w = 0, h = 0, ctx = cv.getContext("2d");
  function size() {
    w = bar.clientWidth; h = bar.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + "px"; cv.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener("resize", size, { passive: true });

  const LINES = [
    "sshd[2210]: accepted publickey for analyst from 10.10.4.12",
    "sysmon evt 1  process create  powershell.exe -nop -w hidden",
    "GET /admin/config.php 404  10.10.4.31  ua=curl/8.4",
    "splunk idx=wineventlog  EventCode=4625  count=41  src=10.10.9.7",
    "suricata [1:2027865] ET SCAN potential ssh brute force",
    "auditd type=SYSCALL  execve=/usr/bin/nc  uid=0",
  ];
  const DOT_PITCH = 13;
  let t0 = performance.now();

  function code(ts) {
    const t = (ts - t0) / 1000;
    ctx.clearRect(0, 0, w, h);
    ctx.font = "10.5px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textBaseline = "middle";
    const y = Math.round(h * 0.52);
    const speed = 11; // px per second
    const line = LINES.join("     ") + "     ";
    const lw = ctx.measureText(line).width || 800;
    let x = -((t * speed) % lw);
    ctx.fillStyle = "rgba(226,226,238," + (0.048 * BANNER_FXO).toFixed(3) + ")";
    for (; x < w; x += lw) ctx.fillText(line, x, y);
    const gx = ((t * 26) % (w + 300)) - 150;
    const g = ctx.createLinearGradient(gx - 110, 0, gx + 110, 0);
    g.addColorStop(0, "rgba(255,206,0,0)");
    g.addColorStop(0.5, "rgba(255,206,0," + (0.035 * BANNER_FXO).toFixed(3) + ")");
    g.addColorStop(1, "rgba(255,206,0,0)");
    ctx.fillStyle = g; ctx.fillRect(gx - 110, 0, 220, h);
  }

  function dots(ts) {
    const t = (ts - t0) / 1000;
    ctx.clearRect(0, 0, w, h);
    const cols = Math.ceil(w / DOT_PITCH), rows = Math.ceil(h / DOT_PITCH);
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = i * DOT_PITCH + 6.5, y = j * DOT_PITCH + 6.5;
        const wave = Math.sin((i * 0.35) + (j * 0.22) - t * 0.9);
        const a = (0.042 + Math.max(0, wave) * 0.115) * BANNER_FXO;
        ctx.fillStyle = "rgba(232,232,242," + a.toFixed(3) + ")";
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
    const gx = ((t * 90) % (w + 320)) - 160;
    const g = ctx.createLinearGradient(gx - 140, 0, gx + 140, 0);
    g.addColorStop(0, "rgba(255,206,0,0)");
    g.addColorStop(0.5, "rgba(255,206,0," + (0.038 * BANNER_FXO).toFixed(3) + ")");
    g.addColorStop(1, "rgba(255,206,0,0)");
    ctx.fillStyle = g; ctx.fillRect(gx - 140, 0, 280, h);
  }

  const draw = BANNER_FX === "dots" ? dots : code;
  if (reduce) { draw(performance.now()); return; }
  let raf = 0, last = 0;
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (ts - last < 33) return; // ~30fps, cheap
    last = ts; draw(ts);
  }
  raf = requestAnimationFrame(loop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { raf = requestAnimationFrame(loop); }
  });
}

function topbar(active) {
  const nav = [
    ["learn", "Learn", "index.html"],
    ["practice", "Practice", "practice.html"],
    ["progress", "How you're doing", "progress.html"],
    ["notes", "Your notes", "notes.html"]
  ];
  return `<header class="topbar"><canvas class="banner-fx" aria-hidden="true"></canvas><div class="topbar-inner">
    <a class="brand" href="index.html">${SITE}</a>
    <nav class="nav">${nav.map(([k, t, h]) => `<a href="${h}" data-k="${k}" class="${k === active ? "on" : ""}">${t}</a>`).join("")}</nav>
    <div class="bar-right">
      <span id="acct"><span class="me">SH</span></span>
    </div>
  </div></header>`;
}

function mount(active) {
  let bar = $(".topbar");
  if (!bar) {
    const holder = document.createElement("div");
    holder.innerHTML = topbar(active);
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
    startBannerFX();
  } else {
    document.querySelectorAll(".topbar .nav a").forEach(a => a.classList.toggle("on", a.dataset.k === active));
  }
}

function rail() {
  const nm = currentModule();
  const np = nextPractical();
  const testsPassed = coreMods().filter(testPassed).length;
  return `<aside class="rail">
    <div class="card tight">
      <div class="card-head"><span class="eyebrow">Where you are</span><span class="note">${overallPct()}%</span></div>
      <div class="bar"><i style="width:${overallPct()}%"></i></div>
      <div class="level-foot"><span>${totalDone()} of ${totalLessons()} lessons</span><span>${testsPassed} tests passed</span></div>
    </div>

    <div class="card tight test-card">
      <span class="mini-icon">◎</span>
      <h3>Ready to prove it?</h3>
      <p>Module ${nm.num} · ${nm.test.count ? nm.test.count + " questions" : "test in the workshop"}${nm.test.count ? " · " + nm.test.pass + "% to pass" : ""}</p>
      ${testOpen(nm) && nm.test.questions.length
        ? `<a class="btn ghost block" href="test.html?m=${nm.slug}">Take the test</a>`
        : `<button class="btn quiet block" disabled>${testOpen(nm) ? "Test in the workshop" : "Unlocks after lesson " + nm.lessons.length}</button>`}
    </div>

    <div class="card tight test-card">
      <span class="mini-icon">✎</span>
      <h3>Practice your SOC knowledge</h3>
      <p>${esc(np.practical.title)}</p>
      <p style="font-size:12.5px;color:var(--ash);margin-bottom:14px">Module ${np.num} · ${np.practical.min} min</p>
      <a class="btn quiet block" href="${pracUrl(np)}">Have a go</a>
    </div>
  </aside>`;
}

/* ---------------- home ---------------- */
function home() {
  mount("learn");
  document.body.classList.add("home");
  const m = currentModule();
  const i = nextLesson(m);
  const l = m.lessons[i];
  const ph = currentPhase();
  const page = $("#page");

  page.innerHTML = `<div id="homefit" class="hero">
    <canvas class="hero-dots" aria-hidden="true"></canvas>
    <div class="hero-inner">
      <div class="page-head" style="margin-bottom:18px">
        <div>
          <h1>${greeting()}${S.name ? ", " + esc(S.name) : ""}</h1>
          <p class="sub">Module ${m.num} of 22 · ${overallPct()}% done</p>
          <p class="phase-line">Phase ${ph.id} of 5 · ${esc(ph.name)}</p>
        </div>
      </div>

      ${(Cloud.email() && !S.name) ? `<div class="card namecard">
        <div class="who">One thing first</div>
        <h2>What should we call you?</h2>
        <div class="namerow">
          <input id="nameinput" type="text" maxlength="24" placeholder="Your name" autocomplete="off" spellcheck="false">
          <button class="btn" onclick="App.saveName()">Save</button>
        </div>
        <p class="note">Only used to greet you on the home screen. You can change it later.</p>
      </div>` : ""}

      <div class="card continue glass">
        <div class="inner">
          <div class="meta">Module ${m.num} · ${esc(m.title)}</div>
          <h2>${esc(l.t)}</h2>
          <div class="btn-row">
            <a class="btn" href="${lessonUrl(m, i)}">${isDone(m, i) ? "Open lesson" : "Resume lesson"}</a>
          </div>
        </div>
      </div>
    </div>

    <p class="homefoot"><a href="path.html">22 modules, 5 phases · see the path</a></p>
  </div>`;
  startHomeDots();
  fitHome();
}

/* fit the home screen to one viewport: scale down only as much as needed */
function fitHome() {
  const el = document.getElementById("homefit");
  if (!el) return;
  el.style.zoom = "";
  // body carries min-height:100vh, so scrollHeight never drops below the viewport:
  // fit to the viewport itself, and let the home block's own bottom padding give the breathing room
  const fits = () => document.documentElement.scrollHeight <= window.innerHeight + 1;
  if (fits()) {
    // there is spare height: grow the page so it fills the screen, stopping before it overflows
    let last = 1;
    for (let z = 1.01; z <= 1.35; z += 0.01) {
      el.style.zoom = z.toFixed(2);
      if (!fits()) break;
      last = z;
    }
    el.style.zoom = last.toFixed(2);
    return;
  }
  for (let z = 0.99; z >= 0.60; z -= 0.01) {
    el.style.zoom = z.toFixed(2);
    if (fits()) return;
  }
}
if (typeof window !== "undefined" && !window.__fitBound) {
  window.__fitBound = true;
  window.addEventListener("resize", () => { if (document.getElementById("homefit")) fitHome(); });
}

/* ---------------- module ---------------- */
function modulePage() {
  mount("learn");
  const m = getMod(params.get("m")) || currentModule();
  const pct = modPct(m);
  const page = $("#page");
  const testReady = testOpen(m);

  page.innerHTML = `
    <div class="crumb"><a href="index.html">Learn</a> / Phase ${m.phase} · ${esc(phase(m.phase).name)}</div>
    <div class="page-head">
      <div style="flex:1">
        <h1 class="sm">Module ${m.num} · ${esc(m.title)}</h1>
        <p class="sub">${m.lessons.length} lessons · 1 practical · ${m.test.count ? "1 test" : "test in the workshop"} · about ${m.hours} hours</p>
      </div>
      <div class="ring-side">
        <div class="ring" style="--p:${pct}%"><span>${doneCount(m)}/${m.lessons.length}</span></div>
        <div class="lab">lessons done</div>
      </div>
    </div>

    <div class="split">
      <div class="stack">
        <div class="card">
          <div class="card-head"><h2>What you'll work through</h2><span class="note">${doneCount(m)} of ${m.lessons.length} done</span></div>
          <div class="lessons">
            ${m.lessons.map((l, i) => {
              const done = isDone(m, i);
              const unlocked = i === 0 || isDone(m, i - 1);
              const cls = done ? "done" : unlocked ? "" : "locked";
              const state = done ? `<span class="state done">✓</span>` : unlocked ? `<span class="state current">▸</span>` : `<span class="state locked">•</span>`;
              const tagCls = l.kind === "Video" ? "tag video" : "tag";
              const inner = `<span class="n">${String(i + 1).padStart(2, "0")}</span>
                <span class="t">${esc(l.t)} <span class="${tagCls}">${esc(l.kind)}</span></span>
                <span class="mins">${l.min} min</span>${state}`;
              return unlocked ? `<a class="lesson-row ${cls}" href="${lessonUrl(m, i)}">${inner}</a>`
                              : `<div class="lesson-row ${cls}">${inner}</div>`;
            }).join("")}
          </div>
        </div>

        ${COURSE.videos.filter(v => v.module === m.num).length ? `<div class="card">
          <div class="card-head"><h2>Watch him explain it</h2><span class="note">${COURSE.videos.filter(v => v.module === m.num).length} video${COURSE.videos.filter(v => v.module === m.num).length > 1 ? "s" : ""}</span></div>
          <div class="lessons">
            ${COURSE.videos.filter(v => v.module === m.num).map(v => `<a class="lesson-row" href="video.html?m=${m.slug}&v=${v.id}">
              <span class="n">▶</span><span class="t">${esc(v.title)} <span class="tag video">Video</span></span>
              <span class="mins">${v.min} min</span><span class="state current">▸</span></a>`).join("")}
          </div>
        </div>` : ""}

        <div class="test-strip">
          <span class="trophy">🏆</span>
          <div>
            <h3>Prove you got it</h3>
            <p>${m.test.count ? m.test.count + " questions · " + m.test.pass + "% correct to pass · unlocks after lesson " + m.lessons.length : "No test here. The practical is the assessment"}</p>
          </div>
          ${testReady && m.test.questions.length
            ? `<a class="btn" href="test.html?m=${m.slug}">${testPassed(m) ? "Retake" : "Take the test"}</a>`
            : `<button class="btn quiet" disabled>${testReady ? "Test in the workshop" : "Locked"}</button>`}
        </div>
      </div>

      <aside class="rail">
        <div class="card tight">
          <div class="guide"><div><div class="say">${esc(m.guide)}</div></div></div>
          <div class="rail-title" style="margin-top:18px">By the end you can</div>
          <ul style="margin:0;padding-left:18px;font-size:14px;color:var(--graphite);line-height:1.7">
            ${m.lessons.slice(0, 3).map(l => `<li>${esc(l.t)}</li>`).join("")}
          </ul>
        </div>

        <div class="card tight">
          <div class="rail-title">Real tools, no install fees</div>
          <div class="tools-chips">${toolsFor(m).map(t => `<span class="tool-chip">${esc(t)}</span>`).join("")}</div>
          <div style="font-size:13px;color:var(--ash)">Everything runs on one laptop, no paid tier anywhere.</div>
        </div>

        <div class="card tight test-card">
          <span class="mini-icon">✎</span>
          <h3>Practice your SOC knowledge</h3>
          <p style="margin-bottom:4px">${esc(m.practical.title)}</p>
          <p style="font-size:12.5px;color:var(--ash);margin-bottom:14px">${m.practical.min} min</p>
          <a class="btn quiet block" href="${pracUrl(m)}">${practicalDone(m.practical) ? "Review it" : "Have a go"}</a>
        </div>
      </aside>
    </div>`;
}

function toolsFor(m) {
  const map = { 1: ["VirtualBox", "Splunk Free", "Ubuntu", "Kali"], 2: ["Sysmon", "Splunk"], 3: ["auditd", "journalctl"], 4: ["Wireshark"], 5: ["Splunk"], 6: ["Splunk"], 7: ["Wazuh"], 8: ["ATT&CK Navigator"], 9: ["Sigma"], 10: ["urlscan", "VirusTotal"], 11: ["Wireshark", "Snort"], 12: ["DVWA"], 13: ["Atomic Red Team", "Wazuh"], 14: ["Wazuh", "auditd"], 15: ["Hybrid Analysis", "VirusTotal"], 16: ["—"], 17: ["AbuseIPDB", "OTX"], 18: ["Caldera"], 19: ["Splunk"], 20: ["BOTS v3"], 21: ["Wazuh", "Kali"], 22: ["—"] };
  return map[m.num] || ["Splunk"];
}

/* ---------------- lesson ---------------- */
function renderBlocks(body) {
  return body.map(b => {
    if (b.p) return `<p>${b.p}</p>`;
    if (b.h) return `<h3>${b.h}</h3>`;
    if (b.ul) return `<ul>${b.ul.map(x => `<li>${x}</li>`).join("")}</ul>`;
    if (b.code) return `<pre class="code">${esc(b.code)}</pre>`;
    if (b.callout) return `<div class="callout"><span class="eyebrow">${esc(b.callout.eyebrow)}</span><p>${b.callout.p}</p></div>`;
    return "";
  }).join("");
}

function completeLesson(m, i, silent) {
  if (isDone(m, i)) { toast("Already done"); return; }
  S.lessons[lkey(m, i)] = Date.now();
  save();
  if (window.Cloud && Cloud.ready()) { Cloud.pushLesson(m.id, i); Cloud.pushProfile(S); }
  toast("Lesson done");
  if (!silent) setTimeout(() => App.rerender(), 450);
}

function lessonPage() {
  mount("learn");
  const m = getMod(params.get("m")) || currentModule();
  const i = Math.max(0, Math.min(m.lessons.length - 1, Number(params.get("l") || 0)));
  const l = m.lessons[i];
  const done = isDone(m, i);
  const next = m.lessons[i + 1];
  const nextMod = coreMods().find(x => x.num === m.num + 1);
  const page = $("#page");
  const pct = Math.round((i + 1) / m.lessons.length * 100);
  const note = (S.notes[lkey(m, i)] || "");

  page.innerHTML = `
    <div class="hairline" style="margin:-34px 0 26px"><i style="width:${pct}%"></i></div>
    <div class="lesson-grid">
      <div>
        <div class="crumb"><a href="${modUrl(m)}">Module ${m.num} · ${esc(m.title)}</a> / Lesson ${i + 1} of ${m.lessons.length}</div>
        <h1 class="sm" style="margin-bottom:8px">${esc(l.t)}</h1>
        <p class="sub" style="margin-bottom:28px">${l.min} min ${l.kind.toLowerCase()}${done ? " · done" : ""}</p>

        <div class="prose">
          ${l.body ? renderBlocks(l.body) : `<div class="draft-note">This lesson is still being written. The outline is below, and the full text lands here as the course fills in.</div>
            <p><strong>What this lesson covers:</strong> ${esc(l.t)}.</p>`}
        </div>

        <div class="checkpoint">
          
          <div class="txt">
            <h3>${done ? "Done. Nice." : "Ticks off when you finish"}</h3>
            <p>${done ? "This one is in the bank. Keep going." : "Mark it done once you could explain it to someone else."}</p>
          </div>
          ${done
            ? (next ? `<a class="btn ghost" href="${lessonUrl(m, i + 1)}">Next lesson</a>` : `<a class="btn ghost" href="${modUrl(m)}">Back to the module</a>`)
            : `<button class="btn" onclick="App.finish('${m.slug}',${i})" ${l.body ? "" : "disabled"}>${l.body ? "Mark as done" : "Not written yet"}</button>`}
        </div>

        <div class="transcript" style="margin-top:18px">
          <div class="transcript-head"><span class="l">Your notes on this lesson</span><span class="r" id="nsaved">${note ? "saved" : "not saved"}</span></div>
          <textarea id="note" placeholder="What clicked, what did not, what you want to look up later.">${esc(note)}</textarea>
          <div style="margin-top:10px"><button class="btn ghost sm" onclick="App.saveNote('${m.id}:${i}')">Save note</button></div>
        </div>
      </div>

      <aside class="rail">
        <div>
          <div class="rail-title">In this lesson</div>
          <ul class="contents">
            ${(l.body || []).filter(b => b.h).map((b, n) => `<li><a href="#" class="${n === 0 ? "on" : ""}">${esc(b.h)}</a></li>`).join("") || `<li><a class="on">Overview</a></li>`}
          </ul>
          <div class="divider"></div>
          <div class="next-card">
            <div class="n">Coming next</div>
            ${next
              ? `<div class="t">Lesson ${i + 2} · ${esc(next.t)}</div><div class="m">${next.min} min · ${esc(next.kind)}</div>`
              : nextMod
                ? `<div class="t">Module ${nextMod.num} · ${esc(nextMod.title)}</div><div class="m">End of this module</div>`
                : `<div class="t">End of the course</div><div class="m">The certificate is next</div>`}
            ${done ? "" : `<button class="btn ghost block" onclick="App.finish('${m.slug}',${i})" ${l.body ? "" : "disabled"}>Mark as read</button>`}
          </div>
          <div class="rail-foot">Lesson ${i + 1} of ${m.lessons.length} · ${pct}%</div>
        </div>
      </aside>
    </div>`;
}

function saveNote(k) {
  const v = $("#note").value;
  if (v.trim()) S.notes[k] = v.trim(); else delete S.notes[k];
  save();
  if (window.Cloud && Cloud.ready()) { const [mid, li] = k.split(":"); Cloud.pushNote(mid, Number(li), v.trim()); }
  $("#nsaved").textContent = v.trim() ? "saved" : "not saved";
  toast(v.trim() ? "Note saved" : "Note removed");
}

/* ---------------- video ---------------- */
function videoPage() {
  mount("learn");
  const id = params.get("v");
  const picked = COURSE.videos.find(x => x.id === id);
  const m = getMod(params.get("m")) || (picked ? getModByNum(picked.module) : null) || currentModule();
  const list = COURSE.videos.filter(v => v.module === m.num);
  const v = picked || list[0] || COURSE.videos[0];
  const page = $("#page");

  if (!list.length) {
    page.innerHTML = `<div class="crumb"><a href="${modUrl(m)}">Module ${m.num}</a> / Videos</div>
      <h1 class="sm">No video for this module</h1>
      <p class="sub" style="margin-bottom:26px">Videos are made only for the topics that reading does not teach well. This module is written, not filmed.</p>
      <a class="btn" href="${modUrl(m)}">Back to the module</a>`;
    return;
  }

  page.innerHTML = `
    <div class="crumb"><a href="${modUrl(m)}">Module ${m.num} · ${esc(m.title)}</a> / Video</div>
    <div class="page-head" style="margin-bottom:20px">
      <div style="flex:1">
        <h1 class="sm">${esc(v.title)}</h1>
        <p class="sub">Video · ${v.min} min · voiced narration</p>
      </div>
      <div class="btn-row"><button class="btn ghost sm">Transcript</button><button class="btn quiet sm">Notes</button></div>
    </div>

    <div class="split">
      <div>
        <div class="video-shell">
          <div class="video-frame">
            ${v.file
              ? `<video class="video-el" controls playsinline preload="metadata">
                   <source src="${v.file}" type="video/mp4">
                 </video>`
              : `<div class="video-poster-fallback"></div>
                 <div class="video-tag">Video ${v.n}</div>
                 <div class="subtitle">${esc(v.note)}</div>
                 <div class="controls">
                   <button class="play" aria-label="Play">▶</button>
                   <div class="bar"><i style="width:0%"></i></div>
                   <span class="time">00:00 / ${String(v.min).padStart(2, "0")}:00 · 1×</span>
                 </div>`}
          </div>
          <div class="video-foot">
            ${v.file
              ? `<a class="btn" href="lesson.html?m=${esc(m.slug)}&i=0">Open the lesson</a>`
              : `<button class="btn" disabled>Mark as complete</button>`}
            <a class="btn ghost" href="${modUrl(m)}">Back to the module</a>
            <span class="note">${v.file ? v.min + " min · narrated" : "Video not uploaded yet"}</span>
          </div>
        </div>

        <div class="transcript">
          <div class="transcript-head"><span class="l">His words, as text</span><span class="r">${v.script ? v.script.length + " lines" : "Lands with the video"}</span></div>
          ${v.script
            ? v.script.map(([t, line]) => `<div class="tline"><span class="tt">${esc(t)}</span><p>${esc(line)}</p></div>`).join("")
            : `<p>The transcript appears here, one block per chapter, so you can read the explanation instead of scrubbing back.</p>`}
        </div>
      </div>

      <aside class="rail">
        <div class="card tight">
          <div class="rail-title">What he covers</div>
          <ul class="chapters">
            ${v.chapters.map(([t, name]) => `<li><span class="t">${t}</span><span>${esc(name)}</span></li>`).join("")}
          </ul>
        </div>
        <div class="card tight">
          <div class="guide"><div><div class="who">What this one covers</div><div class="say">${esc(v.note)}</div></div></div>
        </div>
      </aside>
    </div>`;
}

/* ---------------- test ---------------- */
let T = null;

function testPage() {
  mount("learn");
  const m = getMod(params.get("m")) || currentModule();
  const page = $("#page");

  if (!m.test.questions.length) {
    page.innerHTML = `<div class="crumb"><a href="${modUrl(m)}">Module ${m.num}</a> / Test</div>
      <div class="test-wrap"><div class="card" style="text-align:center;padding:48px">
        
        <h2>This module is graded on the practical</h2>
        <p style="color:var(--graphite);max-width:420px;margin:8px auto 22px">This module has no test. Its practical is the assessment, and the lessons are open in the meantime.</p>
        <a class="btn" href="${modUrl(m)}">Back to the module</a>
      </div></div>`;
    return;
  }

  T = { m, i: 0, answers: {}, graded: false };
  drawTest();
}

function drawTest() {
  const { m, i } = T;
  const q = m.test.questions[i];
  const answered = T.answers[i] != null;
  const page = $("#page");

  if (T.graded) return drawResult();

  page.innerHTML = `<div class="test-wrap">
    <div class="test-top">
      <span class="l">Module ${m.num} test · question ${i + 1} of ${m.test.questions.length}</span>
      <div class="dots">${m.test.questions.map((_, n) => `<i class="${n === i ? "on" : T.answers[n] != null ? "past" : ""}"></i>`).join("")}</div>
    </div>
    <div class="q-card">
      <div class="cat">${esc(q.cat)}</div>
      <p class="q">${esc(q.q)}</p>
      <p class="hint">Choose one answer.</p>
      <div class="opts">
        ${q.opts.map((o, n) => `<button class="opt ${T.answers[i] === n ? "sel" : ""}" onclick="App.pick(${n})">
          <span class="k">${"ABCD"[n]}</span><span>${esc(o)}</span></button>`).join("")}
      </div>
      <div class="test-foot">
        <div class="guide small"><div><div class="say">${i === 0 ? "No timer. Pick the one you'd defend." : "One at a time. You can go back."}</div></div></div>
        <button class="btn" ${answered ? "" : "disabled"} onclick="App.next()">${i === m.test.questions.length - 1 ? "Finish" : "Next question"}</button>
      </div>
    </div>
    <div class="test-note">Question ${i + 1} of ${m.test.questions.length} · ${m.test.pass}% correct to pass · one retry</div>
  </div>`;
}

function pick(n) { T.answers[T.i] = n; drawTest(); }
function next() {
  if (T.i < T.m.test.questions.length - 1) { T.i++; drawTest(); }
  else { T.graded = true; grade(); }
}

function grade() {
  const m = T.m;
  const right = m.test.questions.reduce((a, q, n) => a + (T.answers[n] === q.a ? 1 : 0), 0);
  const pct = Math.round(right / m.test.questions.length * 100);
  const pass = pct >= m.test.pass;
  const first = S.tests[m.id] == null;
  S.tests[m.id] = Math.max(S.tests[m.id] || 0, pct);
  save();
  if (window.Cloud && Cloud.ready()) { Cloud.pushTest(m.id, pct, pass); Cloud.pushProfile(S); }
  T.result = { right, pct, pass };
}

function drawResult() {
  const { m } = T;
  const { right, pct, pass } = T.result;
  $("#page").innerHTML = `<div class="test-wrap"><div class="card">
    <div class="result">
      
      <div class="score">${pct}%</div>
      <div class="verdict">${pass ? "That's a pass." : "Not yet."}</div>
      <p>${right} of ${m.test.questions.length} correct. ${pass ? "Module " + (m.num + 1) + " is open." : "You need " + m.test.pass + "% to pass. Read the answers below, then take it again."}</p>
      <div class="btn-row" style="justify-content:center"><a class="btn" href="${modUrl(m)}">Back to the module</a><button class="btn ghost" onclick="App.retake()">Take it again</button></div>
    </div>
  </div>
  <div class="card" style="margin-top:18px">
    <div class="card-head"><h2>The answers</h2><span class="note">Every question, with why</span></div>
    <div class="lessons">
      ${m.test.questions.map((q, n) => `<div class="lesson-row" style="grid-template-columns:34px 1fr;align-items:start;padding:16px 6px">
        <span class="n">${String(n + 1).padStart(2, "0")}</span>
        <span>
          <span class="t">${esc(q.q)}</span>
          <div style="font-size:13.5px;margin-top:6px;color:${T.answers[n] === q.a ? "#1D9E6B" : "#D14343"};font-weight:600">
            ${T.answers[n] === q.a ? "You said" : "Correct"}: ${esc(q.opts[q.a])}
          </div>
          <div style="font-size:13.5px;color:var(--ash);margin-top:4px">${esc(q.why || "")}</div>
        </span></div>`).join("")}
    </div>
  </div></div>`;
}

function retake() { T = { m: T.m, i: 0, answers: {}, graded: false }; drawTest(); }

/* ---------------- practical ---------------- */
function practicalPage() {
  mount("practice");
  const slug = params.get("p");
  const m = coreMods().find(x => x.practical.slug === slug) || nextPractical();
  const p = m.practical;
  const done = practicalDone(p);
  const page = $("#page");

  page.innerHTML = `
    <div class="crumb"><a href="practice.html">Practice</a> / Module ${m.num}</div>
    <div class="page-head">
      <div style="flex:1">
        <h1 class="sm">${esc(p.title)}</h1>
        <p class="sub">Module ${m.num} · ${p.min} min${done ? " · done" : ""}</p>
      </div>
      <div class="btn-row">
        <a class="btn ghost" href="${modUrl(m)}">Back to the module</a>
        <button class="btn" onclick="App.submitPractical('${p.slug}')">${done ? "Submitted" : "Submit practical"}</button>
      </div>
    </div>

    <div class="prac-grid">
      <div>
        <div class="card">
          <div class="brief">
            <div class="txt">${esc(p.brief)}</div>
            <div class="brief-chips">
              <span class="chip">${p.min} min</span>
              <span class="chip">${m.num === 10 ? "2 attachments" : m.lessons.length + " lessons"}</span>
            </div>
          </div>
          <div class="terminal">
            <div class="terminal-bar"><i></i><i></i><i></i><span class="name">lab · module ${m.num}</span></div>
            <pre>${p.terminal || defaultTerminal(m)}</pre>
          </div>
          <div class="good">
            <span class="eyebrow">What good looks like</span>
            <p>${esc(p.good || "You can explain what you did, in order, and what you would check next. Screenshot the moment it worked.")}</p>
          </div>
          <div class="good">
            <span class="eyebrow">Your submission</span>
            <textarea id="answer" placeholder="Paste your key output, the queries you ran, and one line on what surprised you.">${esc(S.practicals[p.slug] && S.practicals[p.slug].answer || "")}</textarea>
            <div style="margin-top:12px"><button class="btn" onclick="App.submitPractical('${p.slug}')">${done ? "Update submission" : "Submit practical"}</button></div>
          </div>
        </div>
      </div>

      <aside class="rail">
        <div class="card tight">
          <div class="rail-title">${p.steps.length} steps to done</div>
          <ul class="steps">
            ${p.steps.map((s, n) => `<li><span class="k ${done ? "done" : n === 0 ? "now" : ""}">${done ? "✓" : n + 1}</span>
              <span><span class="t">${esc(s.t)}</span><div class="s">${esc(s.s)}</div></span></li>`).join("")}
          </ul>
        </div>
        <div class="card tight hint-card">
          <div class="guide"><div><div class="who">A hint</div><div class="say">${esc(p.hint || "Stuck for 20 minutes? Open the troubleshooting appendix, then move on and come back with the question.")}</div></div></div>
          <button class="btn quiet block" onclick="App.showHint('${esc(p.hint || "")}')">Show me the hint</button>
        </div>
      </aside>
    </div>`;
}

function defaultTerminal(m) {
  return `$ # module ${m.num} practical\n$ # snapshot first, then work the steps\n$ course lab --check\n✓ lab reachable\n✓ snapshot present\n✓ tools installed`;
}

function submitPractical(slug) {
  const box = $("#answer");
  const answer = box ? box.value.trim() : "";
  const m = coreMods().find(x => x.practical.slug === slug);
  const first = !S.practicals[slug];
  S.practicals[slug] = { answer, at: Date.now() };
  save();
  if (window.Cloud && Cloud.ready()) { Cloud.pushPractical(slug, answer); Cloud.pushProfile(S); }
  toast(first ? "Practical submitted" : "Submission updated");
  setTimeout(() => App.rerender(), 600);
}

function showHint(h) { toast(h || "Read the step list again, slowly."); }

/* ---------------- practice list ---------------- */
function practicePage() {
  mount("practice");
  const page = $("#page");
  const doneN = coreMods().filter(m => practicalDone(m.practical)).length;
  page.innerHTML = `
    <div class="page-head"><div style="flex:1">
      <h1 class="sm">Practice your SOC knowledge</h1>
      <p class="sub">One practical per module, ${doneN} of ${coreMods().length} done. Every one leaves an artefact you keep.</p>
    </div></div>
    ${COURSE.phases.map(ph => `
      <div class="section-title"><h2>Phase ${ph.id} · ${esc(ph.name)}</h2><span class="note">${phaseMods(ph.id).length} practicals</span></div>
      <div class="mod-grid">
        ${phaseMods(ph.id).map(m => {
          const done = practicalDone(m.practical);
          return `<a class="mod-card ${done ? "done" : ""}" href="${pracUrl(m)}">
            <div class="mn">Module ${String(m.num).padStart(2, "0")}</div>
            <div class="mt">${esc(m.practical.title)}</div>
            <div class="mm">${m.practical.min} min</div>
            <div class="foot"><div class="bar ${done ? "" : "grey"}"><i style="width:${done ? 100 : 0}%"></i></div>
            <div class="fl"><span>${done ? "Submitted" : "Not started"}</span><span>${m.hours}h module</span></div></div>
          </a>`;
        }).join("")}
      </div>`).join("")}`;
}

/* ---------------- progress ---------------- */
function progressPage() {
  mount("progress");
  const page = $("#page");
  const passed = coreMods().filter(testPassed).length;
  const hoursDone = coreMods().reduce((a, m) => a + (m.hours * modPct(m) / 100), 0);
  page.innerHTML = `
    <div class="page-head"><div style="flex:1">
      <h1 class="sm">How you're doing</h1>
      <p class="sub">Everything here is earned in the lessons, not tracked for its own sake.</p>
    </div></div>

    <div class="stat-grid">
      <div class="stat"><div class="lab">Lessons done</div><div class="val">${totalDone()}</div><div class="sub">of ${totalLessons()}</div></div>
      <div class="stat"><div class="lab">Modules passed</div><div class="val">${passed}</div><div class="sub">of ${coreMods().length}</div></div>
      <div class="stat"><div class="lab">Practicals submitted</div><div class="val">${coreMods().filter(m => practicalDone(m.practical)).length}</div><div class="sub">of ${coreMods().length}</div></div>
      <div class="stat"><div class="lab">Hours in</div><div class="val">${Math.round(hoursDone)}</div><div class="sub">of 202 guided</div></div>
    </div>

    <div class="card">
      <div class="card-head"><h2>By phase</h2><span class="note">${overallPct()}% of the course</span></div>
      <div class="bars">
        ${COURSE.phases.map(p => {
          const list = phaseMods(p.id);
          const lessons = list.reduce((a, x) => a + x.lessons.length, 0);
          const done = list.reduce((a, x) => a + doneCount(x), 0);
          const pct = lessons ? Math.round(done / lessons * 100) : 0;
          return `<div class="bar-row"><span class="nm">Phase ${p.id} · ${esc(p.name)}</span><span class="bar"><i style="width:${pct}%"></i></span><span class="v">${pct}%</span></div>`;
        }).join("")}
      </div>
    </div>

    <div class="card" style="margin-top:18px">
      <div class="card-head"><h2>Tests</h2><span class="note">${passed} passed</span></div>
      <div class="lessons">
        ${coreMods().filter(m => m.test.questions.length).map(m => {
          const score = S.tests[m.id];
          return `<a class="lesson-row" href="${modUrl(m)}"><span class="n">${String(m.num).padStart(2, "0")}</span>
            <span class="t">${esc(m.title)}</span>
            <span class="mins">${score == null ? "not taken" : score + "%"}</span>
            <span class="state ${testPassed(m) ? "done" : "locked"}">${testPassed(m) ? "✓" : "•"}</span></a>`;
        }).join("")}
      </div>
    </div>`;
}

/* ---------------- notes ---------------- */
function notesPage() {
  mount("notes");
  const page = $("#page");
  const keys = Object.keys(S.notes);
  page.innerHTML = `
    <div class="page-head"><div style="flex:1">
      <h1 class="sm">Your notes</h1>
      <p class="sub">${keys.length ? keys.length + " notes, saved on this device." : "Every note you save on a lesson lands here."}</p>
    </div></div>
    ${keys.length ? keys.map(k => {
      const [mid, li] = k.split(":");
      const m = mods().find(x => x.id === mid);
      const l = m && m.lessons[Number(li)];
      return `<div class="note-card">
        <div class="h"><span class="t">${esc(l ? l.t : k)}</span><span class="m">Module ${m ? m.num : "?"} · lesson ${Number(li) + 1}</span></div>
        <div style="font-size:15px;color:var(--graphite);white-space:pre-wrap">${esc(S.notes[k])}</div>
        <div style="margin-top:12px"><a class="btn ghost sm" href="${lessonUrl(m, Number(li))}">Open the lesson</a></div>
      </div>`;
    }).join("") : `<div class="card empty"><div>No notes yet. Open a lesson and write one line about what clicked.</div></div>`}`;
}

/* ---------------- path ---------------- */
function pathPage() {
  mount("learn");
  const page = $("#page");
  const cp = currentPhase();
  page.innerHTML = `
    <div class="page-head">
      <div style="flex:1">
        <h1>Your path</h1>
        <p class="sub">22 modules · 5 phases · ${overallPct()}% complete</p>
      </div>
    </div>

    <div class="card" style="padding:34px 30px 26px">
      <div class="phase-line">
        ${COURSE.phases.map(p => {
          const list = phaseMods(p.id);
          const done = list.filter(m => modPct(m) === 100).length;
          const cls = p.id === cp.id ? "now" : p.id < cp.id ? "done" : "";
          return `<div class="phase-node ${cls}">
            <div class="dot">${p.id}</div>
            <div class="nm">${esc(p.name)}</div>
            <div class="ms">${done} of ${list.length} modules</div>
            ${p.id === cp.id ? `<div class="here">You are here</div>` : ""}
          </div>`;
        }).join("")}
      </div>
    </div>

    ${COURSE.phases.map(p => {
      const list = phaseMods(p.id);
      const lessons = list.reduce((a, x) => a + x.lessons.length, 0);
      return `<div id="phase-${p.id}">
        <div class="section-title"><h2>Phase ${p.id} · ${esc(p.name)}</h2><span class="note">${list.length} modules · ${lessons} lessons</span></div>
        <div class="mod-grid">
          ${list.map(m => {
            const pct = modPct(m);
            const done = pct === 100;
            const now = m.num === currentModule().num;
            return `<a class="mod-card ${done ? "done" : ""} ${now ? "now" : ""}" href="${modUrl(m)}">
              <div class="mn">Module ${String(m.num).padStart(2, "0")}</div>
              <div class="mt">${esc(m.title)}</div>
              <div class="mm">${m.lessons.length} lessons · 1 practical</div>
              <div class="foot">
                <div class="bar ${pct ? "" : "grey"}"><i style="width:${pct}%"></i></div>
                <div class="fl"><span>${doneCount(m)} of ${m.lessons.length}</span><span>${done ? "Done" : m.hours + "h"}</span></div>
              </div></a>`;
          }).join("")}
        </div>
      </div>`;
    }).join("")}

    <div class="cert">
      <span class="tr">🏆</span>
      <div><h3>Certificate of completion</h3><p>22 modules · 22 practicals · 2 capstones · unlocks at 100%</p></div>
      <div class="right"><div class="bar"><i style="width:${overallPct()}%"></i></div><span class="note" style="font-size:13px;color:var(--ash)">${overallPct()}%</span></div>
    </div>
    <div style="margin-top:18px;font-size:14px;color:var(--ash)">Everything in one document: <a href="syllabus.pdf" target="_blank" style="color:var(--ink);text-decoration:underline;text-underline-offset:3px">the full syllabus (PDF)</a>.</div>`;
}

/* ---------------- auth ---------------- */
function authPage() {
  mount("learn");
  const page = $("#page");
  const on = window.Cloud && Cloud.ready();

  const shell = (inner) => `<div style="max-width:460px;margin:40px auto 0">
    <div class="card" style="padding:34px">
      
      ${inner}
    </div>
    <div style="text-align:center;font-size:13px;color:var(--ash);margin-top:16px">
      Progress is tied to your account. Signed out, it stays in this browser only.
    </div>
  </div>`;

  if (!on) {
    page.innerHTML = shell(`<h2 style="margin-bottom:8px">Accounts aren't switched on yet</h2>
      <p style="color:var(--graphite);margin:0 0 6px">The site runs on local storage until the Supabase project is connected. Everything still works, it just stays on this device.</p>`);
    return;
  }

  const u = Cloud.user;
  if (u) {
    page.innerHTML = shell(`<h2 style="margin-bottom:6px">You're signed in</h2>
      <p style="color:var(--graphite);margin:0 0 18px">${esc(Cloud.email())}</p>
      <div style="border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin-bottom:14px">
        <div class="eyebrow" style="margin-bottom:6px">Your name</div>
        <div class="namerow" style="margin-bottom:2px">
          <input id="nameinput" type="text" maxlength="24" placeholder="What should we call you?" autocomplete="off" spellcheck="false" value="${esc(S.name || "")}">
          <button class="btn ghost sm" onclick="App.saveName()">Save</button>
        </div>
      </div>
      <button class="btn ghost block" onclick="App.signOut()">Sign out</button>
      <div style="border-top:1px solid var(--line);margin:20px 0 14px"></div>
      <div class="eyebrow" style="margin-bottom:6px">Danger zone</div>
      <p style="color:var(--ash);font-size:13.5px;margin:0 0 12px">Reset clears every lesson tick, test score, practical and note on this account. It cannot be undone.</p>
      <button class="btn quiet block" onclick="App.askReset()">Reset progress</button>`);
    return;
  }

  page.innerHTML = shell(`<h2 style="margin-bottom:6px">Save your progress</h2>
    <p style="color:var(--graphite);margin:0 0 20px">Sign in and your lessons, notes and practicals follow you to any browser.</p>
    <div class="btn-row" style="margin-bottom:18px">
      <button class="btn ghost sm" id="tab-in" onclick="App.authTab('in')">Sign in</button>
      <button class="btn quiet sm" id="tab-up" onclick="App.authTab('up')">Create account</button>
    </div>
    <label class="eyebrow" style="display:block;margin-bottom:6px">Email</label>
    <input id="email" type="email" autocomplete="email" style="width:100%;border:1px solid var(--line);border-radius:14px;padding:13px 15px;font-family:inherit;font-size:15px;margin-bottom:14px">
    <label class="eyebrow" style="display:block;margin-bottom:6px">Password</label>
    <input id="password" type="password" autocomplete="current-password" style="width:100%;border:1px solid var(--line);border-radius:14px;padding:13px 15px;font-family:inherit;font-size:15px;margin-bottom:18px">
    <button class="btn block" id="go" onclick="App.authGo()">Sign in</button>
    <div id="auth-msg" style="font-size:13.5px;color:var(--ash);margin-top:12px;min-height:18px"></div>
    <div style="border-top:1px solid var(--line);margin:18px 0;padding-top:16px">
      <button class="btn quiet block" onclick="App.magic()">Email me a sign-in link instead</button>
    </div>`);
  window.__authMode = "in";
}

function authTab(mode) {
  window.__authMode = mode;
  const t = $("#tab-in"), u = $("#tab-up"), go = $("#go"), pw = $("#password");
  if (!t) return;
  const on = mode === "in";
  t.className = "btn " + (on ? "ghost" : "quiet") + " sm";
  u.className = "btn " + (on ? "quiet" : "ghost") + " sm";
  go.textContent = on ? "Sign in" : "Create account";
  pw.setAttribute("autocomplete", on ? "current-password" : "new-password");
  $("#auth-msg").textContent = "";
}

async function authGo() {
  const email = ($("#email").value || "").trim();
  const password = $("#password").value || "";
  const msg = $("#auth-msg");
  if (!email || !password) { msg.textContent = "Email and password, both."; return; }
  if (password.length < 6) { msg.textContent = "Six characters or more."; return; }
  msg.textContent = "Working…";
  try {
    if (window.__authMode === "up") {
      const res = await Cloud.signUp(email, password);
      if (res && res.session) { Cloud.pushAll(S); location.href = "index.html"; }
      else msg.textContent = "Check your email to confirm the account, then sign in.";
    } else {
      await Cloud.signIn(email, password);
      const remote = await Cloud.pull();
      Cloud.merge(S, remote); save();
      Cloud.pushAll(S);
      location.href = "index.html";
    }
  } catch (e) {
    msg.textContent = (e && e.message) ? e.message : "That did not work. Try again.";
  }
}

async function magic() {
  const email = ($("#email").value || "").trim();
  const msg = $("#auth-msg");
  if (!email) { msg.textContent = "Type your email first."; return; }
  try { await Cloud.magicLink(email); msg.textContent = "Link sent. Check your inbox."; }
  catch (e) { msg.textContent = (e && e.message) || "Could not send the link."; }
}

async function signOut() {
  await Cloud.signOut();
  location.href = "index.html";
}

/* ---------------- boot ---------------- */
function askReset() {
  const m = document.createElement("div");
  m.className = "modal-scrim";
  m.id = "resetmodal";
  m.innerHTML = `<div class="modal">
    <h3>Reset all progress?</h3>
    <p>Every lesson tick, test score, practical submission and note on this account goes back to zero. Your account stays, your name stays.</p>
    <div class="modal-row">
      <button class="btn quiet" onclick="App.closeReset()">Keep my progress</button>
      <button class="btn danger" onclick="App.doReset()">Reset everything</button>
    </div>
  </div>`;
  document.body.appendChild(m);
}
function closeReset() {
  const m = document.getElementById("resetmodal");
  if (m) m.remove();
}
async function doReset() {
  closeReset();
  try { if (window.Cloud && Cloud.ready && Cloud.user) await Cloud.resetAll(); } catch (e) { /* offline: still clear local */ }
  S = fresh();
  save();
  toast("Progress reset");
  setTimeout(() => App.rerender(), 300);
}

function saveName() {
  const el = document.getElementById('nameinput');
  const v = (el && el.value || '').trim().slice(0, 24);
  if (!v) { toast('Type a name first'); return; }
  if (v.includes("@")) { toast('A name, not an email'); return; }
  S.name = v; save();
  try { Cloud.pushProfile(S); } catch (e) {}
  renderRoute();
  toast('Saved. Hello, ' + v);
}

window.App = { finish: (slug, i) => completeLesson(getMod(slug), i), saveName, askReset, closeReset, doReset, saveNote, pick, next, retake, submitPractical, showHint, authTab, authGo, magic, signOut, navigate, rerender: () => renderRoute() };

const MAP = { home, module: modulePage, lesson: lessonPage, video: videoPage, test: testPage, practical: practicalPage, practice: practicePage, progress: progressPage, notes: notesPage, path: pathPage, auth: authPage };
const ROUTES = {
  "": "home", "index.html": "home", "module.html": "module", "lesson.html": "lesson",
  "video.html": "video", "test.html": "test", "practical.html": "practical",
  "practice.html": "practice", "progress.html": "progress", "notes.html": "notes",
  "path.html": "path", "auth.html": "auth"
};
const TITLES = {
  home: "Learn", module: "Module", lesson: "Lesson", video: "Video", test: "Test",
  practical: "Practical", practice: "Practice", progress: "How you're doing",
  notes: "Your notes", path: "Your path", auth: "Sign in"
};

function routeName() {
  const file = location.pathname.split("/").pop() || "";
  return ROUTES[file] || "home";
}

function renderRoute() {
  document.body.classList.remove("home");
  params = new URLSearchParams(location.search);
  const name = routeName();
  (MAP[name] || home)();
  document.title = (TITLES[name] || "Learn") + " — SOC Arena";
  const page = $("#page");
  if (page) { page.classList.remove("in"); void page.offsetWidth; page.classList.add("in"); }
  if (location.hash) {
    const el = document.getElementById(location.hash.slice(1));
    if (el) el.scrollIntoView({ block: "start" });
  } else {
    window.scrollTo(0, 0);
  }
}

function navigate(href) {
  const url = new URL(href, location.href);
  if (url.href === location.href) { renderRoute(); return; }
  history.pushState({}, "", url);
  renderRoute();
}

document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest("a");
  if (!a) return;
  const href = a.getAttribute("href");
  if (!href || a.target === "_blank" || a.hasAttribute("download")) return;
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return;
  e.preventDefault();
  navigate(href);
});

window.addEventListener("popstate", renderRoute);

document.addEventListener("DOMContentLoaded", () => {
  App.rerender = renderRoute;
  renderRoute();
  syncOnBoot(renderRoute);
});


/* ---------- home backdrop: dot-matrix "SOC ARENA" scanline ---------- */
function startHomeDots() {
  const cv = document.querySelector(".hero-dots");
  if (!cv) return;
  const host = cv.parentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const ctx = cv.getContext("2d");
  const PITCH = 12;
  let w = 0, h = 0, mask = null, cols = 0, rows = 0, lastT = 0;

  function buildMask() {
    const off = document.createElement("canvas");
    off.width = Math.max(1, Math.round(w)); off.height = Math.max(1, Math.round(h));
    const o = off.getContext("2d");
    const size = Math.min(w * 0.125, h * 0.30);
    o.font = "800 " + size + "px 'Inter', -apple-system, system-ui, sans-serif";
    o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#fff";
    if ("letterSpacing" in o) o.letterSpacing = Math.round(size * 0.06) + "px";
    o.fillText("SOC ARENA", w / 2, h * 0.62);
    const data = o.getImageData(0, 0, off.width, off.height).data;
    cols = Math.ceil(w / PITCH); rows = Math.ceil(h / PITCH);
    mask = new Uint8Array(cols * rows);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const px = Math.min(off.width - 1, Math.round(i * PITCH + PITCH / 2));
      const py = Math.min(off.height - 1, Math.round(j * PITCH + PITCH / 2));
      mask[j * cols + i] = data[(py * off.width + px) * 4 + 3] > 40 ? 1 : 0;
    }
  }

  function draw(t) {
    const band = ((t * 0.34) % 1) * (h + 220) - 110;
    const drift = Math.sin(t * 0.5) * 6;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const x = i * PITCH + 6 + drift, y = j * PITCH + 6, k = j * cols + i;
      const near = Math.exp(-Math.pow((y - band) / 70, 2));
      if (mask[k]) {
        const a = Math.min(1, 0.17 + near * 0.80);
        ctx.fillStyle = near > 0.25
          ? "rgba(255,206,0," + (a * 0.9).toFixed(3) + ")"
          : "rgba(230,230,242," + a.toFixed(3) + ")";
        ctx.fillRect(x - 2, y - 2, 4, 4);
      } else {
        ctx.fillStyle = "rgba(232,232,242," + (0.022 + near * 0.035).toFixed(3) + ")";
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  }

  function size() {
    w = host.clientWidth; h = host.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + "px"; cv.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildMask();
    draw(lastT);
  }
  size();
  addEventListener("resize", size, { passive: true });
  if (reduce) return;

  const t0 = performance.now();
  let raf = 0, last = 0;
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (ts - last < 33) return;
    last = ts;
    lastT = (ts - t0) / 1000;
    draw(lastT);
  }
  raf = requestAnimationFrame(loop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(loop);
  });
}
