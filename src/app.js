// Keilverschluss – Oberfläche
(() => {
  const C = { bg: '#0B0B0B', fg: '#EDEDEA', mu: '#7C7B77', hl: '#2B2B29', rule: '#3A3A38', grid: '#1E1E1D', back: '#3C3C3A', line: '#CFCFCB' };
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);

  // ---------- Farbe (OKLab) ----------
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const delin = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(Math.max(c, 0), 1 / 2.4) - 0.055);
  const toLab = (h) => {
    const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const fromLab = ([L, A, B]) => {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    return '#' + rgb.map((v) => Math.round(Math.min(Math.max(delin(v), 0), 1) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const ST = ['#7A828A', '#5F8B8E', '#8E8A6A', '#B0502F'].map(toLab);
  const ramp = (t) => {
    t = Math.min(Math.max(t, 0), 1);
    const n = ST.length - 1, i = Math.min(Math.floor(t * n), n - 1), f = t * n - i;
    return fromLab(ST[i].map((v, k) => v * (1 - f) + ST[i + 1][k] * f));
  };
  const darker = (h, k = 0.8) => { const L = toLab(h); L[0] *= k; return fromLab(L); };
  const POS = [[0, 0], [13.85, 0.36], [15, 0.62], [30, 1]];
  const colfor = (a) => {
    for (let i = 0; i < POS.length - 1; i++) {
      const [a0, p0] = POS[i], [a1, p1] = POS[i + 1];
      if (a >= a0 && a <= a1) return ramp(p0 + (p1 - p0) * (a - a0) / (a1 - a0));
    }
    return ramp(1);
  };
  const L300 = Math.log10(300), L5000 = Math.log10(5000);
  const rcol = (r) => ramp((L5000 - Math.log10(Math.min(Math.max(r, 300), 5000))) / (L5000 - L300));

  // ---------- Format ----------
  const NB = ' ';
  const fmt = (v) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  const f1 = (v) => { const r = Math.round(v * 10) / 10, i = Math.floor(r); return fmt(i) + ',' + Math.round((r - i) * 10); };
  const f2 = (v) => { const r = Math.round(v * 100) / 100, i = Math.floor(r); return fmt(i) + ',' + String(Math.round((r - i) * 100)).padStart(2, '0'); };
  // Radien eindeutig beschriften: ganze mm, bei Gleichstand eine, wenn nötig zwei Nachkommastellen
  const fmtAll = (vs) => vs.map((v) => (!vs.some((w) => w !== v && fmt(w) === fmt(v)) ? fmt(v) : !vs.some((w) => w !== v && f1(w) === f1(v)) ? f1(v) : f2(v)));
  // Szenario-Radien im Bereichsmodus sind runde Werte; liegt einer auf einem Zehntel, wird das Zehntel gezeigt
  // Ränder eines erreichbaren Bereichs (genau bei der schmalsten bzw. breitesten Lamelle) werden auf ganze mm gerundet beschriftet
  const fmtR = (vs, edges = []) => {
    const l0 = vs.map((v) => (edges.includes(v) || Math.abs(v - Math.round(v)) <= 1e-6 ? fmt(v) : f1(v)));
    // fallen zwei Beschriftungen zusammen (etwa ein Rand dicht am Zielanfang), bekommen sie Nachkommastellen
    const f3 = (v) => { const r = Math.round(v * 1000) / 1000, i = Math.floor(r); return fmt(i) + ',' + String(Math.round((r - i) * 1000)).padStart(3, '0'); };
    const uniq = (f, i) => !vs.some((w, j) => j !== i && f(w) === f(vs[i]));
    return l0.map((l, i) => (l0.some((m, j) => j !== i && m === l) ? (uniq(f1, i) ? f1(vs[i]) : uniq(f2, i) ? f2(vs[i]) : f3(vs[i])) : l));
  };
  const fw = (v) => String(v).replace('.', ',');
  const wUp = (b) => (Number.isInteger(S.bmin) && Number.isInteger(S.bmax) ? String(Math.ceil(b - 1e-6)) : fw(Math.ceil(b * 10 - 1e-6) / 10));
  const fd = (a) => String(Math.round(a * 100) / 100).replace('.', ',') + '°';
  const pairTxt = (g) => g.pairs.map((p) => `${fd(p.hi)} / ${fd(p.lo)}`).join('  ·  ');
  const pairShort = (g) => `${fd(g.rep.hi)} / ${fd(g.rep.lo)}` + (g.pairs.length > 1 ? `  +${g.pairs.length - 1}` : '');

  // ---------- SVG-Helfer ----------
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const txt = (p, x, y, s, size, fill = C.fg, anchor = 'start', extra = {}) => { const e = el('text', { x, y, 'font-size': size, fill, 'text-anchor': anchor, 'font-family': 'Inter, Helvetica, Arial, sans-serif', ...extra }, p); e.textContent = s; return e; };
  const ln = (p, x1, y1, x2, y2, stroke, sw = 1, extra = {}) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': sw, ...extra }, p);
  const pts = (arr) => arr.map(([x, y]) => `${(-x).toFixed(2)},${y.toFixed(2)}`).join(' ');
  const hatchDef = (defs, id, w, sw) => {
    const pat = el('pattern', { id, width: w, height: w, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    ln(pat, 0, 0, 0, w, C.bg, sw);
  };
  const swatch = (color, hatched) => {
    const s = el('svg', { width: 18, height: 18, viewBox: '0 0 18 18', class: 'sw', 'aria-hidden': 'true' });
    el('rect', { width: 18, height: 18, fill: color }, s);
    if (hatched) for (let k = -18; k < 18; k += 7) ln(s, k, 18, k + 18, 0, C.bg, 2.6);
    return s;
  };

  // ---------- Zustand ----------
  const S = { exist: [0, 15, 30], added: [], bmin: 20, bmax: 40, tlo: 1000, thi: 2000, step: 0.5, nmax: 3, amin: 10, amax: 20, lock: null, variants: null, fb: null, opt: null };
  try {
    const st = JSON.parse(localStorage.getItem('kv-state') || 'null');
    if (st && Array.isArray(st.exist)) Object.assign(S, { exist: st.exist, added: st.added || [], bmin: st.bmin ?? 20, bmax: st.bmax ?? 40, tlo: st.tlo ?? 1000, thi: st.thi ?? 2000, step: st.step ?? 0.5, nmax: st.nmax ?? 3, amin: st.amin ?? 10, amax: st.amax ?? 20, lock: st.lock ?? null });
  } catch (e) { /* ohne Speicher */ }
  const save = () => { try { localStorage.setItem('kv-state', JSON.stringify({ exist: S.exist, added: S.added, bmin: S.bmin, bmax: S.bmax, tlo: S.tlo, thi: S.thi, step: S.step, nmax: S.nmax, amin: S.amin, amax: S.amax, lock: S.lock })); } catch (e) { /* egal */ } };
  const sameSet = (a, b) => { const x = KV.uniq(a), y = KV.uniq(b); return x.length === y.length && x.every((v, i) => v === y[i]); };

  // ---------- Vorgaben ----------
  // Füllung zwischen den Griffmitten; die Griffmitte liegt um eine halbe Griffbreite (--off) vom Rand eingerückt
  const setFill = (f, t0, t1) => { f.parentElement.style.setProperty('--t0', t0); f.parentElement.classList.toggle('same', t0 === t1); f.style.left = `calc(var(--off) + (100% - 2 * var(--off)) * ${t0})`; f.style.width = `calc((100% - 2 * var(--off)) * ${t1 - t0})`; };
  // Skalen der Doppelregler: Wert ↔ Anteil 0…1 auf der Spur. Die Regler-Elemente laufen intern von 0 bis 1000 und zeigen nur die Lage;
  // der Wert selbst steht in S. Der Zielradius ist logarithmisch, damit kleine Radien so viel Platz bekommen wie große.
  const linScale = (mn, mx, st) => ({ mn, mx, toT: (v) => (v - mn) / (mx - mn), fromT: (t) => mn + t * (mx - mn), grid: () => st });
  const logScale = (mn, mx, grid) => ({ mn, mx, toT: (v) => Math.log(v / mn) / Math.log(mx / mn), fromT: (t) => mn * Math.pow(mx / mn, t), grid });
  // Raster des Zielradius: 10 mm bis 1 000 mm, darüber 50 mm (dir sagt, in welche Richtung gesucht wird)
  const RS = logScale(30, 5000, (v, dir) => ((dir > 0 ? v >= 1000 : dir < 0 ? v > 1000 : v >= 1000) ? 50 : 10));
  const BS = linScale(20, 60, 1), AS = linScale(0, 32, 0.5);
  const showPos = (inp, sc, v, label) => { inp.value = sc.toT(v) * 1000; inp.setAttribute('aria-valuetext', label); };
  // Doppelregler: Das Ziehen übernimmt die Seite selbst, damit der Wert beim Anfassen nicht springt (die sichtbare Pillenhälfte liegt
  // neben der Griffmitte des Browser-Reglers). Angefasst wird der nächste Griff; liegen beide auf einem Wert, entscheidet die Seite
  // des Punkts. Mit Finger oder Stift beginnt das Ziehen erst bei einer waagrechten Bewegung von 8 px, damit Scrollen und Wackeln
  // nichts verstellen; ein bloßes Tippen ändert nichts. Mit der Maus setzt ein Klick auf die Spur den nächsten Griff dorthin.
  // Werte rasten in Zugrichtung ein, so bleibt ein eingetippter feiner Wert beim Anfassen stehen.
  // Während des Ziehens bleibt die Achse der Abdeckung stehen (dragging), danach wird neu skaliert.
  const r1 = (v) => Math.round(v * 10) / 10;
  let dragging = false;
  document.addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) document.documentElement.classList.add('kbd'); }, true);
  document.addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd'), true);
  const dualCtl = (lo, hi, sc, onMove, cur, setBoth) => {
    const box = lo.parentElement;
    const clamp = (v) => Math.min(Math.max(v, sc.mn), sc.mx);
    const snap = (raw) => { const g = sc.grid(raw, 0); return r1(clamp(Math.round(raw / g) * g)); };
    const next = (c, dir) => { const g = sc.grid(c, dir), q = c / g, k = dir > 0 ? Math.floor(q + 1e-9) + 1 : Math.ceil(q - 1e-9) - 1; return r1(clamp(k * g)); };
    const pos = (v, r, o) => r.left + o + (r.width - 2 * o) * sc.toT(v);
    // in Zugrichtung einrasten: ein feiner Wert bleibt stehen, bis der nächste Rasterpunkt in Zugrichtung erreicht ist
    const toward = (raw, c) => { let v = snap(raw); if ((raw > c && v < c) || (raw < c && v > c)) v = c; return v; };
    let d = null;
    const apply = (e, jump) => {
      const { r, o } = d, raw = sc.fromT(Math.min(Math.max((e.clientX - (jump ? 0 : d.dx) - r.left - o) / (r.width - 2 * o), 0), 1));
      const c = cur(d.which), v = jump ? snap(raw) : toward(raw, c);
      // aus einem Punkt: die erste Bewegung entscheidet; nach innen wandert der Punkt für die ganze Geste als Einheit
      if (d.point && !d.mode && v !== c) d.mode = (d.which === 'lo') === (v > c) ? 'move' : 'open';
      if (d.mode === 'move') { if (v !== cur('lo') || v !== cur('hi')) setBoth(v, v); return; }
      if (v === c) return;
      onMove(d.which, v);
    };
    const begin = () => {
      d.started = true; d.point = cur('lo') === cur('hi'); dragging = true;
      try { box.setPointerCapture(d.id); } catch (err) { /* egal */ }
      d.inp.focus({ preventScroll: true });
    };
    const finish = () => { const was = d && d.started; d = null; if (was) { dragging = false; renderAll(); } };
    box.addEventListener('pointerdown', (e) => {
      if (d || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      // ein offenes Eingabefeld zuerst abschließen, damit Griffwahl und Ausgangslage vom übernommenen Wert ausgehen
      const ae = document.activeElement;
      if (e.pointerType === 'mouse' && ae && ae.classList && ae.classList.contains('vin')) ae.blur();
      const r = box.getBoundingClientRect(), o = parseFloat(getComputedStyle(box).getPropertyValue('--off')) || 8;
      const pl = pos(cur('lo'), r, o), ph = pos(cur('hi'), r, o), x = e.clientX;
      const which = Math.abs(ph - pl) < 1 ? (x < pl ? 'lo' : 'hi') : (Math.abs(x - pl) <= Math.abs(x - ph) ? 'lo' : 'hi');
      const p0 = which === 'lo' ? pl : ph;
      const grab = which === 'lo' ? x >= p0 - 2 * o && x <= p0 + 2 : x <= p0 + 2 * o && x >= p0 - 2;
      d = { which, inp: which === 'lo' ? lo : hi, dx: grab ? x - p0 : 0, grab, r, o, id: e.pointerId, x0: x, y0: e.clientY, started: false, mouse: e.pointerType === 'mouse', start: [cur('lo'), cur('hi')] };
      if (d.mouse) { e.preventDefault(); begin(); if (!grab) apply(e, true); }
    });
    box.addEventListener('pointermove', (e) => {
      if (!d || e.pointerId !== d.id) return;
      const mx0 = Math.abs(e.clientX - d.x0), my0 = Math.abs(e.clientY - d.y0);
      if (!d.started) { if (mx0 < 8 || mx0 <= my0) return; begin(); }
      if (!d.moved && mx0 < (d.mouse ? 3 : 8)) return;
      d.moved = true;
      // neben dem Griff angesetzt: erst unter den Finger setzen, dann normal weiter
      if (!d.grab && !d.mouse && !d.jumped) { d.jumped = true; apply(e, true); } else apply(e, false);
    });
    box.addEventListener('pointerup', (e) => { if (d && e.pointerId === d.id) finish(); });
    box.addEventListener('pointercancel', (e) => {
      if (!d || e.pointerId !== d.id) return;
      // abgebrochen (etwa weil der Browser doch scrollt): Ausgangswerte wiederherstellen
      if (d.started && (cur('lo') !== d.start[0] || cur('hi') !== d.start[1])) setBoth(d.start[0], d.start[1]);
      finish();
    });
    for (const [inp, which] of [[lo, 'lo'], [hi, 'hi']]) {
      inp.addEventListener('keydown', (e) => {
        const k0 = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key];
        const endv = e.key === 'Home' ? sc.mn : e.key === 'End' ? sc.mx : null;
        if (k0 === undefined && endv === null) return;
        e.preventDefault();
        let v = cur(which);
        if (endv !== null) v = endv; else for (let n = 0; n < Math.abs(k0); n++) v = next(v, Math.sign(k0));
        if (v !== cur(which)) onMove(which, v);
      });
      // Änderungen von Hilfstechnik (Bildschirmleser) in ihrer Richtung zum nächsten Rasterpunkt
      inp.addEventListener('input', () => {
        if (d) return;
        const raw = sc.fromT(+inp.value / 1000), c = cur(which);
        let v = snap(raw);
        if (raw > c && v <= c) v = next(c, 1); else if (raw < c && v >= c) v = next(c, -1);
        if (v !== c) onMove(which, v); else inp.value = sc.toT(c) * 1000;
      });
    }
  };
  const bwLo = $('bw-lo'), bwHi = $('bw-hi');
  const renderWidth = () => {
    const bv = $('bw-val'); if (bv._close) bv._close();
    bv.textContent = S.bmin === S.bmax ? `${fw(S.bmin)} mm` : `${fw(S.bmin)} – ${fw(S.bmax)} mm`;
    bv.setAttribute('aria-label', `Lamellenbreite ${bv.textContent}, antippen zum Eintippen`);
    showPos(bwLo, BS, S.bmin, `${fw(S.bmin)} mm`); showPos(bwHi, BS, S.bmax, `${fw(S.bmax)} mm`);
    setFill($('bw-fill'), BS.toT(S.bmin), BS.toT(S.bmax));
  };
  const onWidth = (which, v) => {
    let a = which === 'lo' ? v : S.bmin, b = which === 'hi' ? v : S.bmax;
    // kreuzt der gezogene Griff den anderen, schiebt er ihn mit; aus einem Punkt heißt das: nach außen öffnet, nach innen verschiebt
    if (a > b) { if (which === 'lo') b = a; else a = b; }
    S.bmin = a; S.bmax = b; S.variants = null; cancelJob(); save(); renderWidth(); renderAll();
  };
  dualCtl(bwLo, bwHi, BS, onWidth, (w) => (w === 'lo' ? S.bmin : S.bmax), (a, b) => { S.bmin = a; S.bmax = b; S.variants = null; cancelJob(); save(); renderWidth(); renderAll(); });

  // Detailskizze: viewBox so breit wie die Spalte (Maßstab 1:1), Beschriftung 11 px wie die übrige kleine Schrift
  const renderDetail = () => {
    const W = 380, Hh = 112, sc = 6, cx = 190, by = 92;
    const s = el('svg', { viewBox: `0 0 ${W} ${Hh}`, role: 'img', 'aria-label': 'Detail: Deckschicht mit Lamelle, Lamellenbreite an der Lamellenoberseite, Flankenwinkel' });
    const defs = el('defs', {}, s);
    const pat = el('pattern', { id: 'dHatch', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    ln(pat, 0, 0, 0, 5, '#4A4A47', 1);
    const P = (x, y) => [cx + x * sc, by - y * sc];
    const poly = (q) => el('polygon', { points: q.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill: 'url(#dHatch)', stroke: C.line, 'stroke-width': 1 }, s);
    const a = 15 * Math.PI / 180, h = 8, hb = 1.2, tw = 11, bw = tw - Math.tan(a) * h;
    poly([P(-17, 0), P(17, 0), P(17, -hb), P(-17, -hb)]);
    poly([P(-bw, 0), P(bw, 0), P(tw, h), P(-tw, h)]);
    const [xa, ya] = P(-15, h / 2), [xb, yb] = P(15, h / 2);
    ln(s, xa, ya, xb, yb, C.mu, 0.8, { 'stroke-dasharray': '7 3 2 3' });
    txt(s, xa - 6, ya + 4, 'Mittelachse', 11, C.mu, 'end');
    const l1 = P(-tw, h), r1 = P(tw, h), yd = P(0, h + 3)[1];
    for (const [x, y] of [l1, r1]) ln(s, x, y - 3, x, yd - 4, C.mu, 0.8);
    ln(s, l1[0], yd, r1[0], yd, C.line, 1);
    for (const x of [l1[0], r1[0]]) ln(s, x - 3, yd + 3, x + 3, yd - 3, C.line, 1.2);
    txt(s, cx, yd - 7, 'Lamellenbreite', 11, C.fg, 'middle');
    const [bx, byy] = P(bw, 0), [tx, ty] = P(bw, h + 1);
    ln(s, bx, byy, tx, ty, C.mu, 0.8, { 'stroke-dasharray': '3 3' });
    const rr = 6 * sc, fx = bx + rr * Math.sin(a), fy = byy - rr * Math.cos(a);
    el('path', { d: `M ${bx.toFixed(1)} ${(byy - rr).toFixed(1)} A ${rr} ${rr} 0 0 1 ${fx.toFixed(1)} ${fy.toFixed(1)}`, fill: 'none', stroke: C.line, 'stroke-width': 1 }, s);
    txt(s, fx + 14, fy + 6, 'Flankenwinkel', 11);
    txt(s, P(17, 0)[0] + 8, P(0, -hb / 2)[1] + 4, 'Deckschicht', 11, C.mu);
    const [lx, ly] = P(-(bw + (tw - bw) * 0.85) - 0.3, h * 0.92);
    ln(s, lx, ly, lx - 26, ly, C.mu, 0.8);
    txt(s, lx - 31, ly + 4, 'Lamelle', 11, C.mu, 'end');
    // sichtbare Ausdehnung: von der Oberlänge der Beschriftung „Lamellenbreite“ bis zur Unterkante der Deckschicht
    s.dataset.ink = `${(yd - 7 - 8.8).toFixed(1)} ${(P(0, -hb)[1] + 1).toFixed(1)}`;
    $('detail').replaceChildren(s);
    // in der Info-Blase auf die Zeichnung samt Beschriftung zuschneiden, damit die Schrift möglichst wenig verkleinert wird
    const tip = s.cloneNode(true), [it, ib] = s.dataset.ink.split(' ').map(Number);
    tip.setAttribute('viewBox', `26 ${it} 342 ${(ib - it).toFixed(1)}`);
    $('detail-tip').replaceChildren(tip);
    placeDetail();
  };
  // Desktop: viewBox auf das Sichtbare beschneiden und die Skizze mittig zwischen Reglerlinie und Trennlinie darunter setzen
  const DG = 40;
  const placeDetail = () => {
    const d = $('detail'), sv = d.querySelector('svg'), sec = $('s-vorgaben');
    if (!sv || !matchMedia('(min-width: 1100px)').matches) { d.style.marginTop = ''; sec.style.paddingBottom = ''; return; }
    if (!sv.dataset.cut) { const [t, b] = sv.dataset.ink.split(' ').map(Number); sv.setAttribute('viewBox', `0 ${t} 380 ${(b - t).toFixed(1)}`); sv.dataset.cut = '1'; }
    const tr = sec.querySelectorAll('.ctl')[1].querySelector('.track');
    d.style.marginTop = '0px';
    const gap = sv.getBoundingClientRect().top - tr.getBoundingClientRect().top;
    d.style.marginTop = (DG - gap) + 'px'; sec.style.paddingBottom = DG + 'px';
    // nachmessen: unten genauso viel Luft wie oben (Rest aus Zeilenhöhe und Rundung)
    const up = sv.getBoundingClientRect().top - tr.getBoundingClientRect().top, down = sec.getBoundingClientRect().bottom - sv.getBoundingClientRect().bottom;
    sec.style.paddingBottom = (DG + up - down) + 'px';
  };

  // ---------- Fräser ----------
  const addCut = (list, v) => {
    // Ergänzungen im Raster, vorhandene Fräser frei (auf 0,01°)
    v = list === 'added' ? Math.round(Math.round(v / S.step) * S.step * 100) / 100 : Math.round(v * 100) / 100;
    if (!isFinite(v) || v < 0 || v > 32) return false;
    if (S[list].includes(v)) return false;
    if (list === 'exist' && S.added.includes(v)) S.added = S.added.filter((q) => q !== v);
    else if (S.exist.includes(v)) return false;
    S[list] = KV.uniq([...S[list], v]);
    return true;
  };
  // Entfernen lässt sich einige Sekunden lang rückgängig machen
  let lastRemove = 0, undoTimer = 0;
  const showUndo = (list, c) => {
    const box = $('undo');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ulink'; b.textContent = 'Rückgängig';
    b.addEventListener('click', () => {
      clearTimeout(undoTimer); box.hidden = true;
      if (S.exist.includes(c) || S.added.includes(c)) return;
      S[list] = KV.uniq([...S[list], c]); if (list === 'exist') { S.variants = null; cancelJob(); }
      save(); renderAll();
      const x = [...document.querySelectorAll('.chip .x')].find((e) => e.getAttribute('aria-label') === `${fd(c)} entfernen`); if (x) x.focus();
    });
    const t = document.createElement('span'); t.textContent = `${fd(c)} entfernt`;
    box.replaceChildren(t, b); box.hidden = false; b.focus({ preventScroll: true });
    clearTimeout(undoTimer); undoTimer = setTimeout(() => { box.hidden = true; }, 6000);
  };
  // Schloss für den festgesetzten Fräser
  const LOCK_SVG = '<svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"><path d="M2.5 5V3.5a2.5 2.5 0 0 1 5 0V5" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="0.5" y="5" width="9" height="6.5" rx="1" fill="currentColor"/></svg>';
  const isLocked = (c) => S.lock !== null && Math.abs(S.lock - c) < 1e-9;
  // ein festgesetzter Fräser aus den Ergänzungen bleibt bei den Vorschlägen stehen; gesucht wird zu ihm passend
  const lockAdd = () => (S.lock !== null && !KV.uniq(S.exist).includes(KV.uniq([S.lock])[0]) ? [S.lock] : []);
  // nach dem Neuaufbau der Fräserzeile den Fokus auf denselben Fräser zurücksetzen
  const setLock = (c) => {
    S.lock = isLocked(c) ? null : c; S.variants = null; cancelJob(); save(); renderAll();
    const t = [...document.querySelectorAll('.chips .cv')].find((e) => Number(e.dataset.c) === c); if (t) t.focus({ preventScroll: true });
  };
  // Meldung, wenn kein zulässiges Paar übrig bleibt
  const noPairMsg = () => S.lock === null ? 'Kein zulässiges Fräserpaar: zwei verschiedene Fräser nötig, der größere ab 10°.'
    : S.lock >= KV.AMIN ? `Kein Fräserpaar mit ${fd(S.lock)}: mindestens ein weiterer Fräser nötig.`
    : `Kein zulässiges Fräserpaar mit ${fd(S.lock)}: der größere Winkel eines Paars muss mindestens 10° haben.`;
  const chipRow = (box, list, hatched) => {
    box.replaceChildren();
    for (const c of S[list]) {
      const ch = document.createElement('span'); ch.className = 'chip';
      // Antippen setzt den Fräser für eine Seite fest; ein festgesetzter zeigt das Schloss statt des ×
      const cv = document.createElement('button'); cv.className = 'cv'; cv.type = 'button';
      cv.setAttribute('aria-pressed', isLocked(c) ? 'true' : 'false');
      cv.dataset.c = c;
      cv.setAttribute('aria-label', isLocked(c) ? `${fd(c)} festgesetzt, antippen zum Lösen` : `${fd(c)} für eine Seite festsetzen`);
      cv.appendChild(swatch(colfor(c), hatched));
      const v = document.createElement('span'); v.className = 'v'; v.textContent = fd(c); cv.appendChild(v);
      cv.addEventListener('click', () => setLock(c));
      ch.appendChild(cv);
      if (isLocked(c)) {
        const lk = document.createElement('button'); lk.className = 'x lk'; lk.type = 'button'; lk.innerHTML = LOCK_SVG; lk.setAttribute('aria-label', `${fd(c)} lösen`);
        lk.addEventListener('click', () => setLock(c));
        ch.appendChild(lk); box.appendChild(ch); continue;
      }
      const x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', `${fd(c)} entfernen`);
      x.addEventListener('click', () => {
        // ein zweiter Tipp direkt danach trifft oft das nachgerückte × und wird ignoriert
        if (Date.now() - lastRemove < 400) return;
        lastRemove = Date.now();
        S[list] = S[list].filter((q) => q !== c); if (list === 'exist') { S.variants = null; cancelJob(); }
        save(); renderAll(); showUndo(list, c);
      });
      ch.appendChild(x);
      box.appendChild(ch);
    }
    const add = document.createElement('button'); add.className = 'add'; add.type = 'button'; add.innerHTML = '+<span class="t"> Fräser</span>'; add.setAttribute('aria-label', list === 'exist' ? 'vorhandenen Fräser hinzufügen' : 'Fräser als Ergänzung hinzufügen');
    add.addEventListener('click', () => {
      const f = document.createElement('span'); f.className = 'addform';
      const i = document.createElement('input'); i.type = 'text'; i.inputMode = 'decimal'; i.placeholder = '°'; i.setAttribute('aria-label', 'Flankenwinkel in Grad');
      f.appendChild(i);
      add.replaceWith(f); i.focus();
      let done = false;
      const okb = document.createElement('button'); okb.type = 'button'; okb.className = 'okb'; okb.textContent = 'OK'; f.appendChild(okb);
      const hint = document.createElement('span'); hint.className = 'small'; f.appendChild(hint);
      let okDown = false;
      okb.addEventListener('pointerdown', (e) => { okDown = true; e.preventDefault(); });
      okb.addEventListener('click', () => { okDown = false; commit(true, false); i.focus(); });
      const commit = (ok, fromBlur) => {
        if (done) return;
        const raw = i.value.trim();
        if (ok && raw !== '') {
          const okNum = /^\d+([.,]\d+)?$/.test(raw);
          const v = okNum ? parseFloat(raw.replace(',', '.')) : NaN;
          if (v >= 0 && v <= 32 && addCut(list, v)) { done = true; if (list === 'exist') { S.variants = null; cancelJob(); } save(); renderAll(); return; }
          if (!fromBlur) {
            hint.textContent = !isFinite(v) ? 'Zahl eingeben' : (v < 0 || v > 32) ? '0 bis 32°' : 'schon vorhanden';
            i.select(); return;
          }
        }
        done = true; chipRow(box, list, hatched);
      };
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(true, false); if (e.key === 'Escape') commit(false, false); });
      i.addEventListener('blur', () => setTimeout(() => { if (!okDown && document.activeElement !== i) commit(true, true); }, 150));
    });
    // das „+“ steht nie allein in einer Zeile: es hängt am letzten Fräser, beide brechen nur gemeinsam um
    const tail = document.createElement('span'); tail.className = 'tail';
    if (box.lastElementChild) tail.appendChild(box.lastElementChild);
    tail.appendChild(add); box.appendChild(tail);
  };

  // ---------- Zielradius und Optimierung ----------
  const tLo = $('t-lo'), tHi = $('t-hi');
  const aLo = $('a-lo'), aHi = $('a-hi');
  const renderAngles = () => {
    $('a-val').textContent = `${fd(S.amin)} – ${fd(S.amax)}`;
    showPos(aLo, AS, S.amin, fd(S.amin)); showPos(aHi, AS, S.amax, fd(S.amax));
    setFill($('a-fill'), AS.toT(S.amin), AS.toT(S.amax));
  };
  const onAngle = (which, v) => {
    let lo = which === 'lo' ? v : S.amin, hi = which === 'hi' ? v : S.amax;
    if (lo > hi - 0.5) { if (which === 'lo') lo = hi - 0.5; else hi = lo + 0.5; }
    S.amin = lo; S.amax = hi; S.variants = null; cancelJob(); save(); renderAngles(); renderAll();
  };
  dualCtl(aLo, aHi, AS, onAngle, (w) => (w === 'lo' ? S.amin : S.amax), (a, b) => { S.amin = a; S.amax = b; S.variants = null; cancelJob(); save(); renderAngles(); renderAll(); });
  const renderTarget = () => {
    const tv = $('t-val'); if (tv._close) tv._close();
    tv.textContent = S.tlo === S.thi ? `R ${fmt(S.tlo)} mm` : `R ${fmt(S.tlo)} – ${fmt(S.thi)} mm`;
    tv.setAttribute('aria-label', `Zielradius ${tv.textContent}, antippen zum Eintippen`);
    showPos(tLo, RS, S.tlo, `R ${fmt(S.tlo)} mm`); showPos(tHi, RS, S.thi, `R ${fmt(S.thi)} mm`);
    setFill($('t-fill'), RS.toT(S.tlo), RS.toT(S.thi));
  };
  const onTarget = (which, v) => {
    let lo = which === 'lo' ? v : S.tlo, hi = which === 'hi' ? v : S.thi;
    if (lo > hi) { if (which === 'lo') hi = lo; else lo = hi; }
    S.tlo = lo; S.thi = hi; S.variants = null; cancelJob(); save(); renderTarget(); renderAll();
  };
  // Direkteingabe: Zahl antippen, ein Wert oder ein Bereich („1500“, „1000-2000“), bestätigen mit Enter oder OK
  const editVal = (box, cfg) => {
    box.classList.add('edit'); box.tabIndex = 0; box.setAttribute('role', 'button');
    const open = () => {
      if (box.querySelector('input')) return;
      const f = document.createElement('span'); f.className = 'addform';
      const i = document.createElement('input'); i.type = 'text'; i.value = cfg.get(); i.setAttribute('aria-label', cfg.label); i.className = 'vin';
      i.autocomplete = 'off'; i.spellcheck = false;
      const okb = document.createElement('button'); okb.type = 'button'; okb.className = 'okb'; okb.textContent = 'OK';
      const hint = document.createElement('span'); hint.className = 'vhint'; hint.setAttribute('aria-live', 'polite');
      f.append(i, okb, hint);
      box.removeAttribute('role'); box.removeAttribute('aria-label'); box.removeAttribute('tabindex');
      box.replaceChildren(f); box.classList.add('open'); i.focus(); i.select();
      let done = false;
      // schließen, ohne zu übernehmen; renderWidth/renderTarget rufen das auf, wenn währenddessen am Regler gezogen wird
      box._close = () => { done = true; box._close = null; box.classList.remove('open'); box.setAttribute('role', 'button'); box.tabIndex = 0; };
      const finish = (refocus) => { if (box._close) box._close(); cfg.render(); if (refocus) box.focus(); };
      const commit = (ok, fromBlur) => {
        if (done) return;
        if (!ok) { finish(true); return; }
        const vals = cfg.parse(i.value);
        if (!vals || vals.some((v) => v < cfg.min || v > cfg.max)) {
          if (fromBlur) { finish(false); return; }
          hint.textContent = !vals ? `Bitte eine Zahl oder einen Bereich, z. B. ${cfg.example}` : `Bitte ${cfg.range}`;
          i.select(); return;
        }
        if (box._close) box._close();
        cfg.apply(Math.min(...vals), Math.max(...vals));
        if (!fromBlur) box.focus();
      };
      // OK behält den Fokus im Feld, damit kein vorzeitiges Verlassen ausgelöst wird
      okb.addEventListener('pointerdown', (e) => e.preventDefault());
      okb.addEventListener('click', (e) => { e.stopPropagation(); commit(true, false); });
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(true, false); if (e.key === 'Escape') commit(false, false); e.stopPropagation(); });
      f.addEventListener('focusout', (e) => { if (!f.contains(e.relatedTarget)) commit(true, true); });
    };
    box.addEventListener('click', open);
    box.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !box.querySelector('input')) { e.preventDefault(); open(); } });
  };
  // Eingabe lesen: ein Wert oder zwei, getrennt durch Bindestrich, Gedankenstrich, Minus oder „bis“; Leerzeichen als Tausendertrennung
  const parseVals = (txt, step, dotThousands) => {
    const raw = txt.replace(/[\u00A0\u202F]/g, ' ').replace(/R|mm/gi, '').trim();
    if (!raw || /^[-–—−]/.test(raw)) return null;
    const parts = raw.split(/\s*(?:–|—|−|-|bis)\s*/i);
    if (parts.length > 2 || parts.some((x) => x === '')) return null;
    const nums = parts.map((x) => {
      let t = x.trim();
      if (/^\d{1,3}( \d{3})+([.,]\d+)?$/.test(t)) t = t.replace(/ /g, '');
      if (dotThousands && /^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
      t = t.replace(',', '.');
      return /^\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN;
    });
    if (nums.some((v) => !isFinite(v))) return null;
    return nums.map((v) => r1(Math.round(v / step) * step));
  };
  editVal($('t-val'), {
    label: 'Zielradius eintippen', min: 30, max: 5000, example: '1500 oder 1000-2000', range: '30 bis 5 000 mm',
    parse: (t) => parseVals(t, 1, true),
    get: () => (S.tlo === S.thi ? `${S.tlo}` : `${S.tlo}-${S.thi}`),
    render: () => renderTarget(),
    apply: (lo, hi) => { S.tlo = lo; S.thi = hi; S.variants = null; cancelJob(); save(); renderTarget(); renderAll(); },
  });
  editVal($('bw-val'), {
    label: 'Lamellenbreite eintippen', min: 20, max: 60, example: '27,2 oder 20-40', range: '20 bis 60 mm',
    parse: (t) => parseVals(t, 0.1, false),
    get: () => (S.bmin === S.bmax ? fw(S.bmin) : `${fw(S.bmin)}-${fw(S.bmax)}`),
    render: () => renderWidth(),
    apply: (lo, hi) => { S.bmin = lo; S.bmax = hi; S.variants = null; cancelJob(); save(); renderWidth(); renderAll(); },
  });
  dualCtl(tLo, tHi, RS, onTarget, (w) => (w === 'lo' ? S.tlo : S.thi), (a, b) => { S.tlo = a; S.thi = b; S.variants = null; cancelJob(); save(); renderTarget(); renderAll(); });
  // Rechnung im Hintergrund (Web Worker), damit die Seite nicht einfriert; Fallback ohne Worker
  let worker = null, job = 0, running = null, noWorker = false, lastMsg = null;
  const optBtn = $('opt');
  const makeWorker = () => {
    try {
      const src = `const KV = (${KVF.toString()})();
self.onmessage = (e) => {
  const d = e.data, o = { step: d.step, amin: d.amin, amax: d.amax };
  KV.setLock(d.lock);
  if (d.kind === 'opt') {
    const res = KV.optimize(d.exist, d.tlo, d.thi, d.bmin, d.bmax, { ...o, nmax: d.nmax, seeds: d.seeds, onStep: (r, n) => self.postMessage({ id: d.id, kind: 'opt', n, r }) });
    const last = res.results[res.results.length - 1];
    if (res.results.length && last.cov < 1) {
      self.postMessage({ id: d.id, kind: 'opt', needWide: true });
      self.postMessage({ id: d.id, kind: 'opt', wide: KV.widen(d.exist, d.tlo, d.thi, d.bmin, d.bmax, { ...o, maxN: d.nmax }) });
    }
    self.postMessage({ id: d.id, kind: 'opt', done: true });
    return;
  }
};`;
      return new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    } catch (e) { return null; }
  };
  const busy = (kind) => {
    running = kind;
    optBtn.disabled = kind !== null;
    optBtn.textContent = kind === 'opt' ? 'rechnet …' : 'Fräser vorschlagen';
  };
  const onResult = (d) => {
    if (d.id !== job) return;
    if (d.kind === 'opt') {
      if (d.done) { busy(null); S.opt.done = true; }
      else if (d.needWide) S.opt.needWide = true;
      else if ('wide' in d) S.opt.wide = d.wide;
      else S.opt.rows[d.n - 1] = d.r;
      renderAll(); showList(); return;
    }
  };
  const runSync = (msg) => {
    setTimeout(() => {
      if (msg.id !== job) return;
      if (msg.kind === 'opt') {
        const o = { step: msg.step, amin: msg.amin, amax: msg.amax };
        const res = KV.optimize(msg.exist, msg.tlo, msg.thi, msg.bmin, msg.bmax, { ...o, nmax: msg.nmax, seeds: msg.seeds, onStep: (r, n) => onResult({ id: msg.id, kind: 'opt', n, r }) });
        const last = res.results[res.results.length - 1];
        if (res.results.length && last.cov < 1) {
          onResult({ id: msg.id, kind: 'opt', needWide: true });
          setTimeout(() => { if (msg.id !== job) return; onResult({ id: msg.id, kind: 'opt', wide: KV.widen(msg.exist, msg.tlo, msg.thi, msg.bmin, msg.bmax, { ...o, maxN: msg.nmax, okLimit: 10000 }) }); onResult({ id: msg.id, kind: 'opt', done: true }); }, 30);
          return;
        }
        onResult({ id: msg.id, kind: 'opt', done: true }); return;
      }
    }, 30);
  };
  const start = (kind) => {
    job++;
    if (worker && running) { worker.terminate(); worker = null; }
    if (!worker && !noWorker) {
      worker = makeWorker();
      if (worker) {
        worker.onmessage = (e) => onResult(e.data);
        worker.onerror = () => { if (worker) worker.terminate(); worker = null; noWorker = true; runSync(lastMsg); };
      }
    }
    const la = lockAdd();
    const msg = { id: job, kind, exist: [...S.exist, ...la], tlo: S.tlo, thi: S.thi, bmin: S.bmin, bmax: S.bmax, step: S.step, nmax: S.nmax, amin: S.amin, amax: S.amax, lock: S.lock, seeds: [S.added.filter((c) => !la.includes(c))] };
    lastMsg = msg;
    if (kind === 'opt') S.opt = { rows: [], done: false, nmax: S.nmax, base: KV.optimize(msg.exist, S.tlo, S.thi, S.bmin, S.bmax, { nmax: 0 }).base };
    busy(kind);
    renderAll();
    if (worker) worker.postMessage(msg); else runSync(msg);
    if (kind === 'opt') { followList = true; showList(); }
  };
  // auf dem Handy kann die Liste unter dem Bildrand liegen: so weit scrollen, dass sie sichtbar wird, unter der angehefteten Steuerung.
  // Die Liste wächst, während gerechnet wird; deshalb wird nach jeder neuen Zeile nachgezogen, bis die Rechnung fertig ist.
  let followList = false;
  const showList = () => {
    if (!followList || matchMedia('(min-width: 1100px)').matches) return;
    if (!running) followList = false;
    const ctrl = document.querySelector('.ctrl'), list = $('opt-list');
    list.style.scrollMarginTop = (getComputedStyle(ctrl).position === 'sticky' ? ctrl.getBoundingClientRect().height : 0) + 8 + 'px';
    list.style.scrollMarginBottom = '16px';
    requestAnimationFrame(() => list.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };
  const runOptimize = () => start('opt');
  // jede Eingabeänderung verwirft eine laufende Rechnung und das Optimierungsergebnis
  const cancelJob = () => { S.opt = null; if (running) { job++; if (worker) { worker.terminate(); worker = null; } busy(null); } };
  optBtn.addEventListener('click', runOptimize);
  const renderN = () => { $('n-v').textContent = S.nmax; $('n-m').disabled = S.nmax <= 1; $('n-p').disabled = S.nmax >= 5; };
  const setN = (d) => { S.nmax = Math.min(Math.max(S.nmax + d, 1), 5); if (running === 'opt') cancelJob(); else S.opt = null; save(); renderN(); renderAll(); };
  $('n-m').addEventListener('click', () => setN(-1));
  $('n-p').addEventListener('click', () => setN(1));
  const renderStep = () => { $('st-v').textContent = fd(S.step); $('st-m').disabled = S.step <= 0.1 + 1e-9; $('st-p').disabled = S.step >= 1 - 1e-9; };
  const setStep = (d) => { S.step = Math.min(Math.max(Math.round((S.step + d) * 10) / 10, 0.1), 1); S.variants = null; cancelJob(); save(); renderStep(); renderAll(); };
  $('st-m').addEventListener('click', () => setStep(-0.1));
  $('st-p').addEventListener('click', () => setStep(0.1));

  const axisMax = (u, maxTicks = 6) => {
    const hi = Math.max(S.thi, ...u.map((s) => s[1]), 100);
    let step = 1;
    for (let e = 1; ; e *= 10) { const s = [1, 2, 5].map((k) => k * e).find((s) => Math.ceil(hi / s) + 1 <= maxTicks); if (s) { step = s; break; } }
    return { max: Math.ceil(hi / step) * step, step };
  };

  const renderOpt = () => {
    // je Anzahl zusätzlicher Fräser eine Zeile; die Erklärung steht in der Info-Blase bei „Ergänzen“
    const box = $('opt-list');
    box.replaceChildren();
    if (!S.opt) return;
    const none = S.tlo === S.thi ? 'nicht erreichbar' : 'deckt nichts ab';
    const desc = (r) => r.cov > 0 && S.tlo === S.thi ? `Lamelle ${mm1(Math.ceil(r.mean * 10 - 1e-6) / 10)} mm` : r.cov > 0 ? `Ø ${r.mean.toFixed(1).replace('.', ',')} mm · max ${wUp(r.worst)} mm` + (r.cov < 1 ? ` · deckt ${Math.floor(r.cov * 100)} %` : '') : none;
    const line = (k, content) => { const row = document.createElement('div'); row.className = 'orow'; const s = document.createElement('span'); s.className = 'small num'; s.textContent = k; row.appendChild(s); row.appendChild(content); box.appendChild(row); };
    const txtEl = (t) => { const e = document.createElement('span'); e.className = 'msg'; e.textContent = t; return e; };
    let prev = S.opt.base;
    for (let n = 1; n <= S.opt.nmax; n++) {
      const r = S.opt.rows[n - 1];
      if (!r) { line(n, txtEl(S.opt.done ? 'keine weiteren Winkel im Bereich' : 'rechnet …')); continue; }
      if (r.cov === 0) { line(n, txtEl(none)); prev = r; continue; }
      const better = !prev || prev.cov === 0 || Math.floor(r.cov * 100) > Math.floor(prev.cov * 100) || (Math.floor(r.cov * 100) === Math.floor(prev.cov * 100) && Math.round(r.mean * 10) < Math.round(prev.mean * 10));
      if (!better) { line(n, txtEl('keine weitere Verbesserung')); continue; }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vbtn';
      b.setAttribute('aria-pressed', sameSet([...lockAdd(), ...r.combo], S.added) ? 'true' : 'false');
      for (const c of r.combo) { b.appendChild(swatch(colfor(c), true)); const t = document.createElement('span'); t.textContent = '+' + fd(c); b.appendChild(t); }
      const w = document.createElement('span'); w.className = 'w'; w.textContent = desc(r); b.appendChild(w);
      b.addEventListener('click', () => { S.added = KV.uniq([...lockAdd(), ...r.combo]); save(); renderAll(); });
      line(n, b); prev = r;
    }
    if (S.opt.needWide) {
      const row = document.createElement('div'); row.className = 'orow';
      const s0 = document.createElement('span'); s0.className = 'small'; row.appendChild(s0);
      const wd = S.opt.wide;
      if (wd === undefined) row.appendChild(txtEl('ganz erreichbar mit breiterer Lamelle? rechnet …'));
      else if (!wd) row.appendChild(txtEl(`auch mit Lamelle bis 60 mm und ${S.opt.nmax} Fräsern nicht ganz erreichbar`));
      else {
        const combo = wd.variant ? wd.variant.combo : [];
        const b = document.createElement('button'); b.type = 'button'; b.className = 'vbtn';
        const t0 = document.createElement('span'); t0.textContent = `ganz erreichbar mit Lamelle bis ${wd.bmax} mm`; b.appendChild(t0);
        for (const c of combo) { b.appendChild(swatch(colfor(c), true)); const t = document.createElement('span'); t.textContent = '+' + fd(c); b.appendChild(t); }
        b.title = 'übernimmt die Lamellenbreite und sucht die Vorschläge neu';
        b.addEventListener('click', () => { S.bmax = wd.bmax; S.added = KV.uniq([...lockAdd(), ...combo]); save(); renderWidth(); start('opt'); });
        row.appendChild(b);
      }
      box.appendChild(row);
    }
  };

  // ---------- Abdeckung ----------
  const renderChart = (grs, uAll, uEx, ax) => {
    const box = $('chart'), pointMode = S.bmin === S.bmax;
    const W = Math.max(box.clientWidth, 280), wide = W >= 620 || matchMedia('(min-width: 1100px)').matches;
    const lane = grs.length > 16 ? 14 : grs.length > 11 ? 16 : 22;
    const XL = wide ? 220 : 0, x1 = W - 2;
    const X = (r) => XL + (x1 - XL) * Math.min(Math.max(r, 0), ax.max) / ax.max;
    const s = el('svg', { width: W, viewBox: `0 0 ${W} 100`, role: 'img', 'aria-label': 'Abdeckung der Radien je Fräserpaar' });
    const defs = el('defs', {}, s);
    hatchDef(defs, 'hatchE', 7, 3.6);
    const gr = el('linearGradient', { id: 'rg', gradientUnits: 'userSpaceOnUse', x1: XL, y1: 0, x2: x1, y2: 0 }, defs);
    for (let k = 0; k <= 48; k++) { const f = k / 48; el('stop', { offset: f, 'stop-color': rcol(f * ax.max) }, gr); }
    const gGrid = el('g', {}, s), gTarget = el('g', {}, s), g = el('g', {}, s);
    const bar = (a, b, y, h, hatched) => {
      if (!(isFinite(a) && isFinite(b)) || b < a) return;
      let xa = X(a), xb = X(b);
      // einzelne Radien (Lamellenbreite auf einem Wert) und sehr kurze Bereiche als Strich
      // als Strich ist eine Schraffur nicht lesbar: Ergänzungen dort heller statt schraffiert
      if (xb - xa < 3) {
        if (!pointMode) { if (xb - xa < 0.5) return; }
        else { const m = (xa + xb) / 2; xa = m - 1.5; xb = m + 1.5; if (hatched) { el('rect', { x: xa.toFixed(1), y, width: 3, height: h, fill: 'url(#rg)', 'fill-opacity': 0.45 }, g); return; } }
      }
      el('rect', { x: xa.toFixed(1), y, width: (xb - xa).toFixed(1), height: h, fill: 'url(#rg)', 'fill-opacity': hatched ? 0.8 : 1 }, g);
      if (hatched) el('rect', { x: xa.toFixed(1), y, width: (xb - xa).toFixed(1), height: h, fill: 'url(#hatchE)' }, g);
    };
    const mark = (x, y, hatched) => { el('rect', { x, y: y - 10, width: 10, height: 10, fill: C.mu }, g); if (hatched) for (let k = -10; k < 10; k += 5) ln(g, x + k, y, x + k + 10, y - 10, C.bg, 1.8); };
    let y = 44;
    const top = y;
    // Gesamt
    if (wide) txt(g, 0, y + 12, 'Gesamt', 11);
    else { txt(g, 0, y, 'Gesamt', 11); y += 10; }
    for (const [a, b] of uAll) {
      if (pointMode) { bar(a, b, y, 16, !uEx.some(([c, d]) => c <= a + 1e-6 && d >= b - 1e-6)); continue; }
      let cur = a;
      for (const [c, d] of [...uEx, [b, b]]) {
        const lo = cur, hi = Math.min(c, b);
        if (hi > lo + 1) bar(lo, hi, y, 16, true);
        const sl = Math.max(c, a), sh = Math.min(d, b);
        if (sh > sl + 1) bar(sl, sh, y, 16, false);
        cur = Math.max(cur, d);
      }
    }
    // Beschriftung der Bereiche, bei Platzmangel eine Zeile tiefer
    // Beschriftung der Bereiche: neben den Balken, wenn alle sauber Platz haben, sonst gemeinsam in einer Zeile darunter
    let extra = 0;
    const cw = 6.7, labs = pointMode ? fmtAll(uAll.map(([a]) => a)).map((t) => `R ${t}`) : uAll.map(([a, b]) => `R ${fmt(a)} – ${fmt(b)}`), place = [];
    let ok = wide, lastEnd = -Infinity;
    for (let i = 0; ok && i < uAll.length; i++) {
      const [a, b] = uAll[i], w = labs[i].length * cw;
      const nextX = i + 1 < uAll.length ? X(uAll[i + 1][0]) : x1 + 1, prevX = i > 0 ? X(uAll[i - 1][1]) : -Infinity;
      let l = X(b) + 10, r = l + w;
      if (r < nextX - 6 && r <= x1 && l > lastEnd + 12) { place.push([l, 'start']); lastEnd = r; continue; }
      r = X(a) - 10; l = r - w;
      if (l >= 0 && l > Math.max(prevX, lastEnd) + 6) { place.push([r, 'end']); lastEnd = X(b); continue; }
      ok = false;
    }
    if (ok) place.forEach(([x, anchor], i) => txt(g, x, y + 13, labs[i], 11, C.fg, anchor));
    else if (uAll.length) {
      // passt die Liste nicht in eine Zeile, nur Spanne und Anzahl
      let line = labs.join('  ·  ');
      if (pointMode && line.length * cw > x1 - XL) line = `R ${fmt(uAll[0][0])} bis ${fmt(uAll[uAll.length - 1][1])}, ${uAll.length} einzelne Radien`;
      txt(g, XL, y + 36, line, 11, C.fg, 'start', { class: 'num' }); extra = 20;
    }
    if (!uAll.length) {
      // Meldung ohne Paar: nach Wörtern umbrechen, damit sie auch schmal ganz lesbar bleibt
      const words = noPairMsg().replace(/\.$/, '').split(' '), lines = [''];
      for (const w of words) { const t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (t.length * cw > x1 - XL && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; }
      lines.forEach((l, i) => txt(g, XL, y + 13 + i * 16, l, 11, C.mu));
      extra = (lines.length - 1) * 16;
    }
    y += (wide ? 34 : 40) + extra;
    ln(g, 0, y - 14, x1, y - 14, C.rule, 1);
    for (const grp of grs) {
      if (wide) {
        mark(0, y + 10, grp.isNew);
        el('title', {}, txt(g, 18, y + 10, pairShort(grp), 11, C.mu)).textContent = pairTxt(grp);
        txt(g, XL - 14, y + 10, `Knick ${fd(grp.d)}`, 11, C.mu, 'end');
      } else {
        mark(0, y + 2, grp.isNew);
        txt(g, 18, y + 2, `Knick ${fd(grp.d)}  ·  ${pairShort(grp)}`, 11, C.mu);
        y += 10;
      }
      const uN = KV.union(grp.pairs.filter((p) => p.isNew).map((p) => p.range));
      const uO = KV.union(grp.pairs.filter((p) => !p.isNew).map((p) => p.range));
      for (const [p, q] of uN) bar(p, q, y, 10, true);
      for (const [p, q] of uO) bar(p, q, y, 10, false);
      if (!uN.length && !uO.length) txt(g, XL, y + 9, 'Lamelle zu schmal für diese Flanken', 11, C.mu);
      y += wide ? lane : 30;
    }
    const yax = y + 2;
    // Ziel
    if (S.tlo === S.thi) ln(gTarget, X(S.tlo), top - 22, X(S.tlo), yax - 8, C.fg, 1, { 'stroke-dasharray': '3 4' });
    else el('rect', { x: X(S.tlo).toFixed(1), y: top - 22, width: Math.max(X(S.thi) - X(S.tlo), 1).toFixed(1), height: yax - top + 14, fill: '#FFFFFF', 'fill-opacity': 0.04, stroke: C.mu, 'stroke-width': 0.8, 'stroke-dasharray': '3 4' }, gTarget);
    // am rechten Rand links neben die Linie
    if (S.tlo === S.thi && X(S.tlo) > x1 - 40) txt(gTarget, X(S.tlo) - 6, top - 28, 'Ziel', 11, C.mu, 'end'); else txt(gTarget, X(S.tlo) + 6, top - 28, 'Ziel', 11, C.mu);
    for (let t = 0; t <= ax.max; t += ax.step) {
      ln(gGrid, X(t), top - 16, X(t), yax, C.grid, 1);
      const anchor = t === 0 && !wide ? 'start' : t === ax.max ? 'end' : 'middle';
      txt(g, X(t), yax + 20, fmt(t), 11, C.mu, anchor);
    }
    txt(g, x1, yax + 42, 'R auf Mittelachse in mm', 11, C.mu, 'end');
    const Hh = yax + 52;
    s.setAttribute('viewBox', `0 0 ${W} ${Hh}`); s.setAttribute('height', Hh);
    box.replaceChildren(s);
  };

  // ---------- Paare für einen einzelnen Zielradius ----------
  // je Paar genau eine nötige Lamellenbreite; außerhalb der eingestellten Breite mit Abstand, bis 60 mm
  const BABS = [20, 60];
  const pairRows = (R) => {
    const ex = new Set(KV.uniq(S.exist)), rows = [];
    for (const p of KV.pairs([...S.exist, ...S.added])) {
      const bx = KV.bneed(R, p.hi, p.lo);
      // erst auf 0,1 mm aufrunden, dann einstufen, damit Breite und Abstand zusammenpassen
      const b = Math.ceil(bx * 10 - 1e-6) / 10;
      if (b < KV.bLow(BABS[0], p.hi, p.lo) - 0.05 || b > BABS[1] + 1e-9) continue;
      const lo = KV.bLow(S.bmin, p.hi, p.lo);
      const off = b < lo - 0.05 ? Math.round((b - lo) * 10) / 10 : b > S.bmax + 1e-9 ? Math.round((b - S.bmax) * 10) / 10 : 0;
      p.isNew = !(ex.has(p.hi) && ex.has(p.lo));
      rows.push({ p, b, bx, off });
    }
    return rows.sort((x, y) => (!!x.off - !!y.off) || (x.off ? Math.abs(x.off) - Math.abs(y.off) : x.b - y.b));
  };

  // ---------- Szenarien ----------
  const mm1 = (v) => v.toFixed(1).replace('.', ',');
  const renderScenarios = (grs, uAll) => {
    const box = $('scen');
    box.replaceChildren();
    const single = S.tlo === S.thi;
    
    const geo = (c) => {
      const all = [...c.w.lams.flatMap((l) => l.poly), ...c.w.backA, ...c.w.backB];
      const xs = all.map((p) => -p[0]), ys = all.map((p) => p[1]);
      return Object.assign(c, { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) });
    };
    let cells;
    if (!single) $('scen-hint').textContent = 'im Zielbereich, je Radius die schmalste Lamelle';
    if (single) {
      // einzelner Zielradius: je Paar eine Zelle mit diesem Radius; außerhalb der eingestellten Breite grau mit Abstand
      // graue Paare nur, wenn keins in die eingestellte Breite passt (Simon, 05.12.2026)
      const R = S.tlo, rows = pairRows(R), fit = rows.filter((r) => !r.off);
      const bwT = S.bmin === S.bmax ? `${fw(S.bmin)} mm` : `${fw(S.bmin)} – ${fw(S.bmax)} mm`;
      $('scen-hint').textContent = !rows.length ? '' : fit.length ? `Fräserpaare für R ${fmt(R)} mm bei ${bwT}` + (S.lock === null ? ' · Fräser antippen, um eine Seite festzusetzen' : '') : `kein Paar passt bei ${bwT}, grau mit anderer Breite`;
      cells = (fit.length ? fit : rows).map((r) => geo({
        R, p: r.p, grey: !!r.off, lab: fmt(R), w: KV.wall(r.p.hi, r.p.lo, r.bx),
        right: `Lamelle ${mm1(r.b)} mm`,
        sub: `${fd(r.p.hi)} / ${fd(r.p.lo)}` + (r.off ? ` · ${mm1(Math.abs(r.off))} mm ${r.off > 0 ? 'breiter' : 'schmaler'} als eingestellt` : ''),
        rest: r.off ? ` · ${mm1(Math.abs(r.off))} mm ${r.off > 0 ? 'breiter' : 'schmaler'} als eingestellt` : '',
      }));
    } else {
      // nötige Breite auf 0,1 mm aufgerundet; nur an den Grenzen der eingestellten Breite wird ein Rechenrest unter 0,01 mm übergangen
      const edgeW = (b) => (Math.abs(b - S.bmin) < 0.01 ? S.bmin : Math.abs(b - S.bmax) < 0.01 ? S.bmax : Math.ceil(b * 10 - 1e-6) / 10);
      const radii = KV.scenarioRadii(S.tlo, S.thi, uAll, 12, S.bmin === S.bmax), rlab = S.bmin === S.bmax ? fmtAll(radii) : fmtR(radii, radii.edges || []);
      cells = radii.map((R, i) => {
        const hit = KV.best(R, grs, S.bmin, S.bmax);
        if (hit) return geo({ R, p: hit.p, grey: false, lab: rlab[i], w: KV.wall(hit.p.hi, hit.p.lo, hit.b), right: `Lamelle ${mm1(edgeW(hit.b))} mm`, sub: `${fd(hit.p.hi)} / ${fd(hit.p.lo)}` });
        // gedachte Wand mit schmalster Lamelle bei 15°, nur grau
        const bm = KV.bmid(S.bmin, 15, 15);
        const dd = 2 * Math.asin(Math.min(bm / (2 * R), 1)) * 180 / Math.PI;
        return geo({ R, p: null, grey: true, lab: rlab[i], w: KV.wall(15, 15 - dd, S.bmin), right: '', sub: 'nicht abbildbar' });
      });
    }
    const cols = getComputedStyle(box).gridTemplateColumns.split(' ').length || 2;
    const VW = Math.max(220, ...cells.map((c) => c.maxX - c.minX + 8)), PAD = 4;
    for (let r0 = 0; r0 < cells.length; r0 += cols) {
      const row = cells.slice(r0, r0 + cols);
      const hmax = Math.max(...row.map((c) => c.maxY - c.minY)) + 2 * PAD;
      for (const c of row) {
        const off = c.grey, i = cells.indexOf(c);
        const cell = document.createElement('div'); cell.className = 'cell' + (off ? ' off' : '');
        const cx = (c.minX + c.maxX) / 2;
        const s = el('svg', { viewBox: `${(cx - VW / 2).toFixed(2)} ${(c.minY - PAD).toFixed(2)} ${VW} ${hmax.toFixed(2)}`, role: 'img', 'aria-label': single ? `R ${c.lab}, ${c.sub}, ${c.right}` : (c.p ? `R ${c.lab} mit ${c.sub}, ${c.right}` : `R ${c.lab}, nicht abbildbar`) });
        const defs = el('defs', {}, s);
        const hid = 'hS' + r0 + '_' + i;
        hatchDef(defs, hid, 4.4, 2.2);
        const ca = off ? '#3A3A38' : rcol(c.R), cb = off ? '#303030' : darker(ca, 0.8);
        for (const k of ['backA', 'backB']) el('polygon', { points: pts(c.w[k]), fill: off ? '#262625' : C.back }, s);
        for (const l of c.w.lams) {
          el('polygon', { points: pts(l.poly), fill: l.kind === 'A' ? ca : cb, stroke: C.bg, 'stroke-width': 0.8, 'vector-effect': 'non-scaling-stroke' }, s);
          if (c.p && c.p.isNew) el('polygon', { points: pts(l.poly), fill: `url(#${hid})` }, s);
        }
        cell.appendChild(s);
        const t = document.createElement('div');
        const head = document.createElement('div'); head.className = 'head';
        const r = document.createElement('span'); r.className = 'r'; r.textContent = 'R ' + c.lab; head.appendChild(r);
        t.appendChild(head);
        // Lamellenbreite immer in der Unterzeile vor dem Paar, damit jede Zelle gleich aufgebaut ist
        const pre = c.right ? c.right + ' · ' : '';
        const sub = document.createElement('div'); sub.className = 'sub'; sub.textContent = pre + c.sub;
        // festgesetzter Winkel mit Schloss
        if (c.p && S.lock !== null && (isLocked(c.p.hi) || isLocked(c.p.lo))) {
          const ang = (a) => { const f = document.createDocumentFragment(); f.append(fd(a)); if (isLocked(a)) { const k = document.createElement('span'); k.className = 'lki'; k.innerHTML = LOCK_SVG; f.append(k); } return f; };
          sub.replaceChildren(pre, ang(c.p.hi), ' / ', ang(c.p.lo), c.rest || '');
        }
        t.appendChild(sub);
        cell.appendChild(t);
        box.appendChild(cell);
      }
    }
    const nOk = cells.filter((c) => !c.grey).length;
    $('scen-sum').textContent = single ? (nOk ? `${nOk} ${nOk === 1 ? 'Fräserpaar' : 'Fräserpaare'} für R ${fmt(S.tlo)}` : `kein Fräserpaar für R ${fmt(S.tlo)}`) : (cells.length ? `${cells.length} ${cells.length === 1 ? 'Szenario' : 'Szenarien'}` : 'keine Szenarien');
    if (!cells.length) {
      const m = document.createElement('div'); m.className = 'msg'; m.style.gridColumn = '1 / -1';
      const anyPair = KV.pairs([...S.exist, ...S.added]).length > 0;
      m.textContent = !anyPair ? noPairMsg()
        : single ? `R ${fmt(S.tlo)} mm ist ${S.lock !== null ? `mit festgesetztem ${fd(S.lock)}` : 'mit diesen Fräsern'} auch zwischen 20 und 60 mm Lamellenbreite nicht erreichbar.`
        : `Bei ${fw(S.bmin)} mm Lamelle ergibt kein Fräserpaar${S.lock !== null ? ` mit ${fd(S.lock)}` : ''} einen Radius im Ziel.`;
      box.appendChild(m);
    }
  };

  // ---------- Vorgaben und Ergänzen ein- und ausklappen (Handy) ----------
  // Vorgaben startet offen, Ergänzen zu; der letzte Zustand bleibt gespeichert
  const accordion = (box, head, key, dflt, onOpen) => {
    let closed = dflt;
    try { const v = localStorage.getItem(key); if (v !== null) closed = v === '1'; } catch (e) { /* ohne Speicher */ }
    const apply = () => {
      box.classList.toggle('collapsed', closed);
      head.setAttribute('aria-expanded', closed ? 'false' : 'true');
    };
    head.addEventListener('click', () => { closed = !closed; try { localStorage.setItem(key, closed ? '1' : '0'); } catch (e) { /* egal */ } apply(); if (!closed && onOpen) onOpen(); });
    apply();
  };
  accordion(document.querySelector('.ctrl'), $('ctrl-head'), 'kv-collapsed', false);
  accordion($('s-erg'), $('erg-head'), 'kv-erg-collapsed', true);
  // Abdeckung und Szenarien starten offen; beim Aufklappen neu zeichnen, weil die Breite im eingeklappten Zustand fehlt
  accordion($('s-abdeckung'), $('abd-head'), 'kv-abd-collapsed', false, () => renderAll());
  accordion($('s-szenarien'), $('scen-head'), 'kv-scen-collapsed', false, () => renderAll());
  const renderSum = () => {
    const ex = KV.uniq(S.exist).map(fd).join(' '), ad = KV.uniq(S.added).map((c) => '+' + fd(c)).join(' ');
    const bw = S.bmin === S.bmax ? fw(S.bmin) : `${fw(S.bmin)} – ${fw(S.bmax)}`, rt = S.tlo === S.thi ? fmt(S.tlo) : `${fmt(S.tlo)} – ${fmt(S.thi)}`;
    $('ctrl-sum').textContent = `R ${rt} · ${bw} mm · ${ex}${ad ? ' ' + ad : ''}`;
    // festgesetzter Fräser in der Kurzzeile mit Schloss
    if (S.lock !== null) {
      const sum = $('ctrl-sum'), parts = [`R ${rt} · ${bw} mm ·`];
      const cuts = [...KV.uniq(S.exist).map((c) => [c, fd(c)]), ...KV.uniq(S.added).map((c) => [c, '+' + fd(c)])];
      sum.replaceChildren(parts[0]);
      for (const [c, t] of cuts) { sum.append(' ' + t); if (isLocked(c)) { const k = document.createElement('span'); k.className = 'lki'; k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'festgesetzt'); k.innerHTML = LOCK_SVG; sum.append(k); } }
    }
    $('erg-sum').textContent = `${ad || 'noch keine Ergänzung'} · ${$('a-val').textContent}`;
  };

  // ---------- Alles ----------
  // Hinweis über der Abdeckung, wenn das Ziel mit den gewählten Fräsern und Breiten nicht (ganz) erreichbar ist
  const renderReach = (uAll) => {
    const box = $('reach'), single = S.tlo === S.thi, oneW = S.bmin === S.bmax;
    const tl = single ? `Ziel R ${fmt(S.tlo)} mm` : `Ziel R ${fmt(S.tlo)} – ${fmt(S.thi)} mm`;
    const bw = oneW ? `${fw(S.bmin)} mm` : `${fw(S.bmin)} – ${fw(S.bmax)} mm`;
    const fest = S.lock !== null ? `festgesetztem ${fd(S.lock)}` : '';
    const mit = !fest ? 'mit den vorhandenen Fräsern' + (S.added.length ? ' und den Ergänzungen' : '')
      : S.added.length ? `mit ${fest}, den vorhandenen Fräsern und den Ergänzungen` : `mit ${fest} und den vorhandenen Fräsern`;
    // Kurzzeile der eingeklappten Abdeckung (Handy)
    const sum = (st) => { $('abd-sum').textContent = (S.lock !== null ? `${fd(S.lock)} fest · ` : '') + (uAll.length ? st : 'nichts erreichbar'); };
    let msg, opt = true;
    if (single) {
      // dieselbe Toleranz wie die Szenarien (nötige Breite auf 0,1 mm)
      if (pairRows(S.tlo).some((r) => !r.off)) { box.hidden = true; sum('Ziel erreichbar'); return; }
      sum('Ziel nicht erreichbar');
      msg = `${tl} ist ${mit} bei ${bw} Lamelle nicht erreichbar.`;
      if (oneW) { msg += ' Die Szenarien zeigen, welche Breite nötig wäre.'; opt = false; }
    } else if (oneW) {
      // eine einzelne Breite gibt je Paar nur einen Radius; einen Bereich deckt nur eine Breitenspanne ab
      const n = uAll.filter(([a]) => a >= S.tlo - 1e-6 && a <= S.thi + 1e-6).length;
      sum(n === 0 ? 'kein Radius im Ziel' : `${n} ${n === 1 ? 'Radius' : 'Radien'} im Ziel`);
      msg = `Bei einer einzelnen Lamellenbreite gibt jedes Fräserpaar genau einen Radius; ${n === 0 ? 'keiner liegt' : n === 1 ? 'einer davon liegt' : `${n} davon liegen`} im ${tl}. Einen Bereich deckt nur eine Breitenspanne ab.`;
      opt = false;
    } else {
      if (KV.covers(uAll, S.tlo, S.thi)) { box.hidden = true; sum('Ziel erreichbar'); return; }
      let part = 0;
      for (const [a, b] of uAll) { const o = Math.min(b, S.thi) - Math.max(a, S.tlo); if (o > 0) part += o; }
      const q = part / (S.thi - S.tlo), pct = Math.floor(q * 100);
      msg = `${tl} ist ${mit} bei ${bw} Lamelle ${pct >= 1 ? `zu ${pct} % erreichbar.` : q > 0 ? 'zu unter 1 % erreichbar.' : 'nicht erreichbar.'}`;
      sum(pct >= 1 ? `Ziel zu ${pct} %` : q > 0 ? 'Ziel zu unter 1 %' : 'Ziel nicht erreichbar');
    }
    const m = document.createElement('span'); m.textContent = msg + ' ';
    const parts = [m];
    // der Verweis auf die Vorschläge entfällt, sobald welche da sind
    if (opt && !S.opt) { const h = document.createElement('span'); h.className = 'mu'; h.textContent = S.added.length ? '„Fräser vorschlagen“ unter „Ergänzen“ sucht bessere Ergänzungen.' : '„Fräser vorschlagen“ unter „Ergänzen“ hilft weiter.'; parts.push(h); }
    box.replaceChildren(...parts); box.hidden = false;
  };
  let lastAx = null;
  // Warnhinweis unter Abdeckung und Szenarien, solange ein Fräser festgesetzt ist
  const renderLock = () => {
    for (const id of ['lock-abd', 'lock-scen']) {
      const e = $(id);
      if (S.lock === null) { e.hidden = true; continue; }
      e.innerHTML = `<span class="lki">${LOCK_SVG}</span><span>Nur Ergebnisse, bei denen eine Seite mit ${fd(S.lock)} entsteht.</span>`;
      e.hidden = false;
    }
  };
  const renderAll = () => {
    // die Festsetzung gilt nur, solange es den Fräser gibt
    if (S.lock !== null && !KV.uniq([...S.exist, ...S.added]).includes(KV.uniq([S.lock])[0])) { S.lock = null; save(); }
    KV.setLock(S.lock);
    renderLock();
    renderSum();
    chipRow($('chips-ex'), 'exist', false);
    chipRow($('chips-add'), 'added', true);
    const all = [...S.exist, ...S.added];
    const grs = KV.groups(S.exist, S.added, S.bmin, S.bmax);
    const uAll = KV.cover(all, S.bmin, S.bmax), uEx = KV.cover(S.exist, S.bmin, S.bmax);
    renderReach(uAll);
    // während des Ziehens bleibt die Achse stehen, solange alles hineinpasst; danach wird neu skaliert
    const need = Math.max(S.thi, ...uAll.map((q) => q[1]), 100);
    const ax = dragging && lastAx && need <= lastAx.max ? lastAx : axisMax(uAll, $('chart').clientWidth >= 620 ? 7 : 5);
    lastAx = ax;
    renderOpt();
    renderChart(grs, uAll, uEx, ax);
    renderScenarios(grs, uAll);
  };

  document.addEventListener('click', (e) => {
    const i = e.target.closest('.info');
    document.querySelectorAll('.info.open').forEach((x) => { if (x !== i) x.classList.remove('open'); });
    if (i) i.classList.toggle('open');
  });
  // eine Info-Blase, die über den rechten Rand ragen würde, nach links schieben (16 px Rand wie die Seite)
  const fitTip = (e) => {
    const i = e.target.closest && e.target.closest('.info'); if (!i) return;
    const tip = i.querySelector('.tip'); if (!tip) return;
    tip.style.marginLeft = '';
    requestAnimationFrame(() => {
      const r = tip.getBoundingClientRect(); if (!r.width) return;
      const over = r.right - (document.documentElement.clientWidth - 16);
      if (over > 0) tip.style.marginLeft = -Math.min(over, r.left - 16) + 'px';
    });
  };
  for (const ev of ['mouseover', 'focusin', 'click']) document.addEventListener(ev, fitTip);
  // gespeicherte Werte prüfen: außerhalb der Regler zurück auf Standard, sonst auf das Raster
  const okRange = (lo, hi, mn, mx, gap) => isFinite(lo) && isFinite(hi) && lo >= mn && hi <= mx && hi - lo >= gap;
  if (!okRange(S.tlo, S.thi, 30, 5000, 0)) { S.tlo = 1000; S.thi = 2000; }
  S.tlo = Math.round(S.tlo); S.thi = Math.max(Math.round(S.thi), S.tlo);
  if (!okRange(S.bmin, S.bmax, 20, 60, 0)) { S.bmin = 20; S.bmax = 40; }
  S.bmin = Math.round(S.bmin * 10) / 10; S.bmax = Math.max(Math.round(S.bmax * 10) / 10, S.bmin);
  S.step = [0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1].includes(S.step) ? S.step : 0.5;
  S.nmax = [1, 2, 3, 4, 5].includes(S.nmax) ? S.nmax : 3;
  if (!(S.amin >= 0 && S.amax <= 32 && S.amax - S.amin >= 0.5)) { S.amin = 10; S.amax = 20; }
  S.amin = Math.round(S.amin * 2) / 2; S.amax = Math.round(S.amax * 2) / 2;
  renderAngles();
  renderStep();
  renderN();
  renderWidth();
  renderTarget();
  renderDetail();
  renderAll();
  let rt = 0, lastW = 0;
  new ResizeObserver(() => {
    const w = $('chart').clientWidth;
    if (Math.abs(w - lastW) < 2) return; lastW = w;
    clearTimeout(rt); rt = setTimeout(renderAll, 80);
  }).observe($('chart'));
  // Skizze neu setzen, wenn sich die Spalte ändert (Desktop ↔ Handy, Schrift geladen)
  let pd = 0;
  new ResizeObserver(() => { cancelAnimationFrame(pd); pd = requestAnimationFrame(placeDetail); }).observe($('s-vorgaben'));
  if (document.fonts) document.fonts.ready.then(placeDetail);
})();
