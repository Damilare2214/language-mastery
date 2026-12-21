// A river with a row of poplars and a bank of poppies, laid in palette-knife strokes as the page scrolls.
// The scene is drawn flat once (Ref), turned into strokes (paintRef), and each stroke's `app` time is its place in the sweep.
import { Impasto, Strokes, KNIFE, DAB, hex, mixc } from './impasto.js';
import { Ref, paintRef } from './plate.js';

const WW = 1600, WH = 1000, HZ = 600;
const P = pts => c => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
const E = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
const lin = (x0, y0, x1, y1, stops) => c => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };

// poplars stand in uneven twos and threes, of different heights, some leaning a little in the wind
const POPLARS = [];
{ let x = 560; for (let i = 0; x < 1560; i++) {
  const h = 250 + hash(i * 5.7) * 230 - (x - 560) * .06, w = 20 + hash(i * 1.3) * 16;
  POPLARS.push({ x, h, w, lean: (hash(i * 8.9) - .35) * 22, tone: hash(i * 2.2) });
  x += hash(i * 3.1) > .55 ? 34 + hash(i) * 30 : 90 + hash(i * 4.4) * 90;
} }
// a flame-shaped crown: pointed top, widest a third of the way down, ragged edges
function crown(p, flip = 1, squash = 1) {
  const pts = [], n = 26, H = p.h * squash, top = HZ - flip * H;
  for (let s = 0; s <= 1; s++) for (let i = 0; i <= n; i++) {
    const v = s ? 1 - i / n : i / n, wv = p.w * Math.pow(Math.sin(Math.PI * Math.pow(v, .62)), .85) * (1 + (hash(v * 31 + p.x) - .5) * .35);
    pts.push([p.x + p.lean * (1 - v) + (s ? wv : -wv), top + flip * H * v]);
  }
  return pts;
}
const NEAR = [[1600, 745], [1330, 790], [1120, 860], [960, 1000], [1600, 1000]];
const inNear = (x, y) => { const sideX = y < 790 ? 1600 - (y - 745) / 45 * 270 : y < 860 ? 1330 - (y - 790) / 70 * 210 : 1120 - (y - 860) / 140 * 160; return y > 745 && x > sideX + 12; };

