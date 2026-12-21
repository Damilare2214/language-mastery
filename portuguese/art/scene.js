// An azulejo panel: a caravel at sea, brushed in cobalt on white tin-glazed tiles inside a decorated border.
// Each brush stroke has a moment in the scroll; strokes are painted across the whole picture, and every tile
// shows its piece of it a little off-register, the way hand-set tiles do.
const WW = 1400, WH = 1000, TS = 100;              // 14 x 10 tiles of 100 units
const COBALT = [28, 62, 140];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hash = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- the picture as a list of brush strokes ----------
function buildStrokes() {
  seed = 7;
  const S = [];
  const line = (pts, w, a, tau, dur = .03, o = {}) => S.push({ pts, w, a, tau, dur, ...o });
  const wash = (pts, a, tau, dur = .05) => S.push({ pts, a, tau, dur, wash: true });
  const curve = (x0, y0, x1, y1, cx, cy, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1]; });
  const arcP = (cx, cy, r, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

  // border: a running scroll on every frame tile, corners with a rosette
  const frameTile = (tx, ty, tau) => {
    const x = tx * TS, y = ty * TS, cx = x + 50, cy = y + 50;
    const corner = (tx === 0 || tx === 13) && (ty === 0 || ty === 9);
    wash([[x + 4, y + 4], [x + 96, y + 4], [x + 96, y + 96], [x + 4, y + 96]], .1, tau, .03);
    if (corner) {
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; line(curve(cx, cy, cx + Math.cos(a) * 38, cy + Math.sin(a) * 38, cx + Math.cos(a + .5) * 26, cy + Math.sin(a + .5) * 26, 8), 7, .9, tau + k * .002); }
      line(arcP(cx, cy, 10, 0, Math.PI * 2, 20), 6, 1, tau + .02);
      return;
    }
    const hor = ty === 0 || ty === 9, flip = (tx + ty) % 2 ? 1 : -1;
    // a C-scroll that runs into the next tile, a leaf either side, and the border's inner and outer rules
    const along = (u, v) => hor ? [x + u, y + v] : [x + v, y + u];
    line([along(0, 50), along(30, 50 - 26 * flip), along(60, 50 - 14 * flip), along(76, 50 + 8 * flip), along(64, 50 + 22 * flip), along(52, 50 + 10 * flip)], 7, .92, tau);
    line([along(52, 50 + 10 * flip), along(70, 50 + 30 * flip), along(100, 50)], 5, .8, tau + .004);
    line([along(26, 50 + 12 * flip), along(34, 50 + 30 * flip), along(22, 50 + 40 * flip)], 4, .75, tau + .006);
    S.push({ dot: along(40, 50 + 26 * flip), r: 5, a: .95, tau: tau + .008, dur: .01 });
    line([along(0, 8), along(100, 8)], 3.2, .85, tau + .01); line([along(0, 92), along(100, 92)], 3.2, .85, tau + .01);
  };
  for (let tx = 0; tx < 14; tx++) for (const ty of [0, 9]) frameTile(tx, ty, .02 + tx * .012 + ty * .004);
  for (let ty = 1; ty < 9; ty++) for (const tx of [0, 13]) frameTile(tx, ty, .03 + ty * .016);

  // sky: a pale wash, ruled lines near the horizon, and scalloped clouds
  wash([[100, 100], [1300, 100], [1300, 520], [100, 520]], .07, .2, .08);
  for (let y = 420; y < 518; y += 12 + (y - 420) * -.04) line([[110 + rnd() * 60, y], [1290 - rnd() * 60, y + (rnd() - .5) * 2]], 2.2, .55, .22 + (y - 420) / 100 * .06, .04);
  const cloud = (cx, cy, w, n, tau) => {
    const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; const x = cx - w / 2 + w * u; pts.push(...arcP(x, cy, w / n * .6, Math.PI, Math.PI * 2, 6).map(([a, b]) => [a, b - Math.sin(u * Math.PI) * 30])); }
    line(pts, 3.6, .85, tau, .06); wash([...pts, [cx + w / 2, cy + 6], [cx - w / 2, cy + 6]], .12, tau + .02, .04);
    for (let i = 0; i < 4; i++) line([[cx - w * .35 + i * w * .2, cy + 8], [cx - w * .25 + i * w * .2, cy + 8]], 2, .5, tau + .03);
  };
  cloud(400, 230, 300, 7, .26); cloud(1020, 190, 380, 9, .3); cloud(760, 340, 180, 5, .33);

  // coast with a little tower on the left, the horizon, and the sea
  line(curve(110, 520, 420, 512, 250, 470, 20), 4, .9, .34, .04);
  wash([...curve(110, 520, 420, 512, 250, 470, 20), [420, 520], [110, 520]], .4, .36, .04);
  line([[300, 484], [300, 446], [316, 446], [316, 484]], 4, .95, .37); line([[296, 446], [308, 434], [320, 446]], 3.5, .95, .375);
  line([[110, 520], [1290, 520]], 3, .9, .38, .05);
  wash([[100, 520], [1300, 520], [1300, 900], [100, 900]], .16, .4, .08);
  wash([[100, 700], [1300, 700], [1300, 900], [100, 900]], .14, .45, .06);
  // waves: rows of curling crests, small and close near the horizon, bigger toward us
  for (let row = 0, y = 548; y < 885; row++, y += 18 + row * 7) {
    const size = 10 + row * 7;
    for (let x = 120 + (row % 2) * size; x < 1290 - size; x += size * 2.6 + rnd() * size) {
      if (x > 640 && x < 1020 && y < 690) continue;              // the ship sits here
      const tau = .46 + row * .03 + (x / 1400) * .04, sz = size * (.8 + rnd() * .45), yy = y + (rnd() - .5) * 6;
      // a crest that rises, curls over at the top and falls back on itself
      const crest = [...curve(x, yy, x + sz * 1.1, yy - sz * .55, x + sz * .45, yy - sz * .7, 10), ...arcP(x + sz * 1.05, yy - sz * .3, sz * .25, -Math.PI / 2, Math.PI * .55, 8).slice(1)];
      line(crest, 2.2 + row * .55, .9, tau, .025);
      line(curve(x + sz * 1.2, yy - sz * .12, x + sz * (2 + rnd() * .6), yy + sz * .08, x + sz * 1.6, yy + sz * .05, 8), 1.4 + row * .4, .65, tau + .01, .02);
    }
  }

  // the caravel: hull, castle, three lateen sails with the cross of the Order of Christ, rigging
  const hull = [[650, 640], [700, 682], [940, 682], [1010, 628], [990, 626], [940, 650], [720, 650], [670, 618]];
  wash(hull, .55, .58, .04); line([...hull, hull[0]], 5, 1, .57, .05);
  for (let i = 1; i < 3; i++) line([[690 + i * 6, 650 + i * 10], [950 - i * 8, 650 + i * 10]], 2.2, .8, .6 + i * .005);
  wash([[670, 618], [720, 650], [740, 650], [740, 610], [676, 604]], .35, .6); line([[676, 604], [740, 610], [740, 650]], 3.5, .95, .6);
  const masts = [[770, 650, 430], [860, 650, 400], [940, 646, 470]];
  masts.forEach(([x, y0, y1], i) => line([[x, y0], [x + (i - 1) * 3, y1]], 4.5, 1, .63 + i * .01, .03));
  const sail = (mx, top, bot, w, tau) => {
    const pts = [[mx - w * .9, top + 10], [mx + w * .25, bot], [mx - w * .45, bot - 6]];
    const yard = [[mx - w, top], [mx + w * .45, bot + 6]];
    wash([[mx - w * .95, top + 4], ...curve(mx - w * .95, top + 4, mx + w * .4, bot, mx + w * .3, top + (bot - top) * .3, 12), [mx - w * .3, bot - 4]], .16, tau + .02);
    line(yard, 4, 1, tau); line(curve(mx - w * .95, top + 4, mx + w * .4, bot, mx + w * .3, top + (bot - top) * .3, 14), 3.4, .95, tau + .01);
    line([[mx - w * .95, top + 4], [mx - w * .3, bot - 4], [mx + w * .4, bot]], 2.6, .9, tau + .015);
    // cross pattée
    const cx = mx - w * .1, cy = top + (bot - top) * .55, c = 16;
    line([[cx - c, cy - 4], [cx + c, cy - 4], [cx + c, cy + 4], [cx - c, cy + 4], [cx - c, cy - 4]], 2.4, 1, tau + .03);
    line([[cx - 4, cy - c], [cx + 4, cy - c], [cx + 4, cy + c], [cx - 4, cy + c], [cx - 4, cy - c]], 2.4, 1, tau + .032);
    wash([[cx - c, cy - 4], [cx + c, cy - 4], [cx + c, cy + 4], [cx - c, cy + 4]], .7, tau + .034, .01);
    wash([[cx - 4, cy - c], [cx + 4, cy - c], [cx + 4, cy + c], [cx - 4, cy + c]], .7, tau + .034, .01);
  };
  sail(770, 455, 610, 90, .66); sail(860, 425, 600, 100, .7); sail(940, 492, 622, 70, .74);
  line([[700, 640], [770, 430], [860, 400], [940, 470], [1005, 630]], 1.4, .7, .78, .06);
  line([[940, 470], [946, 448], [972, 456], [946, 462]], 2.4, .95, .8);         // pennant
  // its reflection, broken by the water
  for (let i = 0; i < 6; i++) line([[700 + i * 45, 694 + i * 4], [740 + i * 45, 694 + i * 4]], 3, .55, .8 + i * .004);
  // a smaller ship far off, and birds
  line([[230, 512], [270, 512], [262, 504], [238, 504], [230, 512]], 2.5, .9, .82); line([[250, 504], [250, 474]], 2, .9, .83); line([[252, 478], [264, 500], [252, 500]], 2, .85, .84);
  for (const [bx, by, sz] of [[560, 300, 18], [600, 270, 14], [1180, 380, 16], [480, 360, 12]]) line([[bx - sz, by], [bx - sz * .4, by - sz * .5], [bx, by], [bx + sz * .4, by - sz * .5], [bx + sz, by]], 2.6, .9, .86 + rnd() * .04, .02);
  return S;
}

