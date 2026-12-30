// Estado, cifrado y reglas del acuerdo. Este archivo no contiene datos del viaje.
import { schnorr } from '@noble/curves/secp256k1';
import { valida, vale as valeCon, resuelve } from './dieta.js';

/* ---------- utilidades ---------- */
const te = new TextEncoder(), td = new TextDecoder();
export const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const b64u = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const deB64u = s => deB64(s.replace(/-/g, '+').replace(/_/g, '/'));
export const hex = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
const pasa = async (u, S, f) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S(f))).arrayBuffer());
export const comprime = u => pasa(u, CompressionStream, 'deflate-raw');
export const expande = u => pasa(u, DecompressionStream, 'deflate-raw');

/* ---------- memoria local, con respaldo si el navegador la bloquea ---------- */
const mem = {};
export const lee = (k, d = null) => { try { const v = localStorage.getItem('vj.' + k); return v === null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch { return k in mem ? mem[k] : d; } };
export const guarda = (k, v) => { mem[k] = v; try { localStorage.setItem('vj.' + k, JSON.stringify(v)); return true; } catch { return false; } };
export const borra = k => { delete mem[k]; try { localStorage.removeItem('vj.' + k); } catch { /* nada */ } };

/* ---------- clave compartida ---------- */
const ALF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const limpiaClave = s => (s || '').toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0').replace(/[^0-9A-Z]/g, '');
export const claveValida = s => s.length === 20 && [...s].every(c => ALF.includes(c));
export const bonita = s => s.match(/.{1,4}/g).join('-');
export async function abre(clave, carga) {
  const base = await crypto.subtle.importKey('raw', te.encode(clave), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: deB64(carga.s), iterations: carga.i }, base, 512));
  const kd = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['decrypt']);
  const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(carga.v) }, kd, deB64(carga.c));
  const datos = JSON.parse(td.decode(await expande(new Uint8Array(claro))));
  const seed = bits.slice(32);
  const ks = await crypto.subtle.importKey('raw', new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array([...seed, 1]))), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const sk = new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array([...seed, 2])));
  const etq = async p => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array([...seed, 3, ...te.encode(p)])))).slice(0, 24);
  return { datos, ks, sk, pk: hex(schnorr.getPublicKey(sk)), etq };
}
export async function sella(ks, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, ks, await comprime(te.encode(JSON.stringify(obj)))));
  const u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return u;
}
export async function dessella(ks, u) {
  return JSON.parse(td.decode(await expande(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, ks, u.slice(12))))));
}

/* ---------- documentos: uno por persona, gana siempre el cambio más nuevo ---------- */
const MAPAS = ['v', 't', 'k', 'c', 'i', 's', 'n'];
const vacio = p => ({ p, v: {}, t: {}, k: {}, c: {}, i: {}, s: {}, n: {} });
const ts = e => e[e.length - 1];
// Votos, traslados, acuerdos y sorpresas parten de cero en D.desde: lo anterior no cuenta, venga del teléfono, del otro o de un repetidor
const DECIDE = ['v', 't', 'k', 's'], vieja = (m, x) => DECIDE.includes(m) && ts(x) < (E.D.desde || 0);
export function mezcla(a, b) {
  let cambio = false;
  for (const m of MAPAS) for (const k in (b[m] || {})) { const x = b[m][k]; if (Array.isArray(x) && !vieja(m, x) && (!a[m][k] || ts(x) > ts(a[m][k]))) { a[m][k] = x; cambio = true; } }
  return cambio;
}
export const E = { doc: {}, yo: null, D: null, D0: null, llaves: null, ver: 0 }; // D0: datos tal cual; D: con los textos ajustados a la dieta
const oyentes = new Set();
export const suscribe = f => (oyentes.add(f), () => oyentes.delete(f));
/* dieta: la elige pb, viaja en su documento como un dato más y solo cambia textos y avisos */
export const dieta = () => { const x = E.doc.pb && E.doc.pb.c.dieta; return valida(x && x[0]); };
export const vale = (q, D = dieta()) => valeCon(q, D);
let fd = null, alDieta = () => {};
export const cuandoDieta = f => { alDieta = f; };
const ajusta = () => { const D = dieta(), f = JSON.stringify(D); if (f === fd) return; fd = f; E.D = resuelve(E.D0, D); };
export const avisa = () => { ajusta(); E.ver++; memo.clear(); oyentes.forEach(f => f()); };
let alGuardar = () => {};
export const cuandoGuarda = f => { alGuardar = f; };
export function carga(D) {
  E.D = E.D0 = D; E.yo = lee('yo');
  const limpia = !!D.desde && lee('desde') !== D.desde; // primera vez que se abre después de partir de cero
  for (const p of ['pa', 'pb']) { E.doc[p] = vacio(p); const g = lee('doc.' + p); if (g) { mezcla(E.doc[p], g); if (limpia) guarda('doc.' + p, E.doc[p]); } }
  if (limpia) { borra('rutaAbierta'); guarda('desde', D.desde); }
  const h = D.hechos; if (h) for (const k in h.c) if (!E.doc[h.quien].c[k]) E.doc[h.quien].c[k] = [h.c[k], h.ts];
  fd = null; ajusta();
}
export const otro = p => (p === 'pa' ? 'pb' : 'pa');
export const nom = p => E.D.cfg.p[p].n;
let ult = 0;
const ahora = () => (ult = Math.max(Date.now(), ult + 1, E.D.desde || 0));
export function pon(m, k, ...v) {
  const antes = cerrados();
  E.doc[E.yo][m][k] = [...v, ahora()]; guarda('doc.' + E.yo, E.doc[E.yo]); alGuardar(E.yo); avisa(); revisa(antes);
}
export function ponVarios(l) {
  const antes = cerrados(); for (const [m, k, ...v] of l) E.doc[E.yo][m][k] = [...v, ahora()];
  guarda('doc.' + E.yo, E.doc[E.yo]); alGuardar(E.yo); avisa(); revisa(antes, true);
}
export function recibe(p, doc) { // llega el documento de una persona desde otro teléfono
  if (!E.doc[p] || !doc) return false;
  const antes = cerrados(), da = fd, c = mezcla(E.doc[p], doc);
  if (c) { guarda('doc.' + p, E.doc[p]); avisa(); revisa(antes); if (da !== fd && E.yo === 'pa') alDieta(); }
  return c;
}
// valor más nuevo entre las dos personas
export const junto = (m, k) => { const a = E.doc.pa[m][k], b = E.doc.pb[m][k]; return !a ? b : !b ? a : ts(a) >= ts(b) ? a : b; };

