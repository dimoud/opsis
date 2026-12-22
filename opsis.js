'use strict';
{
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const hrema = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PEIROS = [2590, -3330], GON = -30, AX = [1370, 6500, 7850], PISO = 9265, EMPROS = 8;
if (!hrema) document.documentElement.classList.add('anim');

/** Καλεί fn μία φορά, όταν το στοιχείο φανεί κατά το ποσοστό p. */
const otan = (e, p, fn) => { const o = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: p }); o.observe(e); };
const omala = t => t * t * (3 - 2 * t);
/** Κίνηση με χρόνο: f(0…1). Επιστρέφει υπόσχεση· stop() τη διακόπτει. */
function kinisi(ms, f, s) {
  return new Promise(ok => {
    const t0 = performance.now();
    const k = t => { if (s && s.stop) return ok(); const u = Math.min((t - t0) / ms, 1); f(omala(u)); u < 1 ? requestAnimationFrame(k) : ok(); };
    requestAnimationFrame(k);
  });
}

/** Διάσταση με βέλη. a, b: σημεία που μετριούνται· th: στάθμη της γραμμής· H οριζόντια, V κατακόρυφη. */
function diastasi(g, a, b, th, H, txt, x, k = 1, paxos = 14) {
  g.textContent = '';
  const p = H ? [[a[0], th], [b[0], th]] : [[th, a[1]], [th, b[1]]];
  if ((H ? p[1][0] < p[0][0] : p[1][1] < p[0][1])) p.reverse();
  const L = 170 * k, W = 34 * k, s = (d) => el('path', { d, stroke: x, 'stroke-width': paxos, fill: 'none', 'vector-effect': 'none' }, g);
  for (const q of [a, b]) s(H ? `M${q[0]} ${q[1]}V${th + Math.sign(th - q[1]) * 60 * k}` : `M${q[0]} ${q[1]}H${th + Math.sign(th - q[0]) * 60 * k}`);
  s(`M${p[0]}L${p[1]}`);
  p.forEach((q, i) => { const u = i ? -1 : 1; el('path', { d: H ? `M${q}l${u * L} ${-W}v${2 * W}z` : `M${q}l${-W} ${u * L}h${2 * W}z`, fill: x }, g); });
  const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
  const t = el('text', { x: m[0], y: m[1], 'text-anchor': 'middle', fill: x, 'font-size': 270 * k, 'font-weight': 600, dy: -60 * k }, g);
  if (!H) t.setAttribute('transform', `rotate(-90 ${m})`);
  t.textContent = txt;
  return t;
}
const olo = l => l.map(q => q[0]).join('');
/** Ολόκληρη η πλάγια όψη ως δύο διαδρομές, για τα σχέδια που δεν επεξεργάζονται. */
function plagia(g, p, bouma = true) {
  el('path', { d: olo(PLAGIA), 'stroke-width': p }, g);
  if (bouma) el('path', { d: olo(BOUMA), 'stroke-width': p, transform: `translate(${PEIROS}) rotate(${GON})` }, g);
}

