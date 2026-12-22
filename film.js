'use strict';
/* Μία συνεχής σκηνή δεμένη στην κύλιση. Το όχημα είναι ένα: αλλάζουν κάμερα, χρώμα και ό,τι του προστίθεται.
   Κεφάλαια (t = αριθμός κεφαλαίου + πρόοδος): 0 τίτλος · 1 εικόνα → γραμμές · 2 μετακίνηση · 3 μέτρα · 4 λάθος
   5 μεγέθυνση · 6 καθρέφτισμα · 7 χαρτί Α4 → Α0 · 8 φύλλα. */
{
const $ = i => document.getElementById(i), root = document.documentElement;
const film = $('arxi'), cv = $('cv'), c = cv.getContext('2d'), ART = [...film.querySelectorAll('article')];
const hrema = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MIKH = [.7, 1.3, 1.2, 1.1, 1.3, 1.2, 1.3, 2.6, 1], SYN = MIKH.reduce((a, b) => a + b);
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lr = (a, b, t) => a + (b - a) * t, om = t => t * t * (3 - 2 * t);
const R = (t, a, b) => om(cl((t - a) / (b - a)));          // ομαλή μετάβαση από a ως b
const PEIR = [2590, -3330], AX = [1370, 6500, 7850], L0 = 8, L1 = 9265;
const NAVY = [0, 25, 50], FOS = [233, 239, 245], LEF = '#DCEBFA', POR = '#F2A65A', INK = '#10243C';
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lr(v, b[i], t)))})`;

/* Κλίμακα ανά χαρτί, όπως τη δίνει το πρόγραμμα: [παρονομαστής, στάθμη εδάφους στο χαρτί, mm]. */
const XAR = [[297, 210], [420, 297], [594, 420], [841, 594], [1189, 841]];
const ORI = [[60, 145.2], [40, 219.8], [25, 334.6], [15, 516.6], [10, 758.9]], KAT = [[75, 176.8], [40, 274.9], [30, 397.8], [20, 580.7], [15, 814.1]];

const omades = l => { const m = new Map(); for (const [d, w] of l) { const k = w < .65 ? .5 : w < 1.05 ? .8 : w < 1.6 ? 1.15 : 1.6; if (!m.has(k)) m.set(k, new Path2D()); m.get(k).addPath(new Path2D(d)); } return [...m]; };
const P = omades(PLAGIA), B = omades(BOUMA), O = omades(OPISTHIA);

let W = 0, H = 0, r = 1, kin = false, U = 0, YC = 0, HS = 0;
function megethos() {
  W = cv.clientWidth; H = cv.clientHeight; kin = W <= 800; r = Math.min(devicePixelRatio || 1, kin ? 1.6 : 2);
  cv.width = Math.round(W * r); cv.height = Math.round(H * r);
  const kato = H * (kin ? .70 : .74); U = Math.min(W - (kin ? 28 : 120), 1180); HS = kato - 64; YC = 60 + HS / 2;
}

/* Κάμερα: [t, κέντρο x, κέντρο y, ορατό πλάτος, ορατό ύψος] σε mm οχήματος. */
const KAM = () => kin ? [
  [0, 2650, -3000, 5600, 4600], [.75, 2900, -3000, 5800, 4700], [1.15, 5050, -4700, 10900, 4700], [2.7, 5050, -4700, 10900, 4700],
  [3.05, 4900, -4000, 10700, 5600], [3.9, 4900, -4000, 10700, 5600], [4.2, 3935, -2700, 6600, 4400], [4.85, 3935, -2700, 6600, 4400],
  [5.25, 5050, -4900, 10900, 4700], [9, 5050, -4900, 10900, 4700]] : [
  [0, 4950, -2100, 10400, 4300], [.75, 4950, -2100, 10400, 4400], [1.15, 5050, -2100, 10900, 4700], [1.95, 5050, -2100, 10900, 4700],
  [2.3, 5000, -3500, 10900, 7600], [2.7, 5000, -3500, 10900, 7600], [3.05, 5000, -1600, 11000, 5600], [3.9, 5000, -1600, 11000, 5600],
  [4.2, 3935, -700, 6600, 4400], [4.85, 3935, -700, 6600, 4400], [5.25, 7300, -2300, 15400, 5600], [9, 7300, -2300, 15400, 5600]];
function kamera(t) {
  const K = KAM(); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = R(t, a[0], b[0]), v = a.map((q, j) => j < 3 ? lr(q, b[j], u) : q * Math.pow(b[j] / q || 1, u));
  return { cx: v[1], cy: v[2], s: Math.min(U / v[3], HS / v[4]) };
}

const lam = () => { c.setTransform(r, 0, 0, r, 0, 0); };
function grammes(om_, s, xr, pax = 1) { c.strokeStyle = xr; c.lineJoin = c.lineCap = 'round'; for (const [w, p] of om_) { if (kin && w < .6 && s < .045) continue; c.lineWidth = w * pax / s; c.stroke(p); } }
/** Πλάγια όψη με την αρχή της (έδαφος, εμπρός άκρο) στο (x, y) και την μπούμα στη γωνία g. */
function plagia(x, y, s, g, xr, xb = xr, pax = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); grammes(P, s, xr, pax);
  c.translate(...PEIR); c.rotate(g * Math.PI / 180); grammes(B, s, xb, pax); c.restore();
}
/* Όσο κάμερα, γωνία και χρώμα μένουν ίδια, το όχημα σχεδιάζεται μία φορά και αντιγράφεται. */
const krat = document.createElement('canvas'), kc = krat.getContext('2d'); let kleidi = '', etoimo = false;
function plagiaK(x, y, s, g, xr, xb, pax) {
  const k = [x.toFixed(2), y.toFixed(2), s.toFixed(6), g.toFixed(3), xb, pax, W, H].join();
  if (k !== kleidi) { kleidi = k; etoimo = false; return plagia(x, y, s, g, xr, xb, pax); }
  if (!etoimo) { etoimo = true; krat.width = cv.width; krat.height = cv.height; kc.setTransform(r, 0, 0, r, 0, 0); kc.translate(x, y); kc.scale(s, s); kc.lineJoin = kc.lineCap = 'round'; kc.strokeStyle = xr; for (const [w, p] of P) { if (kin && w < .6 && s < .045) continue; kc.lineWidth = w * pax / s; kc.stroke(p); } kc.translate(...PEIR); kc.rotate(g * Math.PI / 180); kc.strokeStyle = xb; for (const [w, p] of B) { if (kin && w < .6 && s < .045) continue; kc.lineWidth = w * pax / s; kc.stroke(p); } }
  c.drawImage(krat, 0, 0, W, H);
}
const gr = (d, xr, w = 1) => { c.strokeStyle = xr; c.lineWidth = w; c.beginPath(); for (let i = 0; i < d.length; i += 4) { c.moveTo(d[i], d[i + 1]); c.lineTo(d[i + 2], d[i + 3]); } c.stroke(); };
const kei = (t, x, y, z, xr, w = 600, st = 'center') => { c.font = `${w} ${z}px Commissioner, sans-serif`; c.textAlign = st; c.fillStyle = xr; c.fillText(t, x, y); };
function diast(a, b, y0, y, txt, xr, u, z = 13) {
  if (u <= 0) return; const e = lr(a, b, u); c.save(); c.globalAlpha *= cl(u * 4);
  gr([a, y0, a, y + 4, a, y, e, y], xr); if (u > .97) gr([b, y0, b, y + 4], xr);
  c.fillStyle = xr; for (const [q, d] of u > .97 ? [[a, 1], [b, -1]] : [[a, 1]]) { c.beginPath(); c.moveTo(q, y); c.lineTo(q + 7 * d, y - 2.2); c.lineTo(q + 7 * d, y + 2.2); c.fill(); }
  c.globalAlpha *= cl((u - .5) * 2); kei(txt, (a + b) / 2, y - 5, z, xr); c.restore();
}
function simata(txt, x, y, xr, u, z = 13, ink = '#fff') {
  if (u <= 0) return; c.save(); c.globalAlpha *= u; c.font = `600 ${z}px Commissioner, sans-serif`; const w = c.measureText(txt).width + 20; c.fillStyle = xr; c.beginPath(); c.roundRect(x - w / 2, y - z / 2 - 6, w, z + 12, 4); c.fill(); kei(txt, x, y + z * .36, z, ink); c.restore();
}

/* Η «εικόνα»: το ίδιο όχημα σε λίγα εικονοστοιχεία. */
const mik = document.createElement('canvas'), mc = mik.getContext('2d'); let mikK = '';
function eikona(x, y, s, g) {
  const f = kin ? 3.2 : 4.4, w = Math.ceil(W / f), h = Math.ceil(H / f); const ky = [w, h, x.toFixed(1), y.toFixed(1), s.toFixed(5)].join();
  if (ky !== mikK) { mikK = ky; mik.width = w; mik.height = h; mc.save(); mc.scale(1 / f, 1 / f); mc.translate(x, y); mc.scale(s, s); mc.strokeStyle = '#9DB4CB'; mc.lineWidth = 3.4 / s; for (const [, p] of P) mc.stroke(p);
  mc.translate(...PEIR); mc.rotate(g * Math.PI / 180); for (const [, p] of B) mc.stroke(p); mc.restore(); }
  c.save(); c.imageSmoothingEnabled = false; c.drawImage(mik, 0, 0, w * f, h * f); c.restore();
}

/* Φύλλο με αρχή (x, y), z εικονοστοιχεία ανά mm χαρτιού. */
function fyllo(x, y, z, w, h, k, ed, opsi, a = 1) {
  c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,12,28,.28)'; c.fillRect(x + 3, y + 5, w * z, h * z); c.fillStyle = '#fff'; c.fillRect(x, y, w * z, h * z);
  c.strokeStyle = INK; c.lineWidth = Math.max(.7 * z, .7); c.strokeRect(x + 20 * z, y + 10 * z, (w - 30) * z, (h - 20) * z);
  c.lineWidth = Math.max(.35 * z, .4); c.strokeRect(x + (w - 190) * z, y + (h - 46) * z, 180 * z, 36 * z);
  gr([w - 134, h - 46, w - 134, h - 10, w - 134, h - 33, w - 10, h - 33, w - 134, h - 21.5, w - 10, h - 21.5].map((q, i) => i % 2 ? y + q * z : x + q * z), INK, Math.max(.35 * z, .4));
  const xc = x + (w + 10) / 2 * z, s = z / k, pax = cl(.45 + s * 7, .5, .85);
  if (opsi === 'P') {
    const x0 = xc - (L0 + L1) / 2 * s, yg = y + ed * z, d = '#B24C0A'; plagia(x0, yg, s, -30, INK, INK, pax);
    const y1 = yg + 9 * z, y2 = yg + 18 * z; gr([L0, AX[0], AX[1], AX[2], L1].flatMap(q => [x0 + q * s, yg, x0 + q * s, y1 + 2 * z]).concat([x0 + L0 * s, y1, x0 + L1 * s, y1, x0 + L0 * s, y1, x0 + L0 * s, y2 + 2 * z, x0 + L1 * s, y1, x0 + L1 * s, y2 + 2 * z, x0 + L0 * s, y2, x0 + L1 * s, y2]), d, Math.max(.3 * z, .5));
  } else if (!kin) { c.translate(xc, y + ((h - 36) / 2 + 1740 / k) * z); c.scale(s, s); grammes(O, s, INK, pax); }
  c.restore();
}

let orth = 0, orthS = 0, orid = 0, xt = 0;
function xartiT(u) { return cl((u - .2) / .72) * 4; }          // 0 … 4: από Α4 ως Α0, με στάση σε κάθε μέγεθος
const stasi = q => { const i = Math.min(Math.floor(q), 3), f = q - i; return i + om(cl((f - .25) / .5)); };
function xarti(q) {
  const i = Math.min(Math.floor(q), 3), f = q - i, l = (a, b) => lr(a, b, f), g = (a, b) => a * Math.pow(b / a, f), o = orth;
  const w = l(XAR[i][0], XAR[i + 1][0]), h = l(XAR[i][1], XAR[i + 1][1]);
  return { w: lr(w, h, o), h: lr(h, w, o), k: g(ORI[i][0], ORI[i + 1][0]) * Math.pow(g(KAT[i][0], KAT[i + 1][0]) / g(ORI[i][0], ORI[i + 1][0]), o), y: lr(l(ORI[i][1], ORI[i + 1][1]), l(KAT[i][1], KAT[i + 1][1]), o) };
}

function zografise(t) {
  const fos = R(t, 8.05, 8.6), K = kamera(t), s = K.s, X = W / 2 - K.cx * s, Y = YC - K.cy * s;
  lam(); c.fillStyle = mix(NAVY, FOS, fos); c.fillRect(0, 0, W, H);
  /* πλέγμα που ακολουθεί την κάμερα και το έδαφος */
  const pg = (1 - R(t, 5.9, 6.3)) * .5;
  if (pg > 0) {
    const b = 500 * s, l = []; c.save(); c.globalAlpha = pg; for (let x = ((X % b) + b) % b; x < W; x += b) l.push(x, 0, x, H); for (let y = ((Y % b) + b) % b; y < H; y += b) l.push(0, y, W, y);
    gr(l, '#0C2C50', 1); gr([0, Y, W, Y], '#5E83AB', 1); c.restore();
  }
  /* 0–5: πλάγια όψη */
  const fevgei = R(t, 5.92, 6.35);
  if (fevgei < 1) {
    c.save(); c.globalAlpha = 1 - fevgei; c.translate(-fevgei * W * .35, 0);
    const an = R(t, 2.12, 2.45) * (1 - R(t, 2.68, 3)), g = -4 - 26 * an, pi = R(t, 2.02, 2.14) * (1 - R(t, 2.9, 3.05));
    const eik = R(t, .7, 1.02), sar = R(t, 1.2, 1.78), xs = lr(-20, W + 20, sar), xb = pi > 0 ? mix([220, 235, 250], [242, 166, 90], pi) : LEF, asth = 1 - .55 * R(t, 5.05, 5.3);
    const pax = kin ? .85 : 1.05;
    if (eik < 1 || sar > 0) {
      c.save(); if (eik > 0 && sar < 1) { c.beginPath(); c.rect(0, 0, xs, H); if (sar <= 0) c.globalAlpha *= 1 - eik; else c.clip(); }
      c.globalAlpha *= asth; plagiaK(X, Y, s, g, LEF, xb, pax); c.restore();
    }
    if (eik > 0 && sar < 1) {
      c.save(); c.globalAlpha *= eik; c.beginPath(); c.rect(Math.max(xs, 0), 0, W, H); c.clip(); eikona(X, Y, s, g); c.restore();
      if (sar > 0) { gr([xs, 60, xs, H * .74], POR, 2); }
      const yt = Y - 5000 * s; c.save(); c.globalAlpha *= eik; simata('εικόνα', cl(lr(X + 8300 * s, W + 80, sar), 0, W + 90), yt, '#2B4C70', 1); simata('γραμμές', xs - 60, yt, POR, sar > .02 ? 1 : 0, 13, '#1C1206'); c.restore();
    }
    if (an > .02) {   // από πού έφυγε η μπούμα
      c.save(); c.globalAlpha *= an * .4; c.setLineDash([3, 5]); c.translate(X, Y); c.scale(s, s); c.translate(...PEIR); c.rotate(-4 * Math.PI / 180); c.setLineDash([3 / s, 5 / s]); grammes(B.slice(0, 2), s, LEF, .7); c.restore();
    }
    /* μέτρα */
    const md = 1 - R(t, 4.9, 5.1), la = R(t, 4.18, 4.34) * (1 - R(t, 4.62, 4.74)), z = kin ? 11.5 : 13.5;
    if (t > 3 && md > 0) {
      c.save(); c.globalAlpha *= md; const xx = q => X + q * s, y1 = Y + 26, y2 = Y + 50, q = (a, b) => R(t, a, b), allo = 1 - .75 * R(t, 4.05, 4.2);
      for (const [i, a] of AX.entries()) { const u = q(3.04 + i * .07, 3.2 + i * .07) * (1 - q(3.5, 3.7)); if (u > 0) { c.globalAlpha = md * u; c.strokeStyle = POR; c.lineWidth = 2; c.beginPath(); c.arc(xx(a), Y - 505 * s, 540 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); c.stroke(); } }
      c.globalAlpha = md * allo; [[L0, AX[0]], [AX[1], AX[2]], [AX[2], L1]].forEach(([a, b], i) => diast(xx(a), xx(b), Y + 2, y1, String(b - a), POR, q(3.25 + i * .1, 3.5 + i * .1), z));
      diast(xx(L0), xx(L1), y1, y2, '9257', POR, q(3.55, 3.85), z);
      c.globalAlpha = md; const v = Math.round(lr(5130, 5540, la) / 10) * 10; diast(xx(AX[0]), xx(AX[1]), Y - 505 * s, y1, String(v), la > .05 ? mix([242, 166, 90], [255, 120, 110], la) : POR, q(3.3, 3.55), lr(z, z * 1.45, q(4.05, 4.2) * md));
      const xm = (xx(AX[0]) + xx(AX[1])) / 2; simata('δεν ταιριάζει με το σχέδιο', xm, y1 + 22, '#C62828', la); simata('✓ σωστό', xm, y1 + 22, '#2E7D32', R(t, 4.74, 4.8) * (1 - R(t, 4.86, 4.95)));
      c.restore();
    }
    /* μεγέθυνση */
    const fa = R(t, 5.12, 5.5);
    if (fa > 0) {
      const xk = X + AX[0] * s, yk = Y - 505 * s, rk = 640 * s, RF = Math.min(kin ? W * .33 : 190, HS * .4), xf = kin ? W * .6 : W / 2 + U * .5 - RF, yf = kin ? 74 + RF : YC - 10, R2 = lr(rk, RF, fa), xn = lr(xk, xf, fa), yn = lr(yk, yf, fa), m = s * R2 / rk;
      c.strokeStyle = POR; c.lineWidth = 1.5; c.beginPath(); c.arc(xk, yk, rk, 0, 7); c.stroke();
      const d = Math.hypot(xn - xk, yn - yk); if (d > R2 + rk) gr([xk + (xn - xk) / d * rk, yk + (yn - yk) / d * rk, xn - (xn - xk) / d * R2, yn - (yn - yk) / d * R2], POR, 1.2);
      c.save(); c.beginPath(); c.arc(xn, yn, R2, 0, 7); c.fillStyle = '#04234A'; c.fill(); c.save(); c.clip(); plagia(xn - AX[0] * m, yn + 505 * m, m, g, '#F3F9FF', '#F3F9FF', 1.1); c.restore(); c.lineWidth = 2; c.stroke(); c.restore();
    }
    c.restore();
  }
  /* 6: οπίσθια όψη, η μισή ανοίγει σαν σελίδα */
  const er = R(t, 6.05, 6.4), pa = R(t, 7, 7.22);
  if (er > 0 && pa < 1) {
    const so = Math.min(U / 4900, HS / 3900), m = lr(-1, 1, R(t, 6.45, 6.82)), ky = YC + 1700 * so;
    c.save(); c.globalAlpha = er * (1 - pa); c.translate(W / 2 + (1 - er) * W * .3, ky - pa * H * .12); const zz = lr(1, .7, pa); c.scale(so * zz, so * zz);
    const mis = () => { c.save(); c.beginPath(); c.rect(-2600, -4000, 2602, 4200); c.clip(); }; const sz = so * zz;
    mis(); grammes(O, sz, LEF, kin ? .85 : 1.1); c.restore();
    if (m > -1) { c.save(); c.scale(-m || .001, 1); mis(); grammes(O, sz, mix([242, 166, 90], [220, 235, 250], R(t, 6.82, 6.95)), kin ? .85 : 1.1); c.restore(); c.restore(); }
    c.globalAlpha *= 1 - R(t, 6.85, 6.97); c.setLineDash([260, 70, 40, 70]); gr([0, -3900, 0, 260], POR, 1.4 / sz); c.restore();
  }
  /* 7–8: χαρτί */
  if (pa > 0) {
    const f = stasi(xt), x = xarti(f), z = Math.min((U + (kin ? 8 : 0)) / 1189, HS / lr(841, 1189, orth)), te = R(t, 8.08, 8.55), n = lr(1, kin ? .8 : .78, te);
    const zz = z * n, dy = (1 - pa) * H * .5, ro = te * -.05;
    if (te > 0) for (const [i, a, dx] of [[2, .1, .2], [1, .03, .1]]) { c.save(); c.translate(W / 2 + dx * U * te * .55, YC + te * 6 * i); c.rotate(a * te); fyllo(-x.w * zz / 2, -x.h * zz / 2, zz, x.w, x.h, x.k, x.y, 'O', te); c.restore(); }
    c.save(); c.globalAlpha = pa; c.translate(W / 2 - te * U * .06, YC + dy); c.rotate(ro); fyllo(-x.w * zz / 2, -x.h * zz / 2, zz, x.w, x.h, x.k, x.y, 'P');
    simata('PDF', x.w * zz / 2 - 24, -x.h * zz / 2 + 4, '#C8590F', R(t, 8.4, 8.65), 15); c.restore();
  }
}

/* Κείμενα: ίδια θέση, το ένα φεύγει προς τα πάνω καθώς έρχεται το άλλο. */
const kat = ART.map(() => -1); let xprin = -1;
function keimena(t) {
  ART.forEach((a, i) => {
    const mp = i ? cl((t - i - .04) / .14) : 1, vg = i === ART.length - 1 ? 0 : cl((t - i - .84) / .14), o = Math.round(om(mp) * (1 - om(vg)) * 1000) / 1000;
    const y = Math.round((26 * (1 - om(mp)) - 26 * om(vg)) * 10) / 10, k = o * 1e4 + y; if (k === kat[i]) return; kat[i] = k;
    a.style.opacity = o; a.style.visibility = o > .01 ? 'visible' : 'hidden'; a.style.transform = `translate3d(0,${y}px,0)`;
  });
  root.classList.toggle('fos', t > 8.32); root.classList.toggle('proti', t < .8); film.classList.toggle('pai', t > .95);
  const i = Math.round(stasi(xt)), kl = (orthS ? KAT : ORI)[i][0], id = i * 10 + orthS;
  if (id !== xprin) { xprin = id; $('x-m').textContent = 'Α' + (4 - i); $('x-k').textContent = '1:' + kl; [...$('x-b').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); }
}

/* Κύλιση → t, με μικρή αδράνεια. Καμία εργασία όταν τίποτα δεν αλλάζει. */
let top0 = 0, ypsos = 1, cur = -1, stox = 0, prin = 0, rid = 0;
const ORIA = MIKH.reduce((a, m) => [...a, a[a.length - 1] + m], [0]);
const seT = p => { const q = p * SYN; let i = 0; while (i < MIKH.length - 1 && q >= ORIA[i + 1]) i++; return i + cl((q - ORIA[i]) / MIKH[i]); };
const apoT = t => { const i = Math.min(Math.floor(t), MIKH.length - 1); return (ORIA[i] + (t - i) * MIKH[i]) / SYN; };
function deixe() { const t = seT(cur); xt = xartiT(t - 7); zografise(t); keimena(t); $('pro').style.transform = `scaleX(${cur})`; }
function kare(n) {
  rid = 0; const dt = prin ? Math.min((n - prin) / 1000, .05) : 1 / 60, d = stox - cur;
  if (hrema || Math.abs(d) < .00004) cur = stox; else cur += d * (1 - Math.exp(-dt / .1));
  deixe(); if (cur !== stox) { prin = n; rid = requestAnimationFrame(kare); } else prin = 0;
}
const zita = () => { if (!rid) rid = requestAnimationFrame(kare); };
function kylisi() { const p = cl((scrollY - top0) / ypsos); root.classList.toggle('kato', scrollY > top0 + ypsos + H * .3); if (p === stox && cur >= 0) return; stox = p; if (cur < 0) cur = p; zita(); }
function metra() { const b = film.getBoundingClientRect(); top0 = b.top + scrollY; megethos(); ypsos = film.offsetHeight - H; stox = -1; kylisi(); zita(); }
addEventListener('scroll', kylisi, { passive: true }); new ResizeObserver(metra).observe(cv.parentNode);
document.fonts.load('600 13px Commissioner', 'Α1a').then(zita, () => {});

for (let i = 0; i < 5; i++) { const b = document.createElement('button'); b.textContent = 'Α' + (4 - i); b.onclick = () => scrollTo({ top: top0 + apoT(7 + .2 + .72 * i / 4) * ypsos, behavior: hrema ? 'auto' : 'smooth' }); $('x-b').append(b); }
$('x-o').onclick = () => {
  orthS = 1 - orthS; $('x-o').setAttribute('aria-pressed', !!orthS); const a = orth, t0 = performance.now(); cancelAnimationFrame(orid);
  (function k(n) { const u = hrema ? 1 : cl((n - t0) / 600); orth = lr(a, orthS, om(u)); deixe(); if (u < 1) orid = requestAnimationFrame(k); })(t0);
};
metra();
}
