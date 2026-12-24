'use strict';
/* Μία συνεχής σκηνή δεμένη στην κύλιση. Το όχημα είναι ένα: αλλάζουν κάμερα, χρώμα και ό,τι του προστίθεται.
   Κεφάλαια (t = αριθμός κεφαλαίου + πρόοδος): 0 τίτλος · 1 εικόνα ή DWG · 2 έλξη · 3 μετακίνηση · 4 κόψιμο, επέκταση
   5 σχεδίαση · 6 μέτρο που αλλάζει το σχήμα · 7 αυτόματα μέτρα · 8 λάθος · 9 μεγέθυνση · 10 καθρέφτισμα
   11 χαρτί Α4 → Α0 · 12 φύλλα · 13 το πρόγραμμα · 14 δοκιμή. Μέσα στη zografise: tm = t − 1, ta = t − 4. */
{
const $ = i => document.getElementById(i), root = document.documentElement;
const film = $('arxi'), cv = $('cv'), c = cv.getContext('2d'), ART = [...film.querySelectorAll('article')];
const hrema = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Σειρά: [κεφάλαιο σκηνής ή όνομα στάσης, μήκος, στάση]. Στις στάσεις η σκηνή μένει στο T και δουλεύει μόνο το δικό τους σχέδιο (prosthetes). */
const SEIRA = [[0, .7], ['eikones', 1.2, 1], ['pinelo', .85, 1], ['klimaka', 1.5, 1], ['synthesi', 1.2, 1],
  ['diastasi', 1.7, 1], ['eidos', 1.2, 1], ['aftomates', 1.4, 1], ['metakinisi', 1.5, 1], ['lista', 1.6, 1], ['apoklisi', 1.6, 1], ['monades', 1.1, 1], ['pinakaki', 1.6, 1], ['epexergasia', 1.4, 1],
  ['tiallagi', 1.9, 1], ['tiopsi', 1.9, 1], ['tiproodos', 1.3, 1], ['antigrafi', 1.3, 1],
  [1, 1.1], [2, 1.3], ['kentro', 1, 3], ['metrisi', 1.1, 3], ['fakos', 1.1, 3], ['deiktis', 1.1, 3], [3, 1], [4, 1.2], ['isioma', 1.3, 5], ['polygono', 1.2, 5], [5, 1.1], ['ylika', 1.1, 6], [6, 1.1], [9, 1.1], [10, 1.2], [11, 2.6], ['pinakas', 1.1, 12], ['proelegxos', 1.3, 12], [12, 1], [13, 1.2], [14, .9]];
const FYL = ['diastasi', 'aftomates', 'metakinisi', 'lista', 'apoklisi', 'monades', 'pinakaki', 'epexergasia'];
const MIKH = SEIRA.map(q => q[1]), SYN = MIKH.reduce((a, b) => a + b), XK = SEIRA.findIndex(q => q[0] === 11);
/* Γλώσσα από το lang της σελίδας· BA: διαδρομή προς τη ρίζα από το en/. */
const EN = document.documentElement.lang === 'en', BA = EN ? '../' : '', L = (el, en) => EN ? en : el, ar = q => EN ? q : q.replace('.', ',');
let N = '', nu = 0;   // ενεργή στάση και πρόοδός της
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
  [0, 2650, -3000, 5600, 4600], [.5, 2900, -3000, 5800, 4700], [.95, 5050, -4700, 10900, 4700], [1.95, 5050, -4700, 10900, 4700],
  [2.12, 5900, -2500, 7600, 4200], [2.92, 5900, -2500, 7600, 4200], [3.15, 5050, -4700, 10900, 4700], [3.8, 5050, -4700, 10900, 4700],
  [4.08, 4800, -4100, 11600, 4700], [4.94, 4800, -4100, 11600, 4700], [5.12, 6500, -3300, 6000, 4600], [6.94, 6500, -3300, 6000, 4600],
  [8.98, 6500, -3300, 6000, 4600], [9.22, 5050, -4900, 10900, 4700], [20, 5050, -4900, 10900, 4700]] : [
  [0, 4950, -2100, 10400, 4300], [.75, 4950, -2100, 10400, 4400], [1.15, 5050, -2100, 10900, 4700], [1.95, 5050, -2100, 10900, 4700],
  [2.12, 6000, -1550, 9200, 4000], [2.92, 6000, -1550, 9200, 4000], [3.3, 5000, -3500, 10900, 7600], [3.7, 5000, -3500, 10900, 7600],
  [4.08, 4900, -1700, 12000, 5200], [4.94, 4900, -1700, 12000, 5200], [5.12, 6000, -2150, 8800, 4400], [6.94, 6000, -2150, 8800, 4400],
  [8.98, 6000, -2150, 8800, 4400], [9.22, 7300, -2300, 15400, 5600], [20, 7300, -2300, 15400, 5600]];
function kamera(t) {
  const K = KAM(); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = R(t, a[0], b[0]), v = a.map((q, j) => j < 3 ? lr(q, b[j], u) : q * Math.pow(b[j] / q || 1, u));
  return { cx: v[1], cy: v[2], s: Math.min(U / v[3], HS / v[4]) };
}

/* Οι στάσεις πλησιάζουν ή απομακρύνουν την κάμερα και την αφήνουν όπως τη βρήκαν. */
const KN = { kentro: [6500, -760, 3500, 3500], metrisi: [6270, -1450, 7800, 3800], ylika: [6000, -2200, 8000, 4100] };
function kameraN(t) {
  const a = kamera(t), b = KN[N]; if (!b) return a; const e = R(nu, 0, .2) * (1 - R(nu, .84, 1)), sb = Math.min(U / b[2], HS / b[3]);
  return { cx: lr(a.cx, b[0], e), cy: lr(a.cy, b[1] - (kin ? (N === 'kentro' ? 900 : 500) : 0), e), s: a.s * Math.pow(sb / a.s, e) };
}
const lam = () => { c.setTransform(r, 0, 0, r, 0, 0); };
function grammes(om_, s, xr, pax = 1) { c.strokeStyle = xr; c.lineJoin = c.lineCap = 'round'; for (const [w, p] of om_) { if (kin && w < .6 && s < .045) continue; c.lineWidth = w * pax / s; c.stroke(p); } }
/** Πλάγια όψη με την αρχή της (έδαφος, εμπρός άκρο) στο (x, y) και τον βραχίονα στη γωνία g. */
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

/* Από φωτογραφίες σε σχέδιο, όπως το κάνει το πρόγραμμα: χωριστές όψεις → καθαρισμός → μία γνωστή διάσταση ανά εικόνα →
   κοινή κλίμακα → σύνθεση σε φύλλο, όπου κάθε όψη αποδίδεται ως γραμμικό σχέδιο.
   Μεγέθη σε mm οχήματος, αρχή στο μέσο του οχήματος και στο έδαφος: w, h εικόνας, x, y πάνω αριστερά, m περικοπή, d μισή διάσταση. */
const FO = [
  { n: 'plagia', o: L('πλάγια όψη', 'side view'), w: 10300, h: 6867, x: -5136, y: -5848, m: [-4740, -4050, 4900, 750], d: 4628, v: '9257' },
  { n: 'emprosthia', o: L('εμπρόσθια όψη', 'front view'), w: 3700, h: 3700, x: -1844, y: -3665, m: [-1600, -3800, 1600, 750], d: 1275, v: '2550' },
  { n: 'opisthia', o: L('οπίσθια όψη', 'rear view'), w: 4202, h: 4202, x: -2099, y: -3870, m: [-1600, -3870, 1600, 750], d: 1275, v: '2550' }];
for (const q of FO) for (const k of ['f', 'k', 's']) if (k !== 's' || q.n !== 'plagia') { const e = q[k] = new Image(); e.decoding = 'async'; e.onload = () => zita(); e.src = `${BA}img/${k}-${q.n}.webp`; }
function theseis() {   // [x, έδαφος, εικονοστοιχεία ανά mm, στροφή] σε τρεις καταστάσεις: όπως ήρθαν, ίδια κλίμακα, στο φύλλο
  const p = 60, x = W / 2, q = FO, orth = (i, w, pano, a, cx) => { const k = w / q[i].w; return [cx, pano - q[i].y * k, k, a]; };
  const w0 = kin ? Math.min(U * .9, HS * .48 * 1.5) : Math.min(U * .56, HS * 1.2), h1 = kin ? Math.min(U * .46, HS * .4) : HS * .5, h2 = kin ? Math.min(U * .36, HS * .32) : HS * .42;
  const A = kin ? [orth(0, w0, p + 14, -.02, x), orth(1, h1, p + w0 / 1.5 + 34, .035, x - U * .23), orth(2, h2, p + w0 / 1.5 + 52, -.03, x + U * .26)]
    : [orth(0, w0, YC - w0 / 3 + HS * .03, -.022, x - U * .21), orth(1, h1, YC - HS * .46, .035, x + U * .24), orth(2, h2, YC + HS * .06, -.03, x + U * .41)];
  let B; if (kin) { const k = Math.min(U / 9640, HS / 9900), t = YC - 4950 * k; B = [[x, t + 4050 * k, k, 0], [x - 1900 * k, t + 8970 * k, k, 0], [x + 1900 * k, t + 8970 * k, k, 0]]; }
  else { const k = Math.min(U / 17040, HS / 5200), l = x - 8520 * k, y = YC + 1650 * k; B = [[l + 4740 * k, y, k, 0], [l + 11740 * k, y, k, 0], [l + 15440 * k, y, k, 0]]; }
  const z = Math.min((U + (kin ? 8 : 0)) / 420, HS / 297), X = x - 210 * z, Y = YC - 148.5 * z, C = [[X + 215 * z, Y + 120 * z, z / 40, 0], [X + 78 * z, Y + 248 * z, z / 40, 0], [X + 170 * z, Y + 248 * z, z / 40, 0]];
  return { A, B, C, z, X, Y };
}
const morfi = (a, b, u) => [lr(a[0], b[0], u), lr(a[1], b[1], u), a[2] * Math.pow(b[2] / a[2], u), lr(a[3], b[3], u)];
function fotografies(f, exo) {   // f: 0 εικόνες · 1 πινέλο · 2 κλίμακα · 3 σύνθεση
  const T = theseis(), ab = R(f, 2.5, 2.84), bc = R(f, 3.1, 3.48), fy = R(f, 3.02, 3.16), lef = 1 - R(f, 3.4, 3.52), kop = R(f, 2.02, 2.16);
  c.save(); c.globalAlpha = 1 - exo; c.translate(0, -exo * H * .22);
  if (fy > 0) {
    c.save(); c.globalAlpha *= fy; const y = T.Y + (1 - fy) * 40; fyllo(T.X, y, T.z, 420, 297, 40, 0, '-');
    kei('1:40', T.X + 393 * T.z, y + 284.4 * T.z, Math.max(5.6 * T.z, 7), INK, 700); c.restore();
  }
  let pin = null;
  for (const karta of fy > 0 ? [1, 0] : [2]) FO.forEach((q, i) => {   // στη σύνθεση: πρώτα όλα τα λευκά, μετά τα οχήματα
    const mp = R(f, .04 + i * .15, .4 + i * .15); if (mp <= 0) return;
    const [x, y, k, a] = morfi(morfi(T.A[i], T.B[i], ab), T.C[i], bc), e = cl((f - 1.1 - [0, .2, .32][i]) / [.42, .3, .3][i]);
    const m = q.m, l = lr(q.x, m[0], kop) * k, p = lr(q.y, m[1], kop) * k, w = lr(q.w, m[2] - m[0], kop) * k, h = lr(q.h, m[3] - m[1], kop) * k;
    c.save(); c.globalAlpha *= mp; c.translate(x + (1 - mp) * (i ? W * .3 : -W * .3), y + (1 - mp) * 30); c.rotate(a);
    if (karta && lef > 0) { c.save(); c.globalAlpha *= lef; if (fy < 1) { c.fillStyle = `rgba(0,8,20,${.45 * (1 - fy)})`; c.fillRect(l + 4, p + 6, w, h); } c.fillStyle = '#fff'; c.fillRect(l, p, w, h); c.restore(); }
    if (karta === 1) return c.restore();
    const kt = q.k.complete && q.k.naturalWidth, ix = q.x * k, iy = q.y * k, iw = q.w * k, ih = q.h * k;
    if (e < 1 && q.f.complete && q.f.naturalWidth) {
      c.drawImage(q.f, ix, iy, iw, ih);
      if (e > 0) {   // το πινέλο περνά σε λωρίδες· το όχημα μένει
        const n = i ? 4 : 5, b = ih / n, L_ = [], sy = n * iw, d = e * sy; c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip(); c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = b * 1.3; c.beginPath();
        let u = 0, vx = 0, vy = 0; for (let g = 0; g < n && u <= d; g++) { const t = Math.min((d - u) / iw, 1), y0 = iy + (g + .5) * b, z0 = g % 2 ? ix + iw : ix, z1 = g % 2 ? ix : ix + iw; g ? c.lineTo(z0, y0) : c.moveTo(z0, y0); vx = lr(z0, z1, t); vy = y0; c.lineTo(vx, vy); u += iw; }
        c.stroke(); c.restore(); if (kt) c.drawImage(q.k, ix, iy, iw, ih); pin = [x + vx * Math.cos(a) - vy * Math.sin(a), y + vx * Math.sin(a) + vy * Math.cos(a), b * .62];
      }
    } else {      // πάνω στο φύλλο η όψη αποδίδεται ως γραμμικό σχέδιο
      const sx = R(f, 3.4, 3.66), a0 = c.globalAlpha; if (kt && sx < 1) { c.globalAlpha = a0 * (1 - sx); c.drawImage(q.k, ix, iy, iw, ih); }
      if (sx > 0) { c.globalAlpha = a0 * sx; if (!i) plagia(-4636 * k, 0, k, -4, INK, INK, .8); else if (q.s.complete && q.s.naturalWidth) c.drawImage(q.s, ix, iy, iw, ih); }
      c.globalAlpha = a0;
    }
    const dm = R(f, 2.2 + i * .07, 2.4 + i * .07), z = lr(13, Math.max(T.z * 5.5, 8.5), bc), g = lr(z * 1.7, 11 * T.z, bc);
    if (dm > 0) diast(-q.d * k, q.d * k, 3, g, q.v, '#B24C0A', dm, z);
    const on = R(f, .3 + i * .15, .45 + i * .15) * (1 - R(f, 2, 2.1)); if (on > 0) { c.save(); c.globalAlpha *= on; c.font = '600 12.5px Commissioner, sans-serif'; const wo = c.measureText(q.o).width + 16; c.fillStyle = '#001932'; c.fillRect(ix, iy, wo, 23); kei(q.o, ix + 8, iy + 16, 12.5, '#fff', 600, 'left'); c.restore(); }
    c.restore();
  });
  if (pin) { c.strokeStyle = POR; c.lineWidth = 2; c.beginPath(); c.arc(pin[0], pin[1], pin[2], 0, 7); c.stroke(); }
  const eni = R(f, 2.84, 2.9) * (1 - R(f, 2.97, 3.05)); simata(L('ενιαία κλίμακα', 'common scale'), W / 2, kin ? T.B[0][1] - 4050 * T.B[0][2] - 22 : YC - 2900 * T.B[0][2] - 26, POR, eni, 14, '#1C1206');
  c.restore();
}

