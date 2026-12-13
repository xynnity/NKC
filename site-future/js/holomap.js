/* Holographic corridor: tilted 3D dot-field of Gujarat with rising route arcs and town beacons.
   Drag to orbit, tap a beacon (or a town button) to select. Canvas 2D, no libraries. */
(() => {
  const cv = document.getElementById("holoMap");
  if (!cv || !window.NKC_GEO) return;
  const { GJ, RANN } = window.NKC_GEO, NKC = window.NKC;
  const ctx = cv.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

  // map plane: x east, y south (units ≈ degrees), centred between Kachchh and Ahmedabad
  const C = { lon: 70.95, lat: 22.95 };
  const P = (lon, lat) => ({ x: lon - C.lon, y: (C.lat - lat) * 1.08 });
  const AMD = P(72.58, 23.03);

  // dot field
  const dots = [];
  for (let lat = 24.75; lat > 20.0; lat -= 0.085) for (let lon = 68.1; lon < 74.6; lon += 0.085) {
    if (!inPoly(lon, lat, GJ)) continue;
    const rann = RANN.some(p => inPoly(lon, lat, p)), kutch = lon < 70.55 && lat > 22.74 && !rann;
    const p = P(lon, lat); p.k = rann ? 2 : kutch ? 1 : 0; p.d = Math.hypot(p.x - AMD.x, p.y - AMD.y);
    dots.push(p);
  }
  const routes = NKC.routes.map((r, i) => {
    const t = P(r.lon, r.lat);
    const mx = (AMD.x + t.x) / 2, my = (AMD.y + t.y) / 2 + [-.25, .2, -.05, -.35, .35, .3][i];
    return { ...r, t, c: { x: mx, y: my }, h: .32 + r.km / 1600 };
  });

  // camera
  let W = 0, H = 0, DPR = 1, scale = 1, cx = 0, cy = 0;
  let yaw = -0.05, tilt = 0.74, tYaw = yaw, tTilt = tilt;
  const F = 7;                          // perspective strength
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scale = Math.min(W / 4.5, H / 2.9); cx = W * .5; cy = H * .5;
  }
  resize(); addEventListener("resize", resize);
  function proj(x, y, z = 0) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const xr = x * cs - y * sn, yr = x * sn + y * cs;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const depth = -yr * st - z * ct;
    const k = F / (F + depth);
    return { x: cx + xr * scale * k, y: cy + (yr * ct - z * st) * scale * k, k };
  }
  const qb = (a, c, b, t) => ({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y });

  // selection + panel
  let sel = "bhuj", userPicked = false, selT = 0;
  const btnWrap = document.getElementById("towns"), name = document.getElementById("tName"), km = document.getElementById("tKm"), book = document.getElementById("tBook");
  const btns = {};
  NKC.routes.forEach(r => {
    const b = document.createElement("button"); b.type = "button";
    b.innerHTML = `${r.name}<span>${r.km} km</span>`;
    b.addEventListener("click", () => select(r.id, true));
    btnWrap.appendChild(b); btns[r.id] = b;
  });
  function select(id, byUser) {
    if (byUser) userPicked = true;
    const r = NKC.routes.find(x => x.id === id); if (!r) return;
    const changed = id !== sel; sel = id; selT = performance.now();
    Object.entries(btns).forEach(([k, b]) => b.classList.toggle("on", k === id));
    book.href = NKC.waLink(`Hello New Kachchh Carrier, I need a full load truck from Ahmedabad to ${r.name}.`);
    if (changed || !name.dataset.init) {
      name.dataset.init = 1;
      NKC.scramble ? NKC.scramble(name, r.name, 500) : (name.textContent = r.name);
      const from = +km.textContent || 0, t0 = performance.now();
      const run = now => { const p = clamp((now - t0) / 700, 0, 1); km.textContent = Math.round(lerp(from, r.km, 1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }
  }
  select("bhuj");

  // auto-tour while visible and untouched
  let visible = false;
  new IntersectionObserver(es => visible = es[0].isIntersecting, { threshold: .3 }).observe(cv);
  const order = ["bhachau", "gandhidham", "anjar", "bhuj", "mundra", "mandvi"];
  setInterval(() => { if (!userPicked && visible && !dragging) select(order[(order.indexOf(sel) + 1) % order.length]); }, 3800);

  // drag to orbit + click to pick
  let dragging = false, sx = 0, sy = 0, sYaw = 0, sTilt = 0, moved = 0, hoverId = null;
  const beaconAt = (mx, my) => {
    let best = null, bd = 34;
    routes.forEach(r => {
      [0, r.h * .9].forEach(z => { const p = proj(r.t.x, r.t.y, z); const d = Math.hypot(p.x - mx, p.y - my); if (d < bd) { bd = d; best = r.id; } });
    });
    return best;
  };
  cv.addEventListener("pointerdown", e => { dragging = true; moved = 0; sx = e.clientX; sy = e.clientY; sYaw = tYaw; sTilt = tTilt; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => {
    const r = cv.getBoundingClientRect();
    if (dragging) {
      const dx = e.clientX - sx, dy = e.clientY - sy; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (e.pointerType !== "touch" || Math.abs(dx) > Math.abs(dy)) {
        tYaw = clamp(sYaw + dx * .004, -.9, .7); tTilt = clamp(sTilt - dy * .003, .4, 1.05);
      }
    } else { hoverId = beaconAt(e.clientX - r.left, e.clientY - r.top); cv.style.cursor = hoverId ? "pointer" : ""; }
  });
  const end = e => {
    if (!dragging) return; dragging = false;
    if (moved < 6) { const r = cv.getBoundingClientRect(); const id = beaconAt(e.clientX - r.left, e.clientY - r.top); if (id) select(id, true); }
  };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", () => dragging = false);
  cv.addEventListener("pointerleave", () => hoverId = null);

  const FONT = '600 15px "Space Grotesk", Segoe UI, sans-serif', MONO = '600 11px "JetBrains Mono", Consolas, monospace';
  function chip(x, y, text, on) {
    ctx.font = FONT; const w = ctx.measureText(text).width + 22, h = 28;
    ctx.fillStyle = on ? YH : LT ? "rgba(255,255,255,.96)" : "rgba(14,14,13,.92)"; ctx.strokeStyle = on ? YH : LT ? "rgba(20,20,18,.22)" : "rgba(255,255,255,.28)";
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h - 6, w, h, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = on ? "#0A0A0A" : LT ? "#141414" : "#F4F4EF"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y - h / 2 - 6);
  }

  let t = 0, last = performance.now(), LT = false, Y = "242,194,48", YH = "#F2C230", LAND = "244,244,239", RANNC = "196,160,92";
  function frame(now) {
    const dt = Math.min(50, now - last) / 16.67; last = now;
    if (visible || reduce) {
      t += .016 * dt;
      if (!dragging && !reduce) tYaw += Math.sin(t * .35) * .0006 * dt;     // gentle idle sway
      yaw = lerp(yaw, tYaw, .08); tilt = lerp(tilt, tTilt, .08);
      LT = !!(window.NKC_LIGHT && window.NKC_LIGHT());
      Y = LT ? "222,164,0" : "242,194,48"; YH = LT ? "#E0A800" : "#F2C230";
      LAND = LT ? "28,28,26" : "244,244,239"; RANNC = LT ? "150,112,50" : "196,160,92";
      ctx.clearRect(0, 0, W, H);

      // dot field with ripple from Ahmedabad
      for (const d of dots) {
        const wave = reduce ? 0 : Math.max(0, Math.sin(d.d * 3.2 - t * 2.4)) * .05 * Math.exp(-d.d * .35);
        const p = proj(d.x, d.y, wave);
        const a = d.k === 1 ? .9 : d.k === 2 ? .55 : .26 + wave * 4;
        ctx.fillStyle = d.k === 1 ? `rgba(${LAND},${a})` : d.k === 2 ? `rgba(${RANNC},${a})` : (LT ? `rgba(150,118,40,${Math.min(.75, a * 1.9)})` : `rgba(${Y},${Math.min(.6, a)})`);
        const s = (d.k === 1 ? 2.1 : 1.6) * p.k;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }

      // routes: rising arcs
      ctx.globalCompositeOperation = LT ? "source-over" : "lighter";
      routes.forEach(r => {
        const on = r.id === sel, N = 48;
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const u = i / N, q = qb(AMD, r.c, r.t, u), p = proj(q.x, q.y, Math.sin(Math.PI * u) * r.h);
          i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.strokeStyle = on ? `rgba(${Y},.95)` : `rgba(${Y},.28)`; ctx.lineWidth = on ? 2.6 : 1.2;
        ctx.shadowColor = YH; ctx.shadowBlur = on ? 18 : 0; ctx.stroke(); ctx.shadowBlur = 0;
        // ground shadow
        ctx.beginPath();
        for (let i = 0; i <= N; i++) { const u = i / N, q = qb(AMD, r.c, r.t, u), p = proj(q.x, q.y, 0); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
        ctx.setLineDash([3, 6]); ctx.strokeStyle = on ? `rgba(${Y},.45)` : `rgba(${Y},.12)`; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
        // travelling pulses
        for (let n = 0; n < (on ? 3 : 1); n++) {
          const u = ((t * (on ? .35 : .2) + n / 3 + r.km / 1000) % 1), q = qb(AMD, r.c, r.t, u), p = proj(q.x, q.y, Math.sin(Math.PI * u) * r.h);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, on ? 14 : 8);
          g.addColorStop(0, LT ? "rgba(255,255,255,1)" : "rgba(255,240,190,1)"); g.addColorStop(.3, `rgba(${Y},.8)`); g.addColorStop(1, `rgba(${Y},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, on ? 14 : 8, 0, 7); ctx.fill();
        }
      });
      ctx.globalCompositeOperation = "source-over";

      const labels = [];
      const placeLabels = () => {
        ctx.font = FONT;
        const placed = [];
        labels.sort((p, q) => q.pri - p.pri).forEach(l => {
          const w = ctx.measureText(l.text).width + 22, h = 28;
          const tries = [0, -34, 34, -68, 68, -102, 102];
          let dy = 0;
          for (const d of tries) {
            const r = { x: l.x - w / 2, y: l.y - h - 6 + d, w, h };
            if (!placed.some(p => r.x < p.x + p.w + 4 && r.x + r.w + 4 > p.x && r.y < p.y + p.h + 3 && r.y + r.h + 3 > p.y)) { dy = d; placed.push(r); break; }
            if (d === tries[tries.length - 1]) { dy = d; placed.push(r); }
          }
          l.dy = dy;
        });
        labels.forEach(l => {
          if (l.dy) { ctx.strokeStyle = l.on ? `rgba(${Y},.8)` : LT ? "rgba(20,20,18,.35)" : "rgba(255,255,255,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x, l.y + l.dy - 6); ctx.stroke(); }
          chip(l.x, l.y + l.dy, l.text, l.on);
        });
      };
      // beacons (sorted far → near)
      const bs = routes.map(r => ({ r, base: proj(r.t.x, r.t.y, 0) })).sort((a, b) => a.base.k - b.base.k);
      bs.forEach(({ r, base }) => {
        const on = r.id === sel, hov = r.id === hoverId, top = proj(r.t.x, r.t.y, on ? .55 : .32);
        const g = ctx.createLinearGradient(base.x, base.y, top.x, top.y);
        g.addColorStop(0, on ? `rgba(${Y},.95)` : LT ? "rgba(20,20,18,.6)" : "rgba(255,255,255,.7)"); g.addColorStop(1, `rgba(${Y},0)`);
        ctx.strokeStyle = g; ctx.lineWidth = on ? 3 : 2; ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
        // base ring pulse
        const pr = ((now - selT) / 1200) % 1;
        if (on && !reduce) { ctx.strokeStyle = `rgba(${Y},${1 - pr})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(base.x, base.y, 6 + pr * 26, (6 + pr * 26) * Math.cos(tilt), 0, 0, 7); ctx.stroke(); }
        ctx.fillStyle = on ? YH : LT ? "#141414" : "#F4F4EF"; ctx.beginPath(); ctx.arc(base.x, base.y, on ? 5 : 3.5, 0, 7); ctx.fill();
        labels.push({ x: top.x, y: top.y, text: r.name, on: on || hov, pri: on ? 2 : hov ? 1 : 0 });
      });
      placeLabels();

      // Ahmedabad hub pillar
      const hb = proj(AMD.x, AMD.y, 0), ht = proj(AMD.x, AMD.y, .8);
      const hg = ctx.createLinearGradient(hb.x, hb.y, ht.x, ht.y); hg.addColorStop(0, YH); hg.addColorStop(1, `rgba(${Y},0)`);
      ctx.strokeStyle = hg; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hb.x, hb.y); ctx.lineTo(ht.x, ht.y); ctx.stroke();
      const hp = reduce ? .5 : (t * .6) % 1;
      ctx.strokeStyle = `rgba(${Y},${1 - hp})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(hb.x, hb.y, 8 + hp * 50, (8 + hp * 50) * Math.cos(tilt), 0, 0, 7); ctx.stroke();
      ctx.fillStyle = YH; ctx.beginPath(); ctx.arc(hb.x, hb.y, 7, 0, 7); ctx.fill();
      ctx.font = MONO; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillStyle = LT ? "#7A5A00" : YH;
      ctx.fillText("AHMEDABAD · NAROL HUB", ht.x, ht.y - 6);

      // region labels
      ctx.font = MONO; ctx.fillStyle = LT ? "rgba(20,20,18,.42)" : "rgba(255,255,255,.35)"; ctx.textBaseline = "middle";
      [["RANN OF KACHCHH", 70.0, 24.15], ["GULF OF KACHCHH", 69.4, 22.55], ["SAURASHTRA", 70.9, 21.8], ["ARABIAN SEA", 68.9, 21.3]].forEach(([s, lo, la]) => { const p = proj(P(lo, la).x, P(lo, la).y, 0); ctx.fillText(s, p.x, p.y); });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
