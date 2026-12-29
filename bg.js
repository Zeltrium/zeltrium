/* Zeltrium — page background: a field of dots drawn on the page itself, so it scrolls with the content.
   Dots near the pointer grow and brighten and the nearest three light up in Signal; while the page scrolls under a
   resting cursor, the dots light up as they pass it. On phones the finger plays the cursor while it touches the screen.
   Dots light up quickly and fade over about half a second, so the spot leaves a short tail. Only the visible screen is
   drawn, and nothing runs while nothing moves. With reduced motion it works the same: it only answers the pointer and
   changes colour in place, nothing travels across the screen. */
(function(){
  const cv = document.createElement('canvas'); cv.className = 'dots'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  const GAP = 28, R0 = 1, R1 = 2.6, REACH = 160, HOT = 3, SNAP = REACH * 0.45;
  const BASE = [30, 30, 29], LIT = [138, 137, 131], SIG = [255, 74, 28];
  let W = 0, H = 0, dpr = 1, px = -1e4, py = -1e4, qx = -1e4, qy = -1e4, raf = 0, ox = 0;
  const live = new Map(); // "col,row" → {k, s}: dots that are lit or still fading

  function size(){
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ox = (W % GAP) / 2 + GAP / 2;
    frame(true);
  }
  function frame(snap){
    const sy = scrollY;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the plain field, on the same grid as the lit dots, shifted with the page
    ctx.fillStyle = 'rgb(' + BASE + ')'; ctx.beginPath();
    const rTop = Math.floor((sy - GAP / 2) / GAP), rEnd = Math.ceil((sy + H) / GAP);
    for (let r = rTop; r <= rEnd; r++){ const y = r * GAP + GAP / 2 - sy;
      for (let x = ox - GAP * Math.ceil(ox / GAP); x < W + GAP; x += GAP){ ctx.moveTo(x + R0, y); ctx.arc(x, y, R0, 0, 6.2832); } }
    ctx.fill();
    // the spot trails the pointer a little
    if (px > -1e3) { if (qx < -1e3 || snap) { qx = px; qy = py; } else { qx += (px - qx) * 0.16; qy += (py - qy) * 0.16; } } else { qx = qy = -1e4; }
    // targets for the dots around the pointer, in page coordinates
    const want = new Map(), near = [];
    if (qx > -1e3){
      const c0 = Math.floor((qx - REACH - ox) / GAP), c1 = Math.ceil((qx + REACH - ox) / GAP);
      const r0 = Math.floor((qy + sy - REACH - GAP / 2) / GAP), r1 = Math.ceil((qy + sy + REACH - GAP / 2) / GAP);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++){
        const x = ox + c * GAP, y = r * GAP + GAP / 2 - sy, d = Math.hypot(x - qx, y - qy);
        if (d < REACH){ const k = 1 - d / REACH; want.set(c + ',' + r, {k: k * k * (3 - 2 * k), s: 0}); if (d < SNAP) near.push([d, c + ',' + r]); }
      }
      near.sort((a, b) => a[0] - b[0]).slice(0, HOT).forEach(([, key]) => { want.get(key).s = 1; });
    }
    want.forEach((v, key) => { if (!live.has(key)) live.set(key, {k: 0, s: 0}); });
    let moving = false;
    live.forEach((d, key) => {
      const t = want.get(key) || {k: 0, s: 0};
      if (snap) { d.k = t.k; d.s = t.s; }
      else { d.k += (t.k - d.k) * (t.k > d.k ? 0.3 : 0.07); d.s += (t.s - d.s) * (t.s > d.s ? 0.35 : 0.08); }
      if (Math.abs(t.k - d.k) > 0.004 || Math.abs(t.s - d.s) > 0.004) moving = true;
      if (d.k < 0.004 && d.s < 0.004 && !want.has(key)) { live.delete(key); return; }
      const [c, r] = key.split(',').map(Number), x = ox + c * GAP, y = r * GAP + GAP / 2 - sy;
      if (y < -GAP || y > H + GAP) return;
      const col = BASE.map((v, i) => v + (LIT[i] - v) * d.k).map((v, i) => v + (SIG[i] - v) * d.s);
      ctx.fillStyle = '#0E0E0E'; ctx.beginPath(); ctx.arc(x, y, R0 + 0.6, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgb(' + col.map(Math.round).join(',') + ')';
      ctx.beginPath(); ctx.arc(x, y, R0 + (R1 - R0) * Math.max(d.k, d.s), 0, 6.2832); ctx.fill();
    });
    if (qx > -1e3 && Math.hypot(px - qx, py - qy) > 0.5) moving = true;
    return moving;
  }
  function tick(){ raf = 0; if (frame(false) && !document.hidden) raf = requestAnimationFrame(tick); }
  function kick(){ if (!raf && !document.hidden) raf = requestAnimationFrame(tick); }
  const at = (x, y) => { px = x; py = y; kick(); }, away = () => { px = py = -1e4; kick(); };

  addEventListener('scroll', kick, {passive: true});
  addEventListener('resize', size);
  {
    addEventListener('mousemove', e => at(e.clientX, e.clientY), {passive: true});
    document.documentElement.addEventListener('mouseleave', away);
    // the finger: touchmove keeps coming while the page scrolls, pointer events stop there
    addEventListener('touchstart', e => at(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
    addEventListener('touchmove', e => at(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
    addEventListener('touchend', e => { if (!e.touches.length) away(); }, {passive: true});
    addEventListener('touchcancel', away, {passive: true});
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  size();
})();