/* ---- διαστάσεις και πινακάκι, πάνω στο φύλλο της σύνθεσης ----
   f: 0 τοποθέτηση · 1 αυτόματες · 2 μετακίνηση και τακτοποίηση · 3 λίστα · 4 αποκλίσεις · 5 μονάδες · 6 πινακάκι · 7 επεξεργασία όψης.
   Θέσεις σε mm χαρτιού Α3, κλίμακα 1:40. Οι τιμές βγαίνουν από τη γεωμετρία του οχήματος. */
const LIS = [['Χ01', L('Εμπρόσθιος πρόβολος', 'Front overhang'), 1362], ['Χ12', L('1ος έως 2ος άξονας', 'Axle 1 to axle 2'), 5130], ['Χ23', L('2ος έως 3ος άξονας', 'Axle 2 to axle 3'), 1350], ['Χ0τ', L('Οπίσθιος πρόβολος', 'Rear overhang'), 1415], ['Lολ', L('Ολικό μήκος', 'Overall length'), 9257], ['Hολ', L('Ολικό ύψος', 'Overall height'), 3480]];
if (EN) ['X01', 'X12', 'X23', 'X0r', 'Ltot', 'Htot'].forEach((k, i) => { LIS[i][0] = k; });
const DX = '#B24C0A', MPL = '#1565C0';
function kadro(f) {   // αρχή φύλλου στην οθόνη και εικονοστοιχεία ανά mm χαρτιού
  const x = W / 2, Z0 = Math.min((U + (kin ? 8 : 0)) / 420, HS / 297), k = (z, cx, cy) => [z, cx, cy];
  const z1 = Math.min(U / 264, HS / 152), K0 = k(Z0, 210, 148.5), K1 = k(z1, 213, 90), pl = 326;
  const z2 = kin ? Math.min(U / 264, HS * .5 / 138) : Math.min((U - pl) / 264, HS / 152), K2 = kin ? k(z2, 213, 18 + (YC - 66) / z2) : k(z2, 213 + pl / 2 / z2, 90);
  const z3 = Math.min(U / (kin ? 134 : 194), HS / 84), K3 = k(z3, kin ? 348 : 314, 260);
  const S = [[0, K0, K1, .02, .24], [3, K1, K2, .02, .2], [6, K2, K3, .02, .24], [7, K3, K0, .02, .26]]; let q = S[0]; for (const w of S) if (f >= w[0]) q = w;
  const u = R(f, q[0] + q[3], q[0] + q[4]), z = q[1][0] * Math.pow(q[2][0] / q[1][0], u), uz = Math.abs(q[2][0] - q[1][0]) < 1e-6 ? u : (z - q[1][0]) / (q[2][0] - q[1][0]);
  return { z, X: x - lr(q[1][1], q[2][1], uz) * z, Y: YC - lr(q[1][2], q[2][2], uz) * z };
}
function deiktis(x, y, a, pat) { if (a <= 0) return; c.save(); c.globalAlpha *= a; if (pat > 0) { c.strokeStyle = MPL; c.lineWidth = 2; c.globalAlpha *= 1 - pat; c.beginPath(); c.arc(x, y, 5 + 15 * pat, 0, 7); c.stroke(); c.globalAlpha = a; } c.translate(x, y); c.scale(1.15, 1.15); c.beginPath(); [[0, 0], [0, 17], [4.2, 13.2], [7, 19.5], [9.9, 18.2], [7.2, 12.2], [12.6, 12]].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = INK; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.fill(); c.stroke(); c.restore(); }
const graf = (v, mi) => mi === 1 ? ar((v / 10).toFixed(1).replace('.0', '')) + ' cm' : mi === 2 ? ar((v / 1000).toFixed(2)) + ' m' : String(v);
const plik = (txt, u) => txt.slice(0, Math.round(txt.length * cl(u)));
function stoFyllo(f, exo, K) {
  const { z, X, Y } = K || kadro(f), k = z / 40, sy = z / Math.min((U + (kin ? 8 : 0)) / 420, HS / 297), px = q => X + q * z, py = q => Y + q * z, ox = q => X + (215 + (q - 4636) / 40) * z, G = py(120), zt = kin ? 11.5 : 14; let zm = lr(Math.max(z * 5.5, 8.5), zt, cl((sy - 1) / .35));
  const vl = W / 2 - U / 2 - (kin ? 6 : 12), vt = 58, vw = U + (kin ? 12 : 24), vh = HS + 4;
  c.save(); c.globalAlpha *= 1 - exo; c.translate(0, -exo * H * .22); c.beginPath(); c.rect(vl, exo ? -H : vt, vw, vh + (exo ? H * 2 : 0)); c.clip();
  const par = cl((sy - 1.02) / .3) * (exo ? 0 : 1); if (par > 0) { c.save(); c.globalAlpha *= par; c.fillStyle = '#DDE6EF'; c.fillRect(vl, vt, vw, vh); c.restore(); }   // επιφάνεια εργασίας πίσω από το φύλλο
  fyllo(X, Y, z, 420, 297, 40, 0, '-');
  const mi = f >= 5 && f < 6 ? (f < 5.22 ? 0 : f < 5.48 ? 1 : f < 5.76 ? 2 : 0) : 0;
  if (kin && mi === 1) zm *= .88;
  /* όψεις */
  const sr = R(f, 7.36, 7.66), rx = lr(170, 366, sr), ry = lr(248, 236, sr), pax = Math.min(1.15, .55 + z * .14);
  plagia(ox(0), G, k, -4, INK, INK, pax);
  for (const [q, x, y] of [[FO[1], 78, 248], [FO[2], rx, ry]]) {
    if (q.s.complete && q.s.naturalWidth) c.drawImage(q.s, px(x) + q.x * k, py(y) + q.y * k, q.w * k, q.h * k);
    diast(px(x) - q.d * k, px(x) + q.d * k, py(y) + 3, py(y + 11), graf(2550, mi), DX, 1, zm);
  }
  if (f > 7.28 && f < 7.8) { c.save(); c.globalAlpha *= R(f, 7.28, 7.34) * (1 - R(f, 7.7, 7.78)); c.strokeStyle = MPL; c.lineWidth = 1.6; c.setLineDash([6, 4]); c.strokeRect(px(rx - 43), py(ry - 99), 86 * z, 113 * z); c.setLineDash([]); c.restore(); }
  /* διαστάσεις πλάγιας όψης */
  const r1 = 14, r2 = 25, yr = q => G + q * z, sol = lr(11, r2, R(f, .06, .26)), y0 = G + 3;
  const syr = R(f, 2.2, 2.42) * (1 - R(f, 2.74, 2.92)), r12 = lr(r1, 35, syr), gl = R(f, 2.44, 2.54) * (1 - R(f, 2.74, 2.92)) * .24;
  const lath = R(f, 4.2, 4.24) * (1 - R(f, 4.72, 4.76)), ep = f >= 3.28 && f < 3.66 || f >= 4.06 && f < 4.2, x12 = ep ? MPL : lath > .5 ? '#C62828' : DX, xs = lath > .5 ? '#C62828' : DX;
  if (syr > .01) { const e = R(f, 2.2, 2.42) * (1 - R(f, 2.74, 2.92)); c.save(); c.globalAlpha *= 1 - .7 * e; diast(ox(L0), ox(L1), y0, yr(sol), graf(9257, mi), xs, 1, zm); c.restore(); } else diast(ox(L0), ox(L1), y0, yr(sol), graf(9257, mi), xs, 1, zm);
  const P1 = [ox(AX[0]), G - 505 * k], P2 = [ox(AX[1]), P1[1]];
  if (f > .28) {
    const p1 = R(f, .36, .4), p2 = R(f, .56, .6), kt = R(f, .64, .84), yl = lr(P1[1], yr(r12), kt), sb = 1 - R(f, .88, .96);
    if (p1 > 0 && p2 < 1) { c.save(); c.setLineDash([6, 4]); gr([P1[0], P1[1], lr(P1[0], P2[0], R(f, .4, .56)), P1[1]], MPL, 1.6); c.setLineDash([]); c.restore(); }
    if (p2 > 0) { diast(P1[0], P2[0], P1[1], yl, '', x12, 1, zm); const v = lath > .5 ? 5540 : 5130, tz = lath > .5 ? zm * 1.15 : zm; c.save(); c.globalAlpha *= p2; kei(graf(v, mi), lr(P1[0], P2[0], .5 + gl), yl - 5, tz, x12, 600); c.restore(); }
    for (const [q, p] of [[P1, p1], [P2, p2]]) if (p > 0 && sb > 0) { c.save(); c.globalAlpha *= p * sb; c.strokeStyle = MPL; c.lineWidth = 2.2; c.beginPath(); c.arc(q[0], q[1], 7, 0, 7); c.stroke(); simata(L('κέντρο', 'centre'), q[0], q[1] - 26, MPL, 1, 12.5); c.restore(); }
    if (lath > 0) simata(L('≠ σχέδιο 5130', '≠ drawing 5130'), (P1[0] + P2[0]) / 2 + (kin ? 0 : 92), kin ? yr(r2) + 15 : yl - 13, '#C8590F', lath, kin ? 11.5 : 13);
    const cx = f < .56 ? lr(P1[0], P2[0], R(f, .42, .56)) : lr(P2[0], (P1[0] + P2[0]) / 2 + 60, R(f, .6, .68)), cy = f < .36 ? lr(P1[1] + 90, P1[1], R(f, .28, .36)) : kt > 0 ? yl : P1[1];
    if (f < 1) deiktis(cx, cy, R(f, .27, .31) * (1 - R(f, .9, .97)), f < .5 ? (f > .37 ? cl((f - .37) / .07) : 0) : f > .57 ? cl((f - .57) / .06) : 0);
  }
  if (f > 1) {
    AX.forEach((a, i) => { const u = R(f, 1.06 + i * .07, 1.24 + i * .07) * (1 - R(f, 1.62, 1.8)); if (u > 0) { c.save(); c.globalAlpha *= u; c.strokeStyle = POR; c.lineWidth = 2.4; c.beginPath(); c.arc(ox(a), P1[1], 545 * k, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); c.stroke(); c.restore(); } });
    [[L0, AX[0], 1362], [AX[1], AX[2], 1350], [AX[2], L1, 1415]].forEach(([a, b, v], i) => diast(ox(a), ox(b), y0, yr(r1), graf(v, mi), xs, R(f, 1.32 + i * .1, 1.52 + i * .1), zm));
    const uh = R(f, 1.62, 1.86); if (uh > 0) { const xh = ox(L0) - 12 * z, yh = lr(G, G - 3480 * k, uh); c.save(); c.globalAlpha *= cl(uh * 3); gr([ox(L0) - 2 * z, G, xh - 4, G, xh, G, xh, yh], DX); if (uh > .97) gr([ox(2510) - 3 * z, yh, xh - 4, yh], DX); c.fillStyle = DX; for (const [q, d] of uh > .97 ? [[G, -1], [yh, 1]] : [[G, -1]]) { c.beginPath(); c.moveTo(xh, q); c.lineTo(xh - 2.2, q + 7 * d); c.lineTo(xh + 2.2, q + 7 * d); c.fill(); } c.translate(xh - 5, (G + yh) / 2); c.rotate(-Math.PI / 2); kei(graf(3480, mi), 0, 0, zm, DX); c.restore(); }
  }
  /* μετακίνηση με σύρσιμο και εντολή τακτοποίησης */
  if (f >= 2 && f < 3) {
    const ko = R(f, 2.5, 2.58) * (1 - R(f, 2.88, 2.95)), kx = W / 2, ky = vt + 26, m = (P1[0] + P2[0]) / 2, x = f < 2.44 ? lr(m + 90, m + 14, R(f, 2.06, 2.18)) : f < 2.56 ? m + 14 + (P2[0] - P1[0]) * gl : lr(m + 14 + (P2[0] - P1[0]) * .24, kx + 40, R(f, 2.58, 2.7)), y = f < 2.56 ? lr(yr(r1) + 70, yr(r12), R(f, 2.06, 2.18)) : lr(yr(35), ky + 4, R(f, 2.58, 2.7));
    simata(L('Τακτοποίηση διαστάσεων', 'Tidy dimensions'), kx, ky, INK, ko, kin ? 12.5 : 14); deiktis(x, y, R(f, 2.04, 2.1) * (1 - R(f, 2.84, 2.92)), f > 2.7 ? cl((f - 2.7) / .08) : 0);
  }
  /* λίστα μετρήσεων */
  const li = R(f, 3.06, 3.24) * (1 - R(f, 6, 6.12));
  if (li > 0) {
    const w = kin ? U : 312, rh = kin ? (HS < 430 ? 23 : 28) : 36, h = rh * 7, x = kin ? W / 2 - w / 2 : W / 2 + U / 2 - w + (1 - li) * 40, y = kin ? vt + vh - h - 6 + (1 - li) * 40 : YC - h / 2 - 8, zl = kin ? 12.5 : 13.5, k2 = x + w * .15, k3 = x + w - (kin ? 40 : 38);
    c.save(); c.globalAlpha *= li; c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.fillStyle = '#E6EDF4'; c.fillRect(x, y, w, rh);
    const tt = (q, a, i, xr, wt = 500, st = 'left') => kei(q, a, y + (i + .5) * rh + zl * .36, zl, xr, wt, st);
    tt(L('Κωδ.', 'Code'), x + 8, 0, INK, 700); tt(L('Μέτρηση', 'Measurement'), k2 + 6, 0, INK, 700); tt(L('Τιμή', 'Value'), k3 - 8, 0, INK, 700, 'right');
    LIS.forEach(([kd, on, v], i) => {
      const n = i + 1, en = i === 1; let tx = graf(v, mi), xr = INK, sm = R(f, 3.72 + i * .04, 3.78 + i * .04);
      if (en && ep) { c.fillStyle = '#E3EEFB'; c.fillRect(x + 1, y + n * rh, w - 2, rh); }
      if (en && f >= 3.34 && f < 3.66) { tx = plik('2500+2630', (f - 3.36) / .2); xr = MPL; } if (en && f >= 4.08 && f < 4.2) { tx = plik('5540', (f - 4.09) / .08); xr = MPL; }
      if (en && lath > .5) { tx = '5540'; c.fillStyle = '#F9D9D6'; c.fillRect(x + 1, y + n * rh, w - 2, rh); xr = '#B71C1C'; }
      tt(kd, x + 8, n, '#4A5B6E'); tt(on, k2 + 6, n, INK); tt(tx, k3 - 8, n, xr, 600, 'right');
      if (i < 5 && lath > .5) tt('⚠', k3 + 19, n, '#C62828', 700, 'center'); else if (sm > 0) { c.save(); c.globalAlpha *= sm; tt('✓', k3 + 19, n, '#2E7D32', 700, 'center'); c.restore(); }
    });
    const g = []; for (let i = 1; i < 7; i++) g.push(x, y + i * rh, x + w, y + i * rh); g.push(k2, y, k2, y + h, k3, y, k3, y + h); gr(g, '#C9D7E6', 1); c.strokeStyle = '#8FA6BE'; c.lineWidth = 1.2; c.strokeRect(x, y, w, h);
    /* επιλογή της ισχύουσας τιμής */
    const ap = R(f, 4.38, 4.46) * (1 - R(f, 4.72, 4.78)); if (ap > 0) { const pw = kin ? 214 : 226, qx = x + w - pw - 6, qy = y + 2 * rh + 4, ph = 32; c.save(); c.globalAlpha *= ap; c.shadowColor = 'rgba(2,27,58,.3)'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.fillRect(qx, qy, pw, ph * 2); c.shadowColor = 'transparent'; c.fillStyle = '#E3EEFB'; if (f > 4.6) c.fillRect(qx, qy + ph, pw, ph); c.strokeStyle = '#8FA6BE'; c.lineWidth = 1; c.strokeRect(qx, qy, pw, ph * 2); kei(L('Ισχύει η τιμή 5540', 'Keep 5540'), qx + 12, qy + 21, zl, INK, 500, 'left'); kei(L('Τιμή από το σχέδιο 5130', 'Use drawing value 5130'), qx + 12, qy + ph + 21, zl, INK, 600, 'left'); deiktis(qx + pw * .72, lr(qy + 6, qy + ph + 14, R(f, 4.5, 4.6)), 1, f > 4.64 ? cl((f - 4.64) / .07) : 0); c.restore(); }
    c.restore();
    if (f >= 5 && f < 6) { const u = R(f, 5.04, 5.12) * (1 - R(f, 5.9, 5.98)), y3 = kin ? y - 20 : y + h + 26, xm = kin ? W / 2 : x + w / 2; ['mm', 'cm', 'm'].forEach((q, i) => simata(q, xm + (i - 1) * 54, y3, i === mi ? '#C8590F' : '#6B7F95', u, 13)); }
  }
  /* πινακάκι: τα κελιά συμπληρώνονται πάνω στο φύλλο */
  if (f > 6) {
    const e5 = 5 * z, e2 = 2.7 * z, KE = [[288, 251, 122, 13, L('Θέμα', 'Subject'), L('Γερανοφόρο όχημα τριών αξόνων', 'Three-axle crane truck')], [288, 264, 122, 11.5, L('Όψεις', 'Views'), L('Πλάγια, εμπρόσθια, οπίσθια', 'Side, front, rear')], [288, 275.5, 42, 11.5, L('Ημερομηνία', 'Date'), '23/12/2026'], [329, 275.5, 34, 11.5, L('Φύλλο', 'Sheet'), '1 / 3']];
    c.save(); gr([px(327), py(275.5), px(327), py(287), px(366), py(275.5), px(366), py(287)], INK, Math.max(.35 * z, .4));
    const ul = R(f, 6.2, 6.3); c.globalAlpha *= ul; kei(L('Κλίμακα', 'Scale'), px(368), py(275.5) + e2 * 1.25, e2, '#4A5B6E', 500, 'left'); c.font = `${10.5 * z}px Sima, serif`; c.textAlign = 'center'; c.fillStyle = INK; c.fillText(L('ΟΨΙΣ', 'OPSIS'), px(258), py(272));
    KE.forEach(([x, y, w, h, on, tx], i) => { const a = 6.3 + i * .13, u = cl((f - a) / .11), en = f > a - .01 && f < a + .13; kei(on, px(x), py(y) + e2 * 1.25, e2, '#4A5B6E', 500, 'left'); if (en) { c.strokeStyle = MPL; c.lineWidth = 2; c.strokeRect(px(x - 1.4), py(y + .5), (w - 1) * z, (h - 1) * z); } if (u > 0) { const q = plik(tx, u); kei(q, px(x), py(y + h) - 2.4 * z, e5, INK, 600, 'left'); if (en) { c.font = `600 ${e5}px Commissioner, sans-serif`; const b = px(x) + c.measureText(q).width + 2; gr([b, py(y + h) - 2 * z - e5 * .85, b, py(y + h) - 1.6 * z], MPL, 1.6); } } });
    c.restore();
  }
  kei('1:40', px(393), py(284.4), Math.max(5.6 * z, 7), INK, 700);
  if (f > 7.2 && f < 7.9) deiktis(px(rx) + 8, py(ry - 40), R(f, 7.24, 7.32) * (1 - R(f, 7.74, 7.82)), 0);
  c.restore();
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
  } else if (opsi === 'O' && !kin) { c.translate(xc, y + ((h - 36) / 2 + 1740 / k) * z); c.scale(s, s); grammes(O, s, INK, pax); }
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

