// ─────────────────────────────────────────────────────────────
// ✏️ YOUR PROJECTS — edit, add or remove entries here.
// type: "app" or "enterprise". metric, demo and code are optional.
// ─────────────────────────────────────────────────────────────
const projects = [
  {
    type: "enterprise",
    symbol: "∫",
    title: "Transcript Stream",
    description: "Ingests call transcripts and their summaries at scale, streaming them straight into the lakehouse with Databricks Zerobus Ingest.",
    metric: "Streaming ingestion · <b>at scale</b>",
    tags: ["Databricks", "Zerobus Ingest", "Streaming"],
  },
  {
    type: "enterprise",
    symbol: "λ",
    title: "Live Entity Capture",
    description: "Extracts entities in real time as a user speaks and fills in the form on the fly, powered by a realtime GPT model.",
    metric: "Speech → form in <b>real time</b>",
    tags: ["Realtime GPT", "Entity extraction", "Voice"],
  },
  {
    type: "app",
    symbol: "τ",
    title: "Triti",
    description: "A private, encrypted daily journal. Write each day, look back on a calendar, search past entries and discover patterns in Insights.",
    metric: "Encrypted · <b>private by design</b>",
    tags: ["Journal", "Encryption", "Single-page app"],
    demo: "https://jysng.github.io/triti/#/insights",
  },
  {
    type: "app",
    symbol: "∑",
    title: "Antara",
    description: "100 everyday utility apps in one place, free and in the browser. Nothing you enter leaves your device.",
    metric: "<b>100</b> daily-use apps",
    tags: ["Utilities", "Client-side", "Privacy-first"],
    demo: "https://jysng.github.io/daily-use-apps/index.html",
  },
];

// ── Render projects ──────────────────────────────────────────
const grid = document.getElementById("projects");
// Apps first, then enterprise (order within each group follows the list above)
const ordered = [...projects].sort((a, b) => (a.type === "app" ? 0 : 1) - (b.type === "app" ? 0 : 1));
grid.innerHTML = ordered.map(p => `
  <article class="card" data-type="${p.type}">
    <div class="card-top">
      <span class="symbol">${p.symbol}</span>
      <span class="kind ${p.type}">${p.type === "app" ? "App" : "Enterprise"}</span>
    </div>
    <h3>${p.title}</h3>
    <p>${p.description}</p>
    ${p.metric ? `<div class="metric">${p.metric}</div>` : ""}
    <ul class="tags">${p.tags.map(t => `<li>${t}</li>`).join("")}</ul>
    <div class="card-links">
      ${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo →</a>` : ""}
      ${p.code ? `<a href="${p.code}" target="_blank" rel="noopener">Code</a>` : ""}
    </div>
  </article>`).join("");

// Cursor glow on cards
grid.addEventListener("pointermove", e => {
  const card = e.target.closest(".card");
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${e.clientX - r.left}px`);
  card.style.setProperty("--my", `${e.clientY - r.top}px`);
});

// Filters (hidden when every project is the same type)
if (new Set(projects.map(p => p.type)).size < 2) document.querySelector(".filters").style.display = "none";
document.querySelectorAll(".filters button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    grid.querySelectorAll(".card").forEach(c => c.classList.toggle("hidden", f !== "all" && c.dataset.type !== f));
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

// Scroll reveal
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// ── Shared physics state ─────────────────────────────────────
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let v = 0.8;                                   // fraction of c
const gammaOf = v => 1 / Math.sqrt(1 - v * v);

const slider = document.getElementById("velocity");
const vOut = document.getElementById("vOut");
const gammaOut = document.getElementById("gamma");
const tYouOut = document.getElementById("tYou");
const tThemOut = document.getElementById("tThem");

function updateReadouts() {
  vOut.textContent = `${v.toFixed(3)}c`;
  gammaOut.textContent = gammaOf(v).toFixed(3);
}
slider.addEventListener("input", () => { v = parseFloat(slider.value); updateReadouts(); });
updateReadouts();

// ── Starfield (warps a little faster as v rises) ─────────────
const sky = document.getElementById("stars");
const sctx = sky.getContext("2d");
let stars = [];
function sizeSky() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  sky.width = innerWidth * dpr; sky.height = innerHeight * dpr;
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round(Math.min(260, innerWidth * innerHeight / 5000));
  stars = Array.from({ length: count }, () => newStar(Math.random()));
}
function newStar(z = 1) {
  return { x: (Math.random() * 2 - 1), y: (Math.random() * 2 - 1), z, pz: z };
}
function drawSky(dt) {
  const w = innerWidth, h = innerHeight, cx = w / 2, cy = h / 2;
  sctx.clearRect(0, 0, w, h);
  const speed = reduceMotion ? 0 : 0.03 + v * v * 0.35;
  for (const s of stars) {
    s.pz = s.z;
    s.z -= speed * dt;
    if (s.z <= 0.02) { Object.assign(s, newStar(1)); continue; }
    const sx = cx + (s.x / s.z) * cx, sy = cy + (s.y / s.z) * cy;
    const px = cx + (s.x / s.pz) * cx, py = cy + (s.y / s.pz) * cy;
    if (sx < 0 || sx > w || sy < 0 || sy > h) { Object.assign(s, newStar(1)); continue; }
    const a = Math.min(1, (1 - s.z) * 1.3);
    // Doppler hint: stars ahead blue-shift as you go faster
    const tint = v > 0.5 ? `rgba(190,215,255,${a})` : `rgba(255,255,255,${a})`;
    sctx.strokeStyle = tint;
    sctx.lineWidth = (1 - s.z) * 1.8 + 0.3;
    sctx.beginPath(); sctx.moveTo(px, py); sctx.lineTo(sx, sy); sctx.stroke();
  }
}

