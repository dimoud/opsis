'use strict';
/* Φύλλο σχεδίου σε καμβά: σκηνή κύλισης, δοκιμή χαρτιού, λεπτομέρεια. Όλα τα μεγέθη σε mm χαρτιού ή mm οχήματος. */
{
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg', K = SkiniKylisis;
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const hrema = matchMedia('(prefers-reduced-motion:reduce)').matches;
const L0 = 8, L1 = 9265, MH = L1 - L0, YH = 7123, PEIROS = [2590, -3330];
const AX = [1370, 6500, 7850], CX = (L0 + L1) / 2;
const TYP = [1, 2, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100];
const XAR = { 4: [297, 210, 6, 4], 3: [420, 297, 8, 6], 2: [594, 420, 12, 8], 1: [841, 594, 16, 12], 0: [1189, 841, 24, 16] };
/* Αποτελέσματα του προγράμματος για την πλάγια όψη: [παρονομαστής κλίμακας, στάθμη εδάφους στο χαρτί, mm]. */
const APO = { '4-1': [60, 145.2], '4-0': [75, 176.8], '3-1': [40, 219.8], '3-0': [40, 274.9], '2-1': [25, 334.6], '2-0': [30, 397.8], '1-1': [15, 516.6], '1-0': [20, 580.7], '0-1': [10, 758.9], '0-0': [15, 814.1] };
const GRAM = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const mm = n => String(Math.round(n));

/* Διαδρομές ανά πάχος, έτοιμες μία φορά. */
const omades = lista => { const m = new Map(); for (const [d, w, T] of lista) { const k = w < .65 ? .55 : w < 1.05 ? .85 : w < 1.6 ? 1.25 : 1.8; if (!m.has(k)) m.set(k, new Path2D()); m.get(k).addPath(new Path2D(d), T); } return [...m]; };
const BT = new DOMMatrix().translate(...PEIROS).rotate(-30);
const OPSI = { P: omades([...PLAGIA, ...BOUMA.map(q => [...q, BT])]), O: omades(OPISTHIA) };
const DIA = { P: [[L0, AX[0], 0], [AX[0], AX[1], 0], [AX[1], AX[2], 0], [AX[2], L1, 0], [L0, L1, 1]], O: [[-2240, 2240, 0]] };
const SX = { gr: '#DCEBFA', pl: '#7FA6CE', di: '#F2A65A' }, TY = { gr: '#10243C', pl: '#10243C', di: '#B24C0A' };

/** Όψη: o.s px/mm χαρτιού, k παρονομαστής, (x, y) θέση στο χαρτί του κέντρου cx στη στάθμη εδάφους. */
function opsi(c, o, v, x, y, cx, k, xr, pax = 1) {
  const f = o.s / k;
  c.save(); c.translate(o.X + x * o.s, o.Y + y * o.s); c.scale(f, f); c.translate(-cx, 0);
  c.strokeStyle = xr; c.lineJoin = c.lineCap = 'round';
  for (const [w, p] of OPSI[v]) { c.lineWidth = w * pax * o.r / f; c.stroke(p); }
  c.restore();
}
const keim = (c, o, t, x, y, h, xr, st = 'left', w = 500) => { c.fillStyle = xr; c.textAlign = st; c.font = `${w} ${Math.max(h * 1.36 * o.s, o.elax || 0)}px Commissioner, sans-serif`; c.fillText(t, o.X + x * o.s, o.Y + y * o.s); };
const gram = (c, o, l, w, xr) => { c.strokeStyle = xr; c.lineWidth = Math.max(w * o.s, .6 * o.r); c.beginPath(); for (const [a, b, d, e] of l) { c.moveTo(o.X + a * o.s, o.Y + b * o.s); c.lineTo(o.X + d * o.s, o.Y + e * o.s); } c.stroke(); };

function diast(c, o, v, x, y, cx, k, xr, pr) {
  DIA[v].forEach(([a, b, s], i) => {
    const u = pr(i); if (u <= 0) return;
    const xa = x + (a - cx) / k, xb = x + (b - cx) / k, th = y + 9 + (o.elax ? 12 : 9) * s, xe = xa + (xb - xa) * u;
    gram(c, o, [[xa, y, xa, th + 1.5], [xa, th, xe, th], ...(u > .98 ? [[xb, y, xb, th + 1.5]] : [])], .25, xr);
    c.fillStyle = xr; for (const [q, z] of u > .98 ? [[xa, 1], [xb, -1]] : [[xa, 1]]) { c.beginPath(); c.moveTo(o.X + q * o.s, o.Y + th * o.s); c.lineTo(o.X + (q + 3.5 * z) * o.s, o.Y + (th - .6) * o.s); c.lineTo(o.X + (q + 3.5 * z) * o.s, o.Y + (th + .6) * o.s); c.fill(); }
    c.save(); c.globalAlpha *= K.range(u, .55, 1); keim(c, o, String(b - a), (xa + xb) / 2, th - 1.2, 3.5, xr, 'center', 600); c.restore();
  });
}
function plaisio(c, o, W, H, xr, zon, zx, zy) {
  gram(c, o, [[20, 10, W - 10, 10], [W - 10, 10, W - 10, H - 10], [W - 10, H - 10, 20, H - 10], [20, H - 10, 20, 10]], .7, xr);
  if (zon <= 0) return;
  c.save(); c.globalAlpha *= zon;
  const l = [[15, 5, W - 5, 5], [W - 5, 5, W - 5, H - 5], [W - 5, H - 5, 15, H - 5], [15, H - 5, 15, 5]], dx = (W - 30) / zx, dy = (H - 20) / zy, e = o.elax; o.elax = 0;
  for (let i = 0; i < zx; i++) { const a = 20 + dx * i; if (i) l.push([a, 5, a, 10], [a, H - 10, a, H - 5]); for (const y of [8.9, H - 6.1]) keim(c, o, i + 1, a + dx / 2, y, 2.5, xr, 'center'); }
  for (let i = 0; i < zy; i++) { const b = 10 + dy * i; if (i) l.push([15, b, 20, b], [W - 10, b, W - 5, b]); for (const x of [17.5, W - 7.5]) keim(c, o, GRAM[i], x, b + dy / 2 + 1.2, 2.5, xr, 'center'); }
  gram(c, o, l, .35, xr); o.elax = e; c.restore();
}
function pinakaki(c, o, W, H, xr, f) {
  const x = W - 190, y = H - 46, e = o.elax; o.elax = 0;
  if (f.fonto) { c.fillStyle = f.fonto; c.fillRect(o.X + x * o.s, o.Y + y * o.s, 180 * o.s, 36 * o.s); }
  gram(c, o, [[x, y, x + 180, y], [x, y, x, y + 36]], .7, xr);
  gram(c, o, [[56, 0, 56, 36], [56, 13, 180, 13], [56, 24.5, 180, 24.5], [88, 24.5, 88, 36], [112, 24.5, 112, 36], [142, 24.5, 142, 36]].map(q => [q[0] + x, q[1] + y, q[2] + x, q[3] + y]), .35, xr);
  const t = (a, b, s, h, w) => keim(c, o, s, x + a, y + b, h, xr, 'left', w);
  t(4, 11, 'ΟΨΙΣ', 5.4, 600); t(4, 18, 'Φύλλο επίδειξης', 2.3);
  t(58, 3.6, 'Τίτλος σχεδίου', 1.7); t(58, 10, 'ΓΕΡΑΝΟΦΟΡΟ ΤΡΙΩΝ ΑΞΟΝΩΝ', 3.3, 700);
  t(58, 16.6, 'Όψη', 1.7); t(58, 22, f.opsi, 2.8, 600);
  [[58, 'Κλίμακα', f.kl], [90, 'Φύλλο', f.fy], [114, 'Μέγεθος', f.xa], [144, 'Μονάδες', 'mm']].forEach(q => { t(q[0], 28, q[1], 1.7); t(q[0], 33.6, q[2], 2.8, 600); });
  o.elax = e;
}
/** Καμβάς στο μέγεθος της οθόνης· επιστρέφει λόγο εικονοστοιχείων. */
function megethos(cv) { const r = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; return r; }
const fonts = Promise.all(['500', '600', '700'].map(w => document.fonts.load(`${w} 12px Commissioner`, 'Α1a'))).catch(() => {});

/* ======================================================= σκηνή κύλισης
   0,00–0,12 τίτλος, τροχός σε 1:5 · 0,12–0,22 γεωμετρία, άξονες τροχών · 0,20–0,60 κλίμακα 1:5 → 1:40
   0,60–0,79 διαστάσεις · 0,79–0,96 πλαίσιο, πινακάκι, εκτύπωση σε λευκό · 0,96–1 στάση */
{
  const sec = $('arxi'), cv = $('sk-c'), c = cv.getContext('2d'), T = [...sec.querySelectorAll('.sk-t')], lad = $('sk-l'), ax = lad.querySelector('.sk-ax');
  const W = 420, H = 297, BASE = 219.8, XC = 215, SK = [5, 10, 15, 20, 25, 30, 40], HUB = [AX[0], -505], KEF = 48;
  const lg = n => Math.log(n / 5) / Math.log(8);
  const tik = SK.map(n => { const e = document.createElement('span'); e.textContent = `1:${n}`; e.style.left = lg(n) * 100 + '%'; ax.append(e); return e; });
  const hx = XC + (HUB[0] - CX) / 40, hy = BASE + HUB[1] / 40;     // κέντρο ομοιοθεσίας: ο εμπρός τροχός μένει ακίνητος
  let o = {}, pt = 0, eis = hrema ? 1 : 0, vima = -1, typ = 0, kyma = 0, desk = null, plax = 0;

  function diataxi() {
    desk = sec.classList.contains('sk-kylisi');
    if (!desk) cv.style.height = Math.round(cv.clientWidth * (H + 8) / (W + 8)) + 'px'; else cv.style.height = '';
    const r = megethos(cv), w = cv.clientWidth, h = cv.clientHeight;
    if (desk) {
      const m = Math.min(1080, w - 40), ar = (w - m) / 2 + 390, pw = (w + m) / 2 - ar, ph = h - KEF - 28 - 104, s = Math.min(pw / W, ph / H, 1.55);
      const X = ar + (pw - W * s) / 2, Y = KEF + 28 + (ph - H * s) / 2;
      o = { X: X * r, Y: Y * r, s: s * r, r, elax: 0, kei: (ar - 28) / X };
      Object.assign(lad.style, { left: X + 'px', width: W * s + 'px', top: Y + H * s + 24 + 'px' });
    } else { const s = w / (W + 8); o = { X: 4 * s * r, Y: 4 * s * r, s: s * r, r, elax: w < 700 ? 8.5 * r : 0 }; lad.style.cssText = ''; }
    plax = ax.clientWidth; etoim.clear(); zog();
  }
  const orth = (a, b, w, h) => c.rect(o.X + a * o.s, o.Y + b * o.s, w * o.s, h * o.s);
  const etoim = new Map();
  /** Η όψη σε 1:40 δεν αλλάζει πια: σχεδιάζεται μία φορά ανά χρώμα και αντιγράφεται. */
  function telikh(th) {
    if (!etoim.has(th)) { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const q = k.getContext('2d'); opsi(q, o, 'P', XC, BASE, CX, 40, th.gr, desk ? .72 : .5); etoim.set(th, k); }
    c.drawImage(etoim.get(th), 0, 0);
  }
  function perie(th, n, u) {
    const x = hx + (CX - HUB[0]) / n, y = hy - HUB[1] / n;
    if (n > 39.99) telikh(th); else opsi(c, o, 'P', x, y, CX, n, th.gr, desk ? .72 : .5);
    if (u.ax > 0) {   // άξονες των τροχών
      c.save(); c.globalAlpha *= u.ax; c.setLineDash([12, 3, 2, 3].map(q => q * o.r));
      for (const a of AX) { const q = x + (a - CX) / n, R = 640 / n; gram(c, o, [[q - R, hy, q + R, hy], [q, hy - R, q, hy + R]], .25, th.di); }
      c.restore();
    }
    diast(c, o, 'P', x, y, CX, n, th.di, i => K.smooth(K.range(u.di, i * .17, i * .17 + .32)));
    if (u.pi > 0) {
      c.save(); c.globalAlpha *= u.pi; keim(c, o, 'ΑΡΙΣΤΕΡΗ ΠΛΑΓΙΑ ΟΨΗ (1:40)', XC, 32, 3.5, th.gr, 'center', 600);
      pinakaki(c, o, W, H, th.pl, { opsi: 'Αριστερή πλάγια όψη', kl: '1:40', fy: '1/2', xa: 'Α3' }); c.restore();
    }
    plaisio(c, o, W, H, th.pl, u.zo, 8, 6);
  }
  let fan = true;
  new IntersectionObserver(l => { const f = l[l.length - 1].isIntersecting; if (f && !fan) { fan = true; zog(); } fan = f; }, { rootMargin: '80px' }).observe(cv);
  function zog() {
    if (!o.s || !fan) return;
    const p = pt, n = 5 * Math.pow(8, (K.range(p, .2, .6) + K.smooth(K.range(p, .2, .6))) / 2), CW = cv.width, CH = cv.height;
    const u = { ax: K.range(p, .12, .19) * (1 - K.range(p, .5, .6)), di: K.range(p, .61, .78), pi: K.range(p, .79, .85), zo: K.range(p, .79, .85) }, ty = K.smooth(K.range(p, .85, .96));
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, CW, CH);
    c.save();
    if (eis < 1) { c.beginPath(); c.arc(o.X + hx * o.s, o.Y + hy * o.s, Math.max(1, eis * eis * Math.hypot(CW, CH)), 0, 7); c.clip(); }
    c.fillStyle = '#04234A'; c.beginPath(); orth(0, 0, W, H); c.fill();
    if (n < 39 && desk) {   // ό,τι περισσεύει έξω από το χαρτί
      c.save(); c.beginPath(); c.rect(0, 0, CW, CH); orth(0, 0, W, H); c.clip('evenodd');
      opsi(c, o, 'P', hx + (CX - HUB[0]) / n, hy - HUB[1] / n, CX, n, '#34597F', .72); c.restore();
      const g = c.createLinearGradient(0, 0, o.X, 0); g.addColorStop(o.kei, '#001932'); g.addColorStop(1, '#00193200'); c.fillStyle = g; c.fillRect(0, 0, o.X, CH);
    }
    if (ty < 1) { c.save(); c.beginPath(); orth(W * ty, 0, W * (1 - ty), H); c.clip(); perie(SX, n, u); c.restore(); }
    if (ty > 0) { c.save(); c.beginPath(); orth(0, 0, W * ty, H); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, CW, CH); perie(TY, n, u); c.restore(); }
    if (ty > 0 && ty < 1) gram(c, o, [[W * ty, -3, W * ty, H + 3]], .8, SX.di);
    c.restore();
    if (kyma > 0 && pt < .02) { c.strokeStyle = SX.di; c.lineWidth = 1.5 * o.r; c.globalAlpha = (1 - kyma) * .9; c.beginPath(); c.arc(o.X + hx * o.s, o.Y + hy * o.s, (505 + 260 * (1 - (1 - kyma) ** 2)) / 5 * o.s, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (eis > 0 && eis < 1) { c.strokeStyle = '#F2A65A'; c.globalAlpha = 1 - eis; c.lineWidth = 1.5 * o.r; c.beginPath(); c.arc(o.X + hx * o.s, o.Y + hy * o.s, eis * eis * Math.hypot(CW, CH), 0, 7); c.stroke(); c.globalAlpha = 1; }
    // κείμενα και κανόνας κλίμακας
    const v = p < .12 ? 0 : p < .22 ? 1 : p < .6 ? 2 : p < .79 ? 3 : 4;
    if (v !== vima) { vima = v; T.forEach((e, i) => { e.classList.toggle('on', i === v); e.classList.toggle('nun', i === Math.max(v, 1)); }); for (const b of $('sk-n').children) b.setAttribute('aria-pressed', +b.dataset.v === Math.max(v, 1)); }
    $('sk-d').style.transform = `translateX(${lg(n) * plax}px)`;
    const s = SK.filter(q => q <= n * 1.004).pop();
    if (s !== typ) {
      typ = s; tik.forEach((e, i) => e.classList.toggle('on', SK[i] === s));
      $('sk-a').textContent = `Το όχημα ${s} φορές μικρότερο`;
      $('sk-v').textContent = s === 40 ? 'χωρά στο χαρτί' : 'δεν χωρά ακόμη';
    }
  }
  /* Κινητό: το πάτημα σε βήμα παίζει μόνο εκείνο, με χρόνο. */
  let diko = 0;
  $('sk-n').onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const [a, z, ms] = { 1: [.12, .2, 700], 2: [.22, .599, 3200], 3: [.605, .789, 2400], 4: [.79, 1, 2200] }[b.dataset.v], d = ++diko, t0 = performance.now();
    if (hrema) { pt = z; return zog(); }
    (function k(t) { if (d !== diko) return; const u = K.clamp((t - t0) / ms, 0, 1); pt = K.lerp(a, z, u); zog(); if (u < 1) requestAnimationFrame(k); })(t0);
  };
  sec.classList.add('sk-js');
  K.skini(sec, { grapse: p => { if (diko && !sec.classList.contains('sk-kylisi')) return; pt = p; if (desk === sec.classList.contains('sk-kylisi')) zog(); else diataxi(); }, telos: 1, diarkeia: 9000 });
  new ResizeObserver(diataxi).observe(sec.querySelector('.sk-pin')); fonts.then(zog);
  if (!hrema) { const t0 = performance.now(); (function k(t) { eis = K.clamp((t - t0) / 1700, 0, 1); if (eis === 1 || pt < .3) zog(); if (eis < 1) requestAnimationFrame(k); })(t0); }
  if (!hrema) setInterval(() => {
    if (!desk || pt > .02 || !fan || document.hidden) return; const t0 = performance.now();
    (function k(t) { kyma = K.clamp((t - t0) / 1800, 0, 1); if (kyma === 1 || pt > .02) kyma = 0; zog(); if (kyma || t - t0 < 20) requestAnimationFrame(k); })(t0);
  }, 6000);
}