/* ---- οι νέες στάσεις (έκδοση 31) ----
   Τα παράθυρα αποτελέσματος ΤΝ είναι στιγμιότυπα του ίδιου του προγράμματος, με το δικό μας γερανοφόρο και πραγματική απόκριση του Codex. */
const STI = { a: new Image(), o: new Image() }; const STA = { a: 'img/ti-allagi.webp', o: 'img/ti-opsi.webp' };
for (const k in STI) { STI[k].decoding = 'async'; STI[k].onload = () => zita(); }
const NEES = ['eidos', 'tiallagi', 'tiopsi', 'tiproodos', 'antigrafi'], PRA = '#2E9E57', eno = (a, b, x, y) => R(nu, a, b) * (1 - R(nu, x, y));
function pan(x, y, w, h, a) { c.globalAlpha *= a; c.save(); c.shadowColor = 'rgba(2,27,58,.34)'; c.shadowBlur = 22 * r; c.shadowOffsetY = 6 * r; c.fillStyle = '#F5F7FA'; c.beginPath(); c.roundRect(x, y, w, h, 7); c.fill(); c.restore(); c.strokeStyle = '#A9B8C9'; c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, w, h, 7); c.stroke(); }
function kou(x, y, w, h, t, on, z = 13) { c.fillStyle = on ? '#1F3A5F' : '#fff'; c.beginPath(); c.roundRect(x, y, w, h, 4); c.fill(); c.strokeStyle = on ? '#1F3A5F' : '#A9B8C9'; c.lineWidth = 1; c.stroke(); kei(t, x + w / 2, y + h / 2 + z * .36, z, on ? '#fff' : INK, on ? 600 : 500); }
function pedio(x, y, w, h, t, en) { c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.strokeStyle = en ? MPL : '#A9B8C9'; c.lineWidth = en ? 2 : 1; c.strokeRect(x, y, w, h); }
/** Στιγμιότυπο του προγράμματος, ολόκληρο μέσα στην ελεύθερη ζώνη. */
function stig(im, u, KO) {   // KO: τα δύο μισά [x, y, w, h], στο όρθιο κινητό το ένα κάτω από το άλλο ώστε να διαβάζονται
  if (u <= 0 || !im.complete || !im.naturalWidth) return;
  if (kin && H > W) {
    const nw = im.naturalWidth, nh = im.naturalHeight, b = KO[0][2] * nw / (KO[0][3] * nh), g = 8, w = Math.min(U - 4, (HS - g - 16) / 2 * b), h = w / b, x = W / 2 - w / 2, y = YC - h - g / 2 + (1 - u) * 46;
    c.save(); pan(x - 8, y - 8, w + 16, 2 * h + g + 16, u); c.imageSmoothingQuality = 'high'; KO.forEach((q, i) => c.drawImage(im, q[0] * nw, q[1] * nh, q[2] * nw, q[3] * nh, x, y + i * (h + g), w, h)); c.restore(); return;
  }
  const b = im.naturalWidth / im.naturalHeight, w = Math.min(U + (kin ? 20 : 0), (HS + (kin ? 0 : 14)) * b), h = w / b;
  c.save(); c.globalAlpha *= u; c.imageSmoothingQuality = 'high'; c.drawImage(im, W / 2 - w / 2, YC - h / 2 + (1 - u) * 46, w, h); c.restore();
}
const kadroM = (a, b, u) => { const z = a[0] * Math.pow(b[0] / a[0], u), q = Math.abs(b[0] - a[0]) < 1e-6 ? u : (z - a[0]) / (b[0] - a[0]); return { z, X: W / 2 - lr(a[1], b[1], q) * z, Y: YC - lr(a[2], b[2], q) * z }; };
function nees() {
  const Z0 = Math.min((U + (kin ? 8 : 0)) / 420, HS / 297), K0 = [Z0, 210, 148.5];
  if (STI.a.src === '') for (const k in STI) STI[k].src = BA + STA[k];
  if (N === 'eidos') {                           // τι μετρά η διάσταση, με ένα κλικ
    stoFyllo(1, 0); const { z, X, Y } = kadro(1), k = z / 40, xd = X + (215 + ((AX[0] + AX[1]) / 2 - 4636) / 40) * z, yd = Y + 134 * z, a = eno(.1, .2, .84, .93), ok = nu > .5;
    const T = EN ? ['Overall length', 'Overall height', 'Overall width', 'Wheelbase 1–2', 'Wheelbase 2–3', 'Wheelbase 3–4', 'Front overhang', 'Rear overhang'] : ['Ολικό μήκος', 'Ολικό ύψος', 'Ολικό πλάτος', 'Μεταξόνιο 1–2', 'Μεταξόνιο 2–3', 'Μεταξόνιο 3–4', 'Εμπρ. πρόβολος', 'Οπ. πρόβολος'];
    if (a > 0) { const w = Math.min(U - 16, 340), bh = 30, h = 50 + 4 * (bh + 6), xam = HS < 300, x = xam ? W / 2 + U / 2 - w - 6 : W / 2 - w / 2, y = xam ? 58 + (HS - h) / 2 : Math.max(66, yd - 34 - h - 505 * k); c.save(); pan(x, y, w, h, a); kei(L('Τι μετριέται', 'What it measures'), x + 14, y + 26, 14, INK, 700, 'left');
      T.forEach((q, i) => kou(x + 12 + (i % 2) * (w - 18) / 2, y + 40 + (i >> 1) * (bh + 6), (w - 30) / 2, bh, q, ok && i === 3)); const cx = x + 12 + (w - 18) / 2 + (w - 30) * .32, cy = y + 40 + bh + 6 + bh * .6; deiktis(lr(cx + 70, cx, R(nu, .24, .44)), lr(cy + 110, cy, R(nu, .24, .44)), R(nu, .2, .26), nu > .47 ? cl((nu - .47) / .1) : 0); c.restore(); }
    simata(L('Χ12 · 1ος έως 2ος άξονας', 'X12 · axle 1 to axle 2'), xd, yd - (kin ? 28 : 36), MPL, eno(.54, .62, .9, .98), kin ? 12 : 13.5);
  }
  if (N === 'tiallagi') {                        // περιοχή και οδηγία, μετά το παράθυρο σύγκρισης
    const K1 = [Math.min(U / 82, HS / (kin ? 66 : 54)), kin ? 188.3 : 189, kin ? 113 : 109], u = R(nu, .02, .16) * (1 - R(nu, .74, .86)), K = kadroM(K0, K1, u), sx = q => K.X + (215 + (q - 4636) / 40) * K.z, sy = q => K.Y + (120 + q / 40) * K.z, s = eno(.54, .64, .92, 1);
    c.save(); c.globalAlpha *= 1 - .75 * s; stoFyllo(8, 0, K); c.restore();
    const a = eno(.16, .19, .54, .62), d = R(nu, .19, .3), x0 = sx(2990), y0 = sy(-852), x1 = lr(x0, sx(4150), d), y1 = lr(y0, sy(-285), d);
    if (a > 0) {
      c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(21,101,192,.09)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.strokeStyle = MPL; c.lineWidth = 2; c.setLineDash([7, 5]); c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.setLineDash([]); deiktis(x1, y1, 1 - R(nu, .32, .36), 0);
      const p = R(nu, .3, .35), w = Math.min(U - 12, 470), z = kin ? 13 : 14, h = 82, x = W / 2 - w / 2, y = Math.min(y1 + 16, 58 + HS - h - 2), G = EN ? ['Replace the fuel tank with a toolbox', 'with two doors, at the same height.'] : ['Αντικατάστησε τη δεξαμενή καυσίμου με', 'κιβώτιο εργαλείων με δύο πόρτες, στο ίδιο ύψος.'];
      if (p > 0) { pan(x, y, w, h, p); kei(L('Τι να αλλάξει μέσα στο πλαίσιο;', 'What should change inside the frame?'), x + 12, y + 20, z, INK, 600, 'left'); pedio(x + 10, y + 28, w - 20, 46, '', true); const n = G[0].length + G[1].length, q = Math.round(n * cl((nu - .35) / .15)); kei(G[0].slice(0, q), x + 18, y + 46, z, INK, 500, 'left'); kei(G[1].slice(0, Math.max(q - G[0].length, 0)), x + 18, y + 65, z, INK, 500, 'left'); }
      c.restore();
    }
    stig(STI.a, s, [[.033, .1, .467, .567], [.503, .1, .467, .567]]);
  }
  if (N === 'tiopsi') {                          // φωτογραφίες, κάλυψη, ολικές διαστάσεις, μετά το παράθυρο αποτελέσματος
    const v = eno(.02, .1, .92, 1), s = eno(.56, .66, .92, 1), a = eno(.06, .12, .54, .62); c.save(); c.globalAlpha *= 1 - .75 * v; stoFyllo(8, 0); c.restore();
    if (a > 0) {
      const w = Math.min(U - 4, kin ? 420 : 760, HS * 1.55), g = 10, wl = kin ? w - 24 : (w - 24 - g) * .7, hl = wl * 2 / 3, ws = kin ? (w - 24 - g) / 2 : w - 24 - g - wl, hs = kin ? ws * .72 : (hl - g) / 2, hf = 46, h = 12 + hl + (kin ? g + hs : 0) + 10 + hf + 10, k = Math.min(1, (HS + 4) / h);
      c.save(); c.translate(W / 2, YC); c.scale(k, k); const x = -w / 2, y = -h / 2 + (1 - a) * 30; pan(x, y, w, h, a);
      const F = [[FO[0], x + 12, y + 12, wl, hl], [FO[1], kin ? x + 12 : x + 12 + wl + g, kin ? y + 12 + hl + g : y + 12, ws, hs], [FO[2], kin ? x + 12 + ws + g : x + 12 + wl + g, kin ? y + 12 + hl + g : y + 12 + hs + g, ws, hs]];
      F.forEach(([q, l, p, fw, fh], i) => {
        const m = R(nu, .08 + i * .05, .16 + i * .05); if (m <= 0 || !q.f.complete || !q.f.naturalWidth) return; const nw = q.f.naturalWidth, nh = q.f.naturalHeight, b = fw / fh, cw = Math.min(nw, nh * b), ch = cw / b, oy = (nh - ch) * (i === 1 ? 1 : .55);
        c.save(); c.globalAlpha *= m; c.drawImage(q.f, (nw - cw) / 2, oy, cw, ch, l, p, fw, fh);
        if (i === 1) { const e = R(nu, .28, .36), f = fw / cw, px = l + (.385 * nw - (nw - cw) / 2) * f, py = p + (.868 * nh - oy) * f; if (e > 0) { c.fillStyle = '#fff'; c.fillRect(px, py, .22 * nw * f * e, .062 * nh * f); c.strokeStyle = MPL; c.lineWidth = 1.4; c.strokeRect(px, py, .22 * nw * f * e, .062 * nh * f); } }
        const tl = i ? String(i + 1) : L('1 κύρια', '1 main'); c.font = '600 12.5px Commissioner, sans-serif'; const tw = c.measureText(tl).width + 14; c.fillStyle = '#001932'; c.fillRect(l, p, tw, 22); kei(tl, l + 7, p + 15.5, 12.5, '#fff', 600, 'left'); c.restore();
      });
      const fy = y + h - hf - 10, fw = (w - 24 - 2 * g) / 3; [[L('Μήκος, mm', 'Length, mm'), '9257'], [L('Ύψος, mm', 'Height, mm'), '3480'], [L('Πλάτος, mm', 'Width, mm'), '2550']].forEach(([o, t], i) => { const q = cl((nu - .37 - i * .04) / .035), l = x + 12 + i * (fw + g); kei(o, l, fy + 11, 12, '#4A5B6E', 500, 'left'); pedio(l, fy + 17, fw, 28, '', q > 0 && q < 1); kei(plik(t, q), l + 8, fy + 36, 14, INK, 600, 'left'); }); c.restore();
    }
    stig(STI.o, s, [[.033, .085, .467, .5], [.503, .085, .467, .5]]);
  }
  if (N === 'tiproodos') {                       // στάδια, μπάρα, σειρά αναμονής
    stoFyllo(8, 0); const a = eno(.06, .15, .88, .97), w = Math.min(U - 16, 360), h = 226, x = kin ? W / 2 - w / 2 : W / 2 + U / 2 - w - 8, y = 58 + HS - h - (kin ? 4 : 14) + (1 - a) * 30, q = cl((nu - .16) / .62) * 4, S = EN ? ['Codex starts', 'Reads the images', 'Draws', 'Saves the result'] : ['Ξεκινά το Codex', 'Διαβάζει τις εικόνες', 'Σχεδιάζει', 'Αποθηκεύει το αποτέλεσμα'], en = q >= 4;
    if (a > 0) { c.save(); pan(x, y, w, h, a); kei(L('Εργασία με ΤΝ σε εξέλιξη', 'AI task in progress'), x + 14, y + 25, 14.5, INK, 700, 'left');
      S.forEach((t, i) => { const o = q >= i + 1, n = !o && q >= i; kei((o ? '✓' : n ? '●' : '○'), x + 22, y + 52 + i * 23, 13.5, o ? '#2E7D32' : n ? MPL : '#8A94A0', 700); kei(t, x + 38, y + 52 + i * 23, 13.5, o ? '#2E7D32' : n ? MPL : '#6B7F95', n ? 600 : 500, 'left'); });
      c.fillStyle = '#D5DFEA'; c.beginPath(); c.roundRect(x + 14, y + 137, w - 28, 8, 4); c.fill(); c.fillStyle = MPL; if (q > 0) { c.beginPath(); c.roundRect(x + 14, y + 137, Math.max((w - 28) * q / 4, 8), 8, 4); c.fill(); }
      gr([x + 14, y + 160, x + w - 14, y + 160], '#C9D7E6', 1); const e = R(nu, .36, .46); kei(L('Σε αναμονή', 'Waiting'), x + 14, y + 180, 13, '#4A5B6E', 600, 'left'); if (e > 0) { c.globalAlpha *= e; c.fillStyle = en ? '#E3EEFB' : '#fff'; c.beginPath(); c.roundRect(x + 14 + (1 - e) * 40, y + 189, w - 28, 26, 4); c.fill(); c.strokeStyle = en ? MPL : '#A9B8C9'; c.stroke(); kei(en ? L('Εμπρόσθια όψη: ξεκινά', 'Front view: starting') : L('Εμπρόσθια όψη από φωτογραφίες', 'Front view from photographs'), x + 26 + (1 - e) * 40, y + 206.5, 13, en ? MPL : INK, 500, 'left'); } c.restore(); }
  }
  if (N === 'antigrafi') {                       // όψη με τη διάστασή της σε δεύτερο φύλλο
    const u = eno(.02, .2, .84, .99), z1 = kin ? Math.min(Z0, (HS - 16) / 2 / 297) : Math.min(Z0, (U - 26) / 2 / 420), z = lr(Z0, z1, u), dx = kin ? 0 : (420 * z1 + 26) / 2 * u, dy = kin ? (297 * z1 + 16) / 2 * u : 0, X = W / 2 - 210 * z - dx, Y = YC - 148.5 * z - dy, X2 = W / 2 - 210 * z1 + (kin ? 0 : (420 * z1 + 26) / 2) + (1 - u) * W * .4, Y2 = YC - 148.5 * z1 + (kin ? (297 * z1 + 16) / 2 : 0);
    stoFyllo(8, 0, { z, X, Y }); c.save(); c.globalAlpha *= u; fyllo(X2, Y2, z1, 420, 297, 40, 0, '-'); kei('1:40', X2 + 393 * z1, Y2 + 284.4 * z1, Math.max(5.6 * z1, 7), INK, 700); c.restore();
    const q = FO[1], m = R(nu, .4, .64), k = z1 / 40, fx = lr(X + 78 * z, X2 + 210 * z1, m), fy = lr(Y + 248 * z, Y2 + 170 * z1, m) - Math.sin(m * Math.PI) * 26, se = eno(.24, .28, .86, .92), kf = lr(z / 40, k, m);
    if (se > 0) { c.save(); c.globalAlpha *= se; c.strokeStyle = MPL; c.lineWidth = 1.6; c.setLineDash([6, 4]); c.strokeRect(X + 35 * z, Y + 149 * z, 86 * z, 113 * z); c.setLineDash([]); if (m > 0 && q.s.complete && q.s.naturalWidth) { c.drawImage(q.s, fx + q.x * kf, fy + q.y * kf, q.w * kf, q.h * kf); diast(fx - q.d * kf, fx + q.d * kf, fy + 3, fy + 11 * kf * 40, '2550', DX, 1, Math.max(kf * 40 * 5.5, 8.5)); } c.restore(); }
    simata('Ctrl+C', X + 78 * z, Y + 136 * z, MPL, eno(.28, .32, .8, .86), 13); simata('Ctrl+V', X2 + 210 * z1, Y2 + 56 * z1, MPL, eno(.6, .66, .8, .86), 13);
  }
}
/** Βοηθήματα και σχήματα πάνω στο όχημα: φακός, δείκτης, ίσιωμα, πολύγωνο. */
function neaErgaleia(X, Y, s, g) {
  const xx = q => X + q * s, yy = q => Y + q * s, a = eno(.08, .18, .88, .97); if (a <= 0) return;
  if (N === 'fakos') {
    const D = [[2590, -3330], [1370, -505], [3560, -570], [6500, -505]], v = cl((nu - .16) / .7) * 3, i = Math.min(Math.floor(v), 2), u = om(cl((v - i - .25) / .6)), qx = lr(D[i][0], D[i + 1][0], u), qy = lr(D[i][1], D[i + 1][1], u), x = xx(qx), y = yy(qy), RF = Math.min(kin ? 74 : 104, HS * .27), M = 3.2, lx = cl(x + RF * .95, RF + 6, W - RF - 6), ly = cl(y - RF * .95, 58 + RF, 58 + HS - RF);
    c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(lx, ly, RF, 0, 7); c.fillStyle = '#04234A'; c.fill(); c.save(); c.clip(); plagia(lx - qx * s * M, ly - qy * s * M, s * M, g, '#F3F9FF', '#F3F9FF', 1.2); gr([lx - 14, ly, lx + 14, ly, lx, ly - 14, lx, ly + 14], POR, 1.6); c.restore(); c.strokeStyle = POR; c.lineWidth = 2; c.beginPath(); c.arc(lx, ly, RF, 0, 7); c.stroke(); gr([x - 9, y, x + 9, y, x, y - 9, x, y + 9], POR, 1.6); c.restore();
  }
  if (N === 'deiktis') {
    const T = EN ? ['Cross', 'Open cross', 'Arrow', 'Circle'] : ['Σταυρός', 'Με κενό', 'Βελάκι', 'Κύκλος'], q = Math.min(Math.floor(cl((nu - .16) / .7) * 4), 3), v = cl((nu - .16) / .7) * 4 - q, d = 12 + 52 * om(cl(v / .8)), w = Math.min(U - 8, 520), h = 142, x = W / 2 - w / 2, y = YC - h / 2 - (kin ? 0 : 10), b = (w - 20) / 4;
    c.save(); pan(x, y, w, h, a); T.forEach((t, i) => { const on = i === q, cx = x + 10 + (i + .5) * b, cy = y + 56, e = (on ? d : 24) / 2; if (on) { c.fillStyle = '#E3EEFB'; c.beginPath(); c.roundRect(x + 10 + i * b + 3, y + 10, b - 6, h - 20, 5); c.fill(); }
      const k = on ? MPL : INK; if (i === 0) gr([cx - e, cy, cx + e, cy, cx, cy - e, cx, cy + e], k, 1.8); if (i === 1) gr([cx - e, cy, cx - e * .3, cy, cx + e * .3, cy, cx + e, cy, cx, cy - e, cx, cy - e * .3, cx, cy + e * .3, cx, cy + e], k, 1.8);
      if (i === 2) { c.save(); c.translate(cx - e * .5, cy - e); c.scale(e / 10, e / 10); c.beginPath(); [[0, 0], [0, 17], [4.2, 13.2], [7, 19.5], [9.9, 18.2], [7.2, 12.2], [12.6, 12]].forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = k; c.fill(); c.restore(); }
      if (i === 3) { c.strokeStyle = k; c.lineWidth = 1.8; c.beginPath(); c.arc(cx, cy, e, 0, 7); c.stroke(); c.fillStyle = k; c.beginPath(); c.arc(cx, cy, 2, 0, 7); c.fill(); } kei(t, cx, y + h - 34, kin ? 12 : 13.5, k, on ? 700 : 500); if (on) kei(Math.round(d) + ' px', cx, y + h - 17, 12, MPL, 500); }); c.restore();
  }
  const w = kin ? 1.6 : 2, st = (x, y, u) => stavros(x, y, u, X, Y, s);
  if (N === 'isioma') {
    const A = [3240, -2720], e = R(nu, .2, .46), gw = lr(15, 5, R(nu, .28, .46)), is = gw <= 7 && nu > .3, te = nu > .72, qx = lr(3400, 9300, e), dy = Math.tan(gw * Math.PI / 180) * (qx - A[0]), x0 = xx(A[0]), y0 = yy(A[1]), x1 = xx(qx), y1 = y0 - dy * s;
    c.save(); c.globalAlpha *= a; if (is && !te) { c.setLineDash([9, 6]); gr([0, y0, W, y0], PRA, 1.4); c.setLineDash([]); }
    gr([x0, y0, x1, is ? y0 : y1], is && !te ? '#4CD07D' : POR, is && !te ? w + 2.2 : w); c.fillStyle = POR; c.beginPath(); c.arc(x0, y0, 4, 0, 7); c.fill(); c.restore();
    const ly = is ? y0 : y1; st(x1, te ? y0 : y1, a * (1 - R(nu, .76, .84))); simata(is ? L('οριζόντια', 'horizontal') : Math.round(gw) + '°', cl(x1 - 50, 60, W - 70), Math.max(ly - 26, 74), is ? '#4CD07D' : POR, a * (1 - R(nu, .72, .78)), 13, '#06203F');
  }
  if (N === 'polygono') {
    const PL = [6, 3, 8, 12], v = cl((nu - .36) / .5) * 4, i = Math.min(Math.floor(v), 3), n = PL[i], b = R(nu, .16, .32), rp = 620 * b, cx = 6200, cy = -2880, x = xx(cx), y = yy(cy), rr = rp * s;
    c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(0,25,50,.78)'; c.strokeStyle = POR; c.lineWidth = w; c.beginPath(); for (let j = 0; j < n; j++) { const f = -Math.PI / 2 + j * 2 * Math.PI / n; c[j ? 'lineTo' : 'moveTo'](x + rr * Math.cos(f), y + rr * Math.sin(f)); } c.closePath(); c.fill(); c.stroke();
    c.globalAlpha = a * .55; c.setLineDash([4, 5]); c.lineWidth = 1; c.beginPath(); c.arc(x, y, rr, 0, 7); c.stroke(); c.setLineDash([]); gr([x - 6, y, x + 6, y, x, y - 6, x, y + 6], '#fff', 1.4); c.restore();
    st(x, y - rr, a * (1 - R(nu, .33, .38))); simata(L('Γωνίες ', 'Corners ') + n, x + Math.max(620 * s, 40) + (kin ? 48 : 64), y, POR, a * R(nu, .34, .4), 13.5, '#1C1206');
  }
}
function proelegxos() {                          // στοιχεία στο πινακάκι πριν από το PDF, συμβουλευτικά
  const a = eno(.1, .2, .82, .93); if (a <= 0) return; const w = Math.min(U - 8, 440), h = 208, x = W / 2 - w / 2, y = YC - h / 2 + (1 - a) * 30, z = kin ? 13 : 14, k = kin ? 134 : 142, T = kin ? L('Γερανοφόρο όχημα', 'Crane truck') : L('Γερανοφόρο όχημα τριών αξόνων', 'Three-axle crane truck'), q = cl((nu - .3) / .24);
  c.save(); pan(x, y, w, h, a); kei(L('Στοιχεία στο πινακάκι πριν από το PDF', 'Title block details before PDF'), x + 16, y + 28, z + 1, INK, 700, 'left'); kei(L('Ο τίτλος είναι ακόμη ο γενικός.', 'The title is still the default one.'), x + 16, y + 52, z, '#4A5B6E', 500, 'left');
  [[L('Τίτλος σχεδίου', 'Drawing title'), plik(T, q)], [L('Αριθμός πλαισίου', 'Chassis number'), '']].forEach(([o, t], i) => { const fy = y + 68 + i * 42; kei(o, x + 16, fy + 20, z, INK, 500, 'left'); pedio(x + k, fy, w - k - 16, 31, '', i === 0 && q > 0 && q < 1); kei(t, x + k + 9, fy + 20, z, INK, 600, 'left'); });
  const bw = kin ? 138 : 150, bx = x + w - bw - 16, by = y + h - 46; kou(bx, by, bw, 32, L('Συνέχεια σε PDF', 'Continue to PDF'), true, z); deiktis(lr(bx - 40, bx + bw * .6, R(nu, .58, .7)), lr(by - 60, by + 18, R(nu, .58, .7)), R(nu, .56, .6), nu > .72 ? cl((nu - .72) / .08) : 0); c.restore();
}

