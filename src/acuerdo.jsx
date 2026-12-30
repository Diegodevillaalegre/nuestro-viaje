import { useEffect, useRef, useState } from 'preact/hooks';
import * as N from './nucleo.js';
import { E, yen, aClp, clp, voto, cierre, bloque, bloques, opciones, cerrado, modo, pon, ponVarios, nom, otro, junto, fecha, kanjiFecha, gmaps, gruta, vias, avance, porVotar, signo, SIGNOS, recomendada, vale } from './nucleo.js';
import { ChipD } from './platos.jsx';
import { planDia, aHora, aMin } from './plan.js';
import { Ic, Ume, Arte, Mini, Voto, Notas, Precio, Ext, Plegar, Hoja, aviso, copia, vibra, ir, quieto, Noren } from './ui.jsx';
import { planDe, Pasos, Via, Hanko, Hanamaru, Estampa, Linea, modoN, razon, dirDe, Traslado, Fijo } from './viaje.jsx';

/* ---------- cómo se llega a una opción desde lo ya acordado ---------- */
const llegada = (b, o) => { const P = planDia(b.d, { red: E.red, bases: E.bases, elegido: x => x.id === b.id ? o : N.elegido(x), modo }); return P.find(x => x.t === 'tras' && x.id === b.id + '<'); };
const Llegar = ({ b, o }) => { const t = llegada(b, o); if (!t) return null; const s = t.sel; return <p class="llegar"><Ic n={t.lejos ? 'tren' : s.id === 'pie' ? 'pie' : s.id === 'taxi' ? 'taxi' : 'tren'} s={18} /><span>Desde {N.secreta(t.dv) ? 'la sorpresa de ' + nom(N.secreta(t.dv).quien) : t.de.n}: {t.lejos ? `${Math.floor(t.min / 60)} h ${t.min % 60} min, ${yen(t.lejos.y)}` : `${s.min} min ${modoN(s) === 'A pie' ? 'a pie' : 'en ' + modoN(s).toLowerCase()}${s.yen ? ', ' + yen(Math.round(s.yen * 2)) : ''}`}</span></p>; };
const GEN = { v: 'Todo vegetal', p: 'Pescado', m: 'Preguntar' };

export function Opcion({ b, o, rec, ver, onVer }) {
  const yo = E.yo, ot = otro(yo), mio = voto(yo, b.id, o.id), su = voto(ot, b.id, o.id), tap = su !== undefined && mio === undefined && !ver;
  const R = o.r && E.D.reservas.find(r => r.id === o.r), c = cierre(b), es = c.op && c.op.id === o.id;
  return <article class={'op' + (es ? ' elegida' : '')}><div class="op-a"><Arte k={o.sc} />{rec && <span class="rec">Recomendada</span>}{o.idea && <span class="rec">Idea de {nom(o.de)}</span>}</div>
    <div class="op-t"><h3>{o.n}</h3>{o.jp && <p class="jp" lang="ja">{o.jp}</p>}{o.d && <p>{o.d}</p>}
      {(o.pro || o.con) && <ul class="pc">{o.pro && <li class="pro"><Ic n="mas" s={16} />{o.pro}</li>}{o.con && <li class="con"><Ic n="menos" s={16} />{o.con}</li>}</ul>}
      <p class="datos">{o.y !== undefined && <Precio y={o.y} />}{o.z && <span><Ic n="gps" s={16} />{o.z}</span>}{o.h && <span><Ic n="reloj" s={16} />{o.h[0]} a {o.h[1]}</span>}</p>
      <ChipD q={o.q} />
      <Llegar b={b} o={o} />
      {(o.in || o.v || o.p) && <Plegar t={o.in ? 'Cómo es la visita' : 'Dónde comer cerca'}>{o.in && <ol class="pasos">{o.in.map(x => <li>{x}</li>)}</ol>}{o.v && <p><b>Vegetal:</b> {o.v}</p>}{o.p && <p><b>{vale('a/p/m') === 0 ? `Pescado, solo para ${nom('pa')}:` : 'Pescado:'}</b> {o.p}</p>}</Plegar>}
      <div class="enl cl">{o.g && <Ext u={gmaps(o)}>Google Maps</Ext>}{R && <a href={'#/reservas/' + R.id}><Ic n="ticket" s={16} />Se reserva</a>}{o.u && <Ext u={o.u}>Enlace</Ext>}{(o.lk || []).map(([n, u]) => <Ext u={u}>{n}</Ext>)}</div>
      {!['ocupado'].includes(c.e) && <><Notas b={b} o={o} onVota={v => pon('v', b.id + ':' + o.id, v)} />
        <p class="suvoto"><Voto p={ot} v={su} tapado={tap} onVer={onVer} /> <span>{su === undefined ? `${nom(ot)} todavía no la ve.` : tap ? `${nom(ot)} ya votó. Vota tú primero, o toca el ojo.` : `${nom(ot)}: ${signo(su, ot).n.toLowerCase()}.`}</span></p>
        {!es && mio >= 1 && su >= 1 && !['match'].includes(c.e) && <button class="boton claro" onClick={() => pon('k', b.id, o.id)}>Cerrar con esta</button>}</>}
    </div></article>;
}