// ---------- drawing ----------
function paintStroke(x, s, u) {
  if (u <= 0) return;
  if (s.dot) { x.globalAlpha = s.a * clamp(u * 2); x.beginPath(); x.arc(s.dot[0], s.dot[1], s.r, 0, Math.PI * 2); x.fill(); return; }
  if (s.wash) {
    x.globalAlpha = s.a * clamp(u); x.beginPath(); s.pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); return;
  }
  // a loaded brush: full in the middle of the stroke, lifting at the ends, a little drier toward the tail
  const P = s.pts, segs = []; let L = 0;
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); segs.push(d); L += d; }
  const n = Math.max(2, Math.ceil(L / 6)), upto = Math.ceil(n * clamp(u));
  const at = f => { let s2 = f * L; for (let i = 0; i < segs.length; i++) { if (s2 <= segs[i] || i === segs.length - 1) { const k = segs[i] ? s2 / segs[i] : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } s2 -= segs[i]; } return P[P.length - 1]; };
  // one filled ribbon per stroke (overlapping translucent segments would bead), width following the pressure
  const C = [], Lf = [], Rt = [];
  for (let i = 0; i <= upto; i++) C.push(at(i / n));
  if (C.length < 2) return;
  for (let i = 0; i < C.length; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const f = i / n, press = .3 + .7 * Math.pow(Math.sin(Math.PI * clamp(f * .9 + .05)), .55) * (.9 + .2 * hash(i, s.tau * 99));
    const hw = s.w * press / 2, nx = -dy / d * hw, ny = dx / d * hw;
    Lf.push([C[i][0] + nx, C[i][1] + ny]); Rt.push([C[i][0] - nx, C[i][1] - ny]);
  }
  x.globalAlpha = s.a;
  x.beginPath(); Lf.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); for (let i = Rt.length - 1; i >= 0; i--) x.lineTo(Rt[i][0], Rt[i][1]); x.closePath(); x.fill();
}