function drawRef(R) {
  // sky: late-afternoon blue going to warm cream at the horizon
  R.fill(P([[0, 0], [WW, 0], [WW, HZ - 40], [0, HZ - 40]]), lin(0, 0, 0, HZ - 40, [[0, '#6c8dc0'], [.45, '#a7bbd8'], [.8, '#e8d8bf'], [1, '#f1dbb0']]), { dir: -4, fallback: -4, group: 'sky', maxR: 40, jit: .07, detail: 2.2, aj: .3 });
  // clouds: loose heaps of lumps, lavender on top, warm where the low sun catches the underside
  const cloud = (x, y, w, h, col, und, seed) => R.fill(c => { for (let i = 0; i < 7; i++) { const u = hash(seed + i * 1.9) - .5; E(x + u * w * 1.7, y + (hash(seed + i * 3.7) - .3) * h * .8, w * (.25 + hash(seed + i * 5.3) * .35), h * (.45 + hash(seed + i * 7.1) * .5))(c); } }, lin(0, y - h, 0, y + h, [[0, col], [.6, col], [1, und]]), { dir: -5, fallback: -5, group: 'sky', maxR: 24, detail: 1.5, aj: .35 });
  cloud(1130, 120, 280, 62, '#cbc2da', '#efcdb0', 1); cloud(1450, 250, 170, 40, '#d8cad6', '#f2d2ac', 9); cloud(760, 300, 200, 34, '#d9cfd9', '#f3d8b0', 17); cloud(300, 150, 220, 48, '#cdc4d8', '#efd0b2', 25);
  // far hills, blue in the haze
  R.fill(P([[0, 545], [180, 520], [420, 532], [700, 508], [980, 526], [1260, 500], [1600, 520], [1600, 585], [0, 585]]), lin(0, 500, 0, 585, [[0, '#8d92ba'], [1, '#a9a6c0']]), { dir: 0, group: 'hills', maxR: 12 });
  // far meadow
  R.fill(P([[0, 575], [WW, 568], [WW, 622], [0, 626]]), lin(0, 568, 0, 626, [[0, '#c7c06f'], [1, '#8f9b52']]), { dir: 0, group: 'bank', maxR: 12 });
  // poplars, lit from the left
  POPLARS.forEach((p, i) => {
    const warm = p.tone > .6 ? '#d6c46a' : '#c4c86e', deep = p.tone < .3 ? '#2f4f46' : '#3c5a3a';
    R.fill(P(crown(p)), lin(p.x - p.w, 0, p.x + p.w, 0, [[0, warm], [.42, '#7c9a4e'], [1, deep]]), { dir: 90, fallback: 90, group: 'pop' + i, maxR: 8, aj: .3, jit: .1 });
    R.line(c => { c.moveTo(p.x, HZ + 4); c.lineTo(p.x + p.lean * .05, HZ - 20); }, '#5d4c40', 3, { dir: 90, group: 'trunk', maxR: 2 });
  });
  // river: the poplars and sky upside down, broken by the current
  R.fill(P([[0, 620], [WW, 616], [WW, WH], [0, WH]]), lin(0, 616, 0, WH, [[0, '#748f78'], [.2, '#8b9fae'], [.6, '#7f99c3'], [1, '#5c78ab']]), { dir: 0, fallback: 0, group: 'river', maxR: 22, jit: .08, aj: .2 });
  POPLARS.forEach(p => R.fill(P(crown({ ...p, lean: -p.lean }, -1, .62).map(([x, y]) => [x, y + 22])), lin(0, 620, 0, 620 + p.h * .62, [[0, '#4f6a4e'], [.7, '#71878e'], [1, '#8b9fae']]), { dir: 0, fallback: 0, group: 'river', maxR: 7, aj: .5 }));
  for (let i = 0; i < 7; i++) { const y = 680 + hash(i * 6.1) * 260, x = 520 + hash(i * 9.1) * 1000, w = 30 + hash(i * 2.3) * 120; R.fill(E(x, y, w, 2 + hash(i * 4.4) * 2), i % 2 ? '#e7dcc6' : '#c9d4e2', { dir: 0, group: 'river', maxR: 3 }); }
  // near bank, bottom right, thick with poppies
  R.fill(P(NEAR), lin(1600, 745, 1100, 1000, [[0, '#93a858'], [1, '#4c6834']]), { dir: -24, fallback: -24, group: 'near', maxR: 15, jit: .12 });
  for (let i = 0; i < 140; i++) {
    const x = 900 + hash(i * 1.7) * 700, y = 750 + Math.pow(hash(i * 2.9), .7) * 250;
    if (!inNear(x, y)) continue;
    const r = (4 + hash(i * 3.3) * 5) * (.6 + (y - 745) / 255 * .8);
    R.fill(E(x, y, r, r * .8), hash(i * 7.7) > .45 ? '#d43f29' : '#e8653a', { type: DAB, group: 'poppy', maxR: 6, hgt: 1.7 });
  }
}

// order of the sweep: sky first, from the right (the side the reader sees) down to the water; coarse strokes before fine ones
const appAt = (x, y, lv) => .92 * clamp((y / WH) * .66 + (1 - x / WW) * .22 + (hash(x * .013 + y * .007) - .5) * .12) + lv * .02;

