// 3D avatar: a face built from the person's own photo (468 landmarks) on a stylized head and body.
// Clothes are the person's own photos, bent slightly and placed on the body. Everything runs in the browser (three.js, bundled).
import * as T from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';

let topo = null;
async function loadTopo(){
  if(!topo){ topo = await (await fetch('vendor/mediapipe/topology.json')).json(); }
  return topo;
}
const texCache = new Map();
function loadTex(src){
  if(texCache.has(src)) return texCache.get(src);
  const p = new Promise((res, rej) => new T.TextureLoader().load(src, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, rej));
  texCache.set(src, p); return p;
}
const BUILD = {slim: .9, regular: 1, broad: 1.14};
// head ellipsoid radii (metres)
const RX = .078, RY = .108, RZ = .1;

function bentPlane(w, h, bend){
  const g = new T.PlaneGeometry(w, h, 18, 1), p = g.attributes.position;
  for(let i = 0; i < p.count; i++){ const u = p.getX(i) / (w / 2); p.setZ(i, -bend * u * u); }
  g.computeVertexNormals(); return g;
}

export async function createStage(host){
  const renderer = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  const cv = renderer.domElement; cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;border-radius:inherit';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '3D avatar. Drag to turn it around.');
  host.appendChild(cv);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, .1, 50); camera.position.set(0, 1.0, 4.3);
  const controls = new OrbitControls(camera, cv);
  controls.target.set(0, .9, 0); controls.enablePan = false; controls.enableDamping = true;
  controls.minDistance = .7; controls.maxDistance = 7.5; controls.minPolarAngle = .9; controls.maxPolarAngle = 1.85; controls.update();
  scene.add(new T.HemisphereLight(0xffffff, 0xaeb4e8, 1.15));
  const sun = new T.DirectionalLight(0xffffff, 1.5); sun.position.set(2, 4, 3.5); scene.add(sun);
  const disc = new T.Mesh(new T.CircleGeometry(.6, 48), new T.MeshBasicMaterial({color: 0x26348c, transparent: true, opacity: .15}));
  disc.rotation.x = -Math.PI / 2; disc.position.y = .003; scene.add(disc);
  const root = new T.Group(); scene.add(root);
  let dirty = true; controls.addEventListener('change', () => { dirty = true; });
  let spinning = null; controls.addEventListener('start', () => { spinning = null; });
  const UP = new T.Vector3(0, 1, 0);
  function spinStep(now){
    const k = Math.min(1, (now - spinning.t0) / spinning.ms), e = 1 - Math.pow(1 - k, 3), ang = (e - spinning.done) * Math.PI * 2; spinning.done = e;
    const off = camera.position.clone().sub(controls.target).applyAxisAngle(UP, ang); camera.position.copy(controls.target).add(off); controls.update(); dirty = true;
    if(k >= 1) spinning = null;
  }

  const S = {face: null, skin: '#c98e65', hair: '#1b1b1f', style: 'short', build: 'regular', outfit: []};
  let version = 0;

  function clear(){
    root.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material && !o.material.userData.keep) o.material.dispose(); });
    root.clear();
  }
  const std = (color, rough = .8) => new T.MeshStandardMaterial({color, roughness: rough, metalness: 0});

  function buildBody(bs){
    const g = new T.Group(), skin = std(S.skin, .7), tee = std('#d9dce3', .9), shorts = std('#c4c8d2', .9);
    const torso = new T.Mesh(new T.CylinderGeometry(.17 * bs, .15 * bs, .56, 28), tee); torso.scale.z = .62; torso.position.y = 1.19; g.add(torso);
    const hips = new T.Mesh(new T.CylinderGeometry(.152 * bs, .16 * bs, .18, 28), shorts); hips.scale.z = .64; hips.position.y = .93; g.add(hips);
    const neck = new T.Mesh(new T.CylinderGeometry(.04, .045, .1, 16), skin); neck.position.y = 1.5; g.add(neck);
    for(const sx of [-1, 1]){
      const sh = new T.Mesh(new T.SphereGeometry(.055, 16, 12), tee); sh.position.set(sx * .185 * bs, 1.42, 0); g.add(sh);
      const arm = new T.Mesh(new T.CapsuleGeometry(.046, .5, 6, 14), skin); arm.position.set(sx * .228 * bs, 1.14, 0); arm.rotation.z = sx * .07; g.add(arm);
      const hand = new T.Mesh(new T.SphereGeometry(.047, 14, 10), skin); hand.position.set(sx * .255 * bs, .82, 0); g.add(hand);
      const leg = new T.Mesh(new T.CapsuleGeometry(.076, .68, 6, 16), skin); leg.position.set(sx * .09 * bs, .46, 0); g.add(leg);
      const foot = new T.Mesh(new T.SphereGeometry(.06, 14, 10), skin); foot.scale.set(1, .6, 1.9); foot.position.set(sx * .09 * bs, .035, .05); g.add(foot);
    }
    return g;
  }

  async function buildHead(){
    const g = new T.Group(); g.position.y = 1.62;
    const skin = std(S.skin, .65);
    const skull = new T.Mesh(new T.SphereGeometry(1, 40, 28), skin); skull.scale.set(RX, RY, RZ); g.add(skull);
    for(const sx of [-1, 1]){ const ear = new T.Mesh(new T.SphereGeometry(1, 12, 10), skin); ear.scale.set(.012, .026, .016); ear.position.set(sx * (RX + .002), -.004, -.006); g.add(ear); }
    const hairMat = std(S.hair, .9);
    if(S.style !== 'none'){
      const bigger = S.style === 'curly' ? 1.14 : 1.045;
      const cap = new T.Mesh(new T.SphereGeometry(1, 36, 20, 0, Math.PI * 2, 0, Math.PI * .43), hairMat);
      cap.scale.set(RX * bigger, RY * bigger, RZ * bigger * 1.02); cap.rotation.x = -.35; cap.position.set(0, .006, -.006); g.add(cap);
      if(S.style === 'long'){ const back = new T.Mesh(new T.SphereGeometry(1, 24, 18), hairMat); back.scale.set(.086, .23, .062); back.position.set(0, -.1, -.052); g.add(back); }
      if(S.style === 'bun'){ const bun = new T.Mesh(new T.SphereGeometry(.045, 16, 12), hairMat); bun.position.set(0, .1, -.07); g.add(bun); }
      if(S.style === 'curly'){ for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2, b = new T.Mesh(new T.SphereGeometry(.03, 10, 8), hairMat); b.position.set(Math.cos(a) * .085, .07 + Math.sin(a * 2) * .02, -.01 + Math.sin(a) * .08); g.add(b); } }
    }
    const f = S.face;
    if(f){
      const tp = await loadTopo(), tex = await loadTex(f.photo), W = f.W, H = f.H, lm = f.lms;
      const rl = f.roll || 0, cr = Math.cos(-rl), sr = Math.sin(-rl);
      const pts = lm.slice(0, 468).map(p => { const x = p[0] * W, y = p[1] * H; return [x * cr - y * sr, x * sr + y * cr, p[2] * W]; });
      const fw = Math.hypot(pts[454][0] - pts[234][0], pts[454][1] - pts[234][1]);
      const k = .146 / fw;
      const midY = (pts[10][1] + pts[152][1]) / 2, midX = (pts[234][0] + pts[454][0]) / 2;
      const loops = tp.loops || [], NV = 468 + loops.length;
      const pos = new Float32Array(NV * 3), uv = new Float32Array(NV * 2);
      const ez = (x, y) => RZ * Math.sqrt(Math.max(.02, 1 - (x / RX) ** 2 - (y / RY) ** 2));
      const oval = tp.oval, ovalSet = new Set(oval);
      const xy = pts.map(p => [(p[0] - midX) * k, -(p[1] - midY) * k - .012]);
      const zrel = pts.map(p => -p[2] * k);
      let off = 0; for(const i of oval) off += ez(xy[i][0], xy[i][1]) - zrel[i]; off /= oval.length;
      for(let i = 0; i < 468; i++){
        pos[i*3] = xy[i][0]; pos[i*3+1] = xy[i][1]; pos[i*3+2] = Math.max(off + zrel[i], ez(xy[i][0], xy[i][1]) + .006);
        uv[i*2] = lm[i][0]; uv[i*2+1] = 1 - lm[i][1];
      }
      // feather the edge of the mask so it melts into the skin colour of the head
      const dist = new Array(468).fill(99), q = [];
      for(const i of oval){ dist[i] = 0; q.push(i); }
      const adj = tp.adj; for(let h = 0; h < q.length; h++){ const a = q[h]; for(const b of adj[a]) if(dist[b] > dist[a] + 1){ dist[b] = dist[a] + 1; q.push(b); } }
      const col = new Float32Array(NV * 4);
      for(let i = 0; i < 468; i++){ const a = dist[i] === 0 ? 0 : dist[i] === 1 ? .45 : dist[i] === 2 ? .8 : 1; col.set([1, 1, 1, a], i * 4); }
      const idx = [];
      for(const [a, b, c] of tp.tris){ const area = (xy[b][0]-xy[a][0])*(xy[c][1]-xy[a][1]) - (xy[b][1]-xy[a][1])*(xy[c][0]-xy[a][0]); if(area >= 0) idx.push(a, b, c); else idx.push(a, c, b); }
      // fill the eye and mouth openings with a fan so the photo shows through them
      loops.forEach((lp, j) => {
        const c = 468 + j; let px = 0, py = 0, pz = 0, u = 0, v = 0;
        for(const i of lp){ px += pos[i*3]; py += pos[i*3+1]; pz += pos[i*3+2]; u += uv[i*2]; v += uv[i*2+1]; }
        const n = lp.length; pos.set([px/n, py/n, pz/n], c*3); uv.set([u/n, v/n], c*2); col.set([1, 1, 1, 1], c*4);
        for(let h = 0; h < n; h++){
          const a = lp[h], b = lp[(h+1) % n], cx = px/n, cy = py/n;
          const area = (xy[b][0]-xy[a][0])*(cy-xy[a][1]) - (xy[b][1]-xy[a][1])*(cx-xy[a][0]);
          if(area >= 0) idx.push(a, b, c); else idx.push(a, c, b);
        }
      });
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setAttribute('color', new T.BufferAttribute(col, 4));
      geo.setIndex(idx);
      const mat = new T.MeshBasicMaterial({map: tex, vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false});
      mat.userData.keep = true;
      const mask = new T.Mesh(geo, mat); mask.renderOrder = 2; g.add(mask);
    } else {
      const eye = std('#1b1b1f', .4);
      for(const sx of [-1, 1]){ const e = new T.Mesh(new T.SphereGeometry(.009, 10, 8), eye); e.position.set(sx * .03, .012, ez0(sx * .03, .012)); g.add(e); }
      const sm = new T.Mesh(new T.TorusGeometry(.022, .003, 8, 20, Math.PI), eye); sm.position.set(0, -.04, ez0(0, -.04)); sm.rotation.z = Math.PI; g.add(sm);
    }
    return g;
  }
  const ez0 = (x, y) => RZ * Math.sqrt(Math.max(.02, 1 - (x / RX) ** 2 - (y / RY) ** 2)) + .001;

  async function garment(item){
    const tex = await loadTex(item.img), asp = tex.image.width / tex.image.height, bs = BUILD[S.build];
    const mat = new T.MeshBasicMaterial({map: tex, transparent: true, alphaTest: .35, side: T.DoubleSide}); mat.userData.keep = true;
    let w, top, z, bend = .05, maxH = 9;
    switch(item.cat){
      case 'top': w = .6 * bs; top = 1.47; z = .125; break;
      case 'outer': w = .7 * bs; top = 1.48; z = .142; bend = .06; break;
      case 'dress': w = .52 * bs; top = 1.46; z = .128; maxH = 1.35; break;
      case 'bottom': w = .42 * bs; top = 1.02; z = .115; bend = .03; maxH = .98; break;
      case 'shoes': w = .34; top = .11; z = .13; bend = .02; maxH = .13; break;
      default: w = /cap|hat|beanie/i.test(item.name || '') ? .26 : .17; top = /cap|hat|beanie/i.test(item.name || '') ? 1.78 : .86; z = /cap|hat|beanie/i.test(item.name || '') ? .03 : .06; bend = .01;
    }
    let h = w / asp; if(h > maxH){ h = maxH; w = h * asp; }
    const m = new T.Mesh(bentPlane(w, h, bend), mat);
    m.position.set(item.cat === 'acc' && !/cap|hat|beanie/i.test(item.name || '') ? .3 * bs : 0, top - h / 2, z);
    m.renderOrder = 3; return m;
  }

  async function rebuild(){
    const v = ++version; const bs = BUILD[S.build];
    const body = buildBody(bs), head = await buildHead();
    const gs = await Promise.all(S.outfit.map(i => garment(i).catch(() => null)));
    if(v !== version) return;
    clear(); root.add(body); root.add(head); gs.filter(Boolean).forEach(m => root.add(m)); dirty = true;
  }

  function resize(){
    const w = host.clientWidth || 300, h = host.clientHeight || 420;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  let alive = true;
  (function loop(){ if(!alive) return; requestAnimationFrame(loop); if(host.clientWidth > 0){ if(spinning) spinStep(performance.now()); const moved = controls.update(); if(moved || dirty){ renderer.render(scene, camera); dirty = false; } } })();

  await rebuild();
  return {
    async set(patch){ Object.assign(S, patch); await rebuild(); },
    turn(deg){ const a = deg * Math.PI / 180; controls.target.set(0, .9, 0); camera.position.set(Math.sin(a) * 4.3, 1.0, Math.cos(a) * 4.3); controls.update(); },
    focus(part){ if(part === 'face'){ controls.target.set(0, 1.62, 0); camera.position.set(0, 1.64, 1.05); controls.update(); } },
    spin(ms = 1100){ if(matchMedia('(prefers-reduced-motion:reduce)').matches) return; spinning = {t0: performance.now(), ms, done: 0}; },
    resize,
    snapshot(){ renderer.render(scene, camera); return cv.toDataURL('image/png'); },
    destroy(){ alive = false; ro.disconnect(); clear(); renderer.dispose(); cv.remove(); }
  };
}