/* ---- οι στάσεις ---- */
const YL = EN ? ['lines', 'cross-hatch', 'metal', 'concrete', 'earth', 'sand'] : ['απλή διαγράμμιση', 'σταυρωτή διαγράμμιση', 'μέταλλο', 'σκυρόδεμα', 'χώμα', 'άμμος'], TYX = Array.from({ length: 900 }, (_, i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); });
function motivo(m, l, p, w, h) {
  const d = [], X = 'rgba(242,166,90,.65)', dg = (b, k) => { for (let q = l - h; q < l + w; q += b) for (const o of k) d.push(q + o, p + h, q + h + o, p); };
  if (m === 0) dg(9, [0]); if (m === 1) { dg(11, [0]); for (let q = l; q < l + w + h; q += 11) d.push(q, p + h, q - h, p); } if (m === 2) dg(16, [0, 4]);
  if (m === 4) { const b = Math.min(34, Math.max(h / 1.7, 18)), f = b / 34; for (let q = l, i = 0; q < l + w; q += b, i++) for (let y = p + (5 + (i % 2) * 17) * f; y < p + h; y += b) for (let k = 0; k < 4; k++) d.push(q + k * 6 * f, y + 9 * f, q + (k * 6 + 9) * f, y); }
  if (d.length) gr(d, X, 1);
  if (m === 3 || m === 5) { const n = m === 5 ? 420 : 150; c.fillStyle = X; c.strokeStyle = X; c.lineWidth = 1; for (let i = 0; i < n; i++) { const x = l + TYX[i] * w, y = p + TYX[i + 450] * h; if (m === 3 && i % 6 === 0) { const e = 4 + TYX[i + 200] * 4; c.beginPath(); c.moveTo(x, y - e); c.lineTo(x + e, y + e * .7); c.lineTo(x - e, y + e * .5); c.closePath(); c.stroke(); } else c.fillRect(x, y, 1.4, 1.4); } }
}
const ylT = () => cl((nu - .14) / .74) * 6;
function yliko(l, p, w, h) {
  const q = ylT(), i = Math.floor(q) % 6, j = (i + 1) % 6, u = om(cl((q - Math.floor(q) - .62) / .38));
  c.save(); c.beginPath(); c.rect(l + w * u, p, w, h); c.clip(); motivo(i, l, p, w, h); c.restore();
  if (u > 0) { c.save(); c.beginPath(); c.rect(l, p, w * u, h); c.clip(); motivo(j, l, p, w, h); c.restore(); gr([l + w * u, p, l + w * u, p + h], POR, 2); }
}
function pinakasS(x, y, z, a) {   // πίνακας πάνω στο φύλλο, z εικονοστοιχεία ανά mm
  if (a <= 0) return; c.save(); c.globalAlpha *= a; const w = 300 * z, h = 108 * z; c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.fillStyle = '#E6EDF4'; c.fillRect(x, y, w, h / 3); c.strokeStyle = INK; c.lineWidth = Math.max(.7 * z, .8); c.strokeRect(x, y, w, h); gr([x, y + h / 3, x + w, y + h / 3, x, y + 2 * h / 3, x + w, y + 2 * h / 3, x + w * .45, y, x + w * .45, y + h], INK, Math.max(.4 * z, .6));
  [[L('Άξονας', 'Axle'), L('Φορτίο', 'Load')], [L('1ος', '1st'), '7100 kg'], [L('2ος', '2nd'), '11500 kg']].forEach((q, i) => q.forEach((v, j) => kei(v, x + (j ? w * .45 : 0) + 12 * z, y + (i + .66) * h / 3, 17 * z, INK, i ? 500 : 700, 'left'))); c.restore();
}
function prosthetes(t, X, Y, s) {
  const xx = q => X + q * s, yy = q => Y + q * s, mesa = R(nu, .1, .2) * (1 - R(nu, .86, .96));
  if (N === 'kentro') {                          // κέντρο από τρία σημεία
    const G = [-2.5, -.6, 1.15], cx = xx(6500), cy = yy(-505), Q = 505 * s, u = R(nu, .52, .7), k = R(nu, .68, .76); c.save(); c.globalAlpha = mesa;
    if (u > 0) { c.strokeStyle = POR; c.lineWidth = 2.4; c.beginPath(); c.arc(cx, cy, Q, G[0], G[0] + u * 2 * Math.PI); c.stroke(); }
    G.forEach((g, i) => { const a = R(nu, .2 + i * .1, .25 + i * .1), px = cx + Q * Math.cos(g), py = cy + Q * Math.sin(g); if (a <= 0) return; c.globalAlpha = mesa * a; c.fillStyle = '#fff'; c.strokeStyle = POR; c.lineWidth = 2.4; c.beginPath(); c.arc(px, py, 6, 0, 7); c.fill(); c.stroke(); { const nx = px + 23 * Math.cos(g), ny = py + 23 * Math.sin(g); c.fillStyle = '#04182E'; c.beginPath(); c.arc(nx, ny, 10, 0, 7); c.fill(); kei(String(i + 1), nx, ny + 5, 15, POR); } if (k > 0) { c.globalAlpha = mesa * k * .6; c.setLineDash([4, 5]); gr([px, py, cx, cy], POR, 1.2); c.setLineDash([]); } });
    if (k > 0) { c.globalAlpha = mesa * k; gr([cx - 15, cy, cx + 15, cy, cx, cy - 15, cx, cy + 15], '#fff', 2); simata(L('κέντρο', 'centre'), cx - Q - 48, cy + 14, POR, 1, 13, '#1C1206'); } c.restore();
  }
  if (N === 'metrisi') {                         // απόσταση και εμβαδόν στην καρότσα
    const A = [3240, -2110], D = [9300, -2110], E = [9300, -1290], F = [3240, -1290], u = R(nu, .2, .42), v = R(nu, .46, .56), w = R(nu, .58, .72), M = '#7FC0FF'; c.save(); c.globalAlpha = mesa;
    if (w > 0) { c.save(); c.globalAlpha = mesa * w * .28; c.fillStyle = '#1565C0'; c.fillRect(xx(A[0]), yy(A[1]), (D[0] - A[0]) * s, (E[1] - D[1]) * s); c.restore(); }
    c.setLineDash([9, 5]); gr([xx(A[0]), yy(A[1]), xx(lr(A[0], D[0], u)), yy(A[1])], M, 2.4); if (v > 0) gr([xx(D[0]), yy(D[1]), xx(D[0]), yy(lr(D[1], E[1], v))], M, 2.4); if (w > 0) gr([xx(E[0]), yy(E[1]), xx(lr(E[0], F[0], w)), yy(E[1]), xx(F[0]), yy(F[1]), xx(F[0]), yy(lr(F[1], A[1], w))], M, 2.4); c.setLineDash([]);
    for (const [q, e] of [[A, 1], [D, u > .98], [E, v > .98]]) if (e) { c.fillStyle = M; c.beginPath(); c.arc(xx(q[0]), yy(q[1]), 4.5, 0, 7); c.fill(); }
    const xm = xx(6270); if (w < .5) simata(`${Math.round(lr(0, 6060, u))} mm`, xm, yy(-2110) - 20, M, u > .02 ? 1 - w * 2 : 0, 14, '#06203F'); else simata(L('εμβαδόν 4,97 m²', 'area 4.97 m²'), xm, yy(-1700), M, w * 2 - 1, 15, '#06203F'); c.restore();
  }
  if (N === 'ylika') { const q = ylT(), i = Math.round(q - .3) % 6; simata(YL[(i + 6) % 6], xx(5600), yy(-2800) - 20, POR, mesa, 14, '#1C1206'); }
}

