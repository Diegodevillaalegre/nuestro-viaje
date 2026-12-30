import { useEffect, useState } from 'preact/hooks';
import * as N from './nucleo.js';
import { E, yen, aClp, clp, cierre, bloque, bloques, cerrado, modo, nom, junto, fecha, kanjiFecha, gmaps, gruta, vias, aLugar, avance, fx, instante, pon } from './nucleo.js';
import { aHora } from './plan.js';
import { Ic, Ume, Arte, Mini, Ext, Hoja, aviso, copia, ir, quieto, Noren, habla, RutaG } from './ui.jsx';
import { planDe, Pasos, modoN, razon, dirDe, Estampa, Libreta, diaHoy, TiraDias, oculto } from './viaje.jsx';
import { completa } from './acuerdo.jsx';
import { ChipD } from './platos.jsx';

/* ---------- presupuesto ---------- */
export function presupuesto() {
  let act = 0, tra = 0, com = 0, ab = 0; const C = E.D.cfg;
  for (const d of E.D.dias) for (const x of planDe(d)) {
    if (x.t === 'voto') { if (x.op) act += x.op.y || 0; else ab++; } else if (x.t === 'via') tra += x.sel.y; else if (x.t === 'tras') tra += x.lejos ? x.lejos.y : x.sel.yen * 2; else if (x.y) com += x.y;
  }
  const pag = C.pagado.reduce((s, x) => s + x[1], 0), shin = C.porpagar.reduce((s, x) => s + x[1], 0) * fx(), dias = 13 * C.comidaDia;
  const L = [[C.tx.pagado, pag], ['Shinkansen ida y vuelta', shin], ['Actividades y cenas elegidas', act * fx()], ['Traslados', tra * fx()], ['Desayunos, almuerzos y lockers', (com + dias) * fx()]];
  return { L, t: L.reduce((s, x) => s + x[1], 0), ab };
}
export function Medidor() {
  const p = presupuesto(), [a, b] = E.D.cfg.ppto, w = Math.min(100, p.t / b * 100);
  return <div class="medidor"><p class="tot"><b>{clp(Math.round(p.t / 1000) * 1000)}</b> los dos, sin compras ni pasajes aéreos{p.ab ? <small>Faltan {p.ab} actividades por decidir.</small> : null}</p>
    <div class="barra" role="img" aria-label={`${Math.round(w)} % del tope de ${clp(b)}`}><i style={{ width: w + '%' }} class={p.t > b ? 'pasa' : ''} /><em style={{ left: a / b * 100 + '%' }} /></div><p class="esc"><span>0</span><span style={{ left: a / b * 100 + '%' }}>2 millones</span><span>4 millones</span></p>
    <table class="cuentas"><tbody>{p.L.map(([n, v]) => <tr><th scope="row">{n}</th><td>{clp(Math.round(v / 1000) * 1000)}</td></tr>)}</tbody></table></div>;
}

/* ---------- calendario ---------- */
const zu = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
const esc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const pliega = l => { const o = []; let u = ''; for (const c of l) { if (new TextEncoder().encode(u + c).length > 73) { o.push(u); u = ' ' + c; } else u += c; } o.push(u); return o.join('\r\n'); };
export function ics(L, nombre) {
  const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nuestro viaje//ES', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + nombre];
  L.forEach((e, i) => t.push('BEGIN:VEVENT', `UID:${e.id || i}-${Math.round(e.s / 60000)}@viaje`, 'DTSTAMP:' + zu(Date.now()), 'DTSTART:' + zu(e.s), 'DTEND:' + zu(e.e), 'SUMMARY:' + esc(e.n), 'DESCRIPTION:' + esc(e.d), ...(e.l ? ['LOCATION:' + esc(e.l)] : []), ...(e.a || []).flatMap(m => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.n), `TRIGGER:-PT${m}M`, 'END:VALARM']), 'END:VEVENT'));
  t.push('END:VCALENDAR'); return t.map(pliega).join('\r\n') + '\r\n';
}
export function baja(nombre, tipo, txt) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const secreto = x => N.secreta(x.id);
export function eventos() {
  const L = [];
  for (const d of E.D.dias) for (const x of planDe(d)) {
    const T = (a, hz) => instante(d, a, hz);
    if (x.t === 'fijo') L.push({ id: d.id + x.h, n: x.n, d: x.d, s: T(x.s, x.hz), e: T(Math.max(x.e, x.s + 15), x.hz), a: x.ok || ['shin', 'avion', 'ticket'].includes(x.ic) ? [120, 30] : [], l: x.jp || '' });
    else if (x.t === 'via') L.push({ id: x.id, n: x.n + ': ' + x.sel.n, d: x.sel.p.join('\n'), s: T(x.s), e: T(x.e), a: [15] });
    else if (x.t === 'tras' && oculto(x)) L.push({ id: x.id, n: `${nom(oculto(x))} sabe el camino`, d: '', s: T(x.sale), e: T(x.llega), a: [10] });
    else if (x.t === 'tras') L.push({ id: x.id, n: (x.vuelta ? 'Volver al depto' : 'Salir ' + aLugar(x.a.n)) + (x.sel ? ', ' + modoN(x.sel).toLowerCase() : ''), d: gruta(dirDe(x.de), dirDe(x.a), x.sel && x.sel.id), s: T(x.sale), e: T(x.llega), a: [10] });
    else if (x.op) { const c = secreto(x); L.push({ id: x.id, n: c ? 'Carta sorpresa' : x.op.n, d: c ? c.pista : [x.op.d, x.op.jp, x.op.g ? gmaps(x.op) : ''].filter(Boolean).join('\n'), s: T(x.s), e: T(x.e), a: [], l: c ? '' : x.op.jp }); }
  }
  return L;
}

