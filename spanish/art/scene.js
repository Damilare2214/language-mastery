// Andalusian tilework (alicatado), the eight-pointed star pattern of Nasrid Granada, set piece by piece as the page scrolls:
// first the craftsman's compass lines on the bare clay, then each glazed piece, then the white strapwork bands.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const hash = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

// glaze colours: cobalt, green, honey, manganese black, turquoise; tin-white ground; terracotta centres
const GLAZE = { blue: '#1f4a86', green: '#2c7550', honey: '#c4892a', black: '#2a221e', teal: '#2a8a95' };
const WHITE = '#f1ebdd', CLAY = '#e3cfb2', GROUT = '#d9ccb6', RED = '#a8452c';
const ORDER = ['blue', 'green', 'honey', 'black', 'teal'];

function starPts(cx, cy, R, rot = 0) {
  const out = [], r = R * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);
  for (let i = 0; i < 16; i++) { const a = rot + i * TAU / 16, rr = i % 2 ? r : R; out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return out;
}
const poly = (x, pts) => { x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.closePath(); };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => clamp(Math.round(v * k), 0, 255)); return `rgb(${c})`; };

export function mountTiles(canvas, { textEdge = () => 0 } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const x = canvas.getContext('2d');
  let W, H, s, pieces = [], stars = [], t = 0, target = 0, dirty = true, hover = null, pulse = {}, clock = 0;

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = Math.round(canvas.clientWidth * dpr); H = canvas.height = Math.round(canvas.clientHeight * dpr);
    s = Math.round(Math.max(96, Math.min(150, canvas.clientWidth / 9)) * dpr);
    const edge = canvas.clientWidth > 820 ? textEdge() * dpr : 0;
    const ox = W - Math.ceil(W / s) * s - s / 2, oy = (H % s) / 2 - s;          // anchored to the right edge
    pieces = []; stars = [];
    const cxO = W, cyO = H * .45;                                                 // pieces are set outward from the right-hand middle
    const far = Math.hypot(W, H);
    for (let j = 0; j * s + oy < H + s; j++) for (let i = 0; i * s + ox < W + s; i++) {
      const X = ox + i * s, Y = oy + j * s;
      if (X < edge - s * 1.5) continue;
      const col = ORDER[((i * 2 + j * 3) % 5 + 5) % 5];
      const st = { kind: 'star', x: X, y: Y, pts: starPts(X, Y, s * .42), col, seed: hash(i, j), i, j };
      st.tau = .14 + .6 * clamp(Math.hypot(X - cxO, Y - cyO) / far) + hash(i * 3, j) * .08;
      pieces.push(st); stars.push(st);
      // the cross-shaped gap between four stars holds a small red square set on its point
      const cx = X + s / 2, cy = Y + s / 2, q = s * .11;
      pieces.push({ kind: 'sq', x: cx, y: cy, pts: [[cx, cy - q], [cx + q, cy], [cx, cy + q], [cx - q, cy]], col: 'red', seed: hash(j, i), tau: st.tau + .04 });
    }
    dirty = true;
  }

  function drawPiece(p, k, lift = 0) {
    // k: 0..1 how far the piece has been set; it drops in from slightly larger and settles
    const sc = 1 + (1 - ss(k)) * .12 + lift * .05;
    x.save(); x.translate(p.x, p.y); x.scale(sc, sc); x.translate(-p.x, -p.y);
    x.globalAlpha = ss(k * 1.4);
    const base = p.col === 'red' ? RED : GLAZE[p.col], j = .92 + p.seed * .16;          // each piece fired a little differently
    poly(x, p.pts); x.fillStyle = shade(base, j); x.fill();
    // glaze: a soft highlight from the upper left, and a darker pool where the glaze ran thick
    const g = x.createLinearGradient(p.x - s * .4, p.y - s * .4, p.x + s * .4, p.y + s * .4);
    g.addColorStop(0, `rgba(255,255,255,${.22 + lift * .25})`); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
    x.fillStyle = g; x.fill();
    x.restore();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (Math.abs(target - t) > .0005) { t += (target - t) * (reduce ? 1 : Math.min(1, dt * 3.5)); dirty = true; }
    const pulsing = Object.values(pulse).some(t0 => clock - t0 < 1.2);
    if (pulsing) { clock += dt; dirty = true; }
    if (dirty) {
      dirty = false;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.fillStyle = CLAY; x.fillRect(0, 0, W, H);
      // 1. the layout: compass circles and the two diagonal grids scratched into the clay
      const lay = clamp(t / .3), fade = 1 - ss((t - .55) / .35);
      if (lay > 0 && fade > 0) {
        x.strokeStyle = `rgba(150,72,40,${.5 * fade})`; x.lineWidth = Math.max(1, s / 120);
        for (const st of stars) {
          const a = clamp(lay * 1.6 - st.tau * .9);
          if (a <= 0) continue;
          x.beginPath(); x.arc(st.x, st.y, s * .42, -Math.PI / 2, -Math.PI / 2 + TAU * a); x.stroke();
          if (a > .5) { x.beginPath(); for (let q = 0; q < 4; q++) { const ang = q * Math.PI / 4; x.moveTo(st.x - Math.cos(ang) * s * .5, st.y - Math.sin(ang) * s * .5); x.lineTo(st.x + Math.cos(ang) * s * .5, st.y + Math.sin(ang) * s * .5); } x.stroke(); }
        }
      }
      // 2. tin-white ground under the pieces, laid with the first stars
      const set = clamp((t - .2) / .62);
      if (set > 0) {
        for (const p of pieces) {
          const k = clamp((set - p.tau * .85) / .08);
          if (k <= 0) continue;
          if (p.kind === 'star') { x.globalAlpha = ss(k); x.fillStyle = WHITE; x.fillRect(p.x - s / 2, p.y - s / 2, s, s); x.globalAlpha = 1; }
        }
        // grout lines between the white ground pieces
        x.strokeStyle = GROUT; x.lineWidth = Math.max(1, s / 70);
        for (const p of stars) { const k = clamp((set - p.tau * .85) / .08); if (k > .6) x.strokeRect(p.x - s / 2, p.y - s / 2, s, s); }
        for (const p of pieces) {
          const k = clamp((set - p.tau * .85 - .03) / .1);
          if (k <= 0) continue;
          const pl = pulse[p.col] != null ? clamp(1 - (clock - pulse[p.col]) / 1.2) * Math.sin(clamp((clock - pulse[p.col]) / 1.2) * Math.PI) : 0;
          drawPiece(p, k, Math.max(pl, hover === p ? .6 : 0));
        }
      }
      // 3. the strapwork: a white band with dark edges traced around every star
      const band = clamp((t - .62) / .34);
      if (band > 0) {
        x.lineJoin = 'miter';
        for (const st of stars) {
          const a = clamp(band * 1.5 - st.tau * .5); if (a <= 0) continue;
          const pts = starPts(st.x, st.y, s * .47), n = Math.ceil(16 * a);
          const path = () => { x.beginPath(); for (let i = 0; i <= n; i++) { const [px, py] = pts[i % 16]; i ? x.lineTo(px, py) : x.moveTo(px, py); } if (n >= 16) x.closePath(); };
          path(); x.strokeStyle = 'rgba(40,30,25,.55)'; x.lineWidth = s * .085; x.stroke();
          path(); x.strokeStyle = WHITE; x.lineWidth = s * .055; x.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  layout(); addEventListener('resize', () => { layout(); });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.clientX < textEdge()) { if (hover) { hover = null; dirty = true; } return; }
    const r = canvas.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width, py = (e.clientY - r.top) * H / r.height;
    let best = null, bd = s * .45; for (const st of stars) { const d = Math.hypot(st.x - px, st.y - py); if (d < bd) { bd = d; best = st; } }
    if (best !== hover) { hover = best; dirty = true; }
  }, { passive: true });
  requestAnimationFrame(frame);
  return {
    set(p) { target = reduce ? 1 : p; dirty = true; },
    pulse(col) { pulse[col] = clock; dirty = true; },
  };
}