/* Κεφάλαια 2, 4, 5, 6: έλξη, κόψιμο, σχεδίαση, μέτρο που ορίζει το σχήμα. Σταυρόνημα όπως σε κάθε σχεδιαστικό. */
const eik = new Image(); eik.onload = () => zita(); let SXB = { x: 0, y: 0, w: 1, h: 1 };
const KOK = '#FF7A6E', ST = [[3240, -2110, 'άκρο'], [6270, -2110, 'μέσο'], [6500, -505, 'κέντρο'], [9260, -1080, 'άκρο']];
const KOM = [[-650, -505, 865, -505], [1370, -1650, 1370, -1010], [1875, -505, 5995, -505], [6500, -1650, 6500, -1010], [7005, -505, 7345, -505], [7850, -1650, 7850, -1010], [8355, -505, 10000, -505]];
const MEN = [[865, -505, 1875, -505], [1370, -1010, 1370, 0], [5995, -505, 7005, -505], [6500, -1010, 6500, 0], [7345, -505, 8355, -505], [7850, -1010, 7850, 0]];
function stavros(x, y, a, X, Y, s) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a * .5; gr([0, y, x - 7, y, x + 7, y, W, y, x, 52, x, y - 7, x, y + 7, x, H * (kin ? .72 : .75)], '#9FC0E0', 1); c.globalAlpha = c.globalAlpha * 2; c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(x - 7, y - 7, 14, 14);
  const d = x > W - 150, tx = `${L('Χ', 'X')} ${Math.round((x - X) / s)}  ${L('Υ', 'Y')} ${Math.round((Y - y) / s)}`; c.font = '500 12px Commissioner, sans-serif'; const w = c.measureText(tx).width; c.fillStyle = 'rgba(0,25,50,.86)'; c.fillRect(d ? x - w - 18 : x + 10, y + 10, w + 8, 18); kei(tx, x + (d ? -14 : 14), y + 23, 12, '#D5E4F3', 500, d ? 'right' : 'left'); c.restore();
}
function ergaleia(t, X, Y, s, g) {
  const xx = q => X + q * s, yy = q => Y + q * s, w = kin ? 1.5 : 1.8;
  if (t > 1.98 && t < 3.02) {          // έλξη
    const a = R(t, 2.02, 2.1) * (1 - R(t, 2.92, 3)), v = cl((t - 2.12) / .68) * 3, i = Math.min(Math.floor(v), 2), u = om(cl((v - i - .3) / .5)), A = ST[i], B_ = ST[i + 1], x = xx(lr(A[0], B_[0], u)), y = yy(lr(A[1], B_[1], u)), n = u < .5 ? A : B_, m = 1 - cl(Math.min(u, 1 - u) / .12);
    stavros(x, y, a, X, Y, s);
    if (m > 0) { c.save(); c.globalAlpha = a * m; c.strokeStyle = POR; c.lineWidth = 2.2; const e = 8, p = xx(n[0]), q = yy(n[1]); c.beginPath(); if (n[2] === 'άκρο') c.rect(p - e, q - e, 2 * e, 2 * e); else if (n[2] === 'μέσο') { c.moveTo(p, q - e - 1); c.lineTo(p + e + 1, q + e - 1); c.lineTo(p - e - 1, q + e - 1); c.closePath(); } else c.arc(p, q, e + 1, 0, 7); c.stroke(); c.restore(); c.save(); c.globalAlpha = a; const dx = p > W - 70 ? -44 : 44; simata(EN ? { άκρο: 'endpoint', μέσο: 'midpoint', κέντρο: 'centre' }[n[2]] : n[2], p + dx, q - 24, POR, m, 13, '#1C1206'); c.restore(); }
  }
  if (t > 4 && t < 5.06) {              // κόψιμο και επέκταση
    const a = R(t, 4.06, 4.16) * (1 - R(t, 4.88, 4.985)), v = cl((t - 4.2) / .42), cx = lr(-900, 10300, v), kym = q => -505 + 520 * -Math.sin((q - 865) / 2565 * Math.PI) * (q < 865 || q > 8355 ? .7 : 1) - 380;
    c.save(); c.globalAlpha = a; gr(MEN.flat().map((q, i) => i % 2 ? yy(q) : xx(q)), POR, w);
    KOM.forEach((k, i) => { const m = (k[0] + k[2]) / 2, d = cx - m, b = d < 0 ? 1 : 1 - cl(d / 650); if (b <= 0) return; c.globalAlpha = a * b; gr([xx(k[0]), yy(k[1]), xx(k[2]), yy(k[3])], d < -500 ? POR : KOK, d < -500 ? w : w + 1); });
    if (v > 0 && v < 1) { c.globalAlpha = a * .9; c.strokeStyle = KOK; c.lineWidth = 1.4; c.setLineDash([4, 4]); c.beginPath(); for (let i = 0; i <= 40; i++) { const q = lr(Math.max(cx - 2600, -900), cx, i / 40), m = KOM.reduce((o, k) => { const h = (k[0] + k[2]) / 2, e = Math.abs(q - h); return e < o[0] ? [e, (k[1] + k[3]) / 2] : o; }, [1e9, 0]); const y = lr(m[1] - 260 * Math.sin(q / 420), m[1], Math.exp(-m[0] / 300)); i ? c.lineTo(xx(q), yy(y)) : c.moveTo(xx(q), yy(y)); } c.stroke(); c.setLineDash([]); }
    const e = R(t, 4.7, 4.86), x0 = lr(6000, 3240, e); c.globalAlpha = a * R(t, 4.6, 4.68); gr([xx(x0), yy(-2110 - 420), xx(7400), yy(-2110 - 420)], POR, w + .4); if (e > 0 && e < 1) { c.setLineDash([3, 5]); gr([xx(3240), yy(-2530), xx(x0), yy(-2530)], POR, 1); c.setLineDash([]); }
    gr([xx(3240), yy(-2900), xx(3240), yy(-2110)], LEF, w); c.fillStyle = POR; c.beginPath(); c.arc(xx(x0), yy(-2530), 4, 0, 7); c.fill(); c.restore();
  }
  if (t > 5.05 && t < 7.1) {            // σχεδίαση και μέτρο που ορίζει το σχήμα
    const a = 1 - R(t, 6.93, 7.05), u = R(t, 5.14, 5.32), mk = R(t, 6.42, 6.68), x0 = 4000, x1 = lr(x0, lr(7200, 7900, mk), u), y1 = lr(-2110, -2800, u), ha = R(t, 5.34, 5.52), ky = R(t, 5.52, 5.68), sh = R(t, 5.7, 5.8);
    c.save(); c.globalAlpha = a;
    if (u > 0) {
      const l = xx(x0), p = yy(y1), ww = xx(x1) - l, h = yy(-2110) - p; c.save(); c.beginPath(); c.rect(l, p, ww, h); c.clip(); c.fillStyle = 'rgba(0,25,50,.75)'; c.fillRect(l, p, ww, h);
      if (N === 'ylika') yliko(l, p, ww, h); else if (ha > 0) { c.beginPath(); c.rect(l, p, ww * ha, h); c.clip(); motivo(0, l, p, ww, h); } c.restore(); c.strokeStyle = POR; c.lineWidth = w + .4; c.strokeRect(l, p, ww, h);
      const bx = xx(8500), by = yy(-2110 - 330), br = 330 * s; if (ky > 0) { c.beginPath(); c.arc(bx, by, br, -Math.PI / 2, -Math.PI / 2 + ky * 2 * Math.PI); c.fillStyle = 'rgba(0,25,50,.75)'; if (ky > .98) c.fill(); c.stroke(); c.globalAlpha = a * ky; c.setLineDash([8, 3, 2, 3]); gr([bx - br * 1.3, by, bx + br * 1.3, by, bx, by - br * 1.3, bx, by + br * 1.3], POR, 1); c.setLineDash([]); c.globalAlpha = a; }
      if (sh > 0) { c.globalAlpha = a * sh * (1 - R(t, 5.86, 5.97)); const ex = bx - br * .7, ey = by - br * .7, tx = bx - 26, ty = by - br - (kin ? 40 : 46); gr([ex, ey, tx, ty, tx, ty, tx + 62, ty], POR, 1.2); c.save(); c.translate(ex, ey); c.rotate(Math.atan2(ty - ey, tx - ex)); c.fillStyle = POR; c.beginPath(); c.moveTo(0, 0); c.lineTo(9, -3); c.lineTo(9, 3); c.fill(); c.restore(); c.fillStyle = '#001932'; c.fillRect(tx + 2, ty - 19, 60, 17); kei('Ø660', tx + 32, ty - 5, 13, POR); c.globalAlpha = a; }
    }
    const st = R(t, 5.06, 5.12) * (1 - R(t, 5.84, 5.92)); if (st > 0) { const b1 = R(t, 5.34, 5.5), b2 = R(t, 5.52, 5.68), an = -Math.PI / 2 + b2 * 2 * Math.PI; stavros(b1 < 1 || b2 <= 0 ? lr(xx(x1), xx(8500), b1) : xx(8500) + 330 * s * Math.cos(an), b1 < 1 || b2 <= 0 ? lr(yy(y1), yy(-2110 - 660), b1) : yy(-2440) + 330 * s * Math.sin(an), st, X, Y, s); }
    const mt = R(t, 6.08, 6.24);
    if (mt > 0) {
      const l = xx(x0), q = xx(x1), y = yy(-2800) - 15; diast(l, q, yy(-2800), y, '', POR, mt); const gp = R(t, 6.28, 6.32) * (1 - R(t, 6.68, 6.74)), m = Math.round(lr(3200, 3900, mk) / 10) / 100, tx = gp > .5 && mk < .02 && t > 6.36 ? ar('3.90') : ar(m.toFixed(2)) + ' m', zt = kin ? 13 : 15;
      c.save(); c.globalAlpha = a * mt; const xm = (l + q) / 2; c.fillStyle = gp > .5 ? '#fff' : '#001932'; c.fillRect(xm - 34, y - zt / 2 - 5, 68, zt + 10); if (gp > .5) { c.strokeStyle = POR; c.lineWidth = 2; c.strokeRect(xm - 34, y - zt / 2 - 5, 68, zt + 10); } kei(tx, xm, y + zt * .36, zt, gp > .5 ? INK : POR, 700); c.restore();
    }
    c.restore();
  }
}