export function mountPanel(canvas, { textEdge = () => 0 } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const strokes = buildStrokes();
  const extra = [];
  const x = canvas.getContext('2d');
  const pic = document.createElement('canvas'), px = pic.getContext('2d');
  let W, H, k, ox, oy, t = 0, target = 0, dirty = true, glint = null, clock = 0;
  const PK = 1.2;                                      // picture resolution, px per world unit (before the screen scale)
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = Math.round(canvas.clientWidth * dpr); H = canvas.height = Math.round(canvas.clientHeight * dpr);
    k = Math.max(W / WW, H / WH);
    ox = canvas.clientWidth > 820 ? W - WW * k : Math.min(0, Math.max(W - WW * k, W / 2 - 830 * k));
    oy = (H - WH * k) / 2;
    pic.width = Math.round(WW * Math.min(k, PK)); pic.height = Math.round(pic.width * WH / WW);
    dirty = true;
  }
  size(); addEventListener('resize', size);

  function renderPicture() {
    const s = pic.width / WW;
    px.setTransform(1, 0, 0, 1, 0, 0); px.clearRect(0, 0, pic.width, pic.height);
    px.setTransform(s, 0, 0, s, 0, 0);
    px.strokeStyle = px.fillStyle = `rgb(${COBALT})`;
    for (const st of strokes) paintStroke(px, st, (t - st.tau) / st.dur);
    for (const st of extra) paintStroke(px, st, (clock - st.tau) / st.dur);
    px.globalAlpha = 1;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (Math.abs(target - t) > .0005) { t += (target - t) * (reduce ? 1 : Math.min(1, dt * 3.5)); dirty = true; }
    if (extra.some(s => clock - s.tau < s.dur + .05)) { clock += dt; dirty = true; }
    if (dirty) {
      dirty = false;
      renderPicture();
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.fillStyle = '#d8d2c4'; x.fillRect(0, 0, W, H);                           // the mortar
      const ts = TS * k, gap = Math.max(1, k * 1.6), r = Math.min(6, ts * .05);
      for (let ty = 0; ty < 10; ty++) for (let tx = 0; tx < 14; tx++) {
        const X = ox + tx * ts, Y = oy + ty * ts;
        if (X + ts < 0 || X > W || Y + ts < 0 || Y > H) continue;
        const h = hash(tx, ty), jx = (h - .5) * k * 1.6, jy = (hash(ty, tx) - .5) * k * 1.6;   // hand-set, slightly off
        x.save();
        x.beginPath(); x.roundRect(X + gap / 2, Y + gap / 2, ts - gap, ts - gap, r); x.clip();
        x.fillStyle = `rgb(${246 - h * 6},${243 - h * 5},${234 - h * 3})`; x.fillRect(X, Y, ts, ts);   // tin glaze, each tile its own white
        const sw = pic.width / 14, sh = pic.height / 10;
        x.globalAlpha = .9 + h * .1;
        x.drawImage(pic, tx * sw, ty * sh, sw, sh, X + jx, Y + jy, ts, ts);
        x.globalAlpha = 1;
        const g = x.createLinearGradient(X, Y, X + ts, Y + ts);                  // the glaze catches the light at one corner
        g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,50,40,.07)');
        x.fillStyle = g; x.fillRect(X, Y, ts, ts);
        x.restore();
      }
      if (glint) {                                                                // a window's reflection sliding over the glaze
        const g = x.createRadialGradient(glint[0], glint[1], 0, glint[0], glint[1], 160 * k);
        g.addColorStop(0, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(glint[0] - 160 * k, glint[1] - 160 * k, 320 * k, 320 * k); x.globalCompositeOperation = 'source-over';
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.clientX < textEdge()) { if (glint) { glint = null; dirty = true; } return; }
    const r = canvas.getBoundingClientRect(); glint = [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; dirty = true;
  }, { passive: true });
  return {
    set(p) { target = reduce ? 1 : p; dirty = true; },
    // a gull brushed into the sky, somewhere the reader can see it
    gull() {
      const minX = Math.max(140, (Math.max(textEdge(), 0) * (W / canvas.clientWidth) - ox) / k + 40);
      const bx = minX + Math.random() * Math.max(60, 1240 - minX), by = 140 + Math.random() * 260, sz = 12 + Math.random() * 10;
      extra.push({ pts: [[bx - sz, by], [bx - sz * .4, by - sz * .55], [bx, by], [bx + sz * .4, by - sz * .55], [bx + sz, by]], w: 2.8, a: .95, tau: clock, dur: .5 });
      dirty = true;
    },
  };
}
