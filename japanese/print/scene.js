// Nihongo Naija intro: a woodblock print pulled block by block as the page scrolls (key lines first, then sky,
// mist, blues, greens and the red), on a tall oban sheet. Clicking the print stamps a seal.
import { W, H, FR, PAL, TX, mk, buildTextures, inkify, stampLayer, drawSeal, bokashi, kasumi, cartouche, carve, wob, poly } from './print.js';
import { mountain, mtnPts, snowPath, pine, rock } from './nature.js';
import { clamp, ss, mulberry } from './lib.js';

const M = { cx: 590, by: 1000, w: 980, h: 640, frac: .3, seed: 3 };
const SEA = 1040;
const ROCK = [[30, 1470], [40, 1290], [96, 1222], [170, 1196], [262, 1210], [330, 1250], [392, 1318], [430, 1470]];
const BOAT = { x: 700, y: 1190 };
const MIST = [[470, 770, 780, 64, PAL.beniP, .95], [360, 975, 860, 56, PAL.ochreL, .95], [760, 610, 420, 40, PAL.beniP, .8]];
const inner = x => { x.beginPath(); x.rect(FR.x0 + 12, FR.y0 + 12, FR.x1 - FR.x0 - 24, FR.y1 - FR.y0 - 24); x.clip(); };

// Seigaiha waves: rows of overlapping fans, lower rows over upper ones
function sea(x, fill) {
  const R = 50;
  for (let row = 0, y = SEA + 10; y < H + R; row++, y += R * .52) {
    for (let cx = FR.x0 - R + (row % 2 ? R : 0); cx < FR.x1 + R; cx += R * 2) {
      if (fill) [[R, PAL.prus], [R * .74, PAL.prusL], [R * .5, PAL.prus], [R * .27, PAL.prusL]].forEach(([r, c]) => { x.fillStyle = c; x.beginPath(); x.arc(cx, y, r, Math.PI, 0); x.closePath(); x.fill(); });
      else {
        x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx, y, R, Math.PI, 0); x.closePath(); x.fill();
        x.globalCompositeOperation = 'source-over'; x.strokeStyle = PAL.sumi;
        [1, .74, .5, .27].forEach((k, i) => { x.lineWidth = i ? 1.6 : 2.4; x.beginPath(); x.arc(cx, y, R * k, Math.PI, 0); x.stroke(); });
      }
    }
  }
}
function boatHull(x) { const { x: bx, y: by } = BOAT; x.beginPath(); poly(x, [[bx - 95, by], [bx + 105, by - 6], [bx + 80, by + 26], [bx - 74, by + 26]]); }

