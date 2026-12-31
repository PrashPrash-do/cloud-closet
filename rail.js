/* 3D rail: browse the closet as clothes hanging on a rack. Drag, swipe or use the arrows. */
(() => {
  const box = document.createElement('div');
  box.id = 'rail';
  box.innerHTML = `
    <div class="rail-stage" tabindex="0" role="group" aria-label="3D clothes rail. Use left and right arrow keys."><div class="rail-bar"></div></div>
    <div class="rail-foot">
      <button class="btn small" type="button" data-step="-1" aria-label="Previous piece">&larr;</button>
      <b class="rail-name mid" aria-live="polite" data-full=""></b>
      <button class="btn small" type="button" data-step="1" aria-label="Next piece">&rarr;</button>
    </div>
    <p class="note rail-hint"></p>`;
  const grid = document.getElementById('closetGrid');
  grid.before(box);
  const stage = box.querySelector('.rail-stage'), nameEl = box.querySelector('.rail-name'), hint = box.querySelector('.rail-hint');

  // Real example photos (alexeygrigorev/clothing-dataset), shown only while the closet is empty. They are never saved.
  const SAMPLES = [['tee', 'Example tee'], ['jeans', 'Example jeans'], ['jacket', 'Example jacket'], ['dress', 'Example dress'],
    ['shirt', 'Example shirt'], ['trousers', 'Example trousers'], ['cardigan', 'Example cardigan'], ['shoes', 'Example shoes']]
    .map(([file, name]) => ({ sample: true, name, src: `refs/${file}.webp` }));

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
    if(nameEl.dataset.full !== text){ nameEl.dataset.full = nameEl.title = nameEl.textContent = text; fitMid(nameEl); }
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
    list = empty ? SAMPLES : pieceOrder().map(byId).map(i => ({ id: i.id, name: i.name, src: imgOf(i) }));
    box.hidden = !list.length || (!empty && closetMode !== '3d');
    cards.forEach(c => c.remove());
    cards = list.map((it, i) => {
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'rail-card'; card.tabIndex = -1;
      card.setAttribute('aria-label', it.name);
      const img = new Image(); img.decoding = 'sync'; img.src = it.src; img.alt = ''; img.draggable = false;
      card.append(img); card.dataset.i = i; stage.append(card);
      return card;
    });
    hint.textContent = empty ? 'These are examples. Add photos to hang your own clothes here.' : 'Swipe to browse. Tap the front piece to take it down.';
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
    if(list[i].id){ queue = []; openPiece(list[i].id, card); }
  });
  stage.addEventListener('keydown', e => {
    if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); go(Math.round(target) + (e.key === 'ArrowLeft' ? -1 : 1)); }
    if(e.key === 'Enter' && e.target === stage) cards[Math.round(pos)]?.click();
  });
  box.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if(b) go(Math.round(target) + +b.dataset.step); });
  addEventListener('resize', paint);
  new ResizeObserver(() => { paint(); fitMid(nameEl); }).observe(stage);

  // Redraw the rail whenever the closet grid redraws.
  const original = renderCloset;
  renderCloset = function(){ original(); build(); };
  box.hidden = true;
})();
