// Planificador de rutas sin internet: metro/tren por Dijkstra sobre la red real + estimación de taxi y caminata.
const KM_LAT = 111.2, KM_LNG = 91.1;
export const km = (a, b) => Math.hypot((a[0] - b[0]) * KM_LAT, (a[1] - b[1]) * KM_LNG);
const PIE = 13.2;            // minutos por km en línea recta hasta una estación (incluye desvíos y semáforos)
// caminata de puerta a puerta, ajustada con 14 rutas reales de Google Maps
export const aPie = d => Math.max(2, Math.round(Math.min(d * 20, 2.5 + d * 15.5)));
const VIVO = {               // trenes que continúan en otra línea sin bajarse
  'A|KK': 'Sengakuji', 'A|KS': 'Oshiage', 'JA|R': 'Ōsaki', 'Z|TS': 'Oshiage', 'TY|F': 'Shibuya', 'TY|MM': 'Yokohama', 'KK|KK': 'Keikyū Kamata', 'KH|KH': 'Sanjō'
};
export function crearRed(rail) {
  const { S, L } = rail;
  const nodos = [];          // {s, l, i}
  const porEst = S.map(() => []);
  const ady = [];
  L.forEach((ln, l) => ln[8].forEach((s, i) => { const n = nodos.length; nodos.push({ s, l, i }); porEst[s].push(n); ady.push([]); }));
  const base = []; let acc = 0; L.forEach(ln => { base.push(acc); acc += ln[8].length; });
  L.forEach((ln, l) => {
    const seq = ln[8], v = ln[4];
    const une = (i, j) => {
      const d = km([S[seq[i]][2], S[seq[i]][3]], [S[seq[j]][2], S[seq[j]][3]]) * 1.12;
      const t = d / v * 60;
      ady[base[l] + i].push([base[l] + j, t, 0]); ady[base[l] + j].push([base[l] + i, t, 0]);
    };
    for (let i = 0; i + 1 < seq.length; i++) une(i, i + 1);
    if (ln[6]) une(seq.length - 1, 0);
  });
  // transbordos: misma estación o estaciones vecinas a pie
  for (let a = 0; a < S.length; a++) {
    for (const x of porEst[a]) for (const y of porEst[a]) if (x !== y) ady[x].push([y, 3.5, 1]);
    for (let b = a + 1; b < S.length; b++) {
      const d = km([S[a][2], S[a][3]], [S[b][2], S[b][3]]);
      if (d < 0.42) for (const x of porEst[a]) for (const y of porEst[b]) { const t = 2 + d * PIE; ady[x].push([y, t, 2]); ady[y].push([x, t, 2]); }
    }
  }
  return { S, L, nodos, porEst, ady };
}
const vivo = (red, a, b) => {
  const la = red.L[red.nodos[a].l][0], lb = red.L[red.nodos[b].l][0];
  const e = VIVO[la + '|' + lb] || VIVO[lb + '|' + la];
  return !!e && red.S[red.nodos[a].s][0] === e && red.nodos[a].l !== red.nodos[b].l;
};
// caminar los primeros 10 minutos cuesta poco; después pesa el doble
const pasos = w => w <= 10 ? w * 1.2 : 12 + (w - 10) * 2.1;
function buscar(red, A, B, pen, est) {
  const { S, L, nodos, porEst, ady } = red;
  const R = 1.9, ini = [], fin = new Map();
  S.forEach((s, i) => {
    const da = km(A, [s[2], s[3]]), db = km(B, [s[2], s[3]]);
    if (da < R) ini.push([i, da * PIE]);
    if (est ? db < 3.2 && est.includes(s[1]) : db < R) fin.set(i, db * PIE);
  });
  const N = nodos.length, dist = new Float64Array(N).fill(1e9), real = new Float64Array(N), prev = new Int32Array(N).fill(-1), tipo = new Int8Array(N);
  const heap = [];
  const push = (d, n) => { heap.push([d, n]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return t; };
  for (const [s, w] of ini) for (const n of porEst[s]) {
    const c = pasos(w) + L[nodos[n].l][5];
    if (c < dist[n]) { dist[n] = c; real[n] = w + L[nodos[n].l][5]; prev[n] = -1; push(c, n); }
  }
  let mejor = 1e9, mn = -1;
  while (heap.length) {
    const [d, n] = pop();
    if (d > dist[n] || d >= mejor) continue;
    const f = fin.get(nodos[n].s);
    if (f !== undefined && d + pasos(f) < mejor && prev[n] !== -1) { mejor = d + pasos(f); mn = n; }
    for (const [m, t, k] of ady[n]) {
      let c = d + t, r = real[n] + t;
      if (k) { const v = vivo(red, n, m); const w = v ? 0.5 : L[nodos[m].l][5]; c += (v ? 0.5 : pen + w) - (v ? t : 0); r += w - (v ? t : 0); }
      if (c < dist[m]) { dist[m] = c; real[m] = r; prev[m] = n; tipo[m] = k; push(c, m); }
    }
  }
  if (mn < 0) return null;
  const cam = []; for (let n = mn; n !== -1; n = prev[n]) cam.push(n); cam.reverse();
  const legs = [];
  const E = n => S[nodos[n].s], num = n => L[nodos[n].l][9][nodos[n].i];
  const w0 = km(A, [E(cam[0])[2], E(cam[0])[3]]);
  legs.push({ m: 'pie', a: E(cam[0])[0], aj: E(cam[0])[1], min: Math.max(1, Math.round(w0 * PIE)) });
  let i = 0, trans = 0;
  while (i < cam.length - 1) {
    const n = cam[i], nx = cam[i + 1];
    if (tipo[nx]) {
      if (vivo(red, n, nx)) { legs.push({ m: 'sigue', l: L[nodos[nx].l] }); }
      else { trans++; const d = km([E(n)[2], E(n)[3]], [E(nx)[2], E(nx)[3]]); legs.push({ m: 'cambio', a: E(nx)[0], aj: E(nx)[1], otra: nodos[n].s !== nodos[nx].s, min: Math.round(nodos[n].s !== nodos[nx].s ? 2 + d * PIE : 3.5) }); }
      i++; continue;
    }
    let j = i; const l = nodos[n].l; let t = 0;
    while (j < cam.length - 1 && !tipo[cam[j + 1]]) { t += km([E(cam[j])[2], E(cam[j])[3]], [E(cam[j + 1])[2], E(cam[j + 1])[3]]) * 1.12 / L[l][4] * 60; j++; }
    const seq = []; for (let q = i; q <= j; q++) seq.push([E(cam[q])[2], E(cam[q])[3]]);
    legs.push({ m: 'tren', k: L[l][0], n: L[l][1], c: L[l][2], op: L[l][3], de: E(n)[0], dej: E(n)[1], dn: num(n), a: E(cam[j])[0], aj: E(cam[j])[1], an: num(cam[j]), sig: E(cam[i + 1])[0], sigj: E(cam[i + 1])[1], par: L[l][7] ? j - i : 0, min: Math.max(1, Math.round(t)), esp: L[l][5], seq });
    i = j;
  }
  const ult = cam[cam.length - 1], w1 = km([E(ult)[2], E(ult)[3]], B);
  legs.push({ m: 'pie', a: null, min: Math.max(1, Math.round(w1 * PIE)) });
  const min = Math.round(real[ult] + w1 * PIE);
  return { legs, min, trans, pie: legs.filter(x => x.m === 'pie').reduce((s, x) => s + x.min, 0), yen: tarifa(legs) };
}
// tarifa aproximada por persona, según operador y distancia
function tarifa(legs) {
  const porOp = [];
  for (const g of legs) if (g.m === 'tren') {
    let d = 0; for (let i = 0; i + 1 < g.seq.length; i++) d += km(g.seq[i], g.seq[i + 1]) * 1.12;
    const u = porOp[porOp.length - 1];
    if (u && u[0] === g.op) u[1] += d; else porOp.push([g.op, d]);
  }
  const T = {
    JR: d => d <= 3 ? 160 : d <= 6 ? 190 : d <= 10 ? 210 : d <= 15 ? 260 : d <= 20 ? 340 : d <= 25 ? 440 : d <= 35 ? 610 : d <= 45 ? 800 : 990,
    Metro: d => d <= 6 ? 180 : d <= 11 ? 210 : d <= 19 ? 260 : 300, Toei: d => d <= 4 ? 180 : d <= 9 ? 220 : d <= 15 ? 280 : 330,
    KyotoM: d => d <= 3 ? 220 : d <= 7 ? 260 : 290, OsakaM: d => d <= 3 ? 190 : d <= 7 ? 240 : 290, Keikyu: d => d <= 5 ? 160 : d <= 11 ? 240 : d <= 16 ? 330 : 420,
    Yurikamome: d => d <= 3 ? 190 : d <= 6 ? 260 : 330, Rinkai: d => d <= 3 ? 210 : d <= 7 ? 340 : 410, Hankyu: d => d <= 5 ? 170 : d <= 15 ? 240 : d <= 30 ? 340 : 410,
    Kintetsu: d => d <= 3 ? 180 : d <= 8 ? 260 : d <= 16 ? 360 : 760, Randen: () => 250, Enoden: d => d <= 2 ? 200 : 260, KyotoBus: () => 230, Hanshin: () => 220, NEX: () => 3300, Keihan: d => d <= 5 ? 190 : d <= 12 ? 290 : 430
  };
  return porOp.reduce((s, [op, d]) => s + (T[op] || (x => x <= 5 ? 170 : x <= 12 ? 230 : 330))(d), 0);
}
const redondea = (x, m) => Math.round(x / m) * m;
// Molestia equivalente en minutos: así se compara una caminata con un taxi o un tren
function molestia(r, mal) {
  if (r.id === 'pie') return mal ? r.min * 3 : r.min <= 18 ? r.min * .8 : 14.4 + (r.min - 18) * 1.7;
  if (r.id === 'taxi') return r.min + 6 + r.yen * 2 / (mal ? 190 : 110);
  return r.min + r.trans * (mal ? 11 : 5) + Math.max(0, r.pie - 12) * (mal ? 2 : .6) + (mal ? 12 : 0) + r.yen * 2 / 400;
}
export function rutas(red, A, B, x = {}) {
  const d = km(A, B), out = [], kioto = B[1] < 136.5;
  if (d < .2) return [];
  const pieMin = aPie(d);
  if (d > .9) {
    const est = x.est ? x.est.split('|') : null;
    const r1 = buscar(red, A, B, 6, est), r2 = buscar(red, A, B, 18, est);
    if (r1) out.push({ id: 'tren', ...r1 });
    if (r2 && r1 && r2.trans < r1.trans) out.push({ id: 'tren2', ...r2 });
  }
  if (pieMin <= 45) out.push({ id: 'pie', min: pieMin, trans: 0, pie: pieMin, yen: 0, legs: [{ m: 'pie', a: null, min: pieMin }] });
  if (d > .8 && d < 32) {
    const kmr = d * 1.38, vel = kmr < 6 ? 17 : kmr < 14 ? 22 : 30;
    const min = Math.round(kmr / vel * 60 + 4);
    const tot = kioto ? 500 + Math.max(0, kmr - 1) * 390 : 500 + Math.max(0, kmr - 1.1) * 430;
    out.push({ id: 'taxi', min, trans: 0, pie: 0, yen: redondea(tot, 100) / 2, legs: [{ m: 'taxi', min }] });
  }
  out.forEach(r => r.costo = molestia(r, x.mal));
  // un tren que tarda más que ir caminando no es alternativa
  const pie = out.find(r => r.id === 'pie');
  const util = out.filter(r => !(pie && r.id.startsWith('tren') && r.min >= pie.min && pie.min <= 25));
  return util.sort((a, b) => a.costo - b.costo);
}
