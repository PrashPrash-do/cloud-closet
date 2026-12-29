/* 3D rail: browse the closet as clothes hanging on a rack. Drag, swipe or use the arrows. */
(() => {
  const box = document.createElement('div');
  box.id = 'rail';
  box.innerHTML = `
    <div class="rail-stage" tabindex="0" role="group" aria-label="3D clothes rail. Use left and right arrow keys."><div class="rail-bar"></div></div>
    <div class="rail-foot">
      <button class="btn small" type="button" data-step="-1" aria-label="Previous piece">&larr;</button>
      <b class="rail-name" aria-live="polite"></b>
      <button class="btn small" type="button" data-step="1" aria-label="Next piece">&rarr;</button>
    </div>
    <p class="note rail-hint"></p>`;
  const grid = document.getElementById('closetGrid');
  grid.before(box);
  const stage = box.querySelector('.rail-stage'), nameEl = box.querySelector('.rail-name'), hint = box.querySelector('.rail-hint');

  // Drawn placeholders, shown only while the closet is empty. They are never saved.
  const shape = {
    tee: 'M70 40 40 55 20 90l28 14 8-14v100h88V90l8 14 28-14-20-35-30-15c-4 22-56 22-60 0z',
    jeans: 'M62 30h76l10 170h-36l-12-115-12 115H52z',
    jacket: 'M72 35 38 52 22 180h28l8-80v100h84V100l8 80h28L162 52l-34-17-28 50z',
    dress: 'M78 35h12q10 14 20 0h12l8 50-10 14 40 101H40l40-101-10-14z'
  };
  const sample = (name, kind, color) => ({ sample: true, name, src: 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220"><path d="${shape[kind]}" fill="${color}"/></svg>`) });
  const SAMPLES = [sample('Sample tee', 'tee', '#3346ff'), sample('Sample jeans', 'jeans', '#2b4a7a'), sample('Sample jacket', 'jacket', '#b6253d'),
    sample('Sample dress', 'dress', '#1c7859'), sample('Sample shirt', 'tee', '#d99a2b'), sample('Sample trousers', 'jeans', '#3a3d4d')];

  let list = [], cards = [], pos = 0, target = 0, raf = 0, drag = null, dragged = false;
  const clamp = v => Math.max(0, Math.min(list.length - 1, v));

  function paint(){
    const gap = Math.min(150, stage.clientWidth * .3);
    cards.forEach((card, i) => {
      const d = i - pos, a = Math.abs(d), side = Math.max(-1, Math.min(1, d));
      card.style.transform = `translateX(${d * gap + side * gap * .35}px) translateZ(${-Math.min(a, 4) * 110}px) rotateY(${-side * 48}deg)`;
      card.style.opacity = a > 4 ? 0 : 1 - a * .17;
      card.style.visibility = a > 4 ? 'hidden' : 'visible';
      card.style.zIndex = 100 - Math.round(a);
    });
    const mid = list[Math.round(pos)];
    const text = mid ? mid.name : '';
    if(nameEl.textContent !== text) nameEl.textContent = text;
  }
  function glide(){
    cancelAnimationFrame(raf);
    const step = () => {
      pos += (target - pos) * (window.Motion && Motion.calm() ? 1 : .16);
      if(Math.abs(target - pos) < .002) pos = target; else raf = requestAnimationFrame(step);
      paint();
    };
    step();
  }
  const go = i => { target = clamp(i); glide(); };

  function build(){
    const empty = !items.length;
    list = empty ? SAMPLES : items.filter(i => filter === 'all' || i.cat === filter).map(i => ({ id: i.id, name: i.name, src: imgOf(i) }));
    box.hidden = !list.length;
    cards.forEach(c => c.remove());
    cards = list.map((it, i) => {
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'rail-card'; card.tabIndex = -1;
      card.setAttribute('aria-label', it.name);
      const img = new Image(); img.src = it.src; img.alt = ''; img.draggable = false;
      card.append(img); card.dataset.i = i; stage.append(card);
      return card;
    });
    hint.textContent = empty ? 'These are samples. Add photos to hang your own clothes here.' : 'Swipe to browse. Tap the front piece to edit it.';
    pos = target = list.length ? clamp(empty && !target ? 2 : target) : 0;
    paint();
  }

  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, from: pos }; dragged = false; cancelAnimationFrame(raf); });
  stage.addEventListener('pointermove', e => {
    if(!drag) return; const dx = e.clientX - drag.x;
    if(!dragged && Math.abs(dx) < 6) return;
    if(!dragged){ dragged = true; stage.setPointerCapture(e.pointerId); }
    pos = clamp(drag.from - dx / 90); paint();
  });
  const end = () => { if(!drag) return; drag = null; go(Math.round(pos)); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('click', e => {
    const card = e.target.closest('.rail-card');
    if(!card || dragged) return;
    const i = +card.dataset.i;
    if(i !== Math.round(pos)) return go(i);
    if(list[i].id){ queue = []; openEditor(byId(list[i].id)); }
  });
  stage.addEventListener('keydown', e => {
    if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); go(Math.round(target) + (e.key === 'ArrowLeft' ? -1 : 1)); }
    if(e.key === 'Enter' && e.target === stage) cards[Math.round(pos)]?.click();
  });
  box.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if(b) go(Math.round(target) + +b.dataset.step); });
  addEventListener('resize', paint);
  new ResizeObserver(() => paint()).observe(stage);

  // Redraw the rail whenever the closet grid redraws.
  const original = renderCloset;
  renderCloset = function(){ original(); build(); };
  build();
})();
