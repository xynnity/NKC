/* New Kachchh Carrier — FUTURE edition: core motion + behaviour */
(() => {
const NKC = window.NKC = {
  whatsapp: "919824162888",               // confirm with client which number takes WhatsApp
  email: "samsujadhani888@gmail.com",
  routes: [                               // approximate road distances from Ahmedabad (km)
    { id: "bhachau",    name: "Bhachau",    lon: 70.35, lat: 23.29, km: 255 },
    { id: "gandhidham", name: "Gandhidham", lon: 70.13, lat: 23.08, km: 300 },
    { id: "anjar",      name: "Anjar",      lon: 70.03, lat: 23.11, km: 315 },
    { id: "bhuj",       name: "Bhuj",       lon: 69.67, lat: 23.25, km: 335 },
    { id: "mundra",     name: "Mundra",     lon: 69.72, lat: 22.84, km: 355 },
    { id: "mandvi",     name: "Mandvi",     lon: 69.35, lat: 22.83, km: 390 }
  ]
};
NKC.waLink = msg => `https://wa.me/${NKC.whatsapp}?text=${encodeURIComponent(msg)}`;

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isLight = () => document.documentElement.dataset.theme === "light";
window.NKC_LIGHT = isLight;

/* ---------- theme switch (dark ⇄ daylight) ---------- */
(() => {
  const btn = document.getElementById("themeBtn"); if (!btn) return;
  const sync = () => {
    const L = isLight();
    document.querySelectorAll("img[data-logo]").forEach(i => i.src = L ? "assets/nkc-header-light.svg" : "assets/nkc-header-dark.svg");
    btn.setAttribute("aria-label", L ? "Switch to dark theme" : "Switch to light theme");
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = L ? "#F4F3EC" : "#070707";
  };
  const apply = () => {
    const L = !isLight();
    if (L) document.documentElement.dataset.theme = "light"; else delete document.documentElement.dataset.theme;
    try { localStorage.setItem("nkc-theme", L ? "light" : "dark"); } catch (e) {}
    sync();
  };
  btn.addEventListener("click", () => {
    if (!document.startViewTransition || reduce) { apply(); return; }
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 900, easing: "cubic-bezier(.7,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
    });
  });
  sync();
})();
const fine = matchMedia("(pointer: fine)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

$$(".js-wa").forEach(a => { a.href = NKC.waLink(a.dataset.msg || "Hello New Kachchh Carrier"); a.target = "_blank"; a.rel = "noopener"; });
const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- text scramble ---------- */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>_-=+*";
function scramble(el, text = el.dataset.text || el.textContent, dur = 900) {
  if (reduce) { el.textContent = text; return; }
  const start = performance.now();
  const tick = now => {
    const p = clamp((now - start) / dur, 0, 1);
    const reveal = Math.floor(p * text.length);
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      out += i < reveal || ch === " " || ch === "." ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
NKC.scramble = scramble;
$$("[data-scramble]").forEach(a => {
  a.dataset.text = a.textContent;
  a.addEventListener("mouseenter", () => scramble(a, a.dataset.text, 420));
});

/* ---------- boot sequence ---------- */
const boot = $("#boot");
const LINES = ["INITIALISING ROUTE GRID", "SYNCING KACHCHH CORRIDOR", "CALIBRATING FLEET", "ALL SYSTEMS ONLINE"];
function finishBoot() {
  boot.classList.add("done");
  document.body.classList.remove("is-loading");
  setTimeout(() => {
    document.body.classList.add("ready");
    $$(".mega .scr").forEach((s, i) => setTimeout(() => scramble(s, s.dataset.text, 900), 250 + i * 140));
  }, 350);
  setTimeout(() => boot.classList.add("gone"), 1300);
}
if (reduce) { boot.classList.add("gone"); document.body.classList.remove("is-loading"); document.body.classList.add("ready"); }
else {
  const seen = sessionStorage.getItem("nkc-boot");
  const dur = seen ? 700 : 2000, t0 = performance.now();
  const bar = $("#bootBar"), pct = $("#bootPct"), line = $("#bootLine");
  const step = now => {
    const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
    bar.style.width = (e * 100) + "%";
    pct.textContent = String(Math.round(e * 100)).padStart(3, "0");
    line.textContent = LINES[Math.min(LINES.length - 1, Math.floor(p * LINES.length))];
    if (p < 1) requestAnimationFrame(step); else { sessionStorage.setItem("nkc-boot", "1"); setTimeout(finishBoot, 180); }
  };
  requestAnimationFrame(step);
}

/* ---------- custom cursor + magnetic ---------- */
if (fine && !reduce) {
  document.documentElement.classList.add("has-cursor");
  const cur = $(".cursor"), dot = $(".c-dot"), ring = $(".c-ring");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; });
  addEventListener("pointerdown", () => cur.classList.add("press"));
  addEventListener("pointerup", () => cur.classList.remove("press"));
  const loop = () => { rx = lerp(rx, mx, .18); ry = lerp(ry, my, .18); ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); };
  loop();
  document.addEventListener("pointerover", e => { if (e.target.closest("a,button,label,[data-tilt],.flip,canvas#holoMap")) cur.classList.add("hover"); });
  document.addEventListener("pointerout", e => { if (e.target.closest("a,button,label,[data-tilt],.flip,canvas#holoMap")) cur.classList.remove("hover"); });
  $$(".magnetic").forEach(m => {
    m.addEventListener("pointermove", e => {
      const r = m.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      m.style.transform = `translate(${x * .22}px,${y * .3}px)`;
      const s = m.querySelector(":scope>span"); if (s) s.style.transform = `translate(${x * .08}px,${y * .1}px)`;
    });
    m.addEventListener("pointerleave", () => { m.style.transform = ""; const s = m.querySelector(":scope>span"); if (s) s.style.transform = ""; });
  });
}