/* ======================================================= δοκιμή γραμμών */
{
  const sv = $('sx'), kan = el('g', {}, sv), gg = el('g', { class: 'gr' }, sv), gd = el('g', {}, sv), pl = el('g', {}, sv), min = $('min');
  const VB = [-500, -7900, 10600, 9700];
  // το πλέγμα ξεπερνά το σχέδιο, ώστε να γεμίζει και σε φαρδιά οθόνη
  for (const [H, a, z] of [[0, -9250, 18750], [1, -7900, 1850]]) for (let q = a, i = 0; q <= z; q += 250, i++)
    el('path', { d: H ? `M-9250 ${q}H18750` : `M${q} -7900V1800`, stroke: i % 5 ? '#DCE7F3' : '#B4CBE4', 'stroke-width': 8 }, kan);

  /** Διαδρομή → σημεία (καμπύλες με 6 τμήματα), άκρα και, αν είναι κύκλος, κέντρο. */
  const c0 = Math.cos(GON * Math.PI / 180), s0 = Math.sin(GON * Math.PI / 180);
  function analyse(d, T) {
    const r = [], akra = []; let q = [];
    for (const m of d.matchAll(/([MLC])([^MLC]*)/g)) {
      const n = m[2].match(/-?\d+/g).map(Number), v = [];
      for (let i = 0; i < n.length; i += 2) v.push(T ? [PEIROS[0] + n[i] * c0 - n[i + 1] * s0, PEIROS[1] + n[i] * s0 + n[i + 1] * c0] : [n[i], n[i + 1]]);
      if (m[1] === 'M') { q = [v[0]]; r.push(q); akra.push(v[0]); }
      else if (m[1] === 'L') { q.push(v[0]); akra.push(v[0]); }
      else { const a = q[q.length - 1]; for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; q.push([0, 1].map(j => u ** 3 * a[j] + 3 * u * u * t * v[0][j] + 3 * u * t * t * v[1][j] + t ** 3 * v[2][j])); } akra.push(v[2]); }
    }
    const xs = r.flat().map(p => p[0]), ys = r.flat().map(p => p[1]), bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const kyk = r.length === 1 && (d.match(/C/g) || []).length === 4 && !/L/.test(d) && Math.abs(bb[2] - bb[0] - bb[3] + bb[1]) < 4;
    return { r, bb, sim: kyk ? [[(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2]] : akra };
  }
  const G = [];
  const nea = (q, T) => {
    const e = el('path', { d: q[0], 'stroke-width': 7 + q[1] * 9 }, gg), a = analyse(q[0], T);
    G.push({ e, ...a, b: T, w: 7 + q[1] * 9, dx: 0, dy: 0, on: true });
  };
  PLAGIA.forEach(q => nea(q, false)); BOUMA.forEach(q => nea(q, true));
  const N = G.length;
  let ep = new Set(), ist = [], dia = [], erg = 'epi', syr = null, proto = null, sen = null;

  const zog = () => G.forEach((g, i) => {
    g.e.style.display = g.on ? '' : 'none';
    g.e.setAttribute('class', ep.has(i) ? 'ep' : '');
    g.e.setAttribute('stroke-width', ep.has(i) ? g.w + 16 : g.w);
    g.e.setAttribute('transform', `translate(${g.dx} ${g.dy})` + (g.b ? ` translate(${PEIROS}) rotate(${GON})` : ''));
  });
  const zogD = () => {
    gd.textContent = ''; let h = 0, v = 0;
    for (const d of dia) {
      const H = Math.abs(d.b[0] - d.a[0]) >= Math.abs(d.b[1] - d.a[1]), t = Math.abs(H ? d.b[0] - d.a[0] : d.b[1] - d.a[1]);
      diastasi(el('g', {}, gd), d.a, d.b, H ? 430 + 430 * h++ : 9700 - 420 * v++, H, String(Math.round(t)), '#B24C0A');
    }
  };
  const kratise = () => { ist.push(JSON.stringify([G.map(g => [g.dx, g.dy, g.on]), dia])); if (ist.length > 60) ist.shift(); };
  const vale = s => { const [l, d] = JSON.parse(s); l.forEach((q, i) => { [G[i].dx, G[i].dy, G[i].on] = q; }); dia = d; ep.clear(); proto = null; pl.textContent = ''; zog(); zogD(); };
  const ARXI = JSON.stringify([G.map(() => [0, 0, true]), []]);
  const pes = s => { min.textContent = s; };
  const mm = ev => { const m = sv.getScreenCTM().inverse(); return [ev.clientX * m.a + m.e, ev.clientY * m.d + m.f]; };
  const px = () => VB[2] / sv.clientWidth * Math.max(1, VB[3] / VB[2] * sv.clientWidth / sv.clientHeight);

  function konta(p, r) {
    let k = -1, m = r;
    G.forEach((g, i) => {
      if (!g.on) return; const x = p[0] - g.dx, y = p[1] - g.dy;
      if (x < g.bb[0] - r || x > g.bb[2] + r || y < g.bb[1] - r || y > g.bb[3] + r) return;
      for (const s of g.r) for (let j = 1; j < s.length; j++) {
        const [ax, ay] = s[j - 1], dx = s[j][0] - ax, dy = s[j][1] - ay, L = dx * dx + dy * dy, t = L ? Math.min(Math.max(((x - ax) * dx + (y - ay) * dy) / L, 0), 1) : 0;
        const d = Math.hypot(ax + t * dx - x, ay + t * dy - y); if (d < m) { m = d; k = i; }
      }
    });
    return k;
  }
  function elxi(p, r) {
    let k = null, m = r;
    for (const g of G) if (g.on) for (const s of g.sim) { const d = Math.hypot(s[0] + g.dx - p[0], s[1] + g.dy - p[1]); if (d < m) { m = d; k = [s[0] + g.dx, s[1] + g.dy]; } }
    return k;
  }
  const omada = i => G[i].b ? new Set(G.flatMap((g, j) => g.b && g.on ? [j] : [])) : new Set([i]);
  const leei = () => ep.size ? `${ep.size} ${ep.size === 1 ? 'γραμμή επιλεγμένη' : 'γραμμές επιλεγμένες'}. Σύρετε για μετακίνηση, Delete ή «Διαγραφή» για σβήσιμο.` : 'Κλικ σε γραμμή ή σύρσιμο σε κενό για πλαίσιο.';
  const simadi = q => { pl.textContent = ''; const r = 7 * px(); if (q) el('path', { d: `M${q[0] - r} ${q[1] - r}h${2 * r}v${2 * r}h${-2 * r}z`, fill: 'none', stroke: '#1565C0', 'stroke-width': 2.5 * px() }, pl); if (proto) el('circle', { cx: proto[0], cy: proto[1], r: 5 * px(), fill: '#B24C0A' }, pl); };
  const diakopi = () => { if (sen) { sen.stop = true; sen = null; pl.textContent = ''; } };

  sv.addEventListener('pointerdown', ev => {
    if (ev.button) return; diakopi(); const p = mm(ev), r = (ev.pointerType === 'touch' ? 16 : 9) * px();
    if (erg === 'dia') {
      const q = elxi(p, 2 * r);
      if (!q) return pes('Δεν υπάρχει άκρο ή κέντρο εδώ. Η διάσταση πατά πάντα στο σχέδιο.');
      if (!proto) { proto = q; simadi(q); return pes('Δεύτερο σημείο.'); }
      const a = proto; proto = null; pl.textContent = '';
      if (Math.hypot(a[0] - q[0], a[1] - q[1]) < 5) return pes('Ίδιο σημείο. Ξεκινήστε πάλι.');
      kratise(); dia.push({ a, b: q }); if (dia.length > 3) dia.shift(); zogD();
      const H = Math.abs(q[0] - a[0]) >= Math.abs(q[1] - a[1]);
      return pes(`${Math.round(Math.abs(H ? q[0] - a[0] : q[1] - a[1]))} mm, ακριβώς από τις συντεταγμένες του σχεδίου.`);
    }
    const i = konta(p, r);
    if (i >= 0) {
      if (ev.shiftKey) { for (const j of omada(i)) ep.has(j) ? ep.delete(j) : ep.add(j); } else if (!ep.has(i)) ep = omada(i);
      syr = { p, ti: 'kin', arx: [...ep].map(j => [j, G[j].dx, G[j].dy]), ok: false };
    } else { if (!ev.shiftKey) ep.clear(); syr = { p, ti: 'pla' }; }
    sv.setPointerCapture(ev.pointerId); zog(); pes(leei());
  });
  sv.addEventListener('pointermove', ev => {
    const p = mm(ev);
    if (erg === 'dia') return simadi(elxi(p, 18 * px()));
    if (!syr) { sv.style.cursor = konta(p, 9 * px()) >= 0 ? 'move' : 'crosshair'; return; }
    const dx = p[0] - syr.p[0], dy = p[1] - syr.p[1];
    if (syr.ti === 'kin') {
      if (!syr.ok && Math.hypot(dx, dy) < 5 * px()) return;
      if (!syr.ok) { kratise(); syr.ok = true; }
      for (const [j, x, y] of syr.arx) { G[j].dx = Math.round(x + dx); G[j].dy = Math.round(y + dy); }
      zog(); pes(`Χωριστό κομμάτι, ΔΧ ${Math.round(dx)} ΔΥ ${Math.round(-dy)} mm.`);
    } else { pl.textContent = ''; syr.q = p; el('rect', { x: Math.min(p[0], syr.p[0]), y: Math.min(p[1], syr.p[1]), width: Math.abs(dx), height: Math.abs(dy), fill: '#1565C022', stroke: '#1565C0', 'stroke-width': 1.5 * px() }, pl); }
  });
  const telos = () => {
    if (syr && syr.ti === 'pla' && syr.q) {
      const [a, b] = [syr.p, syr.q], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
      G.forEach((g, i) => { if (g.on && g.bb[0] + g.dx >= x0 && g.bb[2] + g.dx <= x1 && g.bb[1] + g.dy >= y0 && g.bb[3] + g.dy <= y1) ep.add(i); });
      pl.textContent = ''; zog(); pes(ep.size ? leei() : 'Καμία γραμμή ολόκληρη μέσα στο πλαίσιο.');
    }
    syr = null;
  };
  sv.addEventListener('pointerup', telos);
  sv.addEventListener('pointercancel', () => { syr = null; pl.textContent = ''; });

  const sbise = () => { diakopi(); if (!ep.size) return pes('Επιλέξτε πρώτα μια γραμμή.'); kratise(); const n = ep.size; for (const i of ep) G[i].on = false; ep.clear(); zog(); pes(`${n === 1 ? 'Σβήστηκε 1 γραμμή' : `Σβήστηκαν ${n} γραμμές`}. Η «Αναίρεση» τις φέρνει πίσω.`); };
  const anairesi = () => { diakopi(); if (!ist.length) return pes('Δεν υπάρχει κάτι να αναιρεθεί.'); vale(ist.pop()); pes('Αναίρεση.'); };
  const orise = n => { diakopi(); erg = n; proto = null; ep.clear(); pl.textContent = ''; zog(); $('t-epi').setAttribute('aria-pressed', n === 'epi'); $('t-dia').setAttribute('aria-pressed', n === 'dia'); sv.style.cursor = 'crosshair'; pes(n === 'dia' ? 'Πρώτο σημείο: άκρο γραμμής ή κέντρο τροχού.' : leei()); };
  $('t-epi').onclick = () => orise('epi'); $('t-dia').onclick = () => orise('dia'); $('t-del').onclick = sbise; $('t-undo').onclick = anairesi;
  $('t-kan').onclick = e => { const k = kan.style.display === 'none'; kan.style.display = k ? '' : 'none'; e.currentTarget.setAttribute('aria-pressed', k); };
  $('t-arxi').onclick = () => { diakopi(); kratise(); vale(ARXI); pes('Το σχέδιο όπως ήταν.'); };
  sv.addEventListener('keydown', ev => {
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); sbise(); }
    else if (ev.key === 'Escape') { proto = null; pl.textContent = ''; ep.clear(); zog(); pes(leei()); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.code === 'KeyZ') { ev.preventDefault(); anairesi(); }
  });
  zog();

  /* Μία επίδειξη όταν φανεί: επιλογή μπούμας, απόσπαση, επιστροφή, διάσταση μεταξονίου. Σταματά με το πρώτο άγγιγμα. */
  otan(sv, .45, async () => {
    if (hrema || ist.length || ep.size || erg !== 'epi') return;
    const s = sen = {}, per = ms => kinisi(ms, () => {}, s);
    const cur = el('path', { d: 'M0 0V420L105 330L175 490L250 455L180 300H310z', fill: '#10243C', stroke: '#fff', 'stroke-width': 26 }, pl);
    const pou = (x, y) => cur.setAttribute('transform', `translate(${x} ${y})`), kin = (a, b, ms, f) => kinisi(ms, t => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; pou(x, y); if (f) f(x - a[0], y - a[1]); }, s);
    const A = [5700, -5130], B = [6600, -5700]; pou(8600, -1500);
    await kin([8600, -1500], A, 900); if (s.stop) return;
    ep = omada(PLAGIA.length); zog(); pes(`${ep.size} γραμμές επιλεγμένες: η μπούμα.`); await per(500); if (s.stop) return;
    const met = (dx, dy) => { for (const j of ep) { G[j].dx = dx; G[j].dy = dy; } zog(); };
    await kin(A, B, 900, met); if (s.stop) return; pes('Χωριστό κομμάτι, στην ίδια κλίμακα.'); await per(700); if (s.stop) return;
    await kinisi(700, t => { pou(B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t); met(900 * (1 - t), -570 * (1 - t)); }, s); if (s.stop) return;
    met(0, 0); ep.clear(); zog();
    await kin(A, [AX[0], -505], 900); if (s.stop) return; await kin([AX[0], -505], [AX[1], -505], 900); if (s.stop) return;
    dia = [{ a: [AX[0], -505], b: [AX[1], -505] }]; zogD(); sen = null; pl.textContent = ''; pes('5130 mm, από κέντρο σε κέντρο. Σειρά σας.');
  });
}