/* ---------- reservas que pide la ruta ---------- */
export const reservaActiva = r => !!r.fijo || !!r.listo || (r.de || []).some(k => { const [b, o] = k.split(':'), c = cierre(bloque(b)); return c.op && c.op.id === o && !N.secreta(b); });
export const reservaSecreta = r => !r.fijo && !r.listo && !reservaActiva(r) && (r.de || []).some(k => { const [b, o] = k.split(':'), c = N.secreta(b); return c && c.op && c.op.id === o; });
export const reservaHecha = r => { if (r.listo) return true; const c = junto('c', 'r:' + r.id); return !!(c && c[0]); };
const ReservasRuta = () => { const L = E.D.reservas.filter(r => reservaActiva(r) && !r.listo).sort((a, b) => a.d < b.d ? -1 : 1); return <ul class="res-l">{L.map(r => <li class={reservaHecha(r) ? 'ok' : ''}><button class="tick" role="checkbox" aria-checked={reservaHecha(r)} aria-label={'Reservado: ' + r.n} onClick={() => pon('c', 'r:' + r.id, reservaHecha(r) ? 0 : 1)}>{reservaHecha(r) && <Ic n="check" s={16} />}</button><div><b>{r.n}</b><p>{r.pref}</p><p class="plazo">{r.lim}</p></div>{r.u ? <Ext u={r.u} c="boton claro">Reservar</Ext> : <Ext u={gmaps(r)} c="boton claro">Contacto</Ext>}</li>)}</ul>; };

/* ---------- tarjeta para el taxista ---------- */
export function Taxista({ x, cierra }) {
  const A = x.bid && E.D.alojamientos.find(a => a.id === x.bid), t = A ? A.jp : x.jp || x.n;
  return <Hoja t="Mostrar al taxista" cierra={cierra} c="gigante"><p class="jgr" lang="ja">{t}</p><p class="jch" lang="ja">ここまでお願いします。</p><p>A este lugar, por favor.{A ? ` ${A.dir}` : ` ${x.n}`}</p><div class="fila"><button class="boton" onClick={() => habla('ここまでお願いします。')}><Ic n="play" s={18} />Decirlo</button><button class="boton claro" onClick={() => copia(t)}><Ic n="copiar" s={18} />Copiar</button></div></Hoja>;
}

