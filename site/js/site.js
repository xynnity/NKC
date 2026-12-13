/* New Kachchh Carrier: shared site behaviour */
const NKC = {
  // WhatsApp number in international format, digits only. Confirm with client which number takes WhatsApp.
  whatsapp: "919824162888",
  email: "samsujadhani888@gmail.com",
  // Approximate road distances from Ahmedabad (km). Confirm with client.
  routes: [
    { id: "bhachau",    name: "Bhachau",    lon: 70.35, lat: 23.29, km: 255 },
    { id: "gandhidham", name: "Gandhidham", lon: 70.13, lat: 23.08, km: 300 },
    { id: "anjar",      name: "Anjar",      lon: 70.03, lat: 23.11, km: 315 },
    { id: "bhuj",       name: "Bhuj",       lon: 69.67, lat: 23.25, km: 335 },
    { id: "mundra",     name: "Mundra",     lon: 69.72, lat: 22.84, km: 355 },
    { id: "mandvi",     name: "Mandvi",     lon: 69.35, lat: 22.83, km: 390 }
  ]
};
window.NKC = NKC;

const waLink = msg => `https://wa.me/${NKC.whatsapp}?text=${encodeURIComponent(msg)}`;
NKC.waLink = waLink;

document.querySelectorAll(".js-wa").forEach(a => {
  a.href = waLink(a.dataset.msg || "Hello New Kachchh Carrier");
  a.target = "_blank"; a.rel = "noopener";
});

/* mobile menu */
const menuBtn = document.getElementById("menuBtn"), nav = document.getElementById("nav");
if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
}

/* scroll road: truck drives along the header strip as the page scrolls */
const road = document.querySelector(".scroll-road");
if (road) {
  const done = road.querySelector(".done"), truck = road.querySelector(".truck");
  const upd = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const f = max > 0 ? Math.min(1, scrollY / max) : 0;
    const w = road.clientWidth;
    const x = 20 + f * (w - 40);
    truck.style.left = x + "px";
    done.style.width = x + "px";
  };
  addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
}

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .14, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".rv").forEach(el => io.observe(el));

/* active nav link */
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
if (navLinks.length) {
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main > section").forEach(s => secIO.observe(s));
}

/* split-flap departure board */
const boardBody = document.getElementById("boardBody");
if (boardBody) {
  const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ";
  const flap = (text, len, cls = "") => {
    const el = document.createElement("span");
    el.className = "flap " + cls;
    el.innerHTML = Array.from({ length: len }, () => "<span> </span>").join("");
    el.dataset.len = len;
    return el;
  };
  const setFlap = (el, text, delay = 0) => {
    const cells = [...el.children], t = text.toUpperCase().padEnd(cells.length, " ").slice(0, cells.length);
    cells.forEach((c, i) => {
      let n = 6 + Math.floor(Math.random() * 8);
      setTimeout(function spin() {
        if (n-- > 0) { c.textContent = CH[Math.floor(Math.random() * CH.length)]; setTimeout(spin, 45); }
        else c.textContent = t[i];
      }, delay + i * 35);
    });
  };
  const rows = [];
  for (let i = 0; i < 4; i++) {
    const tr = document.createElement("tr");
    const d = flap("", 10), k = flap("", 6, "amber small"), s = flap("", 9, "small");
    const td = (el, cls) => { const c = document.createElement("td"); if (cls) c.className = cls; c.appendChild(el); return c; };
    const st = document.createElement("span"); st.className = "status"; st.textContent = "Daily";
    tr.append(td(d), td(k, "hide-m"), td(s, "hide-m"), td(st));
    boardBody.appendChild(tr); rows.push({ d, k, s });
  }
  const list = [...NKC.routes.map(r => ({ d: r.name, k: r.km + " KM", s: "FULL LOAD" })),
                { d: "ALL INDIA", k: "ON REQ", s: "FULL LOAD" }, { d: "ON LEASE", k: "ANY", s: "TRUCKS" }];
  let off = 0;
  const show = () => {
    rows.forEach((r, i) => {
      const it = list[(off + i) % list.length];
      setFlap(r.d, it.d, i * 120); setFlap(r.k, it.k, i * 120 + 200); setFlap(r.s, it.s, i * 120 + 300);
    });
    off = (off + 1) % list.length;
  };
  const bIO = new IntersectionObserver(es => {
    if (es[0].isIntersecting) { show(); setInterval(show, 4200); bIO.disconnect(); }
  }, { threshold: .3 });
  bIO.observe(boardBody);
}

/* live clock on the board (IST) */
const clock = document.getElementById("clock");
if (clock) {
  const tick = () => clock.textContent = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }) + " IST";
  tick(); setInterval(tick, 1000);
}

/* coverage grid */
const cov = document.getElementById("coverageGrid");
if (cov) {
  const towns = [...NKC.routes].sort((a, b) => a.km - b.km);
  cov.innerHTML = towns.map((t, i) =>
    `<div class="town rv d${i % 4}"><div><b>${t.name}</b><small>Kachchh · daily</small></div><div class="km">${t.km}<sub>km</sub></div></div>`
  ).join("") +
  `<div class="town rv"><div><b>Sangipuram</b><small>Kachchh · on request</small></div><div class="km">→</div></div>` +
  `<div class="town india rv d1"><div><b>All over India</b><small>Full loads on request</small></div><div class="km">∞</div></div>`;
  cov.querySelectorAll(".rv").forEach(el => io.observe(el));
}

/* process: once visible, the truck drives checkpoint to checkpoint */
const procRoad = document.getElementById("procRoad");
if (procRoad) {
  const steps = [...procRoad.querySelectorAll(".step")], pt = document.getElementById("pTruck");
  let idx = -1, timer = null;
  const go = i => {
    idx = i;
    steps.forEach((s, k) => { s.classList.toggle("on", k <= i); s.classList.toggle("cur", k === i); });
    const t = steps[i];
    if (t && pt) pt.style.left = (t.offsetLeft + 52) + "px";
  };
  const run = () => { if (timer) return; go(0); timer = setInterval(() => go((idx + 1) % steps.length), 1300); };
  steps.forEach((s, i) => s.addEventListener("mouseenter", () => { clearInterval(timer); timer = 1; go(i); }));
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting && run()), { threshold: .4 }).observe(procRoad);
  addEventListener("resize", () => idx >= 0 && go(idx));
}

/* certificate lightbox */
const lb = document.getElementById("lightbox");
if (lb) {
  const body = document.getElementById("lbBody"), closeBtn = document.getElementById("lbClose");
  let opener = null;
  document.querySelectorAll(".cert").forEach(c => c.addEventListener("click", () => {
    body.innerHTML = "";
    body.appendChild(c.querySelector(".paper").cloneNode(true));
    opener = c; lb.classList.add("open"); closeBtn.focus();
  }));
  const close = () => {
    if (!lb.classList.contains("open")) return;
    lb.classList.remove("open"); if (opener) opener.focus({ preventScroll: true });
  };
  // keep Tab inside the dialog while it is open
  lb.addEventListener("keydown", e => { if (e.key === "Tab") { e.preventDefault(); closeBtn.focus(); } });
  closeBtn.addEventListener("click", close);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
}

const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();