function zografise(t) {
  const tm = t - 1, ta = t - 4; const fos = R(ta, 8.05, 8.6), K = kameraN(t), s = K.s, X = W / 2 - K.cx * s, Y = YC - K.cy * s;
  lam(); c.fillStyle = mix(NAVY, FOS, fos); c.fillRect(0, 0, W, H);
  /* πλέγμα που ακολουθεί την κάμερα και το έδαφος */
  const pg = (1 - R(ta, 5.9, 6.3)) * .5;
  if (pg > 0) {
    const b = 500 * s, l = []; c.save(); c.globalAlpha = pg; for (let x = ((X % b) + b) % b; x < W; x += b) l.push(x, 0, x, H); for (let y = ((Y % b) + b) % b; y < H; y += b) l.push(0, y, W, y);
    gr(l, '#0C2C50', 1); c.globalAlpha = pg * (1 - R(t, .66, .96) * (1 - R(t, 1.12, 1.25))); gr([0, Y, W, Y], '#5E83AB', 1); c.restore();
  }
  /* 0–5: πλάγια όψη */
  const fevgei = R(ta, 5.92, 6.35);
  if (fevgei < 1) {
    c.save(); c.globalAlpha = 1 - fevgei; c.translate(-fevgei * W * .35, 0);
    const an = R(tm, 2.12, 2.45) * (1 - R(tm, 2.68, 3)), g = -4 - 26 * an, pi = R(tm, 2.02, 2.14) * (1 - R(tm, 2.9, 3.05));
    const eik = R(t, .66, .96), sar = R(t, 1.2, 1.78), xs = lr(-20, W + 20, sar), xb = pi > 0 ? mix([220, 235, 250], [242, 166, 90], pi) : LEF, asth = 1 - .55 * R(ta, 5.05, 5.3);
    const pax = kin ? .85 : 1.05;
    if (eik < 1 || sar > 0) {
      c.save(); if (sar > 0 && sar < 1) { c.beginPath(); c.rect(0, 0, xs, H); c.clip(); } else if (eik < 1) c.globalAlpha *= 1 - eik;
      c.globalAlpha *= asth; plagiaK(X, Y, s, g, LEF, xb, pax); c.restore();
    }
    if (sar > 0 && sar < 1) { gr([xs, 60, xs, H * .66], POR, 2); simata('DWG', cl(xs - 44, 40, W - 40), 84, POR, 1, 13, '#1C1206'); }
    const ff = ['eikones', 'pinelo', 'klimaka', 'synthesi'].indexOf(N); if (ff >= 0) fotografies(ff + nu, 0); else if (FYL.includes(N)) stoFyllo(FYL.indexOf(N) + nu, 0); else if (NEES.includes(N)) nees(); else if (t >= 1 && t < 1.2) stoFyllo(8, R(t, 1, 1.18));
    if (an > .02) {   // από πού έφυγε ο βραχίονας
      c.save(); c.globalAlpha *= an * .4; c.setLineDash([3, 5]); c.translate(X, Y); c.scale(s, s); c.translate(...PEIR); c.rotate(-4 * Math.PI / 180); c.setLineDash([3 / s, 5 / s]); grammes(B.slice(0, 2), s, LEF, .7); c.restore();
    }
    ergaleia(t, X, Y, s, g); prosthetes(t, X, Y, s); if (N) neaErgaleia(X, Y, s, g);
    /* μεγέθυνση */
    const fa = R(ta, 5.12, 5.5);
    if (fa > 0) {
      const xk = X + AX[0] * s, yk = Y - 505 * s, rk = 640 * s, RF = Math.min(kin ? W * .33 : 190, HS * .4), xf = kin ? W * .6 : W / 2 + U * .5 - RF, yf = kin ? 74 + RF : YC - 10, R2 = lr(rk, RF, fa), xn = lr(xk, xf, fa), yn = lr(yk, yf, fa), m = s * R2 / rk;
      c.strokeStyle = POR; c.lineWidth = 1.5; c.beginPath(); c.arc(xk, yk, rk, 0, 7); c.stroke();
      const d = Math.hypot(xn - xk, yn - yk); if (d > R2 + rk) gr([xk + (xn - xk) / d * rk, yk + (yn - yk) / d * rk, xn - (xn - xk) / d * R2, yn - (yn - yk) / d * R2], POR, 1.2);
      c.save(); c.beginPath(); c.arc(xn, yn, R2, 0, 7); c.fillStyle = '#04234A'; c.fill(); c.save(); c.clip(); plagia(xn - AX[0] * m, yn + 505 * m, m, g, '#F3F9FF', '#F3F9FF', 1.1); c.restore(); c.lineWidth = 2; c.stroke(); c.restore();
    }
    c.restore();
  }
  /* 6: οπίσθια όψη, η μισή ανοίγει σαν σελίδα */
  const er = R(ta, 6.05, 6.4), pa = R(ta, 7, 7.22);
  if (er > 0 && pa < 1) {
    const so = Math.min(U / 4900, HS / 3900), m = lr(-1, 1, R(ta, 6.45, 6.82)), ky = YC + 1700 * so;
    c.save(); c.globalAlpha = er * (1 - pa); c.translate(W / 2 + (1 - er) * W * .3, ky - pa * H * .12); const zz = lr(1, .7, pa); c.scale(so * zz, so * zz);
    const mis = () => { c.save(); c.beginPath(); c.rect(-2600, -4000, 2602, 4200); c.clip(); }; const sz = so * zz;
    mis(); grammes(O, sz, LEF, kin ? .85 : 1.1); c.restore();
    if (m > -1) { c.save(); c.scale(-m || .001, 1); mis(); grammes(O, sz, mix([242, 166, 90], [220, 235, 250], R(ta, 6.82, 6.95)), kin ? .85 : 1.1); c.restore(); c.restore(); }
    c.globalAlpha *= 1 - R(ta, 6.85, 6.97); c.setLineDash([260, 70, 40, 70]); gr([0, -3900, 0, 260], POR, 1.4 / sz); c.restore();
  }
  /* χαρτί, φύλλα, το πρόγραμμα, δοκιμή */
  if (pa > 0) {
    const f = stasi(xt), x = xarti(f), z = Math.min((U + (kin ? 8 : 0)) / 1189, HS / lr(841, 1189, orth)), te = R(t, 12.08, 12.55), ap = R(t, 12.95, 13.4), dk = R(t, 13.9, 14.25);
    const zz = z * lr(1, kin ? .8 : .78, te), dy = (1 - pa) * H * .5;
    /* το παράθυρο του προγράμματος: το φύλλο κάθεται ακριβώς πάνω στο φύλλο του στιγμιοτύπου */
    const pw = Math.min(U + (kin ? 12 : 0), HS * 2250 / 1320), q = pw / 2250, px = W / 2 - pw / 2, py = YC - 660 * q;
    const af = (1 - ap) * te;
    if (af > 0) for (const [i, a, dx] of [[2, .1, .2], [1, .03, .1]]) { c.save(); c.translate(W / 2 + dx * U * te * .55, YC + te * 6 * i); c.rotate(a * te); fyllo(-x.w * zz / 2, -x.h * zz / 2, zz, x.w, x.h, x.k, x.y, 'O', af); c.restore(); }
    if (t > 11 && !eik.src) eik.src = kin && devicePixelRatio < 3 ? BA + 'img/app4-1100.webp' : BA + 'img/app4.webp';
    const im = R(t, 13.12, 13.42) * (1 - dk);
    if (im > 0 && eik.complete && eik.naturalWidth) { c.save(); c.globalAlpha = im; c.shadowColor = 'rgba(2,27,58,.28)'; c.shadowBlur = 40 * r; c.shadowOffsetY = 14 * r; c.fillStyle = '#fff'; c.fillRect(px, py, pw, 1320 * q); c.shadowColor = 'transparent'; c.imageSmoothingQuality = 'high'; c.drawImage(eik, px, py, pw, 1320 * q); c.restore(); }
    const fa = pa * (1 - R(t, 13.44, 13.56));
    if (fa > 0) {
      const m = (u, v) => lr(u, v, ap), e = (u, v) => u * Math.pow(v / u, ap), w = e(x.w, 420), h = e(x.h, 297), zf = zz * Math.pow(771 * q / 420 / zz, ap); c.save(); c.globalAlpha = fa;
      c.translate(m(W / 2 - te * U * .06, px + (699 + 385.5) * q), m(YC + dy, py + (402 + 272.5) * q)); c.rotate(te * -.05 * (1 - ap)); fyllo(-w * zf / 2, -h * zf / 2, zf, w, h, e(x.k, 40), e(x.y, 219.8), 'P');
      const pn = N === 'pinakas' ? R(nu, .12, .62) : t >= 12 ? 1 : 0; if (pn > 0) { const zt = zf * w / 1189 * (orth > .5 ? 1.35 : 1), l = (1 - pn); pinakasS(-w * zf / 2 + 45 * zf * w / 1189 + l * U * .3, -h * zf / 2 + 35 * zf * w / 1189 + l * HS * .62, zt * (1 + l * .25), Math.min(pn * 5, 1) * (1 - cl(ap * 3))); }
      ['PDF', 'DXF', 'DWG'].forEach((q, i) => simata(q, w * zf / 2 - 24 - (2 - i) * 60, -h * zf / 2 + 4, i ? '#1565C0' : '#C8590F', R(t, 12.36 + i * .09, 12.5 + i * .09) * (1 - R(t, 12.95, 13.1)), 15)); c.restore();
    }
    if (N === 'proelegxos') proelegxos();
    /* από το φύλλο του στιγμιοτύπου στο σχέδιο που πιάνεται */
    const sv = R(t, 14.25, 14.32);
    if (dk > 0 && sv < 1) {
      const s1 = 771 * q / 420 / 40, x1 = px + 699 * q + (215 - (L0 + L1) / 80) * 771 * q / 420, y1 = py + 402 * q + 219.8 * 771 * q / 420, b = SXB, s2 = Math.min(b.w / 10600, b.h / 8900), x2 = b.x + b.w / 2 - 4800 * s2, y2 = b.y + b.h / 2 + 3050 * s2;
      const ss = s1 * Math.pow(s2 / s1, dk), u = (ss - s1) / (s2 - s1 || 1); c.save(); c.globalAlpha = Math.min(dk * 3, 1) * (1 - sv); plagia(lr(x1, x2, u), lr(y1, y2, u), ss, -30, INK, INK, .85); c.restore();
    }
  }
}

