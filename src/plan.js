// Arma el horario de un día a partir de lo decidido, con los traslados entre un lugar y otro.
import { km, rutas } from './ruta.js';
export const aMin = h => { const [a, b] = h.split(':'); return +a * 60 + +b; };
export const aHora = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const cache = new Map();
export function traslado(red, A, B, x) {
  const k = A.join() + '|' + B.join() + '|' + (x.est || '') + (x.mal ? 'm' : '');
  if (!cache.has(k)) cache.set(k, rutas(red, A, B, x));
  return cache.get(k);
}
// elegido(bloque) → opción cerrada o null; modo(id) → alternativa elegida o undefined
export function planDia(d, { red, bases, elegido, modo }) {
  const out = [], base = id => ({ ll: bases[id], n: 'el depto', dep: 1, bid: id });
  let pos = !d.llega && (d.base0 || d.base) ? base(d.base0 || d.base) : null;
  let fin = 0, abierto = false;
  // agrega el traslado hacia op y devuelve a qué hora se llega, como mínimo
  const mueve = (it, op, s, id, fijo) => {
    const ll = op.ll; if (!ll) return s;
    let llega = s;
    if (pos && pos.ll && !it.sinruta && !abierto) {
      const L = op.lejos; let tr = null;
      if (L) tr = { t: 'tras', id, de: pos, a: op, lejos: L, min: L.min };
      else if (km(pos.ll, ll) >= .2) {
        const alts = traslado(red, pos.ll, ll, { est: op.est, mal: it.mal });
        if (alts.length) {
          const rec = op.pref && alts.find(a => a.id.startsWith(op.pref)) || alts[0], sel = alts.find(a => a.id === modo(id)) || rec;
          tr = { t: 'tras', id, de: pos, a: { n: op.pl || op.n, ll, jp: op.ji || op.jp, g: op.gi || op.g, pid: op.gi ? 0 : op.pid, dep: op.pl === 'el depto', bid: op.pl === 'el depto' ? op.alo : 0 }, alts, rec, sel, prefq: op.pref ? op.prefq : 0, mal: it.mal, min: sel.min };
        }
      }
      if (tr) {
        tr.dv = pos.v; tr.av = it.t === 'voto' ? it.id : 0; // partidas de las que sale y a las que llega
        let sale = Math.floor((s - tr.min - (op.antes || 3)) / 5) * 5; // antes: margen para llegar a una entrada con hora
        if (fin && sale < fin) { if (fijo) tr.choque = fin - sale; else { sale = fin; llega = Math.ceil((fin + tr.min) / 5) * 5; } }
        tr.sale = sale; tr.llega = sale + tr.min; out.push(tr);
      }
    }
    pos = { ll: op.fin || ll, n: op.fin ? op.fn || op.n : op.pl || op.n, g: op.fin ? op.fg || op.fn : op.g, pid: op.fin ? 0 : op.pid, dep: !op.fin && op.pl === 'el depto', bid: op.fin || op.pl !== 'el depto' ? 0 : op.alo, lejos: op.lejos, v: it.t === 'voto' ? it.id : 0 };
    abierto = false;
    return llega;
  };
  const cierra = (a, b, s) => s <= a ? b : Math.max(b, s + Math.round((b - a) * .7 / 5) * 5); // si se corre la partida, la visita se acorta hasta un 30 %
  let ocupa = '';
  d.items.forEach((it, i) => {
    if (it.t === 'voto') {
      if (ocupa === it.id) return;
      const op = elegido(it);
      let [a, b] = (op && op.h || it.h).map(aMin); if (b < a) b += 1440;
      if (op) { const s = mueve(it, op, a, it.id + '<'), e = cierra(a, b, s); out.push({ ...it, i, op, s, e, movido: s - a }); fin = e; if (op.ocupa) ocupa = op.ocupa; }
      else { out.push({ ...it, i, op: null, s: a, e: b }); fin = b; abierto = true; pos = null; }
    } else if (it.t === 'via') {
      const s = aMin(it.h), sel = it.o.find(x => x.id === modo(it.id)) || it.o[0];
      out.push({ ...it, i, sel, listo: !!modo(it.id), s, e: s + sel.min, choque: fin > s ? fin - s : 0 }); fin = s + sel.min; pos = { ll: it.fin, n: it.fn, g: it.ga, bid: it.fbid, dep: !!it.fbid }; abierto = false;
    } else {
      const h = aMin(it.h), fijo = !!it.ok || it.ic === 'shin' || it.ic === 'avion';
      const s = mueve(it, it, h, d.id + it.h, fijo), e = s + (it.dur || 0);
      out.push({ ...it, i, s, e, movido: s - h }); fin = Math.max(fin, e);
    }
  });
  if (pos && pos.ll && d.base && !abierto && !d.sinv) {
    const B = base(d.base), id = d.id + '>';
    if (pos.lejos) out.push({ t: 'tras', id, de: pos, a: B, lejos: pos.lejos, vuelta: 1, dv: pos.v, min: pos.lejos.min, sale: fin, llega: fin + pos.lejos.min });
    else if (km(pos.ll, B.ll) >= .2) {
      const alts = traslado(red, pos.ll, B.ll, {}), tarde = fin >= 1455;
      if (alts.length) { const rec = tarde && alts.find(a => a.id === 'taxi') || alts[0], sel = alts.find(a => a.id === modo(id)) || rec; out.push({ t: 'tras', id, de: pos, a: B, alts, rec, sel, tarde, vuelta: 1, dv: pos.v, min: sel.min, sale: fin, llega: fin + sel.min }); }
    }
  }
  return out;
}