function buildBlocks() {
  const B = {};
  // 1. key block: border, title slip, outlines
  B.key = mk(); {
    const x = B.key.getContext('2d');
    x.strokeStyle = PAL.sumi; x.lineWidth = 7; x.strokeRect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0);
    x.lineWidth = 2; x.strokeRect(FR.x0 + 12, FR.y0 + 12, FR.x1 - FR.x0 - 24, FR.y1 - FR.y0 - 24);
    x.save(); inner(x);
    x.save(); x.beginPath(); x.rect(0, SEA, W, H); x.clip(); sea(x, false); x.restore();
    mountain(x, M.cx, M.by, M.w, M.h, { lines: true, lw: 3, frac: M.frac, seed: M.seed, snowLine: PAL.sumiL });
    rock(x, ROCK, { lines: true, lw: 3, seed: 5, facets: [[[170, 1196], [200, 1300], [180, 1470]], [[330, 1250], [300, 1340], [320, 1470]]] });
    pine(x, 210, 1215, 1.2, { fills: false, lean: .55, seed: 7, lw: 2.6 });
    const { x: bx, y: by } = BOAT;
    x.fillStyle = PAL.sumi; carve(x, [[bx - 95, by], [bx + 105, by - 6]], 4, { seed: 2 }); carve(x, [[bx - 95, by], [bx - 74, by + 26], [bx + 80, by + 26], [bx + 105, by - 6]], 3.5, { seed: 3 });
    carve(x, [[bx + 8, by - 2], [bx + 4, by - 190]], 3, { seed: 4 });
    x.lineWidth = 2.2; x.strokeStyle = PAL.sumi; x.strokeRect(bx - 60, by - 175, 64, 150);
    for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(bx - 60, by - 175 + i * 30); x.lineTo(bx + 4, by - 175 + i * 30); x.stroke(); }
    x.restore();
    cartouche(x, FR.x1 - 70, FR.y0 + 46, '日本へ', { series: 'ナイジャ', w: 74, size: 46, ssize: 24 });
    inkify(B.key, { speck: .3 });
  }
  // 2. sky: Prussian-blue bokashi wiped from the top
  B.sky = mk(); {
    const x = B.sky.getContext('2d'); x.save(); inner(x); bokashi(x, 0, FR.y0, W, 700, PAL.prus, .9, 0, { rough: 26, seed: 3 });
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); poly(x, mtnPts(M.cx, M.by, M.w, M.h)); x.fill();   // the sky block stops at the mountain
    x.restore(); inkify(B.sky, { speck: .4, grain: .1, baren: .45 });
  }
  // 3. pale block: mist bands
  B.pale = mk(); { const x = B.pale.getContext('2d'); x.save(); inner(x); MIST.forEach(m => kasumi(x, ...m)); x.restore(); inkify(B.pale, { speck: .5, baren: .5 }); }
  // 4. blues: the mountain (snow and mist left as paper) and the sea
  B.blue = mk(); {
    const x = B.blue.getContext('2d'); x.save(); inner(x);
    mountain(x, M.cx, M.by, M.w, M.h, { grad: [[0, PAL.prusL], [1, PAL.prus]], shade: PAL.prusD });
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); snowPath(x, M.cx, M.by, M.w, M.h, M.frac, M.seed); x.fill();
    MIST.forEach(([cx, cy, w, h]) => kasumi(x, cx, cy, w, h, '#000000', 1));
    x.globalCompositeOperation = 'source-over'; x.beginPath(); x.rect(0, SEA, W, H); x.clip(); sea(x, true);
    x.restore(); inkify(B.blue, { speck: .45, grain: .14, baren: .55, gx: -120 });
  }
  // 5. greens and wood: pine, rock, hull
  B.green = mk(); {
    const x = B.green.getContext('2d'); x.save(); inner(x);
    rock(x, ROCK, { fill: PAL.greenD });
    pine(x, 210, 1215, 1.2, { lines: false, lean: .55, seed: 7, needle: PAL.pine, bark: PAL.woodD });
    x.fillStyle = PAL.wood; boatHull(x); x.fill();
    x.restore(); inkify(B.green, { speck: .45, grain: .12, baren: .4, gx: 200 });
  }
  // 6. the red: sun, pennant, seal
  B.red = mk(); {
    const x = B.red.getContext('2d'); x.save(); inner(x);
    x.fillStyle = PAL.beni; x.beginPath(); x.arc(255, 330, 66, 0, 7); x.fill();
    x.beginPath(); poly(x, [[BOAT.x + 5, BOAT.y - 190], [BOAT.x + 52, BOAT.y - 178], [BOAT.x + 5, BOAT.y - 166]]); x.fill();
    x.restore(); inkify(B.red, { speck: .4, baren: .35 });
    drawSeal(x, '日本', FR.x1 - 70, FR.y0 + 330, 58, 1);
  }
  return [[B.key, [0, 0]], [B.sky, [2, -1]], [B.pale, [-2, 1]], [B.blue, [1.5, 2]], [B.green, [-1.5, -2]], [B.red, [2, 1.5]]];
}