/* Κείμενα: ίδια θέση, το ένα φεύγει προς τα πάνω καθώς έρχεται το άλλο. */
const kat = ART.map(() => -1); let xprin = -1, dok = false;
function keimena(t, T) {
  ART.forEach((a, i) => {
    const mp = i ? cl((t - i - .04) / .14) : 1, vg = i === ART.length - 1 ? 0 : cl((t - i - .84) / .14), o = Math.round(om(mp) * (1 - om(vg)) * 1000) / 1000;
    const y = Math.round((26 * (1 - om(mp)) - 26 * om(vg)) * 10) / 10, k = o * 1e4 + y; if (k === kat[i]) return; kat[i] = k;
    a.style.opacity = o; a.style.visibility = o > .01 ? 'visible' : 'hidden'; a.style.transform = `translate3d(0,${y}px,0)`;
  });
  const do_ = T > 14.27; if (do_ !== dok) { dok = do_; film.classList.toggle('dok', do_); if (do_) dispatchEvent(new Event('dokimi')); }
  root.classList.toggle('fos', T > 12.32); root.classList.toggle('proti', t < .8); root.classList.toggle('arxi', cur < .004);
  const i = Math.round(stasi(xt)), kl = (orthS ? KAT : ORI)[i][0], id = i * 10 + orthS;
  if (id !== xprin) { xprin = id; $('x-m').textContent = L('Α', 'A') + (4 - i); $('x-k').textContent = '1:' + kl; [...$('x-b').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); }
}