/* ---------- hoja de ruta de un día ---------- */
function HojaDia({ d, onTaxi }) {
  const P = planDe(d); let km = 0, y = 0, par = 0; P.forEach(x => { if (x.t === 'tras') { km += x.min; y += x.lejos ? x.lejos.y : x.sel.yen * 2; } else { par++; y += x.t === 'via' ? x.sel.y : x.op ? x.op.y || 0 : x.y || 0; if (x.t === 'via') km += x.sel.min; } });
  const g = junto('n', d.id);
  return <section class="hr"><header style={{ '--l': d.c }}><span lang="ja">{kanjiFecha(d.f)}</span><h2>{d.n}</h2><p>{fecha(d.f)}. {km} min en traslados y {yen(Math.round(y / 100) * 100)} en total ({aClp(y)}).</p></header>
    {g && g[0] && <p class="hr-n"><b>Notas:</b> {g[0]}</p>}
    <ol>{P.map(x => {
      if (x.t === 'tras') { const se = oculto(x); return <li class="hr-t"><time>{aHora(x.sale)}</time><div><h3>{se ? `${nom(se)} sabe el camino` : x.vuelta ? 'Vuelvan al depto' : 'Salgan ' + aLugar(x.a.n)}</h3>{!se && <><p class="hr-m">{x.lejos ? `${Math.floor(x.min / 60)} h ${x.min % 60} min, ${yen(x.lejos.y)} los dos` : `${modoN(x.sel)}, ${x.min} min${x.sel.yen ? `, ${yen(Math.round(x.sel.yen * 2))} los dos` : ''}`}. Llegan cerca de las {aHora(x.llega)}.</p>{x.lejos ? <ol class="pasos">{x.lejos.p.map(q => <li>{q}</li>)}</ol> : <Pasos a={x.sel} t={x} />}<RutaG a={dirDe(x.de)} b={dirDe(x.a)} m={x.sel && x.sel.id}><button onClick={() => onTaxi(x.a)}><Ic n="taxi" s={16} />Mostrar al taxista</button></RutaG></>}</div></li>; }
      if (x.t === 'via') return <li class="hr-t"><time>{aHora(x.s)}</time><div><h3>{x.n}</h3><p class="hr-m">{x.sel.n}, {x.sel.min} min, {yen(x.sel.y)} los dos.</p><ol class="pasos">{x.sel.p.map(q => <li>{q}</li>)}</ol><RutaG a={x.gde} b={x.ga} m={x.sel.ic === 'taxi' ? 'taxi' : ''} /></div></li>;
      if (x.t === 'voto') { const o = x.op, se = secreto(x); if (se) return <li class="hr-p"><time>{aHora(x.s)}</time><div><h3>Carta sorpresa de {nom(se.quien)}</h3><p>{se.pista}</p></div></li>; if (!o) return null; const r = o.r && E.D.reservas.find(q => q.id === o.r); return <li class="hr-p"><time>{aHora(x.s)}<small>a {aHora(x.e)}</small></time><div class="con-a"><Mini k={o.sc} /><div><h3>{o.n}</h3>{o.jp && <p class="jp" lang="ja">{o.jp}</p>}<p>{o.d}</p><ChipD q={o.q} />{o.in && <ol class="pasos">{o.in.map(q => <li>{q}</li>)}</ol>}{r && <p class={'hr-r' + (reservaHecha(r) ? ' ok' : '')}><Ic n={reservaHecha(r) ? 'check' : 'ticket'} s={16} />{reservaHecha(r) ? 'Reservado. ' : 'Falta reservar. '}{r.pref}</p>}<div class="enl cl">{o.g && <Ext u={gmaps(o)}>Google Maps</Ext>}{r && !reservaHecha(r) && <Ext u={r.u || gmaps(r)}>Reservar</Ext>}{o.q && <a href="#/frases/pb"><Ic n="voz" s={16} />Tarjeta de {nom('pb')}</a>}{o.jp && <button onClick={() => onTaxi(o)}><Ic n="taxi" s={16} />Mostrar al taxista</button>}</div></div></div></li>; }
      const A = x.alo && E.D.alojamientos.find(a => a.id === x.alo), r = x.r && E.D.reservas.find(q => q.id === x.r);
      return <li class="hr-p"><time>{aHora(x.s)}{x.hz && <small>{x.hz}</small>}</time><div><h3>{x.n}</h3><p>{x.d}</p>{A && <p class="hr-d"><span lang="ja">{A.jp}</span><br />{A.dir}. Código {A.cod}. {A.acceso}</p>}{r && <p class={'hr-r' + (reservaHecha(r) ? ' ok' : '')}><Ic n={reservaHecha(r) ? 'check' : 'ticket'} s={16} />{r.pref}</p>}{x.tip && <ul class="hr-tip">{x.tip.map(q => <li>{q}</li>)}</ul>}<div class="enl cl">{r && <Ext u={r.u}>{reservaHecha(r) ? 'Ver reserva' : 'Reservar'}</Ext>}{A && <><Ext u={A.u}>Airbnb</Ext><button onClick={() => onTaxi({ bid: A.id })}><Ic n="taxi" s={16} />Mostrar al taxista</button></>}{(x.lk || []).map(([n, u]) => <Ext u={u}>{n}</Ext>)}</div></div></li>;
    })}</ol></section>;
}

const texto = d => planDe(d).map(x => { const h = aHora(x.t === 'tras' ? x.sale : x.s); if (x.t === 'tras' && oculto(x)) return `${h}  ${nom(oculto(x))} sabe el camino`; if (x.t === 'tras') return `${h}  ${x.vuelta ? 'Volver al depto' : 'Ir ' + aLugar(x.a.n)}${x.sel ? `, ${modoN(x.sel).toLowerCase()} ${x.min} min` : ''}`; if (x.t === 'voto') return x.op ? `${h}  ${secreto(x) ? 'Carta sorpresa' : x.op.n}` : ''; return `${h}  ${x.n}`; }).filter(Boolean).join('\n');