const Tabla = ({ b, ver }) => { const yo = E.yo, c = cierre(b); return <table class="tabla"><thead><tr><th><span class="vh">Opción</span></th><th class="pa">{nom('pa')}</th><th class="pb">{nom('pb')}</th></tr></thead><tbody>{opciones(b).map(o => { const f = p => { const v = voto(p, b.id, o.id); return <td><Voto p={p} v={v} s="ch" tapado={p !== yo && v !== undefined && voto(yo, b.id, o.id) === undefined && !ver} onVer={() => {}} /></td>; }; return <tr class={c.op && c.op.id === o.id ? 'gana' : ''}><th scope="row">{o.n}</th>{f('pa')}{f('pb')}</tr>; })}</tbody></table>; };

function IdeaPropia({ b, cierra }) {
  const [n, sn] = useState(''), [d, sd] = useState(''), [u, su] = useState(''), [y, sy] = useState('');
  const manda = e => { e.preventDefault(); if (!n.trim()) return; const id = 'x' + Date.now().toString(36); const m = u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/(-?\d{2}\.\d{3,}),\s*(-?\d{2,3}\.\d{3,})/); const x = { b: b.id, n: n.trim().slice(0, 80), d: d.trim().slice(0, 240), y: y ? Math.max(0, parseInt(y, 10) || 0) : undefined, g: n.trim() }; if (/^https:\/\//.test(u.trim())) x.u = u.trim(); if (m) x.ll = [+m[1], +m[2]]; ponVarios([['i', id, x], ['v', b.id + ':' + id, 3]]); aviso('Idea agregada'); cierra(); };
  return <Hoja t="Nuestra propia idea" cierra={cierra}><form class="forma" onSubmit={manda}><label>Qué harían<input required maxLength="80" value={n} onInput={e => sn(e.target.value)} placeholder="Karaoke en Asakusa" /></label><label>Detalles<textarea rows="3" value={d} onInput={e => sd(e.target.value)} /></label><label>Enlace de Google Maps, si lo tienen<input value={u} onInput={e => su(e.target.value)} placeholder="https://" inputMode="url" /></label><label>Costo para los dos, en yenes<input value={y} onInput={e => sy(e.target.value.replace(/\D/g, ''))} inputMode="numeric" /></label><button class="boton">Agregar carta</button></form></Hoja>;
}
const jokerDe = p => Object.keys(E.doc[p].s).find(k => { const s = E.doc[p].s[k]; return s && s[0] && junto('s', k) === s; });
function CartaSorpresa({ b, cierra }) {
  const [o, so] = useState(b.o[0].id), [p, sp] = useState('');
  return <Hoja t="Usar tu carta sorpresa" cierra={cierra}><div class="forma"><p>Tienes una para todo el viaje. Eliges tú, y {nom(otro(E.yo))} solo verá la hora y la pista que escribas.</p><label>Qué van a hacer<select value={o} onChange={e => so(e.target.value)}>{opciones(b).map(x => <option value={x.id}>{x.n}</option>)}</select></label><label>Pista para {nom(otro(E.yo))}<input maxLength="90" value={p} onInput={e => sp(e.target.value)} placeholder="Lleva algo elegante y abrigado" /></label><button class="boton" onClick={() => { pon('s', b.id, o, p.trim()); cierra(); }}>Reservar la sorpresa</button></div></Hoja>;
}
export function PaginaBloque({ id }) {
  const b = bloque(id), [ver, sv] = useState(!!N.lee('verTodo')), [hoja, sh] = useState(null);
  if (!b) return <div class="pag"><p>No existe esa partida.</p></div>;
  const c = cierre(b), ops = opciones(b), yo = E.yo, ot = otro(yo), es14 = b.d.id === E.D.cfg.libre, jk = jokerDe(yo);
  const B = bloques(), i = B.findIndex(x => x.id === id), sig = B.slice(i + 1).find(x => !cerrado(x)) || B.find(x => !cerrado(x) && x.id !== id);
  const oculta = c.e === 'sorpresa' && c.quien !== yo;
  return <div class="pag bloque"><a class="volver" href={'#/viaje/' + b.d.id}><Ic n="izq" s={18} />{b.d.n}</a>
    <header class="b-cab"><h1>{b.m}</h1><p>{fecha(b.d.f)}, {b.h[0]} a {b.h[1]}</p></header>
    {c.e === 'ocupado' && <div class="panel"><p><b>{N.secreta(c.bl) ? 'La carta sorpresa de ' + nom(N.secreta(c.bl).quien) : c.por.n}</b> ocupa también esta parte del día. Para elegir otra cosa, reabran la mañana.</p></div>}
    {oculta && <div class="panel sorp"><Mini tapa /><div><h2>Carta sorpresa de {nom(c.quien)}</h2><p>{c.pista || 'Sin pistas. Confíen.'}</p></div></div>}
    {c.op && !oculta && <div class="panel gan"><Hanko c={c} /><div><h2>{c.op.n}</h2><p>{c.e === 'sorpresa' ? `Tu carta sorpresa. ${nom(ot)} solo ve la hora${c.pista ? ' y tu pista' : ''}.` : c.perfecto ? 'Les encanta a los dos.' : c.fijado ? 'Lo acordaron.' : 'Es la que mejor les queda a los dos.'}</p></div><button class="boton claro" onClick={() => { if (c.e === 'sorpresa') pon('s', b.id, '', ''); else pon('k', b.id, ''); aviso('Partida reabierta'); }}>Reabrir</button></div>}
    {c.e === 'empate' && <div class="panel emp"><h2>Empate</h2><p>Les gustan por igual. Elijan una, o que decida la suerte.</p><div class="fila">{c.ops.map(o => <button class="boton claro" onClick={() => pon('k', b.id, o.id)}>{o.n}</button>)}<button class="boton" onClick={() => { vibra([20, 40, 20]); pon('k', b.id, c.ops[Math.floor(Math.random() * c.ops.length)].id); }}><Ic n="dado" s={18} />Sacar un omikuji</button></div></div>}
    {c.e === 'choque' && <div class="panel emp"><h2>Sin acuerdo</h2><p>Cada opción tiene al menos un “no”. Cambien un voto o agreguen una idea propia.</p></div>}
    {c.e === 'abierto' && <div class="panel"><p>{c.reabierta ? 'Reabierta. Cambien un voto para volver a cerrarla.' : c.falta.length === 2 ? 'Se cierra sola si a los dos les encanta la misma, o cuando ambos terminen de votar.' : `Falta que termine ${nom(c.falta[0])}.`}{es14 ? E.D.cfg.tx.libre : ''}</p></div>}
    {!oculta && <>{c.e !== 'ocupado' && <Tabla b={b} ver={ver} />}
      <div class="ops">{ops.map((o, j) => <Opcion b={b} o={o} key={o.id} rec={o === recomendada(b) && !es14} ver={ver} onVer={() => sv(true)} />)}</div>
      <div class="fila fin"><button class="boton claro" onClick={() => sh('idea')}><Ic n="mas" s={18} />Agregar nuestra idea</button>{!c.op && !jk && c.e !== 'ocupado' && <button class="boton claro" onClick={() => sh('sorp')}><Ic n="regalo" s={18} />Usar mi carta sorpresa</button>}</div></>}
    {sig && <a class="boton ancho" href={'#/b/' + sig.id}>Siguiente: {sig.m.toLowerCase()}, {fecha(sig.d.f, 1)}</a>}
    {hoja === 'idea' && <IdeaPropia b={b} cierra={() => sh(null)} />}{hoja === 'sorp' && <CartaSorpresa b={b} cierra={() => sh(null)} />}</div>;
}

/* ---------- repartir cartas ---------- */
const DIR = { 3: [0, -1], 2: [1, 0], 1: [0, 1], 0: [-1, 0] };
export function Baraja() {
  const yo = E.yo, ini = porVotar(yo)[0];
  const [bid, sb] = useState(ini && ini.id), [fuera, sf] = useState(null), el = useRef(), g = useRef(null);
  const b = bid && bloque(bid);
  if (!b) return <div class="pag sincartas"><Hanamaru s={120} /><h1>No te quedan cartas</h1><p>Ya votaste todo. {avance().falta ? `Faltan ${avance().falta} acuerdos para abrir la ruta.` : 'La ruta final está abierta.'}</p><a class="boton" href={avance().falta ? '#/viaje' : '#/ruta'}>{avance().falta ? 'Ver el viaje' : 'Abrir la ruta'}</a></div>;
  const ops = opciones(b), q = ops.filter(o => voto(yo, b.id, o.id) === undefined || (fuera && fuera.id === o.id)), top = q.find(o => !fuera || fuera.id !== o.id), n = ops.length - q.length + (fuera ? 1 : 0);
  const vota = v => { if (!top || fuera) return; const o = top; vibra(v === 3 ? [15, 30, 25] : 12); sf({ id: o.id, o, v }); pon('v', b.id + ':' + o.id, v); setTimeout(() => sf(null), quieto() ? 60 : 300); };
  const baja = e => { if (fuera || e.target.closest('a,button')) return; g.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); };
  const lado = (x, y) => Math.abs(x) > Math.abs(y) ? (x > 0 ? 2 : 0) : (y < 0 ? 3 : 1);
  const mueve = e => { if (!g.current) return; const x = e.clientX - g.current.x, y = e.clientY - g.current.y, m = Math.hypot(x, y); const c = el.current; c.style.transform = `translate(${x}px,${y}px) rotate(${x / 22}deg)`; c.style.transition = 'none'; c.dataset.v = m > 40 ? lado(x, y) : ''; g.current.f = [x, y, m]; };
  const suelta = () => { if (!g.current) return; const f = g.current.f; g.current = null; const c = el.current; c.style.transition = ''; if (f && f[2] > 95) { c.dataset.v = ''; c.style.transform = ''; vota(lado(f[0], f[1])); } else { c.style.transform = ''; c.dataset.v = ''; } };
  const c = cierre(b), quedan = porVotar(yo), sig = quedan.find(x => x.id !== b.id);
  const carta = (o, cl, p = {}) => <div class={'naipe ' + cl} key={o.id} {...p}><div class="n-a"><Arte k={o.sc} />{o === recomendada(b) && b.d.id !== E.D.cfg.libre && <span class="rec">Recomendada</span>}</div><div class="n-t"><h2>{o.n}</h2><p>{o.d}</p><ul class="pc"><li class="pro"><Ic n="mas" s={16} />{o.pro}</li><li class="con"><Ic n="menos" s={16} />{o.con}</li></ul><p class="datos">{o.y !== undefined && <Precio y={o.y} />}{o.z && <span><Ic n="gps" s={16} />{o.z}</span>}</p><ChipD q={o.q} /></div><span class="marca" aria-hidden="true" /></div>;
  return <div class="baraja"><header><a class="redondo" href={'#/viaje/' + b.d.id} aria-label="Salir"><Ic n="cruz" /></a><div><h1>{b.m}</h1><p>{fecha(b.d.f, 1)}, desde las {b.h[0]}</p></div><span role="img" class="puntos" aria-label={`Carta ${Math.min(n + 1, ops.length)} de ${ops.length}`}>{ops.map((o, i) => <i class={i < n ? 'x' : i === n ? 'y' : ''} />)}</span></header>
    {top || fuera ? <><div class="mesa">{q.filter(o => o !== top && (!fuera || o.id !== fuera.id)).slice(0, 2).map((o, i) => <div class={'naipe atras a' + (i + 1)} key={'z' + i}><Ume s={90} f="#fffffc" /></div>)}
      {top && <div ref={el} class="agarra" onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta}>{carta(top, 'frente')}</div>}
      {fuera && <div class="vuela" style={{ '--dx': DIR[fuera.v][0], '--dy': DIR[fuera.v][1] }}>{carta(fuera.o, 'frente')}</div>}</div>
      <div class="notas gr mz" role="group" aria-label="Tu voto">{SIGNOS.map(x => <button class={'nota n' + x.v} onClick={() => vota(x.v)}><b>{x.s}</b><span>{signo(x.v, yo).n}</span></button>)}</div>
      <p class="pista">También puedes arrastrar: arriba, me encanta; derecha, me interesa; abajo, da igual; izquierda, no.</p></>
      : <div class="resumen"><h2>{c.op ? `Acordado: ${c.op.n}` : c.e === 'empate' ? 'Quedó en empate' : c.e === 'choque' ? 'Sin acuerdo todavía' : `Ahora le toca a ${nom(otro(yo))}`}</h2><Tabla b={b} ver={1} />{!c.op && c.e !== 'abierto' && <a class="boton claro" href={'#/b/' + b.id}>Resolver esta partida</a>}{sig ? <button class="boton ancho" onClick={() => sb(sig.id)}>Siguiente partida: {sig.m.toLowerCase()}, {fecha(sig.d.f, 1)}</button> : <button class="boton ancho" onClick={() => sb(null)}>Terminar</button>}</div>}</div>;
}