/* ---------- decisiones ---------- */
export const SIGNOS = [{ v: 3, s: '◎', n: 'Me encanta' }, { v: 2, s: '○', n: 'Me interesa' }, { v: 1, s: '△', n: 'Dispuesto' }, { v: 0, s: '×', n: 'No lo haría' }];
export const signo = (v, p) => { const s = SIGNOS.find(x => x.v === v); return s && s.v === 1 ? { ...s, n: p === 'pb' ? 'Dispuesta' : 'Dispuesto' } : s; };
export const voto = (p, b, o) => { const x = E.doc[p].v[b + ':' + o]; return x && x[0] !== null ? x[0] : undefined; };
const memo = new Map();
const recuerda = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
export const bloques = () => recuerda('bl', () => E.D.dias.flatMap(d => d.items.filter(i => i.t === 'voto').map(i => ({ ...i, d }))));
export const bloque = id => bloques().find(b => b.id === id);
export const opciones = b => recuerda('op' + b.id, () => {
  const ideas = []; for (const p of ['pa', 'pb']) for (const k in E.doc[p].i) { const [o] = E.doc[p].i[k]; if (o && o.b === b.id) ideas.push({ ...o, id: k, de: p, sc: 'regalo', idea: 1 }); }
  return [...b.o, ...ideas];
});
// la primera que pb puede comer; si no es comida, la primera
export const recomendada = b => b.o.find(o => vale(o.q) !== 0) || b.o[0];
export const ocupadoPor = b => { for (const x of b.d.items) if (x.t === 'voto' && x.id !== b.id) { const c = cierre({ ...x, d: b.d }); if (c.op && c.op.ocupa === b.id) return { op: c.op, bl: x.id }; } return null; };
// estado: 'match' | 'acuerdo' | 'sorpresa' | 'ocupado' | 'empate' | 'choque' | 'abierto'
export const cierre = b => recuerda('ci' + b.id, () => {
  const ops = opciones(b), de = id => ops.find(o => o.id === id);
  const s = junto('s', b.id); if (s && s[0]) return { e: 'sorpresa', op: de(s[0]), quien: E.doc.pa.s[b.id] === s ? 'pa' : 'pb', pista: s[1] };
  if (b.d.items.some(x => x.t === 'voto' && x.id !== b.id && x.o.some(o => o.ocupa === b.id))) { const o = ocupadoPor(b); if (o) return { e: 'ocupado', por: o.op, bl: o.bl }; }
  const k = junto('k', b.id); if (k && k[0] && de(k[0])) return { e: 'acuerdo', op: de(k[0]), fijado: 1 };
  const V = ops.map(o => ({ o, a: voto('pa', b.id, o.id), b: voto('pb', b.id, o.id) }));
  const listo = p => V.every(x => x[p] !== undefined);
  if (k && !k[0]) { // reabierta: espera un voto posterior
    const nuevo = ops.some(o => ['pa', 'pb'].some(p => { const x = E.doc[p].v[b.id + ':' + o.id]; return x && ts(x) > ts(k); }));
    if (!nuevo) return { e: 'abierto', reabierta: 1 };
  }
  const oro = V.filter(x => x.a === 3 && x.b === 3);
  if (oro.length === 1) return { e: 'match', op: oro[0].o, perfecto: 1 };
  if (oro.length > 1) return { e: 'empate', ops: oro.map(x => x.o) };
  if (!listo('a') || !listo('b')) return { e: 'abierto', falta: ['pa', 'pb'].filter(p => !listo(p === 'pa' ? 'a' : 'b')) };
  const ok = V.filter(x => x.a > 0 && x.b > 0); if (!ok.length) return { e: 'choque' };
  const pt = x => (x.a + x.b) * 10 + Math.min(x.a, x.b), mx = Math.max(...ok.map(pt)), g = ok.filter(x => pt(x) === mx);
  return g.length === 1 ? { e: 'match', op: g[0].o } : { e: 'empate', ops: g.map(x => x.o) };
});
// carta sorpresa de la otra persona en ese bloque, o null
export const secreta = id => { const b = id && bloque(id), c = b && cierre(b); return c && c.e === 'sorpresa' && c.quien !== E.yo ? c : null; };
export const elegido = b => cierre(b.d ? b : bloque(b.id)).op || null;
export const modo = id => { const t = junto('t', id); return t ? t[0] : undefined; };
export const cerrado = b => { const e = cierre(b).e; return ['match', 'acuerdo', 'sorpresa', 'ocupado'].includes(e); };
const cerrados = () => (E.yo ? new Set(bloques().filter(cerrado).map(b => b.id)) : new Set());
export const vias = () => recuerda('vi', () => E.D.dias.flatMap(d => d.items.filter(i => i.t === 'via').map(i => ({ ...i, d }))));
export const avance = () => recuerda('av', () => { const B = bloques(), W = vias(), a = B.filter(cerrado).length + W.filter(w => modo(w.id)).length, n = B.length + W.length; return { a, n, falta: n - a, p: a / n }; });
export const diaCerrado = d => d.items.every(i => i.t === 'voto' ? cerrado(bloque(i.id)) : i.t === 'via' ? !!modo(i.id) : true);
export const porVotar = p => bloques().filter(b => !cerrado(b) && opciones(b).some(o => voto(p, b.id, o.id) === undefined));
export const sintonia = () => recuerda('si', () => { let n = 0, s = 0; for (const b of bloques()) for (const o of opciones(b)) { const a = voto('pa', b.id, o.id), c = voto('pb', b.id, o.id); if (a !== undefined && c !== undefined) { n++; s += 1 - Math.abs(a - c) / 3; } } return n ? { n, p: Math.round(s / n * 100) } : null; });

