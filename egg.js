(() => {
  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1;

  // in-app browsers (TikTok/Instagram) can report 0 or stale innerHeight at load
  function vpSize() {
    let w = 0, h = 0;
    if (window.visualViewport) {
      w = Math.round(window.visualViewport.width);
      h = Math.round(window.visualViewport.height);
    }
    if (!w || !h) { w = window.innerWidth || 0; h = window.innerHeight || 0; }
    if (!w || !h) {
      w = document.documentElement.clientWidth || 0;
      h = document.documentElement.clientHeight || 0;
    }
    return { w, h };
  }
  function resize() {
    const v = vpSize();
    if (!v.w || !v.h) return;
    W = v.w; H = v.h;
    DPR = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 250));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  resize();

  const LA = { R: 100, cy: 400, capY: 640, capPx: 28 };
  function computeLayout() {
    const topZone = 92;
    const capPx = Math.max(19, Math.min(34, W * 0.05));
    const capZone = capPx * 2.6;
    const availH = Math.max(60, H - topZone - capZone - 16);
    LA.R = Math.max(22, Math.min(W * 0.42, availH * 0.42));
    LA.cy = topZone + availH * 0.52;
    LA.capPx = capPx;
    LA.capY = Math.min(H - capPx, LA.cy + LA.R + Math.max(26, capPx * 1.3));
  }

  const STOPS = [[0.00,255,31,75],[0.10,255,107,44],[0.19,255,197,49],[0.32,126,222,74],
                 [0.48,33,212,160],[0.64,33,184,240],[0.82,106,92,255],[1.00,217,75,255]];
  const LUT = [];
  for (let k = 0; k < 256; k++) {
    const tt = k / 255;
    let sa = STOPS[0], sb = STOPS[STOPS.length - 1];
    for (let m = 0; m < STOPS.length - 1; m++) {
      if (tt >= STOPS[m][0] && tt <= STOPS[m + 1][0]) { sa = STOPS[m]; sb = STOPS[m + 1]; break; }
    }
    const f = sb[0] > sa[0] ? (tt - sa[0]) / (sb[0] - sa[0]) : 0;
    const ch = n => Math.round(sa[n] + (sb[n] - sa[n]) * f);
    LUT.push('rgb(' + ch(1) + ',' + ch(2) + ',' + ch(3) + ')');
  }
  const lutAt = t => LUT[Math.round(((t % 1) + 1) % 1 * 255)];

  const FONT = '"Titan One", "Arial Black", Arial, sans-serif';

  const eggR  = () => LA.R;
  const eggCX = () => W / 2;
  const eggCY = () => LA.cy;

  let q = 0, qv = 0, ox = 0, oy = 0, ovx = 0, ovy = 0;
  qv = -6;
  let hot = false, t = 0;

  function drawEgg() {
    const R = eggR();
    const breathe = 1 + Math.sin(t * 2.1) * 0.012;
    const bob = Math.sin(t * 1.05) * R * 0.022;
    const cx = eggCX() + ox, cy = eggCY() + oy + bob;
    const sq = Math.max(-0.35, Math.min(0.35, q));
    const sx = (1 + sq * 0.75) * breathe * (hot ? 1.015 : 1);
    const sy = (1 - sq) * breathe * (hot ? 1.015 : 1);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.82, R, 0, 0, Math.PI * 2);
    ctx.fill();
    const er = 0.13 * R, ex = 0.208 * R, ey = 0.14 * R;
    ctx.fillStyle = '#16161f';
    ctx.beginPath();
    ctx.moveTo(-ex + er, -ey);
    ctx.arc(-ex, -ey, er, 0, Math.PI * 2);
    ctx.moveTo(ex + er, -ey);
    ctx.arc(ex, -ey, er, 0, Math.PI * 2);
    ctx.fill();
    sticker('DO NOT CLICK', 0, R * 0.30, R * 0.155, '#fff');
    sticker('ON THE EGG', 0, R * 0.48, R * 0.155, '#fff');
    ctx.restore();
  }

  function sticker(txt, x, y, px, fill, alpha) {
    ctx.font = px + 'px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.lineWidth = Math.max(4, px * 0.2);
    ctx.strokeStyle = '#000';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.strokeText(txt, x, y);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = fill;
    ctx.fillText(txt, x, y);
    ctx.globalAlpha = 1;
  }

  function drawCaption() {
    const px = LA.capPx;
    const y = LA.capY;
    ctx.font = px + 'px ' + FONT;
    const wLead = ctx.measureText('GAME COMING? ').width;
    const wE = ctx.measureText('EG').width / 2 * 1.12;
    const wEgg = wE * 3;
    const x0 = W / 2 - (wLead + wEgg) / 2;

    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(Math.sin(t * 0.9) * 0.022);
    ctx.translate(-W / 2, -y);
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(4, px * 0.2);
    ctx.strokeStyle = '#000';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.strokeText('GAME COMING? ', x0, y);
    const letters = ['E', 'G', 'G'];
    for (let i = 0; i < 3; i++) ctx.strokeText(letters[i], x0 + wLead + i * wE, y);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#fff';
    ctx.fillText('GAME COMING? ', x0, y);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = lutAt(t * 0.13 + i * 0.09);
      const hop = Math.sin(t * 3.2 + i * 1.1) * px * 0.05;
      ctx.fillText(letters[i], x0 + wLead + i * wE, y + hop);
    }
    ctx.restore();
    ctx.textAlign = 'center';
  }

  let actx = null, buf = null, decoding = false;

  function ensureAudio() {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== 'running') actx.resume();
    if (!buf && !decoding) {
      decoding = true;
      const uri = window.EGG_VOICE_TIGHT_SAMPLE;
      const bin = atob(uri.slice(uri.indexOf(',') + 1));
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      actx.decodeAudioData(bytes.buffer, b => { buf = b; });
    }
  }

  function playEgg() {
    ensureAudio();
    if (!buf || actx.state !== 'running') {
      const iv = setInterval(() => {
        if (buf && actx.state === 'running') { clearInterval(iv); playEgg(); }
      }, 30);
      setTimeout(() => clearInterval(iv), 2000);
      return;
    }
    const src = actx.createBufferSource();
    src.buffer = buf;
    src.connect(actx.destination);
    src.start();
  }

  const parts = [];
  let lutIdx = 0;
  function burst(x, y) {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 260 + Math.random() * 780;
      lutIdx = (lutIdx + 0.618) % 1;
      parts.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        rot: (Math.random() - 0.5) * 1.2, vr: (Math.random() - 0.5) * 5,
        size: 17 + Math.random() * 38,
        col: lutAt(lutIdx),
      });
    }
  }

  // pre-rendered word sprites keep the swarm cheap to draw
  const spriteCache = new Map();
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => spriteCache.clear());
  function wordSprite(col, size) {
    const s = Math.max(12, Math.round(size / 6) * 6);
    const key = col + '|' + s;
    let sp = spriteCache.get(key);
    if (sp) return sp;
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    g.font = s + 'px ' + FONT;
    const pad = Math.ceil(s * 0.45);
    const w = Math.ceil(g.measureText('EGG').width) + pad * 2;
    const h = Math.ceil(s * 1.3) + pad * 2;
    c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.font = s + 'px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.miterLimit = 2;
    g.lineWidth = Math.max(4, s * 0.2);
    g.strokeStyle = '#000';
    g.shadowColor = 'rgba(0,0,0,0.65)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 3;
    g.strokeText('EGG', w / 2, h / 2);
    g.shadowBlur = 0;
    g.shadowOffsetY = 0;
    g.fillStyle = col;
    g.fillText('EGG', w / 2, h / 2);
    sp = { c, w, h };
    spriteCache.set(key, sp);
    return sp;
  }

  function hitEgg(x, y) {
    const R = eggR();
    const dx = (x - eggCX() - ox) / (R * 0.82), dy = (y - eggCY() - oy) / R;
    return dx * dx + dy * dy <= 1;
  }
  window.addEventListener('pointerdown', e => {
    if (hitEgg(e.clientX, e.clientY)) {
      playEgg();
      burst(e.clientX, e.clientY);
      qv += 5.5;
      const dx = eggCX() - e.clientX, dy = eggCY() - e.clientY;
      const d = Math.hypot(dx, dy) || 1;
      ovx += (dx / d) * 260; ovy += (dy / d) * 260;
    } else {
      ensureAudio();
    }
  });
  window.addEventListener('pointermove', e => {
    const h = hitEgg(e.clientX, e.clientY);
    if (h !== hot) { hot = h; cv.classList.toggle('hot', h); }
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;

    // some webviews never fire resize events
    const v = vpSize();
    if (v.w && v.h && (v.w !== W || v.h !== H)) resize();
    computeLayout();

    qv += (-170 * q - 11 * qv) * dt;  q += qv * dt;
    ovx += (-130 * ox - 9 * ovx) * dt; ox += ovx * dt;
    ovy += (-130 * oy - 9 * ovy) * dt; oy += ovy * dt;
    const oMax = eggR() * 0.16;
    ox = Math.max(-oMax, Math.min(oMax, ox));
    oy = Math.max(-oMax, Math.min(oMax, oy));

    ctx.fillStyle = '#04041a';
    ctx.fillRect(0, 0, W, H);

    drawEgg();
    drawCaption();

    for (const p of parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const m = p.size * 0.9;
      if (p.x < m)     { p.x = m;     p.vx =  Math.abs(p.vx); }
      if (p.x > W - m) { p.x = W - m; p.vx = -Math.abs(p.vx); }
      if (p.y < m)     { p.y = m;     p.vy =  Math.abs(p.vy); }
      if (p.y > H - m) { p.y = H - m; p.vy = -Math.abs(p.vy); }
      const sp = wordSprite(p.col, p.size);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
      ctx.restore();
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
