'use strict';
{
const EN = document.documentElement.lang === 'en', L = (el, en) => EN ? en : el;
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
  const sv = $('sx'), kan = el('g', { style: 'display:none' }, sv), gg = el('g', { class: 'gr' }, sv), gd = el('g', {}, sv), pl = el('g', {}, sv), min = $('min');
  const VB = [-500, -7500, 10600, 8900];
  // το πλέγμα ξεπερνά το σχέδιο, ώστε να γεμίζει και σε φαρδιά οθόνη
  for (const [H, a, z] of [[0, -14250, 23750], [1, -7900, 1850]]) for (let q = a, i = 0; q <= z; q += 250, i++)
    el('path', { d: H ? `M-14250 ${q}H23750` : `M${q} -7900V1800`, stroke: i % 5 ? '#D3DFEB' : '#B4CBE4', 'stroke-width': 8 }, kan);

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
  let ep = new Set(), ist = [], dia = [], erg = 'epi', syr = null, proto = null, sen = null, metr = false;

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
  const gram = n => L(n === 1 ? '1 γραμμή' : `${n} γραμμές`, n === 1 ? '1 line' : `${n} lines`);
  const leei = () => ep.size ? L(`Επιλογή: ${gram(ep.size)}. Μετακίνηση με σύρσιμο.`, `Selected: ${gram(ep.size)}. Drag to move.`) : L('Επιλογή με κλικ σε γραμμή ή με πλαίσιο.', 'Click a line or drag a selection box.');
  const simadi = q => { pl.textContent = ''; const r = 7 * px(); if (q) el('path', { d: `M${q[0] - r} ${q[1] - r}h${2 * r}v${2 * r}h${-2 * r}z`, fill: 'none', stroke: '#1565C0', 'stroke-width': 2.5 * px() }, pl); if (proto) el('circle', { cx: proto[0], cy: proto[1], r: 5 * px(), fill: '#B24C0A' }, pl); };
  const diakopi = () => { if (sen) { sen.stop = true; sen = null; pl.textContent = ''; } };

  sv.addEventListener('pointerdown', ev => {
    if (ev.button) return; diakopi(); const p = mm(ev), r = (ev.pointerType === 'touch' ? 16 : 9) * px();
    if (erg !== 'epi') {
      const q = elxi(p, 2 * r);
      if (!q) return pes(L('Κανένα σημείο έλξης σε αυτή τη θέση. Διαθέσιμα: άκρα γραμμών, κέντρα τροχών.', 'No snap point here. Try a line endpoint or a wheel centre.'));
      if (!proto) { metr = false; proto = q; simadi(q); return pes(L('Δεύτερο σημείο: άκρο γραμμής ή κέντρο τροχού.', 'Second point: line endpoint or wheel centre.')); }
      const a = proto; proto = null; pl.textContent = '';
      if (Math.hypot(a[0] - q[0], a[1] - q[1]) < 5) return pes(L('Σύμπτωση των δύο σημείων. Νέα επιλογή από το πρώτο.', 'Both points coincide. Pick the first point again.'));
      if (erg === 'met') {
        const dx = q[0] - a[0], dy = a[1] - q[1];
        el('path', { d: `M${a}L${q}`, stroke: '#1565C0', 'stroke-width': 2.5 * px(), 'stroke-dasharray': `${9 * px()} ${6 * px()}`, fill: 'none' }, pl);
        for (const c of [a, q]) el('circle', { cx: c[0], cy: c[1], r: 5 * px(), fill: '#1565C0' }, pl);
        metr = true; const gon = (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1);
        return pes(EN ? `Distance ${Math.round(Math.hypot(dx, dy))} mm, angle ${gon}°. Not printed.` : `Απόσταση ${Math.round(Math.hypot(dx, dy))} mm, γωνία ${gon.replace('.', ',')}°. Εκτός εκτύπωσης.`);
      }
      kratise(); dia.push({ a, b: q }); if (dia.length > 3) dia.shift(); zogD();
      const H = Math.abs(q[0] - a[0]) >= Math.abs(q[1] - a[1]);
      return pes(`${L('Διάσταση', 'Dimension')}: ${Math.round(Math.abs(H ? q[0] - a[0] : q[1] - a[1]))} mm.`);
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
    if (erg !== 'epi') return metr ? undefined : simadi(elxi(p, 18 * px()));
    if (!syr) { sv.style.cursor = konta(p, 9 * px()) >= 0 ? 'move' : 'crosshair'; return; }
    const dx = p[0] - syr.p[0], dy = p[1] - syr.p[1];
    if (syr.ti === 'kin') {
      if (!syr.ok && Math.hypot(dx, dy) < 5 * px()) return;
      if (!syr.ok) { kratise(); syr.ok = true; }
      for (const [j, x, y] of syr.arx) { G[j].dx = Math.round(x + dx); G[j].dy = Math.round(y + dy); }
      zog(); pes(L('Μετακίνηση τμήματος. Επαναφορά με «Αναίρεση».', 'Moving the part. Undo puts it back.'));
    } else { pl.textContent = ''; syr.q = p; el('rect', { x: Math.min(p[0], syr.p[0]), y: Math.min(p[1], syr.p[1]), width: Math.abs(dx), height: Math.abs(dy), fill: '#1565C022', stroke: '#1565C0', 'stroke-width': 1.5 * px() }, pl); }
  });
  const telos = () => {
    if (syr && syr.ti === 'pla' && syr.q) {
      const [a, b] = [syr.p, syr.q], x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
      G.forEach((g, i) => { if (g.on && g.bb[0] + g.dx >= x0 && g.bb[2] + g.dx <= x1 && g.bb[1] + g.dy >= y0 && g.bb[3] + g.dy <= y1) ep.add(i); });
      pl.textContent = ''; zog(); pes(ep.size ? leei() : L('Καμία γραμμή εξ ολοκλήρου εντός του πλαισίου.', 'No line lies fully inside the box.'));
    }
    syr = null;
  };
  sv.addEventListener('pointerup', telos);
  sv.addEventListener('pointercancel', () => { syr = null; pl.textContent = ''; });

  const sbise = () => { diakopi(); if (!ep.size) return pes(L('Καμία επιλεγμένη γραμμή.', 'No line selected.')); kratise(); const n = ep.size; for (const i of ep) G[i].on = false; ep.clear(); zog(); pes(L(`Διαγραφή: ${gram(n)}. Επαναφορά με «Αναίρεση».`, `Deleted: ${gram(n)}. Undo restores them.`)); };
  const anairesi = () => { diakopi(); if (!ist.length) return pes(L('Καμία ενέργεια προς αναίρεση.', 'Nothing to undo.')); vale(ist.pop()); pes(L('Αναίρεση της τελευταίας ενέργειας.', 'Last action undone.')); };
  const orise = n => { diakopi(); erg = n; proto = null; ep.clear(); pl.textContent = ''; zog(); $('t-epi').setAttribute('aria-pressed', n === 'epi'); $('t-dia').setAttribute('aria-pressed', n === 'dia'); $('t-met').setAttribute('aria-pressed', n === 'met'); metr = false; sv.style.cursor = 'crosshair'; pes(n !== 'epi' ? L('Πρώτο σημείο: άκρο γραμμής ή κέντρο τροχού.', 'First point: line endpoint or wheel centre.') : leei()); };
  $('t-epi').onclick = () => orise('epi'); $('t-dia').onclick = () => orise('dia'); $('t-met').onclick = () => orise('met'); $('t-del').onclick = sbise; $('t-undo').onclick = anairesi;
  $('t-kan').onclick = e => { const k = kan.style.display === 'none'; kan.style.display = k ? '' : 'none'; e.currentTarget.setAttribute('aria-pressed', k); };
  $('t-arxi').onclick = () => { diakopi(); kratise(); vale(ARXI); pes(L('Επαναφορά του αρχικού σχεδίου.', 'Original drawing restored.')); };
  sv.addEventListener('keydown', ev => {
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); sbise(); }
    else if (ev.key === 'Escape') { proto = null; pl.textContent = ''; ep.clear(); zog(); pes(leei()); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.code === 'KeyZ') { ev.preventDefault(); anairesi(); }
  });
  zog();

  /* Μία επίδειξη όταν φανεί: επιλογή βραχίονα, απόσπαση, επιστροφή, διάσταση μεταξονίου. Σταματά με το πρώτο άγγιγμα. */
  addEventListener('dokimi', async () => {
    if (hrema || ist.length || ep.size || erg !== 'epi') return;
    const s = sen = {}, per = ms => kinisi(ms, () => {}, s);
    const cur = el('path', { d: 'M0 0V420L105 330L175 490L250 455L180 300H310z', fill: '#10243C', stroke: '#fff', 'stroke-width': 26 }, pl);
    const pou = (x, y) => cur.setAttribute('transform', `translate(${x} ${y})`), kin = (a, b, ms, f) => kinisi(ms, t => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; pou(x, y); if (f) f(x - a[0], y - a[1]); }, s);
    const A = [5700, -5130], B = [6600, -5700]; pou(8600, -1500);
    await kin([8600, -1500], A, 900); if (s.stop) return;
    ep = omada(PLAGIA.length); zog(); pes(L(`Αρθρωτός βραχίονας: ${gram(ep.size)}.`, `Articulated boom: ${gram(ep.size)}.`)); await per(500); if (s.stop) return;
    const met = (dx, dy) => { for (const j of ep) { G[j].dx = dx; G[j].dy = dy; } zog(); };
    await kin(A, B, 900, met); if (s.stop) return; pes(L('Μετακίνηση ως ανεξάρτητο τμήμα.', 'Moved as an independent part.')); await per(700); if (s.stop) return;
    await kinisi(700, t => { pou(B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t); met(900 * (1 - t), -570 * (1 - t)); }, s); if (s.stop) return;
    met(0, 0); ep.clear(); zog();
    await kin(A, [AX[0], -505], 900); if (s.stop) return; await kin([AX[0], -505], [AX[1], -505], 900); if (s.stop) return;
    dia = [{ a: [AX[0], -505], b: [AX[1], -505] }]; zogD(); sen = null; pl.textContent = ''; pes(L('Απόσταση 1ου και 2ου άξονα: 5130 mm.', 'Axle 1 to axle 2: 5130 mm.'));
  }, { once: true });
}

}