/* ---------- header: clock, solid/hide, progress, menu ---------- */
const hdr = $("#hdr"), prog = $("#progress"), clock = $("#clock");
const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const tickClock = () => { if (clock) clock.textContent = fmt.format(new Date()); };
tickClock(); setInterval(tickClock, 1000);
const menuBtn = $("#menuBtn"), nav = $("#nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open); document.body.style.overflow = open ? "hidden" : "";
});

/* warp wipe on in-page navigation */
const warp = $("#warp");
$$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
  const id = a.getAttribute("href"); const target = id.length > 1 && $(id);
  if (!target) return;
  e.preventDefault();
  if (nav.classList.contains("open")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }
  const svc = a.dataset.service; if (svc) setService(svc);
  const jump = () => { const y = target.getBoundingClientRect().top + scrollY - (id === "#top" ? 0 : parseInt(getComputedStyle(document.documentElement).scrollPaddingTop) || 0); scrollTo({ top: id === "#top" ? 0 : y, behavior: "instant" }); };
  if (reduce) { jump(); return; }
  warp.className = "warp in";
  setTimeout(() => { jump(); warp.className = "warp out"; setTimeout(() => warp.className = "warp", 750); }, 560);
  history.replaceState(null, "", id);
}));

/* active nav link */
const secs = $$("main > section[id]");
const navLinks = $$(".nav a");
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) navLinks.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
secs.forEach(s => io.observe(s));

/* ---------- split headings + reveals ---------- */
$$("h2.split").forEach(h => {
  h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w"><span style="transition-delay:${i * 60}ms">${w}</span></span>`).join(" ");
});
$$(".holo-stage,.holo-panel,.svc,.stats>div,.flip,.crew-card,.term,.ch").forEach((el, i) => { el.classList.add("rv"); el.style.transitionDelay = `${(i % 4) * 90}ms`; });
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }), { threshold: .15 });
$$("h2.split,.rv").forEach(el => rio.observe(el));

/* counters */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = +el.dataset.to, t0 = performance.now();
  const run = now => { const p = clamp((now - t0) / 1600, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(run); };
  reduce ? el.textContent = to : requestAnimationFrame(run);
}), { threshold: .6 });
$$(".count").forEach(c => cio.observe(c));

