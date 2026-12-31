/* Drape motion: small, dependency-free effects. Everything is skipped for reduced-motion users. */
(() => {
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ease = k => 1 - Math.pow(1 - k, 3);

  /* Cursor spotlight: a soft glow that follows the pointer on cards (mouse and pen only). */
  let raf = 0, last = null;
  addEventListener('pointermove', e => {
    if(e.pointerType === 'touch' || calm()) return;
    last = e; if(raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0; const el = last.target.closest && last.target.closest('.card');
      if(!el) return; const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (last.clientX - r.left) + 'px'); el.style.setProperty('--my', (last.clientY - r.top) + 'px');
    });
  }, {passive: true});

  /* Staggered entrance for cards that are new on screen. */
  function stagger(list){
    if(!list || calm()) return;
    const els = [...list];
    els.forEach((c, i) => { c.style.setProperty('--i', Math.min(i, 10)); c.classList.remove('enter'); });
    if(els[0]) void els[0].offsetWidth;
    els.forEach(c => { c.classList.add('enter'); c.addEventListener('animationend', () => c.classList.remove('enter'), {once: true}); });
  }

  /* Particle disintegration: the deleted piece breaks into specks of its own colours and drifts away. */
  function disintegrate(rect, img, fallback){
    if(calm() || !rect || rect.width < 4) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), pad = 60;
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = `position:fixed;left:${rect.left - pad}px;top:${rect.top - pad}px;width:${rect.width + pad*2}px;height:${rect.height + pad*2}px;pointer-events:none;z-index:99`;
    cv.width = (rect.width + pad*2) * dpr; cv.height = (rect.height + pad*2) * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    let px = null, sw = 0, sh = 0;
    try{
      if(img && img.naturalWidth){ sw = 36; sh = Math.max(8, Math.round(36 * img.naturalHeight / img.naturalWidth));
        const t = document.createElement('canvas'); t.width = sw; t.height = sh; const tg = t.getContext('2d'); tg.drawImage(img, 0, 0, sw, sh); px = tg.getImageData(0, 0, sw, sh).data; }
    }catch(_){ px = null; }
    const N = 150, ps = [];
    for(let n = 0; n < N; n++){
      const u = Math.random(), v = Math.random(); let col = fallback || '#3346ff';
      if(px){ const o = ((Math.floor(v * sh) * sw) + Math.floor(u * sw)) * 4; if(px[o+3] > 40) col = `rgb(${px[o]} ${px[o+1]} ${px[o+2]})`; else if(Math.random() < .8) continue; }
      ps.push({x: pad + u * rect.width, y: pad + v * rect.height, vx: 20 + Math.random() * 90 + u * 60, vy: -30 - Math.random() * 90, s: 2 + Math.random() * 3, d: Math.random() * .35, col});
    }
    document.body.appendChild(cv);
    const T = 900, t0 = performance.now();
    (function frame(now){
      const k = (now - t0) / T; g.clearRect(0, 0, cv.width, cv.height);
      if(k >= 1){ cv.remove(); return; }
      // the specks move on their own timing but fade as one layer, so overlapping ones never show through each other
      cv.style.opacity = 1 - ease(Math.max(0, (k - .3) / .7));
      for(const p of ps){
        const kk = Math.max(0, (k - p.d) / (1 - p.d));
        const e = ease(kk), sec = kk * T / 1000;
        g.fillStyle = p.col; const sz = p.s * (1 - .5 * e);
        g.fillRect(p.x + p.vx * sec * 1.1, p.y + p.vy * sec + 60 * sec * sec, sz, sz);
      }
      requestAnimationFrame(frame);
    })(t0);
  }

  /* The rail: each hanger is a damped pendulum. Frames are drawn only while something is still moving. */
  const swings = new Map();
  let frame = 0, before = 0;
  function kick(el, push){
    if(!el || calm()) return;
    const s = swings.get(el) || {a: 0, v: 0};
    s.v = Math.max(-90, Math.min(90, s.v + push)); swings.set(el, s);
    if(!frame){ before = 0; frame = requestAnimationFrame(swing); }
  }
  function swing(now){
    const dt = before ? Math.min(Math.max(now - before, 0) / 1000, 1 / 30) : 1 / 60; before = now;
    swings.forEach((s, el) => {
      s.v += (-32 * s.a - 1.8 * s.v) * dt; s.a += s.v * dt;   // quick to start, long to settle
      if(!el.isConnected || (Math.abs(s.a) < .08 && Math.abs(s.v) < .6)){ el.style.transform = ''; swings.delete(el); return; }
      el.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
    });
    frame = swings.size ? requestAnimationFrame(swing) : 0;
  }
  const hangOf = peg => peg && peg.querySelector('.hang');
  /* Brushing: a pointer or a sideways finger pushes the piece it passes, and that one nudges its neighbours. */
  let bx = 0, bt = -1e9;
  addEventListener('pointermove', e => {
    if(!e.target.closest || !e.target.closest('.rail')) return;
    const dx = e.timeStamp - bt > 120 ? 0 : e.clientX - bx; bx = e.clientX; bt = e.timeStamp;
    const under = dx && document.elementFromPoint(e.clientX, e.clientY), peg = under && under.closest('.rail .peg');
    if(!peg) return;
    const push = Math.max(-40, Math.min(40, -dx * 1.2));
    kick(hangOf(peg), push); kick(hangOf(peg.previousElementSibling), push * .3); kick(hangOf(peg.nextElementSibling), push * .3);
  }, {passive: true});
  function swingIn(list){
    if(!list || calm()) return;
    [...list].forEach((peg, i) => setTimeout(() => kick(hangOf(peg), i % 2 ? -34 : 34), Math.min(i, 12) * 45));
  }

  window.Motion = {stagger, swingIn, disintegrate, calm};
})();