/* SCRUB_OK: δεμένη στην κύλιση και στο κινητό, ζητήθηκε ρητά (22/12/2026). */
/* Κύλιση → t με ορμή: ελατήριο κρίσιμης απόσβεσης (συνεχής ταχύτητα, ξεκινά μαλακά και γλιστρά ως τη θέση, χωρίς υπέρβαση).
   Η φυσική κύλιση της σελίδας δεν πειράζεται. Καμία εργασία όταν τίποτα δεν αλλάζει. */
let top0 = 0, ypsos = 1, cur = -1, tax = 0, stox = 0, prin = 0, rid = 0;
const ORIA = MIKH.reduce((a, m) => [...a, a[a.length - 1] + m], [0]);
const seT = p => { const q = p * SYN; let i = 0; while (i < MIKH.length - 1 && q >= ORIA[i + 1]) i++; return i + cl((q - ORIA[i]) / MIKH[i]); };
const apoT = t => { const i = Math.min(Math.floor(t), MIKH.length - 1); return (ORIA[i] + (t - i) * MIKH[i]) / SYN; };
function deixe() { if (!W || !H) return; const q = seT(cur), i = Math.min(Math.floor(q), SEIRA.length - 1), S = SEIRA[i], st = typeof S[0] === 'string'; N = st ? S[0] : ''; nu = q - i; const t = st ? S[2] : S[0] + Math.min(nu, S[0] === 14 ? 1 : .99999); xt = xartiT(t - 11); zografise(t); keimena(q, t); $('pro').style.transform = `scaleX(${cur})`; }
function kare(n) {
  rid = 0; const dt = prin ? Math.min((n - prin) / 1000, .05) : 1 / 60, w = kin ? 8 : 5.5, d = cur - stox, q = (tax + w * d) * dt, e = Math.exp(-w * dt);
  if (hrema || (Math.abs(d) < .00004 && Math.abs(tax) < .0002)) { cur = stox; tax = 0; } else { cur = cl(stox + (d + q) * e); tax = (tax - w * q) * e; }
  deixe(); if (cur !== stox) { prin = n; rid = requestAnimationFrame(kare); } else prin = 0;
}
const zita = () => { if (!rid) rid = requestAnimationFrame(kare); };
function kylisi() { const p = cl((scrollY - top0) / ypsos); root.classList.toggle('kato', scrollY > top0 + ypsos + H * .3); if (p === stox && cur >= 0) return; stox = p; if (cur < 0) cur = p; zita(); }
function metra() { const b = film.getBoundingClientRect(); top0 = b.top + scrollY; megethos(); ypsos = Math.max(film.offsetHeight - H, 1); const l = ART[ART.length - 1], b0 = 54, b1 = l.offsetTop - 8, bw = Math.min(W - 16, 1080); SXB = { x: (W - bw) / 2, y: b0, w: bw, h: Math.max(b1 - b0, 120) }; Object.assign($('sx').style, { left: SXB.x + 'px', top: b0 + 'px', width: bw + 'px', height: SXB.h + 'px' }); stox = -1; kylisi(); zita(); }
/* Ακίνητος επισκέπτης για 1,8 s: εμφανίζεται το βέλος. Με την πρώτη κύλιση σβήνει. */
let akt = 0; const akin = () => { root.classList.remove('akin'); clearTimeout(akt); akt = setTimeout(() => root.classList.add('akin'), 1800); };
$('kyl').onclick = () => { const i = Math.min(Math.floor(seT(stox)) + 1, MIKH.length - 1); scrollTo({ top: top0 + (i === MIKH.length - 1 ? 1 : apoT(i + .7)) * ypsos, behavior: hrema ? 'auto' : 'smooth' }); };
addEventListener('scroll', akin, { passive: true }); akin();
addEventListener('scroll', kylisi, { passive: true }); new ResizeObserver(metra).observe(cv.parentNode);
document.fonts.load('600 13px Commissioner', 'Α1a').then(zita, () => {});
document.fonts.load('13px Sima', L('ΟΨΙΣ', 'OPSIS')).then(zita, () => {});

for (let i = 0; i < 5; i++) { const b = document.createElement('button'); b.textContent = L('Α', 'A') + (4 - i); b.onclick = () => scrollTo({ top: top0 + apoT(XK + .2 + .72 * i / 4) * ypsos, behavior: hrema ? 'auto' : 'smooth' }); $('x-b').append(b); }
for (const i of ['t-dok', 't-skip']) $(i).onclick = e => { e.preventDefault(); if (cur < .93) { cur = .93; tax = 0; } scrollTo({ top: top0 + ypsos, behavior: 'auto' }); };
$('x-o').onclick = () => {
  orthS = 1 - orthS; $('x-o').setAttribute('aria-pressed', !!orthS); const a = orth, t0 = performance.now(); cancelAnimationFrame(orid);
  (function k(n) { const u = hrema ? 1 : cl((n - t0) / 600); orth = lr(a, orthS, om(u)); deixe(); if (u < 1) orid = requestAnimationFrame(k); })(t0);
};
/* Αλλαγή γλώσσας στο ίδιο σημείο της σκηνής. */
$('t-gl').onclick = () => { try { sessionStorage.setItem('opsis-p', stox); } catch (e) { /* ιδιωτική περιήγηση */ } };
metra();
try { const p = sessionStorage.getItem('opsis-p'); if (p !== null) { sessionStorage.removeItem('opsis-p'); scrollTo(0, top0 + p * ypsos); cur = -1; kylisi(); } } catch (e) { /* ιδιωτική περιήγηση */ }
}
