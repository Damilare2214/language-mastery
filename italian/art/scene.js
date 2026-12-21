// A Roman ruin as a copperplate engraving: a broken triumphal arch, the arcades of an amphitheatre behind it,
// two cypresses and fallen stones. Scrolling cuts the lines in the engraver's order (outlines, then hatching,
// then the sky); tapping the word pairs on the page hand-colours one part of the print at a time.
import * as B from './burin.js';
import { Wash } from './wash.js';

const WW = 1600, WH = 1000, GY = 820, LIGHT = [-0.6, -0.7];
const PAPER = '#efe6cf';
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const arc = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const R = B.RNG(11);
const jag = (x0, x1, y0, y1, step, amp, seed) => { const pts = []; for (let x = x0; x <= x1 + .1; x += step) { const u = (x - x0) / (x1 - x0); pts.push([x, B.mix(y0, y1, u) + (B.noise1(x * .03, seed) - .5) * amp + (B.hash(x, seed) > .8 ? amp * .5 : 0)]); } return pts; };
const archHole = (x0, x1, spring, bottom) => { const r = (x1 - x0) / 2; return [[x0, bottom], ...arc(x0 + r, spring, r, Math.PI, 2 * Math.PI, 20), [x1, bottom]]; };
// tone on a flat wall lit from the upper left: lighter to the left and toward the top
const wallTone = (x0, x1, y0, y1, a, b) => (x, y) => B.clamp(a + (b - a) * ((x - x0) / (x1 - x0)) * .8 + .12 * ((y - y0) / (y1 - y0)));