/* ======================================================= χαρτί, διάταξη, κλίμακα */
{
  const cv = $('xc'), c = cv.getContext('2d'), nes = $('x-n'), M = $('x-m');
  let kat = { x: 3, o: 1, f: 'P' }, apo = null, t = 1, agg = false, rid = 0;
  const stox = q => { const [a, b, zx, zy] = XAR[q.x], [k, y] = APO[`${q.x}-${q.o}`]; const W = q.o ? a : b, H = q.o ? b : a; return { W, H, k, y, zx: q.o ? zx : zy, zy: q.o ? zy : zx, xc: (W + 10) / 2, P: +(q.f === 'P') }; };
  let twra = stox(kat), arx = twra, tel = twra;
  for (const x of [4, 3, 2, 1, 0]) { const b = document.createElement('button'); b.textContent = 'Α' + x; b.dataset.v = x; M.append(b); }
  const ork = [4, 3, 2, 1, 0], nr = {}; for (const x of [...ork].reverse()) nr[x] = el('rect', { fill: '#fff', stroke: '#7C91A8', 'stroke-width': 12 }, nes);

  function zog() {
    const r = megethos(cv), w = cv.width, h = cv.height, q = twra; if (!w) return;
    const s = Math.min((w - 32 * r) / q.W, (h - 32 * r) / q.H), o = { s, r, X: (w - q.W * s) / 2, Y: (h - q.H * s) / 2 }, k = q.k, kl = '1:' + tel.k;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    c.fillStyle = '#93A1B0'; c.fillRect(o.X + 5 * r, o.Y + 5 * r, q.W * s, q.H * s); c.fillStyle = '#fff'; c.fillRect(o.X, o.Y, q.W * s, q.H * s);
    const fy = Math.abs(2 * t - 1);
    plaisio(c, o, q.W, q.H, TY.pl, fy, tel.zx, tel.zy);
    for (const [v, a, cx, on] of [['P', q.P, CX, 'ΑΡΙΣΤΕΡΗ ΠΛΑΓΙΑ ΟΨΗ'], ['O', 1 - q.P, 0, 'ΟΠΙΣΘΙΑ ΟΨΗ']]) {
      if (a <= 0) continue; c.save(); c.globalAlpha = a;
      const y = v === 'P' ? q.y : (q.H - 36) / 2 + 1740 / k;
      opsi(c, o, v, q.xc, y, cx, k, TY.gr, innerWidth < 700 ? .5 : .62); diast(c, o, v, q.xc, y, cx, k, TY.di, () => 1);
      keim(c, o, `${on} (${kl})`, q.xc, y - (v === 'P' ? YH : 3480) / k - 8, 3.5, TY.gr, 'center', 600); c.restore();
    }
    pinakaki(c, o, q.W, q.H, TY.pl, { fonto: '#fff', opsi: kat.f === 'P' ? 'Αριστερή πλάγια όψη' : 'Οπίσθια όψη', kl, fy: kat.f === 'P' ? '1/2' : '2/2', xa: 'Α' + kat.x });
  }
  function keimena() {
    const q = tel;
    for (const [g, v] of [['x-m', kat.x], ['x-d', kat.o], ['x-f', kat.f]]) for (const b of $(g).children) b.setAttribute('aria-pressed', b.dataset.v === String(v));
    $('x-k').textContent = '1:' + q.k;
    $('x-s').textContent = `Στο Α${kat.x} το όχημα βγαίνει ${q.k} φορές μικρότερο.`;
    for (const x of ork) { const [a, b] = XAR[x], W = kat.o ? a : b, H = kat.o ? b : a, n = x === kat.x; for (const [i, v] of Object.entries({ x: 0, y: 1189 - H, width: W, height: H, fill: n ? '#F2A65A' : '#fff', stroke: n ? '#B24C0A' : '#7C91A8' })) nr[x].setAttribute(i, v); }
    cv.setAttribute('aria-label', `Φύλλο Α${kat.x} ${kat.o ? 'πλαγιαστό' : 'όρθιο'}, ${kat.f === 'P' ? 'πλάγια' : 'οπίσθια'} όψη γερανοφόρου σε κλίμακα 1:${q.k}`);
  }
  function allaxe(n) {
    kat = { ...kat, ...n }; arx = { ...twra }; tel = stox(kat); keimena(); cancelAnimationFrame(rid);
    if (hrema) { twra = tel; t = 1; return zog(); }
    const t0 = performance.now(), A = arx, B = tel;
    (function vim(q) { t = K.clamp((q - t0) / 850, 0, 1); const e = K.smooth(t); twra = {}; for (const i in B) twra[i] = i === 'k' ? A.k * Math.pow(B.k / A.k, e) : K.lerp(A[i], B[i], e); zog(); if (t < 1) rid = requestAnimationFrame(vim); })(t0);
  }
  M.onclick = $('x-d').onclick = $('x-f').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; agg = true; const g = ev.currentTarget.id; allaxe(g === 'x-m' ? { x: +b.dataset.v } : g === 'x-d' ? { o: +b.dataset.v } : { f: b.dataset.v }); };
  keimena(); new ResizeObserver(zog).observe(cv); fonts.then(zog);
  if (!hrema && matchMedia('(hover:hover)').matches) { const io = new IntersectionObserver(l => { if (!l.some(q => q.isIntersecting)) return; io.disconnect(); setTimeout(() => { if (!agg) allaxe({ x: 4, o: 0 }); }, 900); setTimeout(() => { if (!agg) allaxe({ x: 1, o: 1 }); }, 3300); }, { threshold: .5 }); io.observe(cv); }
}

