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

  /* Staggered entrance for a grid of cards. */
  function stagger(box){
    if(!box || calm()) return;
    [...box.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 10)));
    box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter');
    clearTimeout(box._t); box._t = setTimeout(() => box.classList.remove('enter'), 1100);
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
      for(const p of ps){
        const kk = Math.max(0, (k - p.d) / (1 - p.d)); if(kk <= 0){ g.globalAlpha = 1; } else g.globalAlpha = 1 - ease(kk);
        const e = ease(kk), sec = kk * T / 1000;
        g.fillStyle = p.col; const sz = p.s * (1 - .5 * e);
        g.fillRect(p.x + p.vx * sec * 1.1, p.y + p.vy * sec + 60 * sec * sec, sz, sz);
      }
      requestAnimationFrame(frame);
    })(t0);
  }

  window.Motion = {stagger, disintegrate, calm};
})();
