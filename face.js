// Reads a face from a photo, entirely in the browser (MediaPipe Face Mesh, bundled in /vendor).
let fm = null, booting = null;
function loadScript(src){
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); });
}
async function engine(){
  if(fm) return fm;
  if(!booting) booting = (async () => {
    await loadScript('vendor/mediapipe/face_mesh.js');
    const m = new window.FaceMesh({locateFile: f => 'vendor/mediapipe/' + f});
    m.setOptions({maxNumFaces: 1, refineLandmarks: true, staticImageMode: true, minDetectionConfidence: .5});
    await m.initialize();
    fm = m; return m;
  })();
  return booting;
}
export async function detectFace(canvas){
  const m = await engine();
  let found = null; m.onResults(r => { found = r; });
  await m.send({image: canvas});
  const lm = found && found.multiFaceLandmarks && found.multiFaceLandmarks[0];
  return lm ? lm.map(p => [p.x, p.y, p.z]) : null;
}
export function fileToCanvas(file, max = 1024){
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read that image')); };
    img.src = url;
  });
}
const hex = (r,g,b) => '#' + [r,g,b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2,'0')).join('');
function patch(ctx, W, H, x, y, r){
  const px = Math.round(x * W), py = Math.round(y * H);
  const x0 = Math.max(0, px - r), y0 = Math.max(0, py - r), w = Math.min(W - x0, 2*r+1), h = Math.min(H - y0, 2*r+1);
  if(w < 1 || h < 1) return null;
  const d = ctx.getImageData(x0, y0, w, h).data; let R=0,G=0,B=0,n=0;
  for(let i = 0; i < d.length; i += 4){ R += d[i]; G += d[i+1]; B += d[i+2]; n++; }
  return [R/n, G/n, B/n];
}
const median = a => { const s = a.slice().sort((x,y) => x-y); return s[Math.floor(s.length/2)]; };
/** Skin colour from the cheeks and hair colour from just above the forehead. */
export function analyze(canvas, lm){
  const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d', {willReadFrequently: true});
  const fw = Math.hypot((lm[454][0]-lm[234][0])*W, (lm[454][1]-lm[234][1])*H), r = Math.max(2, Math.round(fw * .03));
  const cheeks = [50, 280, 205, 425, 117, 346].map(i => patch(ctx, W, H, lm[i][0], lm[i][1], r)).filter(Boolean);
  const skin = cheeks.length ? hex(median(cheeks.map(c => c[0])), median(cheeks.map(c => c[1])), median(cheeks.map(c => c[2]))) : '#c98e65';
  const top = lm[10], faceH = Math.hypot((lm[152][0]-top[0])*W, (lm[152][1]-top[1])*H);
  const hp = patch(ctx, W, H, top[0], top[1] - (faceH * .16) / H, Math.max(3, Math.round(fw * .08)));
  const corners = [[.03,.03],[.97,.03],[.03,.5],[.97,.5]].map(([x,y]) => patch(ctx, W, H, x, y, 6)).filter(Boolean);
  let hair = null;
  if(hp){
    const bg = corners.reduce((a,c) => [a[0]+c[0]/corners.length, a[1]+c[1]/corners.length, a[2]+c[2]/corners.length], [0,0,0]);
    const dist = Math.hypot(hp[0]-bg[0], hp[1]-bg[1], hp[2]-bg[2]);
    const skinRGB = [parseInt(skin.slice(1,3),16), parseInt(skin.slice(3,5),16), parseInt(skin.slice(5,7),16)];
    const dSkin = Math.hypot(hp[0]-skinRGB[0], hp[1]-skinRGB[1], hp[2]-skinRGB[2]);
    if(dist > 35 && dSkin > 35) hair = hex(hp[0]*.9, hp[1]*.9, hp[2]*.9);
  }
  return {skin, hair};
}
export function roll(lm, W, H){ return Math.atan2((lm[263][1]-lm[33][1])*H, (lm[263][0]-lm[33][0])*W); }