// ── Light clock ──────────────────────────────────────────────
const lc = document.getElementById("lightclock");
const lctx = lc.getContext("2d");
const PERIOD = 1.4;                  // seconds for a round trip at rest
let restPhase = 0, movePhase = 0, moveX = 0;
let restTicks = 0, moveTicks = 0;
let trail = [];
let tYou = 0, tThem = 0;

function sizeClock() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = lc.getBoundingClientRect();
  lc.width = r.width * dpr; lc.height = r.height * dpr;
  lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  trail = [];
}

const tri = p => { const f = p % 1; return f < 0.5 ? f * 2 : 2 - f * 2; }; // 0→1→0

function drawClock(dt) {
  const r = lc.getBoundingClientRect();
  const w = r.width, h = r.height;
  const split = w * 0.3;
  const top = 46, bottom = h - 46, mirrorW = 34;
  lctx.clearRect(0, 0, w, h);

  const g = gammaOf(v);
  if (!reduceMotion) {
    const prevR = restPhase, prevM = movePhase;
    restPhase += dt / PERIOD;
    movePhase += dt / (PERIOD * g);
    if (Math.floor(restPhase) > Math.floor(prevR)) restTicks++;
    if (Math.floor(movePhase) > Math.floor(prevM)) moveTicks++;
  }

  // divider + labels
  lctx.strokeStyle = "rgba(255,255,255,0.08)";
  lctx.beginPath(); lctx.moveTo(split, 16); lctx.lineTo(split, h - 16); lctx.stroke();
  lctx.font = "11px 'JetBrains Mono', monospace";
  lctx.fillStyle = "#9097ad";
  lctx.fillText("AT REST", 16, 24);
  lctx.fillText(`MOVING · ${v.toFixed(2)}c`, split + 16, 24);
  lctx.fillText(`ticks ${restTicks}`, 16, h - 16);
  lctx.fillText(`ticks ${moveTicks}`, split + 16, h - 16);

  // rest clock
  const rx = split / 2;
  drawMirrors(rx, top, bottom, mirrorW);
  const ry = bottom - tri(restPhase) * (bottom - top);
  drawPhoton(rx, ry);

  // moving clock: same horizontal path for the photon, mirrors drift right
  const left = split + 40, right = w - 40, span = right - left;
  const pxPerSec = span / 3.2;              // c ≈ crossing in ~3s for the visual
  if (!reduceMotion) moveX += v * pxPerSec * dt;
  if (moveX > span) { moveX = 0; trail = []; }
  const mx = left + moveX;
  const my = bottom - tri(movePhase) * (bottom - top);
  trail.push({ x: mx, y: my });
  if (trail.length > 160) trail.shift();

  lctx.lineWidth = 1.5;
  for (let i = 1; i < trail.length; i++) {
    lctx.strokeStyle = `rgba(255,210,122,${(i / trail.length) * 0.6})`;
    lctx.beginPath(); lctx.moveTo(trail[i - 1].x, trail[i - 1].y); lctx.lineTo(trail[i].x, trail[i].y); lctx.stroke();
  }
  drawMirrors(mx, top, bottom, mirrorW);
  drawPhoton(mx, my);

  // visitor clocks
  tYou += dt; tThem += dt / g;
  tYouOut.textContent = `${tYou.toFixed(1)} s`;
  tThemOut.textContent = `${tThem.toFixed(1)} s`;
}

function drawMirrors(x, top, bottom, w) {
  lctx.strokeStyle = "rgba(233,236,245,0.85)";
  lctx.lineWidth = 3; lctx.lineCap = "round";
  lctx.beginPath();
  lctx.moveTo(x - w / 2, top - 6); lctx.lineTo(x + w / 2, top - 6);
  lctx.moveTo(x - w / 2, bottom + 6); lctx.lineTo(x + w / 2, bottom + 6);
  lctx.stroke();
}
function drawPhoton(x, y) {
  const grad = lctx.createRadialGradient(x, y, 0, x, y, 14);
  grad.addColorStop(0, "rgba(255,240,200,1)");
  grad.addColorStop(0.3, "rgba(255,210,122,0.8)");
  grad.addColorStop(1, "rgba(255,210,122,0)");
  lctx.fillStyle = grad;
  lctx.beginPath(); lctx.arc(x, y, 14, 0, Math.PI * 2); lctx.fill();
}

// ── Main loop ────────────────────────────────────────────────
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  drawSky(dt);
  drawClock(dt);
  requestAnimationFrame(frame);
}
addEventListener("resize", () => { sizeSky(); sizeClock(); });
sizeSky(); sizeClock();
requestAnimationFrame(frame);