export function buildPlate() {
  const ink = new B.Ink();
  const solids = [];                       // everything in front of the sky
  const out = (polys, w = 1.6) => { ink.group('ol'); for (const p of polys) B.outline(ink, p, { w, light: LIGHT, seed: R() * 99 | 0 }); };

  // ---- distant amphitheatre: three tiers of arches, its top broken away
  // (it stands behind the arch, so the part of it the reader sees is the part beside the arch)
  const topA = jag(480, 868, 560, 412, 14, 40, 3);
  const amph = [[480, 800], ...topA, [868, 800]];
  const holes = [];
  [[470, 120], [590, 120], [710, 90]].forEach(([spring, h]) => {
    for (let cx = 530; cx < 840; cx += 100) {
      const top = topA.reduce((m, [x, y]) => Math.abs(x - cx) < 40 ? Math.max(m, y) : m, 0);
      if (top > spring - 50) continue;
      holes.push(archHole(cx - 32, cx + 32, spring, spring + h - 36));
    }
  });
  solids.push(amph);
  out([amph], 1.2); holes.forEach(h => out([h], .9));
  ink.group('far'); B.hatch(ink, [amph], { angle: 0, spacing: 4.4, tone: wallTone(480, 868, 400, 800, .2, .46), thr: .1, wMax: .9, excl: holes, seed: 4 });
  ink.group('far'); holes.forEach((h, i) => B.engraveTone(ink, [h], { angle: -.6, spacing: 4, tone: () => .78, wMax: 1, seed: 20 + i, g: 'far' }));
  ink.group('far'); [455, 575, 695].forEach(y => { const pts = topA.filter(([x, ty]) => ty < y - 4).map(([x]) => [x, y]); if (pts.length > 2) B.stroke(ink, [pts[0], pts[pts.length - 1]], 1.4); });

  // ---- the arch
  const topB = jag(860, 1420, 395, 365, 12, 34, 9);
  const archFace = [[860, GY], ...topB, [1420, GY]];
  const opening = archHole(1040, 1240, 610, GY);
  const cols = [[882, 924], [984, 1026], [1254, 1296], [1356, 1398]].map(([a, b]) => rect(a, 492, b, GY - 56));
  const plinths = [[868, 1040], [1240, 1412]].map(([a, b]) => rect(a, GY - 56, b, GY));
  const attic = rect(960, 400, 1320, 462);
  solids.push(archFace);
  out([archFace], 2); out([opening], 1.8); cols.forEach(c => out([c], 1.3)); plinths.forEach(c => out([c], 1.3)); out([attic], 1.1);
  ink.group('ol'); B.stroke(ink, [[860, 480], [1420, 480]], 2.2); B.stroke(ink, [[860, 490], [1420, 490]], 1);
  ink.group('arch'); B.hatch(ink, [archFace], { angle: 0, spacing: 5.2, tone: wallTone(860, 1420, 370, GY, .12, .42), thr: .1, wMax: 1.25, excl: [opening, ...cols, ...plinths, attic], seed: 7 });
  ink.group('arch'); B.hatch(ink, [rect(860, 490, 1420, 530)], { angle: 0, spacing: 3, tone: () => .62, wMax: 1.3, excl: [...cols], seed: 8 });   // shadow under the cornice
  cols.forEach((c, i) => { const [x0, , x1] = [c[0][0], 0, c[1][0]]; ink.group('arch'); B.hatch(ink, [c], { angle: Math.PI / 2, spacing: 3.4, tone: (x, y) => .12 + .75 * Math.pow((x - x0) / (x1 - x0), 1.6), thr: .08, wMax: 1.5, seed: 30 + i }); });
  ink.group('vault'); B.engraveTone(ink, [opening], { angle: -.7, spacing: 4.2, tone: (x, y) => B.clamp(.92 - (y - 510) / (GY - 510) * .5), wMax: 1.7, seed: 41, g: 'vault' });
  plinths.forEach((p, i) => { ink.group('arch'); B.hatch(ink, [p], { angle: .02, spacing: 3.6, tone: wallTone(p[0][0], p[1][0], GY - 56, GY, .3, .55), wMax: 1.3, seed: 50 + i }); });
  ink.group('arch'); B.hatch(ink, [attic], { angle: 0, spacing: 7, tone: () => .2, wMax: .7, seed: 55 });
  // the arch's right side, turned away from the light: it gives the block its depth
  const yEnd = topB[topB.length - 1][1], side = [[1420, GY], [1420, yEnd], [1446, yEnd - 14], [1446, GY - 8]];
  solids.push(side); out([side], 1.4);
  ink.group('arch'); B.engraveTone(ink, [side], { angle: Math.PI / 2, spacing: 3.2, tone: () => .74, wMax: 1.5, seed: 57, g: 'arch' });
  // joints between the blocks of stone, in courses
  ink.group('arch');
  const bare = [[924, 984], [1026, 1040], [1240, 1254], [1296, 1356], [860, 882], [1398, 1420]];
  for (let y = 548, row = 0; y < GY - 60; y += 38, row++) for (const [a, b] of bare) if (b - a > 10) B.stroke(ink, [[a + 1, y], [b - 1, y]], .9, { taper: 4 });
  for (let y = 380; y < 474; y += 32) { const pts = topB.filter(([x, ty]) => ty < y - 6); if (pts.length > 1) for (let x0 = 860; x0 < 1420; x0 += 140) { const a = Math.max(x0, pts[0][0]), b = Math.min(x0 + 136, pts[pts.length - 1][0]); if (b > a + 20 && (y < 398 || y > 466 || a < 960 || b > 1320)) B.stroke(ink, [[a, y], [b, y]], .8, { taper: 6 }); } }

  // ---- cypresses, dark against the sky
  const cyp = [[1484, 440, 34], [1548, 500, 30], [1516, 360, 26]].map(([x, h, w], i) => {
    const pts = []; for (let s = 0; s <= 1; s++) for (let j = 0; j <= 24; j++) { const v = s ? 1 - j / 24 : j / 24, wv = w * Math.pow(Math.sin(Math.PI * Math.pow(v, .55)), .9) * (1 + (B.hash(v * 40, i) - .5) * .3); pts.push([x + (s ? wv : -wv), GY - h + h * v]); }
    return pts;
  });
  solids.push(...cyp);
  cyp.forEach(c => out([c], 1.4));
  cyp.forEach((c, i) => { ink.group('cyp'); B.engraveTone(ink, [c], { angle: 1.25, spacing: 3.2, tone: (x, y) => B.clamp(.55 + (x - c[0][0]) / 60 * .4), wMax: 1.6, seed: 60 + i, g: 'cyp' }); });

  // ---- ground, cast shadow, fallen stones
  const ground = rect(0, GY, WW, WH);
  const shadow = [[1420, GY], [1600, GY + 26], [1600, GY + 74], [1240, GY + 52], [1240, GY]];
  const stones = [
    [[250, 870], [345, 858], [352, 900], [258, 912]], [[505, 905], [566, 896], [572, 934], [510, 941]],
    [[690, 930], [812, 922], [818, 972], [696, 980]], [[1080, 902], [1250, 896], [1252, 948], [1082, 954]],
  ];
  const drumEnd = B.ellipsePts(1080, 928, 14, 26, 0, 40);
  out(stones, 1.4); out([drumEnd], 1.2);
  ink.group('ground'); B.hatch(ink, [ground], { angle: .06, spacing: 5, tone: (x, y) => B.clamp(.22 + (y - GY) / (WH - GY) * .45), thr: .12, wMax: 1.2, excl: [...stones, shadow, drumEnd], seed: 70, dash: .05 });
  ink.group('ground'); B.engraveTone(ink, [shadow], { angle: .05, spacing: 3.4, tone: () => .78, wMax: 1.4, seed: 72, g: 'ground' });
  stones.forEach((s, i) => { ink.group('ground'); B.engraveTone(ink, [s], { angle: -.4, spacing: 3.6, tone: (x, y) => B.clamp(.2 + (y - s[0][1]) / 50 * .5), wMax: 1.3, t2: .55, t3: null, seed: 80 + i, g: 'ground' }); });

  // ---- weeds growing out of the broken tops
  ink.group('weeds');
  for (const [x, y] of [...topA, ...topB]) if (B.hash(x, 5) > .55) for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (R() - .5) * 1.4, l = 10 + R() * 18; B.stroke(ink, [[x, y + 2], [x + Math.cos(a) * l * .5 + (R() - .5) * 4, y + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], .9); }

  // ---- sky: the engraver's ruled lines, darker at the top, white where the clouds are
  const clouds = [B.ellipsePts(360, 180, 190, 46, -.05, 48), B.ellipsePts(1180, 120, 240, 50, .04, 48), B.ellipsePts(860, 260, 130, 30, 0, 40)];
  ink.group('sky'); B.hatch(ink, [rect(0, 0, WW, GY)], { angle: 0, spacing: 5.4, tone: (x, y) => B.clamp(.5 - y / GY * .42), thr: .08, wMax: 1, excl: [...solids, ...clouds], seed: 90, wobble: .5 });

  ink.schedule('ol', 0, .3, { conc: 3 });
  ink.schedule('far', .12, .42, { conc: 30 });
  ink.schedule('arch', .22, .6, { conc: 30 });
  ink.schedule('vault', .4, .66, { conc: 24 });
  ink.schedule(['vault2', 'vault3'], .55, .74, { conc: 24 });
  ink.schedule(['ground', 'ground2', 'ground3'], .45, .8, { conc: 30 });
  ink.schedule(['cyp', 'cyp2', 'cyp3'], .55, .84, { conc: 24 });
  ink.schedule(['far2', 'far3', 'arch2', 'arch3'], .5, .8, { conc: 24 });
  ink.schedule(['sky', 'sky2', 'sky3'], .62, .97, { conc: 40 });
  ink.schedule('weeds', .82, .96, { conc: 6 });
  ink.build();

  const regions = {
    sky: { polys: [rect(0, 0, WW, GY)], color: '#9db6cc', alpha: .38 },
    stone: { polys: [archFace, amph, side], color: '#d3ac74', alpha: .45 },
    cypress: { polys: cyp, color: '#476b3e', alpha: .55 },
    earth: { polys: [ground, ...stones], color: '#b98a5a', alpha: .42 },
  };
  return { ink, regions };
}