export async function mountPainting(canvas, { textEdge = () => 0 } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new Ref(WW, WH, .5); drawRef(R);
  let E1;
  try { E1 = new Impasto(canvas, { W: 16, H: 16, ss: 1 }); }
  catch { return fallback(canvas, R); }
  const strokes = paintRef(R, { R: [20, 10, 5, 2.6], T: 12, seed: 7, app: appAt });
  const refPx = R.ctx.getImageData(0, 0, R.pw, R.ph).data;
  const colAt = (x, y) => { const i = (clamp(Math.round(y * R.scale), 0, R.ph - 1) * R.pw + clamp(Math.round(x * R.scale), 0, R.pw - 1)) * 4; return [refPx[i] / 255, refPx[i + 1] / 255, refPx[i + 2] / 255]; };
  const extra = new Strokes(4096);
  let E = E1, batch, M = [1, 0, 0, 1, 0, 0], k = 1, t = 0, target = 0, dirty = true, light = 0;

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.25), cw = canvas.clientWidth, ch = canvas.clientHeight;
    const W = Math.max(2, Math.round(Math.min(cw * dpr, 2200))), H = Math.max(2, Math.round(Math.min(ch * dpr, 1400)));
    // supersampling doubles the GPU work; only small canvases (phones) can afford it on weak laptop GPUs
    E = new Impasto(canvas, { W, H, ss: W * H > 1.1e6 ? 1 : 1.4 });
    batch = E.batch(strokes.data());
    k = Math.max(W / WW, H / WH);
    const wide = cw > 820;
    // wide screens: the painting sits to the right of the text column; narrow: it covers, centred on the poplars
    const ox = wide ? W - WW * k : Math.min(0, Math.max(W - WW * k, W / 2 - 900 * k));
    M = [k, 0, 0, k, ox, (H - WH * k) / 2];
    dirty = true;
  }
  size();
  let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 200); });

  const toWorld = (cx, cy) => { const r = canvas.getBoundingClientRect(), sx = E.W / r.width, sy = E.H / r.height; return [((cx - r.left) * sx - M[4]) / k, ((cy - r.top) * sy - M[5]) / k]; };
  const knife = (x, y, ang, scale = 1, col = null) => {
    const c0 = col || colAt(x, y), j = .9 + Math.random() * .25;
    extra.push({ x, y, ang, len: (26 + Math.random() * 26) * scale, wid: (9 + Math.random() * 7) * scale, c: c0.map(v => clamp(v * j)), c2: mixc(c0, [1, .97, .9], .18), type: KNIFE, hgt: 1.5, seed: Math.random() * 1000, skew: (Math.random() - .5) });
    if (extra.n > 3800) { const d = extra.data(); extra.a.copyWithin(0, 400 * 20, d.length); extra.n -= 400; }
    dirty = true;
  };
  // drag (or move the mouse) across the painting to add paint in the colour already there
  let last = null;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.clientX < textEdge()) { last = null; return; }
    const [x, y] = toWorld(e.clientX, e.clientY);
    if (last) { const d = Math.hypot(x - last[0], y - last[1]); if (d > 14) { knife(x, y, Math.atan2(y - last[1], x - last[0])); last = [x, y]; } }
    else last = [x, y];
  }, { passive: true });

  const PALETTE = { ultramarine: hex('#2b4f9e'), vermilion: hex('#d9472b'), chrome: hex('#e8b830'), viridian: hex('#2f7d62') };
  function dab(name) {
    const r = canvas.getBoundingClientRect(), x0 = Math.max(textEdge(), r.left) + 40, w = r.right - x0 - 80;
    const [cx, cy] = toWorld(x0 + Math.random() * Math.max(40, w), r.top + r.height * (.25 + Math.random() * .5));
    const base = PALETTE[name] || colAt(cx, cy), a = Math.random() * Math.PI;
    for (let i = 0; i < 9; i++) knife(cx + (Math.random() - .5) * 60, cy + (Math.random() - .5) * 40, a + (Math.random() - .5) * .6, 1.1, mixc(base, colAt(cx, cy), Math.random() * .35));
  }

  let lastT = performance.now();
  function frame(now) {
    const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    if (Math.abs(target - t) > .0005) { t += (target - t) * (reduce ? 1 : Math.min(1, dt * 4)); dirty = true; }
    if (dirty) {
      dirty = false;
      E.begin([.93, .9, .84]);
      E.draw(batch, { M, t, appear: 0, appDur: .035, grey: 0 });
      if (extra.n) E.drawNow(extra.data(), { M, t: 9, grey: 0 });
      // the light drops lower and warmer as the page goes on: early afternoon to evening
      const L = ss(light);
      E.finish({ ground: [.93, .9, .84], light: [-.5 - L * .4, -.65 + L * .45, .72 - L * .4], lightCol: [1, .97 - L * .07, .9 - L * .16], norm: 3.2 + L * 2.5, vig: .16, expo: 1.03, spec: .22 });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {
    set(p, l = p) { target = reduce ? 1.05 : p; light = l; dirty = true; },
    dab,
  };
}

function fallback(canvas, R) {
  const x = canvas.getContext('2d');
  if (!x) return { set() { }, dab() { } };   // a WebGL context without float targets: the page simply has no painting
  const fit = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; const k = Math.max(canvas.width / WW, canvas.height / WH); x.drawImage(R.ctx.canvas, canvas.width - WW * k, (canvas.height - WH * k) / 2, WW * k, WH * k); };
  fit(); addEventListener('resize', fit);
  return { set() { }, dab() { } };
}