/* ======================================================= έλεγχος τιμών */
{
  const sv = $('tx'), g = el('g', { class: 'gr', style: 'stroke:#CFE2F5' }, sv), d = el('g', {}, sv), e = el('g', {}, sv), met = $('met'), klim = $('klim'), kat = $('kat'), SX = AX[1] - AX[0];
  plagia(g, 15, false); el('path', { d: 'M-200 0H9700', stroke: '#CFE2F5', 'stroke-width': 12 }, sv);
  const XR = { ok: ['#fff', '#2E7D32'], dif: ['#FFA45C', '#B24C0A'], kl: ['#7FC0FF', '#1565C0'], la: ['#FF8A80', '#C62828'] };
  const f = n => String(n);
  function ananeosi() {
    const kl = klim.checked, v = kl ? SX : +met.value, a = v / SX - 1, p = (a > 0 ? '+' : '−') + Math.abs(a * 100).toFixed(1).replace('.', ',') + ' %';
    met.disabled = kl; if (kl) met.value = SX;
    const k = kl ? 'kl' : Math.abs(a) > .25 ? 'la' : Math.abs(a) > .02 ? 'dif' : 'ok';
    $('met-o').textContent = f(v) + ' mm';
    diastasi(d, [AX[0], -505], [AX[1], -505], 620, true, f(v), XR[k][0], 1.35, 18);
    e.textContent = '';
    if (k === 'dif' || k === 'la') { const x = (AX[0] + AX[1]) / 2; el('rect', { x: x - 1150, y: 760, width: 2300, height: 430, rx: 60, fill: XR[k][0] }, e); el('text', { x, y: 1060, 'text-anchor': 'middle', 'font-size': 270, 'font-weight': 600, fill: '#021B3A' }, e).textContent = `≠ σχέδιο ${SX}`; }
    kat.style.setProperty('--x', XR[k][1]);
    const T = { ok: ['Συμφωνεί με το σχέδιο', `Διαφορά ${p}. Ως 2 % τη δέχεται χωρίς σχόλιο.`], dif: ['Διαφέρει από το σχέδιο', `${f(v)} στη λίστα, ${SX} στο σχέδιο (${p}). Σας ρωτά ποιο από τα δύο ισχύει.`],
      kl: ['Δεν έχει μετρηθεί', 'Η τιμή βγήκε μόνο από την κλίμακα. Μένει σημειωμένη μέχρι να τη μετρήσετε στο όχημα.'], la: ['Πιθανό λάθος', `Απόκλιση ${p}. Κοκκινίζει και το γράφει πριν από το PDF, μέχρι να τη διορθώσετε ή να την αποδεχτείτε.`] }[k];
    kat.textContent = ''; const b = document.createElement('b'); b.textContent = T[0]; kat.append(b, T[1]);
  }
  met.oninput = klim.onchange = ananeosi; ananeosi();
  let agg = false; for (const x of [met, klim]) x.addEventListener('pointerdown', () => { agg = true; });
  otan(sv, .5, async () => { if (hrema) return; const s = { get stop() { return agg; } }; await kinisi(1500, t => { met.value = SX + 420 * t; ananeosi(); }, s); });
}