export function mountPlate(canvas, { textEdge = () => 0 } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { ink, regions } = buildPlate();
  const wash = new Wash({ scale: 1 });
  const washed = {};
  const x = canvas.getContext('2d');
  let W, H, k, ox, oy, t = 0, target = 0, clock = 0, dirty = true;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = Math.round(canvas.clientWidth * dpr); H = canvas.height = Math.round(canvas.clientHeight * dpr);
    k = Math.max(W / WW, H / WH);
    ox = canvas.clientWidth > 820 ? W - WW * k : Math.min(0, Math.max(W - WW * k, W / 2 - 1150 * k));
    oy = (H - WH * k) / 2; dirty = true;
  }
  size(); addEventListener('resize', size);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (Math.abs(target - t) > .0005) { t += (target - t) * (reduce ? 1 : Math.min(1, dt * 4)); dirty = true; }
    const washing = Object.values(washed).some(t0 => clock - t0 < 2);
    if (washing) { clock += dt; dirty = true; }
    if (dirty) {
      dirty = false;
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
      x.setTransform(k, 0, 0, k, ox, oy);
      // the plate mark: the copper plate pressed a shallow rectangle into the paper
      x.strokeStyle = 'rgba(120,100,70,.28)'; x.lineWidth = 2 / k * 1.5; x.strokeRect(14, 14, WW - 28, WH - 28);
      wash.draw(x, clock);
      ink.draw(x, t);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {
    set(p) { target = reduce ? 1 : p; dirty = true; },
    colour(name) {
      const r = regions[name]; if (!r || washed[name] != null) return;
      const path = new Path2D(); for (const p of r.polys) { p.forEach(([px, py], i) => i ? path.lineTo(px, py) : path.moveTo(px, py)); path.closePath(); }
      const bb = B.bboxOf(r.polys);
      washed[name] = clock;
      wash.add({ path, polys: r.polys, color: r.color, alpha: r.alpha, origin: [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2], t0: clock, dur: 1.4, seed: Object.keys(washed).length });
      dirty = true;
    },
  };
}