// o.progress(): 0..1 through the page. Returns { stamp(ch) } or null if canvas 2D is missing.
export function mountPrint(canvas, o = {}) {
  const ctx = canvas.getContext('2d'); if (!ctx) return null;
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const sheet = mk(), sx = sheet.getContext('2d'), seals = [];
  let blocks = null, raf = 0, t0 = 0, rect = [0, 0, 0, 0], veil = 0, q = 1;

  function size() {
    q = Math.min(devicePixelRatio || 1, 1.5);
    const vw = innerWidth, vh = innerHeight;
    canvas.width = Math.round(vw * q); canvas.height = Math.round(vh * q);
    if (vw >= 900) { const h = Math.min(vh * .88, vw * .46 * 1.5), w = h / 1.5; rect = [vw - w - vw * .05, (vh - h) / 2, w, h]; veil = 0; }
    else { const k = Math.max(vw / W, vh / H); rect = [(vw - W * k) / 2, (vh - H * k) / 2, W * k, H * k]; veil = .74; }
    req();
  }
  function frame(now) {
    raf = 0; if (!blocks) return;
    const P = calm.matches ? 6 : 1 + clamp(o.progress ? o.progress() : 0) * 5.2;
    const intro = calm.matches ? 1 : clamp((now - t0) / 1400);
    let busy = intro < 1;
    sx.globalCompositeOperation = 'source-over'; sx.drawImage(TX.paper, 0, 0);
    blocks.forEach(([b, reg], i) => {
      const r = i === 0 ? intro : ss(clamp(P - i));
      sx.globalCompositeOperation = 'multiply'; stampLayer(sx, b, r, reg);
    });
    sx.globalCompositeOperation = 'source-over'; sx.drawImage(TX.fiber, 0, 0);
    for (const s of seals) { const p = calm.matches ? 1 : clamp((now - s.t) / 380); if (p < 1) busy = true; drawSeal(sx, s.ch, s.x, s.y, s.size, p, { rot: s.rot, seed: s.seed }); }
    ctx.setTransform(q, 0, 0, q, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    const [x, y, w, h] = rect;
    if (!veil) { ctx.save(); ctx.shadowColor = 'rgba(60,40,20,.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = PAL.paper; ctx.fillRect(x, y, w, h); ctx.restore(); }
    ctx.drawImage(sheet, x, y, w, h);
    if (veil) { ctx.fillStyle = `rgba(241,231,207,${veil})`; ctx.fillRect(0, 0, innerWidth, innerHeight); }
    if (busy) req();
  }
  function req() { if (!raf) raf = requestAnimationFrame(frame); }
  // A seal at page coordinates, or at a random free spot in the sky when no point is given
  function stamp(ch, cx, cy) {
    const R = mulberry(seals.length * 7 + 3);
    let px = cx == null ? 140 + R() * 560 : (cx - rect[0]) / rect[2] * W, py = cy == null ? 120 + R() * 420 : (cy - rect[1]) / rect[3] * H;
    if (px < FR.x0 || px > FR.x1 || py < FR.y0 || py > FR.y1) return false;
    seals.push({ ch, x: px, y: py, size: 54 + R() * 14, rot: (R() - .5) * .12, seed: seals.length + 1, t: performance.now() });
    if (seals.length > 24) seals.shift();
    req(); return true;
  }

  addEventListener('resize', size);
  addEventListener('scroll', req, { passive: true });
  calm.addEventListener('change', req);
  size();
  // Textures and blocks take a moment to cut; show the paper colour until then.
  const fonts = document.fonts ? document.fonts.load('48px "Yuji Syuku"', '日本へナイジャ').catch(() => {}) : Promise.resolve();
  requestAnimationFrame(() => setTimeout(() => fonts.then(() => {
    buildTextures(); blocks = buildBlocks(); t0 = performance.now(); root.classList.add('print-on'); req();
  }), 30));
  return { stamp, rect: () => rect };
}