/* ======================================================= το φύλλο */
{
  const sv = $('fx'), I = '#10243C', K = 1 / 42, li = [...$('bim').children];
  const pin = (x, y, w, h, s = .35) => el('rect', { x, y, width: w, height: h, fill: 'none', stroke: I, 'stroke-width': s }, sv);
  const kei = (x, y, t, s, a = 'start', p = sv, b = 400) => { const e = el('text', { x, y, 'font-size': s, fill: I, 'text-anchor': a, 'font-weight': b }, p); e.textContent = t; return e; };
  pin(15, 5, 400, 287); pin(20, 10, 390, 277, .8);
  for (let i = 0; i < 8; i++) { kei(20 + 390 / 8 * (i + .5), 9, i + 1, 3.6, 'middle'); kei(20 + 390 / 8 * (i + .5), 291, i + 1, 3.6, 'middle'); if (i) el('path', { d: `M${20 + 390 / 8 * i} 5v5M${20 + 390 / 8 * i} 287v5`, stroke: I, 'stroke-width': .35 }, sv); }
  'ABCDEF'.split('').forEach((c, i) => { kei(17.5, 10 + 277 / 6 * (i + .5) + 1.3, c, 3.6, 'middle'); kei(412.5, 10 + 277 / 6 * (i + .5) + 1.3, c, 3.6, 'middle'); if (i) el('path', { d: `M15 ${10 + 277 / 6 * i}h5M410 ${10 + 277 / 6 * i}h5`, stroke: I, 'stroke-width': .35 }, sv); });
  const P = [40, 206], O = [340, 206];
  const a = el('g', { class: 'gr' }, sv), b = el('g', { class: 'gr' }, sv);
  plagia(a, 10); el('path', { d: olo(OPISTHIA), 'stroke-width': 10 }, b);
  const ds = [[EMPROS, AX[0], 0], [AX[0], AX[1], 0], [AX[1], AX[2], 0], [AX[2], PISO, 0], [EMPROS, PISO, 1]].map(([u, v, s]) => { const g = el('g', {}, sv); diastasi(g, [P[0] + u * K, P[1]], [P[0] + v * K, P[1]], P[1] + 10 + 9 * s, true, String(v - u), '#B24C0A', .0165, .28); return g; });
  { const g = el('g', {}, sv); diastasi(g, [O[0] - 2240 * K, O[1] - 40 * K], [O[0] + 2240 * K, O[1] - 40 * K], O[1] + 10, true, '4480', '#B24C0A', .0165, .28); ds.push(g); }
  const tit = [kei(P[0] + 110, 26, 'ΑΡΙΣΤΕΡΗ ΠΛΑΓΙΑ ΟΨΗ (1:42)', 4, 'middle', sv, 600), kei(O[0], 110, 'ΟΠΙΣΘΙΑ ΟΨΗ', 4, 'middle', sv, 600)];
  tit[0].textContent = 'ΑΡΙΣΤΕΡΗ ΠΛΑΓΙΑ ΟΨΗ';
  const t = el('g', {}, sv);
  el('rect', { x: 230, y: 251, width: 180, height: 36, fill: '#fff', stroke: I, 'stroke-width': .8 }, t);
  el('path', { d: 'M285 251v36M285 264h125M285 275h125M322 275v12M352 275v12', stroke: I, 'stroke-width': .35 }, t);
  for (const [x, y, s, z, w] of [[233, 258, 'ΟΨΙΣ', 5, 700], [233, 265, 'Φύλλο επίδειξης', 3.4, 400], [287, 255, 'Τίτλος σχεδίου', 2.6, 400], [287, 261.5, 'ΓΕΡΑΝΟΦΟΡΟ ΤΡΙΩΝ ΑΞΟΝΩΝ', 4.4, 700], [287, 271.5, 'Πλάγια και οπίσθια όψη', 3.8, 500], [287, 279, 'Μέγεθος', 2.6, 400], [287, 284.5, 'Α3', 4, 600], [324, 279, 'Φύλλο', 2.6, 400], [324, 284.5, '1/1', 4, 600], [354, 279, 'Μονάδες', 2.6, 400], [354, 284.5, 'mm', 4, 600]]) kei(x, y, s, z, 'start', t, w);

  /** u: 0 έως 4, ένα βήμα ανά στοιχείο της λίστας. */
  function stathmi(u) {
    const o = i => omala(Math.min(Math.max(u - i, 0), 1)), k = .62 + .38 * o(1), v = o(0);
    a.setAttribute('transform', `translate(${P[0] - 60 * (1 - v) + 40 * (1 - o(1))} ${P[1] - 14 * (1 - o(1))}) scale(${K * k})`); a.style.opacity = v;
    b.setAttribute('transform', `translate(${O[0] + 60 * (1 - v)} ${O[1] - 14 * (1 - o(1))}) scale(${K * (1.35 - .35 * o(1))})`); b.style.opacity = v;
    ds.forEach((g, i) => { g.style.opacity = omala(Math.min(Math.max((u - 2) * 2.2 - i * .2, 0), 1)); });
    tit.forEach(q => { q.style.opacity = o(1); }); t.style.opacity = o(3); t.setAttribute('transform', `translate(0 ${10 * (1 - o(3))})`);
    li.forEach((q, i) => q.classList.toggle('on', u > i + .4));
  }
  stathmi(4);
  if (!hrema) { stathmi(0); otan(sv, .35, () => kinisi(5200, t => stathmi(4 * t))); }
}
}