/* ======================================================= λεπτομέρεια σε κύκλο */
{
  const sv = $('lx'), kin = matchMedia('(max-width:700px)'), D = el('defs', {}, sv), S = 1 / 40;
  const pax = l => { const m = {}; for (const [d, w] of l) m[w] = (m[w] || '') + d; return Object.entries(m); };
  for (const [id, f] of [['l-op', 9], ['l-me', 4.5]]) {   // η λεπτομέρεια με λεπτότερες γραμμές, ώστε να μένουν λεπτές στη μεγέθυνση
    const op = el('g', { id, fill: 'none', stroke: '#10243C', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, D), g = el('g', { transform: `translate(${PEIROS}) rotate(-30)` }, op);
    for (const [q, l] of [[op, PLAGIA], [g, BOUMA]]) for (const [w, d] of pax(l)) el('path', { d, 'stroke-width': w * f * .8 }, q);
  }
  const cl = el('circle', {}, el('clipPath', { id: 'l-cl' }, D)), kyr = el('use', { href: '#l-op' }, sv), ody = el('path', { stroke: '#B24C0A', 'stroke-width': .5, fill: 'none' }, sv);
  const meg = el('g', { 'clip-path': 'url(#l-cl)' }, sv), fon = el('circle', { fill: '#F6F9FC' }, meg), zo = el('use', { href: '#l-me' }, meg), dak = el('circle', { fill: 'none', stroke: '#B24C0A', 'stroke-width': .9 }, sv);
  const lab = el('g', { class: 'lab' }, sv), kyk = el('circle', { fill: '#F2A65A33', stroke: '#B24C0A', 'stroke-width': .7 }, lab), gA = el('text', { fill: '#B24C0A', 'font-weight': 700, 'font-size': 8 }, lab), tit = el('text', { 'text-anchor': 'middle', fill: '#10243C', 'font-weight': 600 }, sv); gA.textContent = 'Α';
  let P = [AX[0], -505], n = 10, G = null, syr = null;
  function diataxi() { G = kin.matches ? { vb: '0 0 244 330', x: 6, y: 184, cx: 122, cy: 259, R: 62, f: 9 } : { vb: '0 0 420 204', x: 4, y: 186, cx: 336, cy: 96, R: 80, f: 6 }; sv.setAttribute('viewBox', G.vb); kyr.setAttribute('transform', `translate(${G.x} ${G.y}) scale(${S})`); for (const q of [cl, fon, dak]) { q.setAttribute('cx', G.cx); q.setAttribute('cy', G.cy); q.setAttribute('r', G.R); } tit.setAttribute('font-size', G.f); tit.setAttribute('x', G.cx); tit.setAttribute('y', G.cy + G.R + (kin.matches ? 8 : 12)); zog(); }
  function zog() {
    const r = G.R * n * S, x = G.x + P[0] * S, y = G.y + P[1] * S, d = Math.hypot(G.cx - x, G.cy - y), ux = (G.cx - x) / d, uy = (G.cy - y) / d;
    kyk.setAttribute('cx', x); kyk.setAttribute('cy', y); kyk.setAttribute('r', r); gA.setAttribute('x', x - r * .71 - 7); gA.setAttribute('y', y - r * .71 - 1);
    zo.setAttribute('transform', `translate(${G.cx} ${G.cy}) scale(${1 / n}) translate(${-P[0]} ${-P[1]})`);
    ody.setAttribute('d', d > r + G.R ? `M${x + ux * r} ${y + uy * r}L${G.cx - ux * G.R} ${G.cy - uy * G.R}` : 'M0 0');
    tit.textContent = `ΛΕΠΤΟΜΕΡΕΙΑ Α (1:${n})`;
    for (const b of $('l-k').children) b.setAttribute('aria-pressed', +b.dataset.v === n);
  }
  const vale = (x, y) => { P = [K.clamp(x, L0, L1), K.clamp(y, -7000, -100)]; zog(); };
  const mmo = ev => { const m = sv.getScreenCTM().inverse(); return [(ev.clientX * m.a + m.e - G.x) / S, (ev.clientY * m.d + m.f - G.y) / S]; };
  lab.addEventListener('pointerdown', ev => { const q = mmo(ev); syr = [P[0] - q[0], P[1] - q[1]]; lab.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  lab.addEventListener('pointermove', ev => { if (syr) { const q = mmo(ev); vale(q[0] + syr[0], q[1] + syr[1]); } });
  for (const e of ['pointerup', 'pointercancel']) lab.addEventListener(e, () => { syr = null; });
  sv.addEventListener('keydown', ev => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (d) { ev.preventDefault(); vale(P[0] + d[0] * 150, P[1] + d[1] * 150); } });
  $('l-k').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const a = n, z = +b.dataset.v, t0 = performance.now(); if (hrema) { n = z; return zog(); } (function k(t) { const u = K.clamp((t - t0) / 500, 0, 1); n = u < 1 ? a * Math.pow(z / a, K.smooth(u)) : z; zog(); tit.textContent = `ΛΕΠΤΟΜΕΡΕΙΑ Α (1:${z})`; for (const q of $('l-k').children) q.setAttribute('aria-pressed', +q.dataset.v === z); if (u < 1) requestAnimationFrame(k); })(t0); };
  kin.addEventListener('change', diataxi); diataxi();
}

/* ======================================================= δυνατότητες: μικρά σχέδια από το ίδιο γερανοφόρο */
{
  const T = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }), D = el('defs', {}, T); document.body.append(T);
  const om = (id, l) => { const g = el('g', { id, fill: 'none', 'stroke-width': 22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, D), m = l.filter(q => q[1] >= .8).map(q => q[0]).join(''); el('path', { d: m }, g); return g; };
  om('e-p', PLAGIA); om('e-b', BOUMA); om('e-o', OPISTHIA);
  const I = '#23405F', G = '#A9BACB', O = '#C8590F', R = '#C62828';
  // κάθε σχέδιο: κάδρο 210 × 100, όχημα με use
  const ox = (s, x, y, k, c = I, id = 'e-p', t = '') => el('use', { href: '#' + id, stroke: c, transform: `translate(${x} ${y}) scale(${k}) ${t}` }, s);
  const gr = (s, d, c = O, w = 1, a = {}) => el('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...a }, s);
  const ke = (s, x, y, t, z = 9, c = O, w = 600) => { el('text', { x, y, 'font-size': z, fill: c, 'font-weight': w, 'text-anchor': 'middle' }, s).textContent = t; };
  const di = (s, a, b, y, t, c = O, y0 = y - 9) => { gr(s, `M${a} ${y0}V${y + 2}M${b} ${y0}V${y + 2}M${a} ${y}H${b}`, c, .8); el('path', { d: `M${a} ${y}l5 -1.5v3zM${b} ${y}l-5 -1.5v3z`, fill: c }, s); if (t) ke(s, (a + b) / 2, y - 2.5, t, 8.5, c); };
  const fy = (s, x, y, w, h, c = I) => el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: c, 'stroke-width': .9 }, s);
  const K1 = .0175, X = 24, tr = q => X + q * K1;
  const SXE = {
    cad: s => { ox(s, X, 78, K1); el('rect', { x: 143, y: 11, width: 52, height: 17, rx: 3, fill: O }, s); ke(s, 169, 23, 'DWG', 10, '#fff', 700); },
    eik: s => { fy(s, 22, 10, 166, 80, G); gr(s, 'M22 68l34 -22 26 14 36 -30 70 40', '#D3DEE9', 1); ox(s, 41, 74, .0138); gr(s, 'M33 34V22H45M165 22H177V34M177 70V82H165M45 82H33V70', O, 1.6); },
    kli: s => { ox(s, X, 70, K1); di(s, tr(8), tr(9265), 86, '9,26 m', O, 72); },
    xar: s => { fy(s, 62, 12, 108, 76, G); fy(s, 62, 34, 76, 54, G); fy(s, 62, 50, 54, 38, O); ox(s, 69, 80, .0043, O); ke(s, 164, 22, 'Α0', 7.5, '#6B7F93'); ke(s, 131, 44, 'Α1', 7.5, '#6B7F93'); ke(s, 110, 58, 'Α2', 7.5, O); fy(s, 38, 56, 19, 32, G); },
    dia: s => { ox(s, X, 68, K1); for (const a of AX) gr(s, `M${tr(a) - 10} ${68 - 505 * K1}a10 10 0 1 0 20 0a10 10 0 1 0 -20 0`, O, 1.2); [8, ...AX, 9265].reduce((a, b) => (di(s, tr(a), tr(b), 84, '', O, 70), b)); },
    ela: s => { ox(s, X, 66, K1, G); di(s, tr(AX[0]), tr(AX[1]), 84, '5540', R, 58); el('circle', { cx: 176, cy: 20, r: 10, fill: R }, s); ke(s, 176, 25, '!', 14, '#fff', 700); },
    gra: s => { const k = .0108; ox(s, 48, 94, k); ox(s, 48 + 2590 * k, 94 - 3330 * k, k, G, 'e-b', 'rotate(-30)').setAttribute('stroke-dasharray', '90 90'); ox(s, 64 + 2590 * k, 88 - 3330 * k, k, O, 'e-b', 'rotate(-30)'); },
    sxe: s => { gr(s, 'M28 80V34H76V80z', I, 1.2); let d = ''; for (let i = 0; i < 9; i++) { const a = 28 + i * 10.4 - 46; d += `M${Math.max(28, a)} ${a < 28 ? 80 - (28 - a) : 80}L${Math.min(76, a + 46)} ${a + 46 > 76 ? 34 + a - 30 : 34}`; } gr(s, d, O, .7); gr(s, 'M96 58a21 21 0 1 0 42 0a21 21 0 1 0 -42 0M88 58H146M117 29V87', I, 1.1); gr(s, 'M132 43L156 24H186', O, 1.1); el('path', { d: 'M132 43l6.6 -2.4l-2.6 -3.2z', fill: O }, s); ke(s, 172, 20, 'Ø 420', 8.5); },
    lep: s => { ox(s, 12, 82, .0122, G); const c = el('clipPath', { id: 'e-c' }, D); el('circle', { cx: 163, cy: 50, r: 36 }, c); el('circle', { cx: 163, cy: 50, r: 36, fill: '#fff' }, s); const g = el('g', { 'clip-path': 'url(#e-c)' }, s); ox(g, 163 - 1370 * .052, 50 + 505 * .052, .052).setAttribute('stroke-width', 14); gr(s, 'M127 50a36 36 0 1 0 72 0a36 36 0 1 0 -72 0', O, 1.3); gr(s, `M19.7 75.8a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M37.6 74.6L128 58`, O, 1); },
    kat: s => { const k = .0212; for (const [i, x, c] of [[1, 0, I], [2, 105, O]]) { const p = el('clipPath', { id: 'e-k' + i }, D); el('rect', { x, y: 0, width: 105, height: 100 }, p); ox(el('g', { 'clip-path': `url(#e-k${i})` }, s), 105, 89, k, c, 'e-o'); } gr(s, 'M105 6V96', I, .9, { 'stroke-dasharray': '9 3 2 3' }); },
    pin: s => { fy(s, 45, 16, 120, 68); el('rect', { x: 45, y: 16, width: 120, height: 17, fill: I }, s); gr(s, 'M45 50H165M45 67H165M105 16V84', I, .8); [['Άξονας', 'Φορτίο', '#fff'], ['1ος', '7.100', I], ['2ος', '11.500', I], ['3ος', '11.500', I]].forEach((q, i) => { ke(s, 75, 27.5 + 17 * i, q[0], 8.5, q[2]); ke(s, 135, 27.5 + 17 * i, q[1], 8.5, i ? O : q[2]); }); },
    pdf: s => { fy(s, 66, 10, 96, 66, G); fy(s, 58, 16, 96, 66, G); fy(s, 50, 22, 96, 66); ox(s, 62, 66, .0077); di(s, 62, 133, 74, '', O, 68); el('rect', { x: 122, y: 78, width: 42, height: 16, rx: 3, fill: O }, s); ke(s, 143, 89.5, 'PDF', 9.5, '#fff', 700); }
  };
  for (const li of $('dy').children) { const s = el('svg', { viewBox: '0 0 210 100', 'aria-hidden': 'true' }); SXE[li.dataset.e](s); li.prepend(s); }
}

/* Καρτέλες δοκιμών· τα «Δοκιμή» των δυνατοτήτων ανοίγουν τη σωστή. */
{
  const B = [...document.querySelectorAll('.tabs button')], P = B.map(b => $(b.getAttribute('aria-controls')));
  const anoixe = i => B.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; P[j].hidden = i !== j; });
  B.forEach((b, i) => { b.onclick = () => anoixe(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + B.length) % B.length; anoixe(n); B[n].focus(); } }; });
  addEventListener('load', () => { const i = P.findIndex(p => '#' + p.id === location.hash); anoixe(Math.max(i, 0)); if (i > 0) $('dokimes').scrollIntoView(); });
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#p-"]'); if (!a) return; e.preventDefault(); anoixe(P.findIndex(p => '#' + p.id === a.hash)); $('dokimes').scrollIntoView(); });
}
}