/* ---------- celebración ---------- */
export function Match({ l, cierra }) {
  const b = l[0], c = cierre(b); useEffect(() => { vibra(c.perfecto ? [30, 60, 30, 60, 90] : [30, 50, 60]); const k = e => (e.key === 'Escape' || e.key === 'Enter') && cierra(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const oc = c.e === 'sorpresa' && c.quien !== E.yo;
  return <div class="match" role="dialog" aria-modal="true" aria-label="Acuerdo" onClick={cierra}>{!quieto() && <div class="petalos" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i style={{ '--x': (i * 37) % 100 + '%', '--r': (i % 7) * .16 + 's', '--t': 2.6 + (i % 5) * .5 + 's', '--g': (i * 71) % 360 + 'deg' }}><Ume s={14 + (i % 4) * 7} f={i % 3 ? '#F2A0A1' : '#fffffc'} /></i>)}</div>}
    <div class="m-c">{c.perfecto ? <div class="m-maru"><Hanamaru s={190} /></div> : <div class="wari"><span class="mitad d"><b lang="ja">合</b></span><span class="mitad c"><b lang="ja">合</b></span></div>}
      <h2>{l.length > 1 ? `¡${l.length} acuerdos nuevos!` : oc ? 'Hay una sorpresa' : c.perfecto ? '¡Les encanta a los dos!' : '¡Match!'}</h2>
      {l.length > 1 ? <ul>{l.slice(0, 6).map(x => { const q = cierre(x); return <li>{x.m}, {fecha(x.d.f, 1)}: <b>{q.op && !(q.e === 'sorpresa' && q.quien !== E.yo) ? q.op.n : 'sorpresa'}</b></li>; })}</ul> : <>{c.op && !oc && <Mini k={c.op.sc} c="xl" />}<p><b>{oc ? c.pista || 'Confíen.' : c.op ? c.op.n : ''}</b></p><p>{b.m} del {fecha(b.d.f)}</p></>}
      <p class="m-f">{avance().falta ? `Faltan ${avance().falta} para abrir la ruta final` : 'Se abrió la ruta final'}</p>
      <button class="boton" autoFocus onClick={() => { cierra(); if (!avance().falta) ir('#/ruta'); }}>{avance().falta ? 'Seguir' : 'Ver la ruta'}</button></div></div>;
}

/* ---------- completar con lo recomendado, salvo el día libre ---------- */
export function completa() {
  const l = []; for (const b of bloques()) { if (cerrado(b) || b.d.id === E.D.cfg.libre) continue; const V = opciones(b).map(o => ({ o, a: voto('pa', b.id, o.id), c: voto('pb', b.id, o.id) })).filter(x => x.a !== 0 && x.c !== 0 && (vale(x.o.q) !== 0 || x.c > 0)); const p = x => (x.a || 0) + (x.c || 0) - ({ 1: .3, [-1]: .6 }[vale(x.o.q)] || 0); const m = V.sort((x, y) => p(y) - p(x))[0]; l.push(['k', b.id, (m ? m.o : recomendada(b)).id]); }
  for (const w of vias()) if (!modo(w.id)) l.push(['t', w.id, w.o[0].id]);
  if (l.length) ponVarios(l); return l.length;
}