/* ---------- 3D tilt cards ---------- */
if (fine && !reduce) $$("[data-tilt]").forEach(c => {
  c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c.style.transform = `rotateY(${(px - .5) * 10}deg) rotateX(${(.5 - py) * 8}deg)`;
    c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
  });
  c.addEventListener("pointerleave", () => c.style.transform = "");
});
/* touch: tap flips credential cards */
$$(".flip").forEach(f => {
  f.addEventListener("click", () => { if (!fine) f.classList.toggle("flipped"); });
  f.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f.classList.toggle("flipped"); } });
});

/* ---------- statement: light words as you scroll ---------- */
const st = $("#statement");
if (st) {
  const KEY = /Samsuddin|Kachchh|India|pioneered/;
  st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="wd${KEY.test(w) ? " key" : ""}">${w}</span>`).join(" ");
}
const words = st ? $$(".wd", st) : [];

/* ---------- ticker ---------- */
const tTrack = $("#tickerTrack");
tTrack.innerHTML += tTrack.innerHTML;          // seamless loop
let tX = 0, tDir = 1, lastY = scrollY, vel = 0;

/* ---------- protocol pin ---------- */
const proto = $("#protocol"), track = $("#track"), laneFill = $("#laneFill"), laneTruck = $("#laneTruck"), steps = $$(".step");
const giant = $(".foot-giant");
const speedEl = $("#speed");

function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  hdr.classList.toggle("solid", y > 40);
  const goingDown = y > lastY;
  hdr.classList.toggle("hide", goingDown && y > innerHeight * .9 && !nav.classList.contains("open"));
  vel = clamp(vel + (y - lastY) * .04, -12, 12);
  if (y !== lastY) tDir = goingDown ? 1 : -1;
  lastY = y;

  // pinned horizontal steps
  if (innerWidth > 900) {
    const r = proto.getBoundingClientRect(), total = proto.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    const dist = track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
    track.style.transform = `translate3d(${-p * Math.max(0, dist)}px,0,0)`;
    laneFill.style.transform = `scaleX(${p})`;
    laneTruck.style.left = (p * 100) + "%";
    steps.forEach((s, i) => s.classList.toggle("on", p >= i / steps.length - .02));
  } else steps.forEach(s => { const r = s.getBoundingClientRect(); s.classList.toggle("on", r.top < innerHeight * .7); });

  // statement words
  if (words.length) {
    const r = st.getBoundingClientRect(), p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .4), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("lit", i < n));
  }
  // footer fill
  if (giant) { const r = giant.getBoundingClientRect(); giant.style.setProperty("--fill", clamp((innerHeight - r.top) / (innerHeight * .8), 0, 1) * 100 + "%"); }
}
addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();

/* ---------- HERO warp field (perspective highway) ---------- */
const cv = $("#warpField"), ctx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1, pmx = 0, pmy = 0, tmx = 0, tmy = 0, heroOn = true;
const streaks = [], dust = [];
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resize(); addEventListener("resize", resize);
addEventListener("pointermove", e => { tmx = (e.clientX / innerWidth - .5); tmy = (e.clientY / innerHeight - .5); });
const NS = innerWidth < 700 ? 70 : 150;
const spawn = (s, far = true) => {
  const lane = Math.random();
  s.x = (Math.random() - .5) * 26; s.h = Math.random() < .7 ? .25 + Math.random() * .5 : 1 + Math.random() * 3;
  s.z = far ? 40 + Math.random() * 40 : 1 + Math.random() * 80;
  s.v = .25 + Math.random() * .55; s.c = lane < .62 ? "242,194,48" : lane < .9 ? "255,255,255" : "255,90,70";
  s.w = .6 + Math.random() * 1.6;
  return s;
};
for (let i = 0; i < NS; i++) streaks.push(spawn({}, false));
for (let i = 0; i < 120; i++) dust.push({ x: Math.random(), y: Math.random() * .55, r: Math.random() * 1.2 + .2, t: Math.random() * 6 });
new IntersectionObserver(es => heroOn = es[0].isIntersecting).observe(cv);

let gridOff = 0, boost = 0, last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last) / 16.67; last = now;
  pmx = lerp(pmx, tmx, .05); pmy = lerp(pmy, tmy, .05);
  boost = lerp(boost, Math.abs(vel), .08); vel *= .9;
  // ticker
  tX -= (1.2 + Math.abs(vel) * 1.6) * tDir * dt;
  const half = tTrack.scrollWidth / 2; if (tX <= -half) tX += half; if (tX > 0) tX -= half;
  tTrack.style.transform = `translate3d(${tX}px,0,0)`;
  if (speedEl) speedEl.textContent = String(Math.round(clamp(35 + boost * 9 + Math.sin(now / 900) * 4, 0, 100))).padStart(3, "0");

  if (heroOn && !reduce) {
    const hz = H * (.56 + pmy * .05), vx = W * (.64 + pmx * .08), f = H * .9, camH = 1.6;
    const L = isLight(), GY = L ? "176,128,0" : "242,194,48";
    ctx.clearRect(0, 0, W, H);
    // sky glow
    const g = ctx.createRadialGradient(vx, hz, 0, vx, hz, W * .6);
    g.addColorStop(0, L ? "rgba(242,194,48,.42)" : "rgba(242,194,48,.20)"); g.addColorStop(.35, L ? "rgba(242,194,48,.12)" : "rgba(242,194,48,.05)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // stars
    dust.forEach(d => { d.t += .02 * dt; ctx.fillStyle = L ? `rgba(20,20,18,${.12 + Math.sin(d.t) * .08})` : `rgba(255,255,255,${.25 + Math.sin(d.t) * .2})`; ctx.fillRect(d.x * W, d.y * hz, d.r, d.r); });
    // horizon line
    ctx.strokeStyle = L ? "rgba(150,110,0,.55)" : "rgba(242,194,48,.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(W, hz); ctx.stroke();
    // ground grid: rows
    const spd = (.06 + boost * .02) * dt; gridOff = (gridOff + spd) % 1;
    for (let i = 0; i < 26; i++) {
      const z = (i + 1 - gridOff) * 1.6; const y = hz + camH * f / z;
      if (y > H) continue;
      ctx.strokeStyle = `rgba(${GY},${clamp(.32 - z * .006, .02, .32)})`;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // ground grid: columns converge to vanishing point
    for (let k = -22; k <= 22; k++) {
      const xw = k * 2.2, x1 = vx + xw * f / 1.2, y1 = hz + camH * f / 1.2;
      ctx.strokeStyle = `rgba(${GY},${k === 0 ? 0 : L ? .16 : .10})`;
      ctx.beginPath(); ctx.moveTo(vx, hz); ctx.lineTo(x1, y1); ctx.stroke();
    }
    // centre lane dashes
    for (let i = 0; i < 18; i++) {
      const z1 = (i * 2 + 2 - gridOff * 2) * 1.2, z2 = z1 + 1.1;
      if (z1 < .5) continue;
      const a = hz + camH * f / z1, b = hz + camH * f / z2;
      ctx.strokeStyle = L ? "rgba(20,20,18,.7)" : "rgba(255,255,255,.75)"; ctx.lineWidth = clamp(6 / z1, .5, 6);
      ctx.beginPath(); ctx.moveTo(vx, a); ctx.lineTo(vx, b); ctx.stroke();
    }
    ctx.lineWidth = 1;
    // light streaks
    ctx.globalCompositeOperation = L ? "source-over" : "lighter";
    streaks.forEach(s => {
      const z0 = s.z; s.z -= s.v * (1 + boost * .35) * dt;
      if (s.z < .6) { spawn(s); return; }
      const p = z => [vx + s.x * f / z * .5, hz + (camH - s.h) * f / z];
      const [x0, y0] = p(z0 + 1.8 + boost * .3), [x1, y1] = p(s.z);
      const a = clamp(1 - s.z / 80, 0, 1);
      const gr = ctx.createLinearGradient(x0, y0, x1, y1);
      const sc = L ? (s.c === "255,255,255" ? "20,20,18" : s.c === "242,194,48" ? "214,158,0" : "220,60,45") : s.c;
      gr.addColorStop(0, `rgba(${sc},0)`); gr.addColorStop(1, `rgba(${sc},${a})`);
      ctx.strokeStyle = gr; ctx.lineWidth = s.w * clamp(8 / s.z, .4, 4);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    });
    ctx.globalCompositeOperation = "source-over";
  }
  requestAnimationFrame(frame);
}
if (reduce) { // one static frame
  ctx.clearRect(0, 0, W, H);
}
requestAnimationFrame(frame);

/* ---------- enquiry terminal ---------- */
const form = $("#enquiry"), err = $("#formErr"), tx = $("#tx");
function setService(s) {
  const r = form.querySelector(`input[value="${s === "lease" ? "Truck on Lease" : "Full Load Delivery"}"]`);
  if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
}
const today = new Date();
form.date.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
const MODES = {
  full:  { from: ["from", "Ahmedabad", ""], to: ["to", "", "Bhuj"], goods: ["load", "", "20 tonnes, steel pipes"], date: ["date"], msg: "Pickup address, special handling…" },
  lease: { from: ["where will it run", "", "Ahmedabad–Kachchh"], to: ["lease duration", "", "3 months"], goods: ["truck type / capacity", "", "20 ft, 10 tonnes"], date: ["lease start"], msg: "Number of trucks, anything else…" }
};
const isLease = () => form.service.value === "Truck on Lease";
let mode = null;
function applyMode() {
  const m = isLease() ? "lease" : "full"; if (m === mode) return;
  const cfg = MODES[m];
  ["from", "to", "goods", "date"].forEach(k => {
    const [label, value, ph] = cfg[k], lab = form.querySelector(`[data-k="${k}"]`);
    scramble(lab, "> " + label, 380);
    if (ph !== undefined) form[k].placeholder = ph;
    if (mode !== null || m === "lease") form[k].value = value || "";
  });
  if (m === "lease") form.to.removeAttribute("list"); else form.to.setAttribute("list", "townList");
  form.msg.placeholder = cfg.msg; mode = m;
}
$$('input[name="service"]', form).forEach(r => r.addEventListener("change", applyMode));
applyMode();

const phoneOk = p => /^(\+?91|0)?[6-9]\d{9}$/.test(p.replace(/[\s-]/g, ""));
const compose = () => {
  const f = new FormData(form), v = k => (f.get(k) || "").toString().trim();
  const date = v("date") ? new Date(v("date")).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
  const details = isLease()
    ? [v("from") && `Runs: ${v("from")}`, v("to") && `Duration: ${v("to")}`, v("goods") && `Truck: ${v("goods")}`, date && `Start: ${date}`]
    : [v("to") ? `Route: ${v("from") || "Ahmedabad"} → ${v("to")}` : v("from") && `From: ${v("from")}`, v("goods") && `Load: ${v("goods")}`, date && `Date: ${date}`];
  const lines = ["*New enquiry: New Kachchh Carrier website*", `Service: ${v("service")}`, `Name: ${v("name")}`, `Phone: ${v("phone")}`, ...details, v("msg") && `Notes: ${v("msg")}`].filter(Boolean);
  return { text: lines.join("\n"), name: v("name"), phone: v("phone"), service: v("service") };
};
$$("input", form).forEach(i => i.addEventListener("input", () => { i.removeAttribute("aria-invalid"); err.textContent = ""; }));
$$("[data-via]", form).forEach(b => b.addEventListener("click", () => {
  const m = compose(), noName = !m.name, badPhone = !phoneOk(m.phone);
  form.name.setAttribute("aria-invalid", noName); form.phone.setAttribute("aria-invalid", badPhone);
  if (noName || badPhone) {
    err.textContent = noName && badPhone ? "ERROR: name and a 10-digit mobile number required." : noName ? "ERROR: name required." : "ERROR: enter a valid 10-digit mobile number.";
    (noName ? form.name : form.phone).focus(); return;
  }
  err.textContent = "";
  const go = () => {
    if (b.dataset.via === "wa") window.open(NKC.waLink(m.text), "_blank", "noopener");
    else location.href = `mailto:${NKC.email}?subject=${encodeURIComponent(`Enquiry: ${m.service} (${m.name})`)}&body=${encodeURIComponent(m.text.replace(/\*/g, ""))}`;
  };
  if (reduce) { go(); return; }
  tx.classList.remove("on"); void tx.offsetWidth; tx.classList.add("on");
  // open within the click's user-activation window, then let the bar finish
  go();
  setTimeout(() => tx.classList.remove("on"), 1600);
}));
})();
