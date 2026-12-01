/* ==========================================================
   Lila Olivo Viajes y Excursiones — «Pase de abordar»
   Sin dependencias. Todo lo que oculta contenido se activa con la
   clase `rev` (la pone este archivo) y tiene respaldo por geometría.
   ========================================================== */
"use strict";

/* Número de WhatsApp: único lugar donde vive (formato 52 + 10 dígitos). */
const WHATSAPP_NUMBER = "524491641971";

(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RAD = Math.PI / 180;

  root.classList.add("js", "rev");

  /* ---------- WhatsApp ---------- */
  const waUrl = (msg) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  function bindWa(el) {
    if (!WHATSAPP_NUMBER) { el.hidden = true; return; }
    el.href = waUrl(el.dataset.wa);
    el.target = "_blank";
    el.rel = "noopener";
  }
  $$("[data-wa]").forEach(bindWa);

  /* ---------- Cargador ---------- */
  (function loader() {
    const ld = $("#loader");
    const bar = $("#ldBar");
    const num = $("#ldNum");
    if (!ld) { root.classList.add("ready"); return; }
    const t0 = performance.now();
    let loaded = document.readyState === "complete";
    let closed = false;
    window.addEventListener("load", () => { loaded = true; });
    const C = 213.6;
    function close() {
      if (closed) return;
      closed = true;
      bar.style.strokeDashoffset = 0;
      num.textContent = "100";
      ld.classList.add("done");
      root.classList.add("ready");
      setTimeout(() => ld.remove(), 700);
    }
    function tick(now) {
      if (closed) return;
      const t = now - t0;
      const p = clamp(t / 1700);
      const e = 1 - Math.pow(1 - p, 2);
      bar.style.strokeDashoffset = C * (1 - e);
      num.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if ((p >= 1 && loaded) || t >= 1800 || (loaded && t > 1300)) { close(); return; }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(close, 2200);
    setTimeout(() => root.classList.add("ready"), 2400);
  })();

  /* ---------- Header y menú ---------- */
  const hdr = $("#hdr");
  const burger = $("#burger");
  const menu = $("#menu");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
  }
  burger.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width:900px)").addEventListener("change", (m) => { if (m.matches) setMenu(false); });

  /* ---------- Revelado con respaldo por geometría ---------- */
  const revealables = $$("[data-reveal]");
  const zoo = $(".zoo");
  const pending = new Set(revealables);
  const show = (el) => { el.classList.add("is-in"); pending.delete(el); if (io) io.unobserve(el); };
  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) show(en.target); });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealables.forEach((el) => io.observe(el));
  }
  function geoReveal() {
    const vh = window.innerHeight;
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) show(el);
    });
  }

  /* ---------- Parallax genérico ---------- */
  const parEls = $$("[data-par]");
  const parCols = $$("[data-par-col]");
  function parallax() {
    const vh = window.innerHeight;
    const q = (host) => {
      const r = host.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return null;
      return clamp((vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2), -1, 1);
    };
    parEls.forEach((el) => {
      const v = q(el.parentElement);
      if (v === null) return;
      el.style.transform = "translate3d(0," + (v * parseFloat(el.dataset.par)).toFixed(1) + "px,0)";
    });
    parCols.forEach((col) => {
      const v = q(col.parentElement);
      if (v === null) return;
      col.style.setProperty("--py", (v * parseFloat(col.dataset.parCol)).toFixed(1) + "px");
    });
  }

  /* ---------- Globo 3D del hero ---------- */
  const globe = (function () {
    const cv = $("#globe");
    if (!cv || !cv.getContext) return { draw() {} };
    const ctx = cv.getContext("2d");
    const vec = (lat, lon) => {
      const a = lat * RAD, o = lon * RAD;
      return [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)];
    };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const AGS = [21.88, -102.29];
    const dests = [
      { n: "Puerto Vallarta", l: "Vallarta", lat: 20.65, lon: -105.23, label: true },
      { n: "Mazatlán", lat: 23.22, lon: -106.42 },
      { n: "Manzanillo", lat: 19.11, lon: -104.34 },
      { n: "Ixtapa", l: "Ixtapa", lat: 17.67, lon: -101.55, label: true },
      { n: "Cancún", l: "Cancún", lat: 21.16, lon: -86.85, label: true },
      { n: "Los Cabos", l: "Los Cabos", lat: 22.89, lon: -109.91, label: true },
      { n: "Guayabitos", lat: 21.01, lon: -105.27 },
      { n: "Guadalajara", lat: 20.67, lon: -103.35 }
    ];
    const a0 = vec(AGS[0], AGS[1]);
    const STEPS = 56;
    dests.forEach((d) => {
      d.v = vec(d.lat, d.lon);
      const w = Math.acos(Math.min(1, dot(a0, d.v)));
      d.arc = [];
      for (let i = 0; i <= STEPS; i++) {
        const t = i / STEPS;
        const s = Math.sin(w);
        const k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
        const r = 1 + 0.18 * Math.sin(Math.PI * t) * Math.min(1, w * 3.2);
        d.arc.push([(a0[0] * k1 + d.v[0] * k2) * r, (a0[1] * k1 + d.v[1] * k2) * r, (a0[2] * k1 + d.v[2] * k2) * r]);
      }
    });
    const N = 1800, pts = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), th = i * 2.399963;
      const v = [r * Math.cos(th), r * Math.sin(th), y];
      const lat = Math.asin(y) / RAD, lon = Math.atan2(v[1], v[0]) / RAD;
      pts.push({ v, mex: lat > 14 && lat < 33 && lon > -118 && lon < -86 });
    }
    let w = 0, dpr = 1, vis = true;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(w * dpr);
    }
    const mixc = (t) => [Math.round(lerp(229, 91, t)), Math.round(lerp(18, 45, t)), Math.round(lerp(125, 126, t))];

    function draw(t) {
      if (!w) resize();
      if (!w) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, w);
      const R = w * 0.4, cx = w / 2, cy = w / 2;
      const lon0 = -102 + 30 * Math.sin(t / 4500), lat0 = 18;
      const out = vec(lat0, lon0);
      const east = [-Math.sin(lon0 * RAD), Math.cos(lon0 * RAD), 0];
      const north = [-Math.sin(lat0 * RAD) * Math.cos(lon0 * RAD), -Math.sin(lat0 * RAD) * Math.sin(lon0 * RAD), Math.cos(lat0 * RAD)];
      const P = (v) => {
        const x = dot(v, east), y = dot(v, north), z = dot(v, out);
        return { x: cx + x * R, y: cy - y * R, z, vis: z > -0.02 || x * x + y * y > 1 };
      };
      /* esfera esmerilada */
      ctx.save();
      ctx.shadowColor = "rgba(29,168,236,.55)";
      ctx.shadowBlur = R * 0.22;
      const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, "rgba(255,255,255,.92)");
      g.addColorStop(0.35, "rgba(29,168,236,.65)");
      g.addColorStop(1, "rgba(11,77,162,.92)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      /* puntos */
      for (let i = 0; i < N; i++) {
        const p = P(pts[i].v);
        if (p.z <= 0) continue;
        ctx.fillStyle = pts[i].mex ? "rgba(255,255,255," + (0.45 + 0.5 * p.z) + ")" : "rgba(255,255,255," + (0.12 + 0.35 * p.z) + ")";
        const s = pts[i].mex ? 1.7 : 1.1;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      /* arcos y cometas */
      dests.forEach((d, i) => {
        const proj = d.arc.map(P);
        ctx.lineWidth = 1.6; ctx.lineCap = "round";
        for (let k = 0; k < STEPS; k++) {
          if (!proj[k].vis || !proj[k + 1].vis) continue;
          const c = mixc(k / STEPS);
          ctx.strokeStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",.55)";
          ctx.beginPath(); ctx.moveTo(proj[k].x, proj[k].y); ctx.lineTo(proj[k + 1].x, proj[k + 1].y); ctx.stroke();
        }
        const per = 4800 + i * 420;
        const ph = ((t / per) + i * 0.173) % 1;
        const idxAt = (u) => clamp(Math.round(u * STEPS), 0, STEPS);
        const head = idxAt(ph), tail = idxAt(ph - 0.15);
        for (let k = tail; k < head; k++) {
          if (!proj[k].vis || !proj[k + 1].vis) continue;
          const a = (k - tail) / Math.max(1, head - tail);
          ctx.strokeStyle = "rgba(255,255,255," + (0.15 + 0.8 * a) + ")";
          ctx.lineWidth = 1 + 2.4 * a;
          ctx.beginPath(); ctx.moveTo(proj[k].x, proj[k].y); ctx.lineTo(proj[k + 1].x, proj[k + 1].y); ctx.stroke();
        }
        const h = proj[head];
        if (h.vis && head > 0) {
          const pv = proj[head - 1];
          const ang = Math.atan2(h.y - pv.y, h.x - pv.x);
          ctx.save();
          ctx.shadowColor = "#E5127D"; ctx.shadowBlur = 12;
          ctx.translate(h.x, h.y); ctx.rotate(ang);
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.moveTo(7, 0); ctx.lineTo(-5, 4.5); ctx.lineTo(-2.5, 0); ctx.lineTo(-5, -4.5); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      });
      /* pines */
      const pin = (v, big, label, i) => {
        const p = P(v);
        if (p.z <= 0.02) return;
        const pulse = ((t / 1400) + i * 0.21) % 1;
        ctx.strokeStyle = "rgba(255,255,255," + (0.7 * (1 - pulse)) + ")"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, (big ? 5 : 3) + pulse * (big ? 16 : 11), 0, 7); ctx.stroke();
        ctx.fillStyle = big ? "#E5127D" : "#fff";
        ctx.beginPath(); ctx.arc(p.x, p.y, big ? 5 : 3, 0, 7); ctx.fill();
        if (big) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); }
        if (label) {
          ctx.font = "700 " + Math.max(11, w * 0.021) + "px Manrope, sans-serif";
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = "rgba(255,255,255,.88)";
          const lx = p.x + 9, ly = p.y - 9;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(lx - 5, ly - 13, tw + 10, 18, 9); else ctx.rect(lx - 5, ly - 13, tw + 10, 18);
          ctx.fill();
          ctx.fillStyle = "#2E1650"; ctx.fillText(label, lx, ly);
        }
      };
      pin(a0, true, "Aguascalientes", 0);
      dests.forEach((d, i) => pin(d.v, false, d.label ? d.l : null, i + 1));
    }
    return { draw, resize, setVis(v) { vis = v; }, get vis() { return vis; }, el: cv };
  })();

  /* ---------- Radar de destinos ---------- */
  const radar = (function () {
    const cv = $("#radar");
    if (!cv || !cv.getContext) return null;
    const ctx = cv.getContext("2d");
    const AGS = { lat: 21.88, lon: -102.29 };
    const data = [
      { n: "Mazatlán", lat: 23.22, lon: -106.42, t: "Puerto de mar y malecón.", img: "022-whatsapp-image-20261130-150127.jpg", alt: "Hotel frente al mar con alberca" },
      { n: "Puerto Vallarta", lat: 20.65, lon: -105.23, t: "Malecón, playas y Zona Romántica.", img: "vallarta-playa.jpg", alt: "Playa de Puerto Vallarta con muelle iluminado" },
      { n: "Nuevo Vallarta", lat: 20.7, lon: -105.3, t: "Resorts y playa tranquila.", img: "022-whatsapp-image-20261130-150127.jpg", alt: "Hotel frente al mar con alberca" },
      { n: "Guayabitos", lat: 21.01, lon: -105.27, t: "Playa familiar en la Riviera Nayarit.", img: "022-whatsapp-image-20261130-150127.jpg", alt: "Hotel frente al mar con alberca" },
      { n: "Ixtapa", lat: 17.67, lon: -101.55, t: "Hoteles frente al mar en Guerrero.", img: "ixtapa-hoteles.jpg", alt: "Hoteles con albercas frente al mar en Ixtapa" },
      { n: "Manzanillo", lat: 19.11, lon: -104.34, t: "Bahías del Pacífico colimense.", img: "022-whatsapp-image-20261130-150127.jpg", alt: "Hotel frente al mar con alberca" },
      { n: "Cancún", lat: 21.16, lon: -86.85, t: "Caribe de arena blanca.", img: "cancun-playa.jpg", alt: "Viajera en la playa de arena blanca de Cancún" },
      { n: "Los Cabos", lat: 22.89, lon: -109.91, t: "Desierto, mar y resorts.", img: "cabos-resort.jpg", alt: "Hotel de adobe con alberca frente al mar en Los Cabos" }
    ];
    const hav = (a, b, c, d) => {
      const dLat = (c - a) * RAD, dLon = (d - b) * RAD;
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin(dLon / 2) ** 2;
      return 12742 * Math.asin(Math.sqrt(h));
    };
    data.forEach((d) => {
      d.km = hav(AGS.lat, AGS.lon, d.lat, d.lon);
      const y = Math.sin((d.lon - AGS.lon) * RAD) * Math.cos(d.lat * RAD);
      const x = Math.cos(AGS.lat * RAD) * Math.sin(d.lat * RAD) - Math.sin(AGS.lat * RAD) * Math.cos(d.lat * RAD) * Math.cos((d.lon - AGS.lon) * RAD);
      d.brg = (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI);
    });
    const DMAX = Math.max(...data.map((d) => d.km)) * 1.12;
    const rings = [250, 600, 1000, 1600];
    let active = 0, w = 0, dpr = 1, t0 = null, vis = false, auto = true;
    const tabs = $$("#radTabs button");
    const rpName = $("#rpName"), rpTxt = $("#rpTxt"), rpKm = $("#rpKm"), rpImg = $("#rpImg"), rpCta = $("#rpCta"), panel = $("#radPanel");

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr);
    }
    function set(i, user) {
      active = i;
      if (user) auto = false;
      tabs.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      const d = data[i];
      panel.setAttribute("aria-labelledby", "tab-" + i);
      rpName.textContent = d.n;
      rpTxt.textContent = d.t;
      rpKm.textContent = "≈ " + (Math.round(d.km / 10) * 10).toLocaleString("es-MX") + " km en línea recta desde Aguascalientes";
      rpImg.src = "assets/img/" + d.img; rpImg.alt = d.alt;
      rpCta.querySelector("span").textContent = "Cotizar " + d.n;
      rpCta.dataset.wa = "Hola, quiero cotizar un viaje a " + d.n + ".";
      bindWa(rpCta);
    }
    tabs.forEach((b, i) => {
      b.addEventListener("click", () => set(i, true));
      b.addEventListener("keydown", (e) => {
        let n = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % tabs.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i + tabs.length - 1) % tabs.length;
        if (n !== null) { e.preventDefault(); set(n, true); tabs[n].focus(); }
      });
    });
    const info = $(".radar__info");
    if (info) ["pointerdown", "focusin"].forEach((ev) => info.addEventListener(ev, () => { auto = false; }));
    setInterval(() => { if (auto && vis && !document.hidden) set((active + 1) % data.length, false); }, 4000);
    set(0, false);

    function draw(t) {
      if (!w) resize();
      if (!w) return;
      if (t0 === null) t0 = t;
      const ap = clamp((t - t0) / 1300);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, w);
      const c = w / 2, R = w * 0.46;
      const rr = (km) => R * Math.sqrt(km / DMAX) * smooth(ap);
      /* anillos */
      ctx.lineWidth = 1;
      rings.forEach((km, i) => {
        ctx.strokeStyle = "rgba(127,211,255," + (0.25 - i * 0.03) + ")";
        ctx.beginPath(); ctx.arc(c, c, rr(km), 0, 7); ctx.stroke();
        if (ap > 0.8) { ctx.fillStyle = "rgba(127,211,255,.55)"; ctx.font = "500 " + Math.max(9, w * 0.018) + "px JetBrains Mono, monospace"; ctx.fillText(km + " km", c + 4, c - rr(km) + 12); }
      });
      ctx.strokeStyle = "rgba(127,211,255,.18)";
      ctx.beginPath(); ctx.moveTo(c - R, c); ctx.lineTo(c + R, c); ctx.moveTo(c, c - R); ctx.lineTo(c, c + R); ctx.stroke();
      /* barrido */
      const th = ((t / 6000) * 2 * Math.PI) % (2 * Math.PI);
      const base = th - Math.PI / 2;
      const Rs = rr(rings[3] * 1.1);
      for (let k = 0; k < 28; k++) {
        ctx.fillStyle = "rgba(29,168,236," + (0.3 * (1 - k / 28)) + ")";
        ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, Rs, base - (k + 1) * 0.035, base - k * 0.035); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "rgba(127,211,255,.9)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + Math.cos(base) * Rs, c + Math.sin(base) * Rs); ctx.stroke();
      /* blips */
      data.forEach((d, i) => {
        const appear = clamp((t - t0 - 500 - i * 140) / 400);
        if (appear <= 0) return;
        const r = R * Math.sqrt(d.km / DMAX);
        const x = c + Math.sin(d.brg) * r, y = c - Math.cos(d.brg) * r;
        const diff = (th - d.brg + 2 * Math.PI) % (2 * Math.PI);
        const glow = Math.max(0, 1 - diff / 1.7);
        const on = i === active;
        if (on) {
          ctx.save();
          ctx.setLineDash([5, 6]); ctx.lineDashOffset = -t / 40;
          ctx.strokeStyle = "rgba(255,120,190,.9)"; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(x, y); ctx.stroke();
          ctx.restore();
        }
        const rad = (on ? 7 : 4) * appear;
        ctx.save();
        ctx.shadowColor = on ? "#E5127D" : "#1DA8EC"; ctx.shadowBlur = on ? 20 : 4 + glow * 16;
        ctx.fillStyle = on ? "#FF5CAE" : "rgba(127,211,255," + (0.35 + 0.65 * glow) + ")";
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
        ctx.restore();
        if (on) {
          const pulse = (t / 1000) % 1;
          ctx.strokeStyle = "rgba(255,92,174," + (1 - pulse) + ")"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, 8 + pulse * 18, 0, 7); ctx.stroke();
        }
        ctx.fillStyle = on ? "#fff" : "rgba(255,255,255,.6)";
        ctx.font = (on ? "700 " : "500 ") + Math.max(10, w * 0.022) + "px Manrope, sans-serif";
        const tx = Math.sin(d.brg) > 0.2 ? x - ctx.measureText(d.n).width - 10 : x + 10;
        ctx.globalAlpha = appear;
        ctx.fillText(d.n, tx, y + 4);
        ctx.globalAlpha = 1;
      });
      /* centro */
      const pc = (t / 1500) % 1;
      ctx.strokeStyle = "rgba(229,18,125," + (1 - pc) + ")"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c, c, 6 + pc * 22, 0, 7); ctx.stroke();
      ctx.save(); ctx.shadowColor = "#E5127D"; ctx.shadowBlur = 16;
      ctx.fillStyle = "#E5127D"; ctx.beginPath(); ctx.arc(c, c, 6, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#fff"; ctx.font = "700 " + Math.max(10, w * 0.02) + "px Manrope, sans-serif";
      ctx.fillText("AGS", c + 10, c + 18);
    }
    return { draw, resize, el: cv, setVis(v) { vis = v; if (v && t0 === null) t0 = null; }, get vis() { return vis; } };
  })();

  /* ---------- Bucle de canvas (pausa fuera de pantalla y en pestaña oculta) ---------- */
  const canvases = [globe, radar].filter(Boolean);
  canvases.forEach((c) => {
    c.isVisible = false;
    if (!c.el) return;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => { es.forEach((e) => { c.isVisible = e.isIntersecting; if (c.setVis) c.setVis(e.isIntersecting); }); }).observe(c.el);
    } else { c.isVisible = true; }
  });
  function loop(now) {
    if (!document.hidden) canvases.forEach((c) => { if (c.isVisible) c.draw(now); });
    requestAnimationFrame(loop);
  }
  function resizeCanvases() { canvases.forEach((c) => { if (c.resize) c.resize(); }); }
  if (reduced) {
    canvases.forEach((c) => { c.isVisible = false; });
    const still = () => { resizeCanvases(); globe.draw && globe.draw(2400); if (radar) { radar.draw(0); radar.draw(9000); } };
    window.addEventListener("load", still); window.addEventListener("resize", still);
  } else {
    requestAnimationFrame(loop);
  }

  /* ---------- Hero: puntero ---------- */
  const hero = $(".hero");
  $$(".cloudlayer").forEach((l) => {
    const d = parseFloat(l.dataset.depth || 10);
    l.style.setProperty("--d", d + "px");
    l.style.setProperty("--dy", (-d / 300) + "px");
  });
  if (hero && window.matchMedia("(pointer:fine)").matches && !reduced) {
    let pend = false, px = 0, py = 0;
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!pend) { pend = true; requestAnimationFrame(() => { hero.style.setProperty("--mx", px.toFixed(3)); hero.style.setProperty("--my", py.toFixed(3)); pend = false; }); }
    });
    hero.addEventListener("pointerleave", () => { hero.style.setProperty("--mx", 0); hero.style.setProperty("--my", 0); });
  }

  /* ---------- Marquesinas: más rápidas con el scroll ---------- */
  const mqs = $$("[data-mq] .mq__t");
  let mqRate = 1, lastY = window.scrollY, mqRun = false;
  function mqLoop() {
    const y = window.scrollY, v = Math.abs(y - lastY); lastY = y;
    const target = 1 + Math.min(v / 18, 2.5);
    mqRate = lerp(mqRate, target, 0.12);
    if (Math.abs(mqRate - 1) < 0.02 && v === 0) mqRate = 1;
    mqs.forEach((el) => { if (el.getAnimations) el.getAnimations().forEach((a) => { a.playbackRate = mqRate; }); });
    if (mqRate !== 1 || v !== 0) requestAnimationFrame(mqLoop); else mqRun = false;
  }
  function kickMq() { if (!mqRun && !reduced) { mqRun = true; requestAnimationFrame(mqLoop); } }

  /* ---------- La ventana ---------- */
  const vent = $("#ventana");
  const vFrame = $("#vFrame"), vImg = $("#vImg");
  const vl1 = $("#vl1"), vl2 = $("#vl2"), vl3 = $("#vl3");
  function ventana() {
    if (reduced || !vent) return;
    const r = vent.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    const small = window.innerWidth < 700;
    const g = smooth(p / 0.68);
    const ix = lerp(small ? 19 : 33, 0, g), iy = lerp(small ? 22 : 16, 0, g);
    vFrame.style.setProperty("--ix", ix.toFixed(2) + "%");
    vFrame.style.setProperty("--iy", iy.toFixed(2) + "%");
    vFrame.style.setProperty("--r", lerp(220, 0, g).toFixed(1) + "px");
    vFrame.style.setProperty("--bw", lerp(10, 0, g).toFixed(1) + "px");
    vFrame.style.setProperty("--is", lerp(1.3, 1, g).toFixed(3));
    vFrame.style.setProperty("--iyp", ((p - 0.5) * -40).toFixed(1) + "px");
    vl1.style.setProperty("--o", (1 - smooth((p - 0.2) / 0.12)).toFixed(3));
    const o2 = smooth((p - 0.3) / 0.08) * (1 - smooth((p - 0.6) / 0.08));
    vl2.style.setProperty("--o", o2.toFixed(3));
    const o3 = smooth((p - 0.68) / 0.08);
    vl3.style.setProperty("--o", o3.toFixed(3));
    vl3.classList.toggle("on", o3 > 0.5);
  }

  /* ---------- Paquetes: scroll horizontal fijado ---------- */
  const pk = $("#paquetes"), pkTrack = $("#pkTrack");
  const tickets = $$(".ticket", pkTrack);
  let pkDist = 0, pinned = false;
  function pkSetup() {
    const want = window.innerWidth >= 900 && !reduced;
    pk.classList.toggle("pk-pin", want);
    pinned = want;
    pkTrack.style.removeProperty("--tx");
    if (!want) { pk.style.removeProperty("--h"); tickets.forEach((t) => { t.style.removeProperty("--sc"); t.style.removeProperty("--op"); }); return; }
    pkDist = Math.max(0, pkTrack.scrollWidth - window.innerWidth);
    pk.style.setProperty("--h", (pkDist + window.innerHeight) + "px");
  }
  function packages() {
    if (!pinned) return;
    const r = pk.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    const tx = -p * pkDist;
    pkTrack.style.setProperty("--tx", tx.toFixed(1) + "px");
    let best = 0, bd = 1e9;
    tickets.forEach((tk, i) => {
      const cen = tk.offsetLeft + tk.offsetWidth / 2 + tx;
      const d = Math.abs(cen - window.innerWidth / 2);
      const k = clamp(1 - d / (window.innerWidth * 0.35));
      tk.style.setProperty("--sc", lerp(0.94, 1, k).toFixed(3));
      tk.style.setProperty("--op", lerp(0.7, 1, k).toFixed(3));
      if (d < bd) { bd = d; best = i; }
    });
    pk.style.setProperty("--pp", p.toFixed(3));
    const cnt = $("#pkCount");
    if (cnt) cnt.textContent = String(best + 1).padStart(2, "0") + "/" + String(tickets.length).padStart(2, "0");
  }

  /* ---------- Autobuses: foto que entra con el scroll ---------- */
  const busBig = $("#busBig");
  function bus() {
    if (!busBig || reduced) return;
    const r = busBig.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -100 || r.top > vh + 100) return;
    const q = clamp((vh - r.top) / (vh * 0.85));
    busBig.style.setProperty("--bx", ((1 - smooth(q)) * 16).toFixed(2) + "%");
  }

  /* ---------- Contadores ---------- */
  const nums = $(".nums");
  let counted = false;
  function countUp() {
    if (counted) return; counted = true;
    $$("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count);
      if (reduced) { el.textContent = end; return; }
      const s = performance.now();
      (function step(now) {
        const k = clamp((now - s) / 1600), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * e);
        if (k < 1) requestAnimationFrame(step);
      })(s);
    });
  }
  function numsCheck() {
    if (counted || !nums) return;
    const r = nums.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.75 && r.bottom > 0) countUp();
  }
  if (nums && "IntersectionObserver" in window) {
    new IntersectionObserver((es) => { if (es[0].isIntersecting) countUp(); }, { threshold: 0.3 }).observe(nums);
  }

  /* ---------- Itinerario ---------- */
  const itin = $("#itinerario"), itList = $("#itList");
  const itPath = $("#itPath"), itPlane = $("#itPlane");
  const steps = $$("[data-step]");
  let itLen = 0;
  if (itPath && itPath.getTotalLength) {
    try { itLen = itPath.getTotalLength(); itPath.style.strokeDasharray = itLen; itPath.style.strokeDashoffset = itLen; } catch (e) { itLen = 0; }
  }
  function itinerary() {
    if (!itin) return;
    const vh = window.innerHeight, r = itList.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    const p = clamp((vh * 0.5 - r.top) / r.height);
    itList.style.setProperty("--prog", p.toFixed(3));
    if (itLen) {
      itPath.style.strokeDashoffset = (itLen * (1 - p)).toFixed(1);
      const L = itLen * p, a = itPath.getPointAtLength(L), b = itPath.getPointAtLength(Math.min(itLen, L + 2));
      const ang = Math.atan2(b.y - a.y, b.x - a.x) / RAD + 90;
      itPlane.setAttribute("transform", "translate(" + a.x.toFixed(1) + " " + a.y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
    }
    let best = 0, bd = 1e9;
    steps.forEach((s, i) => {
      const sr = s.getBoundingClientRect();
      const d = Math.abs(sr.top + sr.height / 2 - vh * 0.5);
      if (d < bd) { bd = d; best = i; }
    });
    steps.forEach((s, i) => s.classList.toggle("is-active", i === best));
  }

  /* ---------- Rail y barra superior ---------- */
  const railLinks = $$(".rail a");
  const secs = railLinks.map((a) => document.getElementById(a.dataset.sec));
  function progress() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const sp = clamp(window.scrollY / max);
    root.style.setProperty("--sp", sp.toFixed(4));
    root.style.setProperty("--rp", sp.toFixed(4));
    const mid = window.innerHeight * 0.4;
    let cur = 0;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= mid) cur = i; });
    railLinks.forEach((a, i) => a.classList.toggle("on", i === cur));
  }

  /* ---------- Hero scroll ---------- */
  function heroScroll() {
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    if (r.bottom < -50) return;
    hero.style.setProperty("--hp", clamp(-r.top / r.height).toFixed(3));
    hero.style.setProperty("--sy", Math.min(window.scrollY, 900));
  }

  /* ---------- Tilt 3D de bento (solo ≥1024) ---------- */
  if (window.matchMedia("(min-width:1024px) and (pointer:fine)").matches && !reduced) {
    $$(".tile").forEach((t) => {
      const inner = $(".tile__in", t);
      t.addEventListener("pointermove", (e) => {
        const r = t.getBoundingClientRect();
        inner.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + "deg");
        inner.style.setProperty("--rx", (((e.clientY - r.top) / r.height - 0.5) * -7).toFixed(2) + "deg");
      });
      t.addEventListener("pointerleave", () => { inner.style.setProperty("--rx", "0deg"); inner.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------- Teléfono de Tequila ---------- */
  const phoneScr = $("#phoneScr"), phoneImg = $("#phoneImg");
  function phoneSetup() {
    if (!phoneScr || !phoneImg || reduced) return;
    const dist = phoneImg.offsetHeight - phoneScr.clientHeight;
    if (dist > 20) { phoneImg.style.setProperty("--dist", dist + "px"); phoneScr.classList.add("go"); }
  }
  if (phoneImg) { if (phoneImg.complete) phoneSetup(); else phoneImg.addEventListener("load", phoneSetup); }

  /* ---------- Galería + lightbox con FLIP ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  const items = $$(".gi");
  let cur = 0;
  function fill(i) {
    cur = (i + items.length) % items.length;
    const im = $("img", items[cur]);
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt; lbCap.textContent = im.alt;
  }
  function flipIn(i) {
    if (reduced || !lbImg.animate) return;
    const from = $("img", items[i]).getBoundingClientRect();
    const to = lbImg.getBoundingClientRect();
    if (!to.width || !from.width) return;
    lbImg.animate([
      { transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + (from.width / to.width) + "," + (from.height / to.height) + ")", opacity: 0.6 },
      { transform: "none", opacity: 1 }
    ], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  function openLb(i) {
    if (!lb.showModal) return;
    fill(i);
    lb.showModal();
    if (lbImg.complete) flipIn(cur); else lbImg.onload = () => { flipIn(cur); lbImg.onload = null; };
  }
  function closeLb() {
    if (!lb.open) return;
    if (!reduced && lbImg.animate) {
      const from = lbImg.getBoundingClientRect(), to = $("img", items[cur]).getBoundingClientRect();
      const a = lbImg.animate([
        { transform: "none", opacity: 1 },
        { transform: "translate(" + (to.left - from.left) + "px," + (to.top - from.top) + "px) scale(" + (to.width / from.width) + "," + (to.height / from.height) + ")", opacity: 0.4 }
      ], { duration: 380, easing: "cubic-bezier(.4,0,.2,1)" });
      a.onfinish = () => lb.close();
      setTimeout(() => { if (lb.open) lb.close(); }, 600);
    } else lb.close();
  }
  items.forEach((b, i) => b.addEventListener("click", () => openLb(i)));
  $("#lbX").addEventListener("click", closeLb);
  $("#lbP").addEventListener("click", () => { fill(cur - 1); });
  $("#lbN").addEventListener("click", () => { fill(cur + 1); });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "FIGURE") closeLb(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") fill(cur - 1);
    if (e.key === "ArrowRight") fill(cur + 1);
  });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $("#form"), st = $("#formSt");
  if (form) {
    if (!WHATSAPP_NUMBER) { const s = $("#fSend"); if (s) s.hidden = true; st.textContent = "Por ahora escríbenos por nuestras redes sociales."; }
    const fields = { nombre: $("#f-nombre"), destino: $("#f-destino") };
    const errs = { nombre: $("#e-nombre"), destino: $("#e-destino") };
    const msgs = { nombre: "Escribe tu nombre para saber cómo llamarte.", destino: "Elige a dónde quieres viajar." };
    const check = (k) => {
      const ok = fields[k].value.trim() !== "";
      fields[k].closest(".field").classList.toggle("bad", !ok);
      fields[k].setAttribute("aria-invalid", String(!ok));
      errs[k].textContent = ok ? "" : msgs[k];
      return ok;
    };
    Object.keys(fields).forEach((k) => fields[k].addEventListener("input", () => check(k)));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const a = check("nombre"), b = check("destino");
      if (!a || !b) { st.textContent = "Revisa los campos marcados."; (a ? fields.destino : fields.nombre).focus(); return; }
      const fd = new FormData(form);
      const msg = "Hola, soy " + fd.get("nombre").trim() + ". Quiero información para viajar a " + fd.get("destino") + "." +
        " Fechas: " + (fd.get("fechas").trim() || "por definir") + "." +
        " Personas: " + (fd.get("personas") || "por definir") + "." +
        (fd.get("mensaje").trim() ? " " + fd.get("mensaje").trim() : "");
      const link = document.createElement("a");
      link.href = waUrl(msg); link.target = "_blank"; link.rel = "noopener";
      document.body.appendChild(link); link.click(); link.remove();
      st.textContent = "¡Listo! Abriendo WhatsApp para enviar tu mensaje…";
    });
  }

  /* ---------- WhatsApp flotante ---------- */
  const waF = $("#waFloat"), waTip = $("#waTip");
  if (waF && WHATSAPP_NUMBER && waTip) {
    setTimeout(() => { waTip.classList.add("show"); setTimeout(() => waTip.classList.remove("show"), 5200); }, 5000);
  }

  /* ---------- Motor de scroll único ---------- */
  let ticking = false;
  function onScroll() {
    hdr.classList.toggle("is-small", window.scrollY > 40);
    heroScroll(); ventana(); packages(); bus(); itinerary(); progress(); parallax(); numsCheck(); geoReveal(); kickMq();
    ticking = false;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", () => { pkSetup(); phoneSetup(); resizeCanvases(); req(); });
  window.addEventListener("load", () => { pkSetup(); phoneSetup(); resizeCanvases(); req(); });
  pkSetup(); resizeCanvases(); onScroll();
  setTimeout(() => { pkSetup(); geoReveal(); numsCheck(); req(); }, 2000);
  setTimeout(() => { pkSetup(); geoReveal(); req(); }, 4500);
  if (zoo && !("IntersectionObserver" in window)) zoo.classList.add("is-in");
})();