export function RutaFinal({ dia }) {
  const A = avance(), D = E.D.dias, [tx, st] = useState(null), [todo, so] = useState(false), [cort, sc] = useState(!N.lee('rutaAbierta'));
  const d = D.find(x => x.id === dia) || D.find(x => x.id === diaHoy()) || D[0];
  useEffect(() => { if (!A.falta && cort) { const t = setTimeout(() => { N.guarda('rutaAbierta', 1); sc(false); }, quieto() ? 100 : 1900); return () => clearTimeout(t); } }, [A.falta]);
  useEffect(() => { const a = () => so(true), b = () => so(false); addEventListener('beforeprint', a); addEventListener('afterprint', b); return () => { removeEventListener('beforeprint', a); removeEventListener('afterprint', b); }; }, []);
  if (A.falta) return <Candado A={A} />;
  if (cort) return <div class="pag candado"><h1>La ruta está lista</h1><Noren izq="" der="" abierto c="chica" /></div>;
  const pr = E.D.reservas.filter(r => reservaActiva(r) && !reservaHecha(r)).sort((a, b) => a.d < b.d ? -1 : 1);
  const imprime = () => { so(true); setTimeout(() => print(), 250); };
  return <div class="pag final"><header class="f-cab"><h1>Nuestra ruta, paso a paso</h1><p>Todo decidido por los dos. Funciona sin internet.</p><div class="fila2 nop"><button class="chico" onClick={() => baja('Viaje.ics', 'text/calendar', ics(eventos(), E.D.cfg.tx.cal))}><Ic n="cal" s={18} />Pasar al calendario</button><button class="chico" onClick={imprime}><Ic n="imprimir" s={18} />Imprimir o PDF</button><button class="chico" onClick={() => { const t = `${d.n}, ${fecha(d.f)}\n\n${texto(d)}`; navigator.share ? navigator.share({ text: t }).catch(() => {}) : copia(t, 'Día copiado'); }}><Ic n="enviar" s={18} />Compartir este día</button></div></header>
    <details class="f-res nop"><summary><div><h2>Reservas de esta ruta</h2><p>{pr.length ? `${pr.length === 1 ? 'Falta una' : `Faltan ${pr.length}`}. La próxima: ${pr[0].n}.` : 'Están todas hechas.'}</p></div><Ic n="abajo" /></summary><ReservasRuta /></details>
    <div class="nop"><nav class="dias f" aria-label="Días">{D.map(x => { const [w, n] = fecha(x.f, 1).split(' '); return <a href={'#/ruta/' + x.id} class={x.id === d.id ? 'act ok' : 'ok'} title={x.n}><small>{w}</small><b>{n}</b><i /></a>; })}</nav></div>
    {(todo ? D : [d]).map(x => <HojaDia d={x} onTaxi={st} key={x.id} />)}
    <div class="nop f-sig">{D[D.indexOf(d) + 1] && <a class="boton ancho" href={'#/ruta/' + D[D.indexOf(d) + 1].id}>Día siguiente: {D[D.indexOf(d) + 1].n}</a>}</div>
    {tx && <Taxista x={tx} cierra={() => st(null)} />}</div>;
}
function Candado({ A }) {
  const [c, sc] = useState(false); const P = [...bloques().filter(b => !cerrado(b)).map(b => ({ u: '#/b/' + b.id, n: b.m, d: b.d })), ...vias().filter(w => !modo(w.id)).map(w => ({ u: '#/viaje/' + w.d.id, n: w.n, d: w.d }))].sort((a, b) => a.d.id < b.d.id ? -1 : 1);
  return <div class="pag candado"><Noren izq={A.a} der={A.n} c="chica num" /><h1>La ruta final está detrás de la cortina</h1><p>Se abre sola cuando las {A.n} decisiones estén cerradas. {A.falta === 1 ? 'Falta una.' : `Faltan ${A.falta}.`}</p><a class="boton" href="#/cartas"><Ic n="cartas" s={18} />Repartir cartas</a>
    <ul class="pend">{P.map(p => <li><a href={p.u}><small>{fecha(p.d.f, 1)}</small>{p.n}<Ic n="der" s={16} /></a></li>)}</ul>
    {P.some(p => p.d.id !== E.D.cfg.libre) && <div class="atajo"><p>{E.D.cfg.tx.atajo}</p>{c ? <div class="fila"><button class="boton" onClick={() => { const n = completa(); aviso(`${n} decisiones cerradas`); sc(false); }}>Sí, completar</button><button class="boton claro" onClick={() => sc(false)}>No</button></div> : <button class="boton claro" onClick={() => sc(true)}>Completar lo pendiente</button>}</div>}</div>;
}
export { Libreta };