/* ---------- celebraciones ---------- */
let celebra = () => {};
export const cuandoMatch = f => { celebra = f; };
function revisa(antes, callado) {
  const n = bloques().filter(b => { const c = cierre(b); return cerrado(b) && !antes.has(b.id) && c.e !== 'ocupado' && !(c.e === 'sorpresa' && c.quien === E.yo); }); if (!n.length || callado) return;
  celebra(n);
}

/* ---------- formatos ---------- */
export const fx = () => { const f = lee('fx'); return f && f.v > 1 ? f.v : E.D.cfg.fx.jpy; };
const mil = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const yen = n => '¥' + mil(n);
export const clp = n => '$' + mil(n);
export const aClp = y => { const v = y * fx(); return clp(v < 10000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100); };
const DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const fecha = (f, corto) => { const d = new Date(f + 'T12:00:00Z'); return corto ? `${DS[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()}` : `${DS[d.getUTCDay()]} ${d.getUTCDate()} de ${MS[d.getUTCMonth()]}`; };
export const kanjiFecha = f => { const d = new Date(f + 'T12:00:00Z'), n = d.getUTCDate(), K = '〇一二三四五六七八九'; const k = n < 11 ? (n === 10 ? '十' : K[n]) : n < 20 ? '十' + K[n - 10] : '二十' + (n > 20 ? K[n - 20] : ''); return (d.getUTCMonth() === 9 ? '十' : d.getUTCMonth() > 9 ? '十' + K[d.getUTCMonth() - 9] : K[d.getUTCMonth() + 1]) + '月' + k + '日（' + '日月火水木金土'[d.getUTCDay()] + '）'; };
// d.u: desfase del día respecto de UTC, en horas
export const instante = (d, min, hz) => { const [y, m, n] = d.f.split('-').map(Number); return Date.UTC(y, m - 1, n, 0, min) - (hz ? -8 : d.u) * 3600000; };
export const aLugar = n => n.startsWith('el ') ? 'al ' + n.slice(3) : 'a ' + n;
export const gmaps = (o) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(o.g || o.jp || o.n) + (o.pid ? '&query_place_id=' + o.pid : '');
// la misma ruta, para mostrarla dentro de la página
export const gembed = (a, b, modo) => 'https://maps.google.com/maps?saddr=' + encodeURIComponent(a) + '&daddr=' + encodeURIComponent(b) + '&dirflg=' + (modo === 'pie' ? 'w' : modo === 'taxi' ? 'd' : 'r') + '&hl=es&output=embed';
export const gruta = (a, b, modo) => 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(a) + '&destination=' + encodeURIComponent(b) + '&travelmode=' + (modo === 'pie' ? 'walking' : modo === 'taxi' ? 'driving' : 'transit');
