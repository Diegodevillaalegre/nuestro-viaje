import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import * as N from './nucleo.js';
import { E, yen, aClp, clp, fx, lee, guarda, pon, nom, otro, junto, fecha, gmaps, avance, porVotar, bloques, cerrado, instante, diaCerrado, sintonia, cierre, bloque, dieta, vale } from './nucleo.js';
import { aHora } from './plan.js'; import { km } from './ruta.js';
import { Ic, Ume, Arte, Mini, Ext, Plegar, Hoja, Cabeza, aviso, copia, habla, vibra, ir, usaEstado } from './ui.jsx';
import { planDe, Libreta, diaHoy, Estampa, oculto } from './viaje.jsx';
import { ChipD, LineaDieta, DietaInicio } from './platos.jsx';
import { Medidor, reservaActiva, reservaHecha, ics, baja, Taxista } from './final.jsx';

const DIA = 86400000;
const enChile = s => Date.parse(s + ':00-03:00');
const faltan = t => { const d = (t - Date.now()) / DIA; return d < 0 ? 'ya pasó' : d < 1 ? (d * 24 < 1 ? 'en menos de una hora' : `en ${Math.round(d * 24)} h`) : `en ${Math.round(d)} ${Math.round(d) === 1 ? 'día' : 'días'}`; };
const cuando = s => { const [f, h] = s.split('T'); const d = new Date(f + 'T12:00:00Z'); return `${d.getUTCDate()} ${['ene', 'feb', 'mar'][d.getUTCMonth()] || ''}, ${h}`; };
export const pendientes = () => [
  ...E.D.reservas.filter(r => !r.listo && reservaActiva(r) && !reservaHecha(r)).map(r => { const t = enChile(r.d), h = r.hasta && enChile(r.hasta); return { k: r.id, t: t < Date.now() && h ? h : t, f: t < Date.now() && r.hasta ? r.hasta : r.d, n: r.n, d: r.lim, u: '#/reservas/' + r.id }; }),
  ...E.D.avisos.map(([f, n, d]) => ({ k: f, t: enChile(f), f, n, d, u: '#/reservas' })),
].filter(x => x.t > Date.now() - 2 * DIA || x.k === 'esta').sort((a, b) => a.t - b.t);

/* ---------- tablero de estación ---------- */
const reloj = (h, t) => aHora(Math.floor((t + h * 3600000) / 60000) % 1440);
export function Tablero() {
  const [t, st] = useState(Date.now()); useEffect(() => { const i = setInterval(() => st(Date.now()), 20000); return () => clearInterval(i); }, []);
  const s = Date.parse(E.D.cfg.salida), f = Date.parse(E.D.cfg.fin), id = diaHoy(); let A, B;
  if (t < s && !id) { const h = Math.floor((s - t) / 3600000), d = Math.floor(h / 24); A = E.D.cfg.ida; B = d ? `Faltan ${d} ${d === 1 ? 'día' : 'días'} y ${h % 24} h` : `Faltan ${h} horas`; }
  else if (id && t < f) {
    const d = E.D.dias.find(x => x.id === id), P = planDe(d).map(x => ({ x, a: instante(d, x.t === 'tras' ? x.sale : x.s, x.hz), n: x.t === 'tras' ? (oculto(x) ? nom(oculto(x)) + ' sabe el camino' : x.vuelta ? 'Volver al depto' : 'Salir ' + N.aLugar(x.a.n)) : x.t === 'voto' ? (x.op ? (N.secreta(x.id) ? 'Carta sorpresa' : x.op.n) : x.m) : x.n, h: aHora(x.t === 'tras' ? x.sale : x.s) }));
    const i = P.findIndex(p => p.a > t), ah = P[(i < 0 ? P.length : i) - 1], sg = P[i];
    A = ['Ahora', ah ? ah.h : '', ah ? ah.n : 'Buenos días']; B = sg ? `Sigue ${sg.h}: ${sg.n}, ${faltan(sg.a)}` : 'No queda nada más por hoy';
  } else { A = E.D.cfg.vuelta; B = 'Fue un gran viaje'; }
  return <a class="tablero" href={id ? '#/viaje/' + id : '#/viaje/' + E.D.dias[0].id}><p><b>{A[0]}</b><b>{A[1]}</b><b class="dest">{A[2]}</b></p><p class="t2">{B}</p><p class="t3">{E.D.cfg.relojes.map(([n, h]) => <span>{n} {reloj(h, t)}</span>)}</p></a>;
}

/* ---------- inicio ---------- */
const MAZO = [['ruta', 'fuji', 'Ruta final'], ['comer', 'ramen', 'Vegetariano y konbini'], ['bares', 'farol', 'Bares e izakayas'], ['gratis', 'santuario', 'Lugares gratis'], ['frases', 'voz', 'Frases y tarjetas'], ['yenes', 'yen', 'Yenes a pesos'], ['reservas', 'ticket', 'Reservas y arriendos'], ['mapa', 'metro', 'Mapa sin internet'], ['listas', 'maleta', 'Listas y maletas'], ['salas', 'sofa', 'Salas VIP'], ['compras', 'consola', 'Consolas y compras'], ['evitar', 'alto', 'Qué evitar'], ['guias', 'guia', 'Apps y guías'], ['sos', 'sos', 'Emergencias'], ['ajustes', 'hilo', 'Conectar los teléfonos']];
export function Inicio({ instalar }) {
  const A = avance(), yo = E.yo, q = porVotar(yo).length, P = pendientes().slice(0, 4), si = sintonia(), h = diaHoy();
  return <div class="pag inicio"><section class="hero"><div class="h-t"><h1>{E.D.cfg.titulo}</h1><Tablero /></div><div class="h-a" aria-hidden="true"><Arte k="ume" /></div></section>
    <section class="principal"><div class="p-c"><h2>Nuestro viaje</h2><p>{A.falta ? <><b>{A.a} de {A.n}</b> decisiones cerradas. Cuando estén todas, se abre la ruta final.</> : <><b>Todo decidido.</b> La ruta final está abierta.</>}</p>
      <a class="costura" href="#/viaje" aria-label="Ver los días del viaje">{E.D.dias.map(d => { const ok = diaCerrado(d); return <span class={(ok ? 'ok' : '') + (d.id === h ? ' hoy' : '')}><i /><small>{+d.f.slice(8)}</small></span>; })}</a>
      <div class="fila">{q > 0 && <a class="boton" href="#/cartas"><Ic n="cartas" s={20} />Repartir cartas</a>}<a class={'boton' + (q > 0 ? ' claro' : '')} href={h ? '#/viaje/' + h : '#/viaje'}>{h ? 'Ver el día de hoy' : 'Ver día a día'}</a>{!A.falta && <a class="boton" href="#/ruta"><Ic n="mapa" s={20} />Ruta final</a>}</div>
      <DietaInicio />
      {si && si.n > 4 && <p class="sint"><Ume s={18} f="var(--shu)" />Sintonía de {si.p} % en las {si.n} cartas que ya votaron los dos.</p>}</div>
      <a class="p-r" href="#/ruta" aria-label="Ruta final"><Mini k="fuji" c="xl" tapa={!!A.falta} /><span>{A.falta ? <><Ic n="candado" s={16} />Ruta final</> : 'Ruta final'}</span></a></section>
    {P.length > 0 && <section class="plazos"><h2>Lo próximo</h2><ul>{P.map(x => <li><a href={x.u}><span class={'cu' + (x.t - Date.now() < 10 * DIA ? ' ya' : '')}><b>{cuando(x.f).split(',')[0]}</b><small>{faltan(x.t)}</small></span><span><b>{x.n}</b><small>{x.d}</small></span></a></li>)}</ul><a class="mas" href="#/reservas">Ver todas las fechas</a></section>}
    <section><h2 class="vh">Secciones</h2><div class="mazo">{MAZO.map(([u, k, n]) => <a class="carta" href={'#/' + u}><Arte k={k} /><span>{n}</span></a>)}</div></section>
    <section class="pres"><h2>Presupuesto</h2><Medidor /></section>
    <section class="lib"><h2>Timbres de estación</h2><p>Cada día que cierran entre los dos deja su timbre.</p><Libreta /></section>
    <footer class="pie">{instalar && <button class="boton claro" onClick={instalar}><Ic n="bajar" s={18} />Instalar en este teléfono</button>}<a class="boton claro" href="#/ajustes"><Ic n="ajustes" s={18} />Ajustes y conexión</a></footer></div>;
}

/* ---------- comer ---------- */
const Fichas = ({ L, v, set, n }) => <div class="fichas" role="tablist" aria-label={n}>{L.map(([k, t]) => <button role="tab" aria-selected={v === k} class={v === k ? 'si' : ''} onClick={() => set(k)}>{t}</button>)}</div>;
const TIPO = { v: ['Todo vegetal', 'veg'], p: ['Pescado', 'pes'], m: ['Preguntar', 'mix'] };
export const Favorito = ({ k }) => { const a = E.doc.pa.c['f:' + k], b = E.doc.pb.c['f:' + k], d = a && a[0], c = b && b[0], mio = E.yo === 'pa' ? d : c; return <button class={'fav' + (d ? ' d' : '') + (c ? ' c' : '')} aria-pressed={!!mio} aria-label={mio ? 'Quitar de guardados' : 'Guardar'} onClick={() => { vibra(10); pon('c', 'f:' + k, mio ? 0 : 1); }}><Ume s={24} f="currentColor" /></button>; };
const usaPos = () => { const [p, s] = useState(null); const pide = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition(x => s([x.coords.latitude, x.coords.longitude]), () => aviso('No se pudo leer la ubicación'), { timeout: 12000, maximumAge: 120000 }) : aviso('Sin GPS'); return [p, pide]; };
const REG = z => Object.keys(E.D.cfg.region).find(r => E.D.cfg.region[r].includes(z)) || 'Tokio';
export function porZona(L, pos) { const Z = E.D.zonas, m = new Map(); L.forEach(x => { if (!m.has(x.z)) m.set(x.z, []); m.get(x.z).push(x); }); let k = [...m]; if (pos) k = k.map(([z, l]) => [z, l, km(pos, Z[z])]).sort((a, b) => a[2] - b[2]); return k; }
const dist = d => d < 1 ? `${Math.round(d * 10) * 100} m` : `${d.toFixed(d < 10 ? 1 : 0).replace('.', ',')} km`;
const Lugar = ({ x, tag, extra }) => <li class="lugar"><div><h3>{x.n}</h3>{x.jp && x.jp !== x.n && <p class="jp" lang="ja">{x.jp}</p>}<p>{x.d}</p><p class="meta">{tag}{extra}{x.h && <span>{x.h}</span>}</p><Ext u={gmaps(x)}>Google Maps</Ext></div><Favorito k={x.n} /></li>;
function Listado({ L, tag, extra, ciudades }) {
  const [c, sc] = useState(ciudades ? ciudades[0] : ''), [q, sq] = useState(''), [p, pide] = usaPos(), [g, sg] = useState(false), [s, ss] = useState(false), cuesta = x => x.q !== undefined && [0, -1].includes(vale(x.q));
  const F = L.filter(x => (!c || REG(x.z) === c || q) && (!q || (x.n + x.jp + x.z + x.d).toLowerCase().includes(q.toLowerCase())) && (!s || !cuesta(x)) && (!g || ['pa', 'pb'].some(w => { const f = E.doc[w].c['f:' + x.n]; return f && f[0]; })));
  return <><div class="filtros">{ciudades && <Fichas n="Ciudad" L={ciudades.map(x => [x, x])} v={c} set={sc} />}<div class="fila2"><label class="busca"><Ic n="buscar" s={18} /><span class="vh">Buscar</span><input type="search" value={q} onInput={e => sq(e.target.value)} placeholder="Buscar" /></label><button class={'chico' + (p ? ' si' : '')} onClick={pide}><Ic n="gps" s={18} />Cerca de mí</button><button class={'chico' + (g ? ' si' : '')} aria-pressed={g} onClick={() => sg(!g)}><Ume s={18} />Guardados</button>{L.some(cuesta) && <button class={'chico' + (s ? ' si' : '')} aria-pressed={s} onClick={() => ss(!s)}><Ic n="check" s={18} />{E.yo === 'pb' ? 'Que me sirva' : `Que le sirva a ${nom('pb')}`}</button>}</div></div>
    {F.length ? porZona(F, p).map(([z, l, d]) => <section class="zona" key={z}><h2>{z}{d !== undefined && <small>a {dist(d)}</small>}</h2><ul>{l.map(x => <Lugar x={x} tag={tag && tag(x)} extra={extra && extra(x)} key={x.n} />)}</ul></section>) : <p class="nada">{g ? 'Todavía no guardan nada aquí. Toquen la flor de un lugar.' : 'Nada con ese nombre.'}</p>}</>;
}
export function analiza(t, R) {
  const T = []; let i = 0; const X = R.map(([p, n, k]) => [new RegExp('^(?:' + p.replace(/\(\?<!.*?\)/g, '') + ')', 'u'), p, n, k]);
  const prev = R.map(([p]) => { const m = p.match(/\(\?<!(.*?)\)/); return m ? m[1].split('|') : null; });
  while (i < t.length) { const s = t.slice(i); let b = null; X.forEach(([re, , n, k], j) => { const m = s.match(re); if (m && m[0] && !(prev[j] && prev[j].some(a => t.slice(0, i).endsWith(a))) && (!b || m[0].length > b[0].length)) b = [m[0], n, k]; }); if (b) { T.push(b); i += b[0].length; } else { const u = T[T.length - 1]; const c = String.fromCodePoint(s.codePointAt(0)); if (u && u.length === 1) u[0] += c; else T.push([c]); i += c.length; } }
  return T;
}
function Etiquetas() {
  const [t, st] = useState(''), R = E.D.etiquetas.map(([p, n, k]) => [p, n, nivel(k)]), T = useMemo(() => analiza(t, R), [t, JSON.stringify(dieta())]), m = T.filter(x => x.length > 1), de = k => [...new Set(m.filter(x => x[2] === k).map(x => x[0]))], no = de(0), du = de(1), si = de(3);
  const D = [[0, E.D.cfg.tx.etNo], [1, 'Para preguntar'], [3, 'Solo si hace falta'], [2, 'Sí puede']].filter(([k]) => R.some(x => x[2] === k));
  return <><div class="panel claro"><h2>{E.D.cfg.tx.etiqueta}</h2><ol class="pasos"><li>Abran Google Lens sobre la etiqueta y toquen “Copiar texto”.</li><li>Péguenlo aquí.</li></ol><textarea lang="ja" rows="4" value={t} onInput={e => st(e.target.value)} placeholder="例：小麦粉、ポークエキス、昆布だし" />
    <div class="fila"><button class="boton claro" onClick={async () => { try { st(await navigator.clipboard.readText()); } catch { aviso('Mantengan apretado el cuadro y elijan Pegar'); } }}>Pegar</button>{t && <button class="boton claro" onClick={() => st('')}>Borrar</button>}</div>
    {t && <><p class={'fallo ' + (no.length ? 'n0' : du.length ? 'n1' : si.length ? 'n3' : 'n2')}>{no.length ? <>No: lleva <b lang="ja">{no.join('、')}</b></> : du.length ? <>Duda: miren <b lang="ja">{du.join('、')}</b></> : si.length ? <>Solo si hace falta: lleva <b lang="ja">{si.join('、')}</b></> : m.length ? 'No aparece nada que evite.' : 'No reconozco ingredientes en este texto.'}</p><p class="marcado" lang="ja">{T.map(x => x.length > 1 ? <mark class={'n' + x[2]} title={x[1]}>{x[0]}</mark> : x[0])}</p><ul class="traduc">{[...new Map(m.map(x => [x[0], x])).values()].map(x => <li><b lang="ja" class={'n' + x[2]}>{x[0]}</b> {x[1]}</li>)}</ul></>}</div>
    {D.map(([k, n]) => <section class="zona"><h2>{n}</h2><ul class="kan">{R.filter(x => x[2] === k).map(([p, s]) => <li class={'n' + k}><b lang="ja">{muestra(p)}</b><span>{s}</span></li>)}</ul></section>)}</>;
}
const nivel = k => { if (typeof k === 'number') return k; const v = vale(k); return v === null ? 1 : v === 1 ? 3 : v; }; // letras: lo que diga la dieta; 3 = si hace falta
const muestra = p => { let s = p.replace(/\(\?<?[!=].*?\)/g, ''); s = s.replace(/\(\?:(.*?)\)\??/g, (_, a) => a.split('|')[0]); return s.split('|').slice(0, 2).join('・'); };
function Konbini() { const K = E.D.konbini, [g, sg] = useState(null); return <><p class="intro">El desayuno del viaje sale de aquí: dos personas comen por ¥1.200 a ¥1.500. Toquen un producto para verlo grande y compararlo con el envase.</p>
  {(dieta() ? [['Para los dos', 2], [`Para ${nom('pb')}, si hace falta`, 1], [`Solo para ${nom('pa')}`, 0]].map(([n, v]) => [n, K.si.filter(x => vale(x[3]) === v)]).filter(x => x[1].length) : [['Compren', K.si]]).map(([n, l]) => <section key={n}><h2 class="sub">{n}</h2><ul class="estante">{l.map(x => <li><button onClick={() => sg(x)}><b lang="ja">{x[1]}</b><span>{x[0]}</span><small>cerca de {yen(x[2])}</small></button></li>)}</ul></section>)}
  <h2 class="sub">Dejen pasar</h2><ul class="lineas">{K.no.map(x => <li><b>{x[0]}</b> <span lang="ja">{x[1]}</span><p>{x[2]}</p></li>)}</ul>
  <h2 class="sub">En la caja</h2><ol class="pasos osc">{K.pasos.map(x => <li>{x}</li>)}</ol><h2 class="sub">Cuál es cuál</h2><ul class="lineas">{K.tiendas.map(x => <li><b>{x[0]}</b><p>{x[1]}</p></li>)}</ul>
  <Ext u="https://www.google.com/maps/search/?api=1&query=convenience%20store" c="boton claro">Konbini más cercano</Ext>{g && <Hoja t={g[0]} cierra={() => sg(null)} c="gigante"><p class="jgr" lang="ja">{g[1]}</p><p>Cerca de {yen(g[2])}, {aClp(g[2])}.</p><ChipD q={g[3]} />{g[4] && <p>{g[4]}</p>}</Hoja>}</>; }
export function Comer({ sub }) {
  const [t, st] = useState(sub || 'r');
  return <div class="pag"><Cabeza t="Comer sin sustos" d={E.D.cfg.tx.comer} k="ramen" col="#F8B500" tinta="#17234A" /><LineaDieta de="comer" /><Fichas n="Qué buscan" L={[['r', 'Restoranes'], ['k', 'Konbini'], ['e', 'Leer etiquetas'], ['c', 'Baratos']]} v={t} set={st} />
    {t === 'r' ? <><a class="aviso-c" href="#/frases/pb"><Ic n="voz" />Tarjeta en japonés para mostrar en el restorán</a><Listado L={E.D.restoranes} ciudades={['Tokio', 'Kioto', 'Osaka', 'Kamakura']} tag={x => <><span class={'tag ' + TIPO[x.t][1]}>{TIPO[x.t][0]}</span><ChipD q={x.q} corto /></>} /></> : t === 'k' ? <Konbini /> : t === 'e' ? <Etiquetas /> : <ul class="lineas">{E.D.cadenas.map(x => <li><b>{x[0]}</b> <span lang="ja">{x[1]}</span><p>{x[2]}</p>{x[3] && <p class="meta"><ChipD q={x[3]} corto /></p>}</li>)}</ul>}</div>;
}
export const Bares = () => { const T = { izakaya: 'Izakaya', club: 'Club', bar: 'Bar', cerveza: 'Cerveza', juegos: 'Juegos retro', sake: 'Sake', vista: 'Con vista', cóctel: 'Cócteles', whisky: 'Whisky' }; return <div class="pag"><Cabeza t="Bares e izakayas" d="Lleven pasaporte: la edad mínima es 20." k="farol" col="#131B3F" /><Plegar t="Cómo funciona un izakaya" c="osc"><ol class="iza">{E.D.izakaya.map(([a, b]) => <li><b>{a}</b><p>{b}</p></li>)}</ol></Plegar><Listado L={E.D.bares} ciudades={['Tokio', 'Kioto']} tag={x => <><span class="tag bar">{T[x.t]}</span><ChipD q={x.q} corto /></>} extra={x => <span>{yen(x.y)} por persona, aprox.</span>} /></div>; };
export function Gratis() { const C = ['Tokio', 'Kioto', 'Osaka', 'Kamakura'], [c, s] = useState('Tokio'), [p, pide] = usaPos(); let L = E.D.gratis.filter(x => p || x.ci === c); if (p) L = [...L].sort((a, b) => km(p, E.D.zonas[a.z]) - km(p, E.D.zonas[b.z])); return <div class="pag"><Cabeza t="Lugares gratis" d={`${E.D.gratis.length} lugares que no cuestan ni un yen.`} k="santuario" col="#2F6B4A" /><div class="filtros"><Fichas n="Ciudad" L={C.map(x => [x, x])} v={p ? '' : c} set={s} /><div class="fila2"><button class={'chico' + (p ? ' si' : '')} onClick={pide}><Ic n="gps" s={18} />Cerca de mí</button></div></div><ul class="grat">{L.map(x => <li><Arte k={x.sc} /><div><h3>{x.n}</h3><p class="jp" lang="ja">{x.jp}</p><p>{x.d}</p><p class="meta"><span>{x.z}{p ? `, a ${dist(km(p, E.D.zonas[x.z]))}` : ''}</span><span>{x.h}</span></p><Ext u={gmaps(x)}>Google Maps</Ext></div><Favorito k={x.n} /></li>)}</ul></div>; }
export function Compras() {
  const [t, s] = useState('consolas'), K = E.D.consolas;
  return <div class="pag"><Cabeza t="Consolas y compras" d="Retro, arte y música." k="consola" col="#3B2A6B" /><Fichas n="Tipo" L={[['consolas', 'Consolas'], ['personajes', 'Personajes'], ['arte', 'Arte y papel'], ['musica', 'Música']]} v={t} set={s} />
    {t === 'consolas' && <><Plegar t="Qué consola sirve en Chile" c="osc" ab><ul class="cons">{K.region.map(r => <li class={'n' + r[3]}><b>{r[0]}</b><p>{r[1]}.</p><p>{r[2]}</p></li>)}</ul></Plegar><Plegar t="Palabras de las etiquetas" c="osc"><ul class="kan">{K.palabras.map(([a, b]) => <li><b lang="ja">{a}</b><span>{b}</span></li>)}</ul></Plegar><Plegar t="Consejos, impuestos y aduana" c="osc"><ul>{[...K.consejos, ...K.impuestos].map(x => <li>{x}</li>)}</ul><Ext u="https://www.aduana.cl">Aduanas de Chile</Ext></Plegar></>}
    <Listado L={E.D.tiendas.filter(x => x.c === t)} key={t} /></div>;
}

/* ---------- números en japonés ---------- */
const U = ['', 'ichi', 'ni', 'san', 'yon', 'go', 'roku', 'nana', 'hachi', 'kyū'], KU = ' 一二三四五六七八九';
const grupo = n => { const o = [], k = []; const m = Math.floor(n / 1000), c = Math.floor(n / 100) % 10, d = Math.floor(n / 10) % 10, u = n % 10; if (m) { o.push(m === 1 ? 'sen' : m === 3 ? 'sanzen' : m === 8 ? 'hassen' : U[m] + 'sen'); k.push((m > 1 ? KU[m] : '') + '千'); } if (c) { o.push(c === 1 ? 'hyaku' : c === 3 ? 'sanbyaku' : c === 6 ? 'roppyaku' : c === 8 ? 'happyaku' : U[c] + 'hyaku'); k.push((c > 1 ? KU[c] : '') + '百'); } if (d) { o.push((d > 1 ? U[d] : '') + 'jū'); k.push((d > 1 ? KU[d] : '') + '十'); } if (u) { o.push(U[u]); k.push(KU[u]); } return [o.join(' '), k.join('')]; };
export const numero = n => { if (!n) return ['zero', '〇']; const a = Math.floor(n / 10000), b = n % 10000, A = a ? grupo(a) : ['', ''], B = grupo(b); return [((a ? A[0] + ' man ' : '') + B[0]).trim(), (a ? A[1] + '万' : '') + B[1]]; };
export const deKanji = s => { let t = 0, g = 0, u = 0; for (const c of s) { const i = '〇一二三四五六七八九'.indexOf(c); if (i >= 0) u = u * 10 + i; else if (c === '十') { g += (u || 1) * 10; u = 0; } else if (c === '百') { g += (u || 1) * 100; u = 0; } else if (c === '千') { g += (u || 1) * 1000; u = 0; } else if (c === '万') { t += (g + u || 1) * 10000; g = u = 0; } } return t + g + u; };

export async function actualizaCambio(callado) {
  for (const u of ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/jpy.json', 'https://latest.currency-api.pages.dev/v1/currencies/jpy.json']) try { const r = await fetch(u, { cache: 'no-store' }), j = await r.json(); if (j.jpy && j.jpy.clp > 2 && j.jpy.clp < 20) { guarda('fx', { v: j.jpy.clp, f: j.date, t: Date.now() }); N.avisa(); if (!callado) aviso('Cambio actualizado'); return true; } } catch { /* siguiente */ }
  if (!callado) aviso('Sin conexión: se usa el último cambio guardado'); return false;
}
export function Yenes() {
  const [s, ss] = useState('1000'), [inv, si] = useState(false), [imp, sm] = useState(0), [k, sk] = useState(''), [mon, so] = useState({}), [cam, scam] = useState(false); const v = parseInt(s || '0', 10), f = fx(), g = lee('fx');
  const y = inv ? v / f : v * (1 + imp / 100), Y = E.D.yenes, tot = Object.entries(mon).reduce((a, [m, n]) => a + m * n, 0), nu = numero(Math.min(99999999, Math.round(y))), kv = deKanji(k);
  const te = c => { vibra(6); ss(x => c === '<' ? x.slice(0, -1) : c === 'C' ? '' : (x + c).replace(/^0+(?=\d)/, '').slice(0, 9)); };
  const suma = (m, d) => so(q => ({ ...q, [m]: Math.max(0, (q[m] || 0) + d) }));
  return <div class="pag yenes"><Cabeza t="Yenes a pesos" k="yen" col="#2F6B4A" /><div class="dosc"><section class="conv"><div class="visor"><p class="de">{inv ? '$' : '¥'}{v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}</p><p class="a" aria-live="polite">{inv ? yen(y) : aClp(y)}</p>{!inv && v > 0 && <p class="se">Entre dos: {aClp(y / 2)} cada uno</p>}</div>
    <div class="tecl">{['7', '8', '9', '4', '5', '6', '1', '2', '3', '00', '0', '<'].map(c => <button onClick={() => te(c)} aria-label={c === '<' ? 'Borrar' : c}>{c === '<' ? '⌫' : c}</button>)}</div>
    <div class="fila"><button class={'chico' + (inv ? ' si' : '')} onClick={() => si(!inv)}><Ic n="sync" s={18} />{inv ? 'Pesos a yenes' : 'Yenes a pesos'}</button><button class="chico" onClick={() => te('C')}>Limpiar</button></div>
    {!inv && <div class="fichas imp" role="radiogroup" aria-label="Impuesto">{[[0, 'Precio final (税込)'], [10, 'Falta 10 % (税抜)'], [8, 'Comida para llevar, 8 %']].map(([a, b]) => <button role="radio" aria-checked={imp === a} class={imp === a ? 'si' : ''} onClick={() => sm(a)}>{b}</button>)}</div>}
    <p class="tasa">1 yen = {f.toFixed(2).replace('.', ',')} pesos, {g ? `al ${g.f}` : `al ${E.D.cfg.fx.f}`}. <button onClick={() => actualizaCambio()}>Actualizar</button> <button onClick={() => scam(!cam)}>Cambiar a mano</button></p>{cam && <label class="mano">Pesos por yen<input inputMode="decimal" defaultValue={f.toFixed(2)} onChange={e => { const n = parseFloat(e.target.value.replace(',', '.')); if (n > 1 && n < 50) { guarda('fx', { v: n, f: 'día en que lo pusieron', m: 1, t: Date.now() }); N.avisa(); } }} /></label>}</section>
    <section class="otros"><h2>Cómo se dice {yen(Math.round(y))}</h2><p class="dice"><b>{nu[0]} en</b><span lang="ja">{nu[1]}円</span><button class="redondo" onClick={() => habla(Math.round(y) + '円')} aria-label="Escuchar"><Ic n="play" /></button></p>
      <h2>Precio escrito en kanji</h2><p class="kanin" lang="ja">{k || '千二百'}<small>{k ? `${yen(kv)}, ${aClp(kv)}` : 'Toquen los signos del menú'}</small></p><div class="kante" lang="ja">{[...'一二三四五六七八九十百千万'].map(c => <button onClick={() => sk(k + c)}>{c}</button>)}<button onClick={() => sk(k.slice(0, -1))} aria-label="Borrar">⌫</button></div>
      <h2>Contar monedas</h2><div class="monedas">{Y.monedas.map(([m, c, h]) => <button class="mon" style={{ '--c': c }} onClick={() => suma(m, 1)} onContextMenu={e => { e.preventDefault(); suma(m, -1); }}><span class={h ? 'hueco' : ''}>{m}</span>{mon[m] ? <em>{mon[m]}</em> : null}</button>)}{Y.billetes.map(([m, c]) => <button class="bil" style={{ '--c': c }} onClick={() => suma(m, 1)}><span>{yen(m)}</span>{mon[m] ? <em>{mon[m]}</em> : null}</button>)}</div><p class="tot-m"><b>{yen(tot)}</b> {aClp(tot)} {tot > 0 && <button onClick={() => so({})}>Vaciar</button>}</p>
      <h2>Para comparar</h2><ul class="refe">{Y.ref.map(([a, b]) => <li><span>{b}</span><b>{yen(a)}</b><i>{aClp(a)}</i></li>)}</ul>
      <h2>En las etiquetas</h2><ul class="kan">{[['円', 'yenes'], ['税込', 'con impuesto'], ['税抜・税別', 'sin impuesto'], ['半額', 'mitad de precio'], ['20%OFF・2割引', '20 % menos'], ['100円引き', '¥100 menos'], ['無料', 'gratis'], ['お一人様1点', 'uno por persona']].map(([a, b]) => <li><b lang="ja">{a}</b><span>{b}</span></li>)}</ul></section></div></div>;
}

/* ---------- frases ---------- */
function Frase({ f, grande }) {
  const D = E.D.destinos, x = f[1].includes('{x}'), [i, si] = useState(0), e = x ? D[i] : null, es = x ? f[0].replace('{x}', '…') : f[0], ja = x ? f[1].replace('{x}', e[1]) : f[1], ro = x ? f[2].replace('{x}', e[2]) : f[2];
  return <li class="frase"><p class="es">{es}</p>{x && <select value={i} onChange={q => si(+q.target.value)} aria-label="Destino">{D.map((d, j) => <option value={j}>{d[0]}</option>)}</select>}<p class="ja" lang="ja">{ja}</p><p class="ro">{ro}</p><div class="acc"><button onClick={() => habla(ja)} aria-label="Escuchar"><Ic n="play" /></button><button onClick={() => grande([x ? f[0].replace('{x}', e[0]) : f[0], ja, ro])} aria-label="Mostrar grande"><Ic n="ojo" /></button><button onClick={() => copia(ja)} aria-label="Copiar"><Ic n="copiar" /></button></div></li>;
}
const resalta = t => t.split(/[【】]/).map((x, i) => i % 2 ? <mark>{x}</mark> : x);
export function Frases({ sub }) {
  const F = E.D.frases, T = E.D.tarjetas, [c, sc] = useState(F.some(f => f.id === sub) ? sub : 'nosotros'), [g, sg] = useState(null), [t, st] = useState(T.find(x => x.id === sub) || null), [q, sq] = useState('');
  useEffect(() => { if (g || t) { let w; try { navigator.wakeLock && navigator.wakeLock.request('screen').then(x => { w = x; }).catch(() => {}); } catch { /* nada */ } return () => { w && w.release().catch(() => {}); }; } }, [g, t]);
  const L = q ? F.flatMap(f => f.f).filter(f => f[0].toLowerCase().includes(q.toLowerCase()) || f[2].toLowerCase().includes(q.toLowerCase())) : F.find(f => f.id === c).f;
  return <div class="pag"><Cabeza t="Frases y tarjetas" d="Tócalas para escucharlas o mostrarlas en grande." k="voz" col="#CB2D12" /><h2 class="sub">Para mostrar en la pantalla</h2><div class="tarjs">{T.map(x => <button onClick={() => st(x)}><b>{x.n}</b><span>{x.q}</span></button>)}</div>
    <div class="filtros"><Fichas n="Tema" L={F.map(f => [f.id, f.n])} v={q ? '' : c} set={x => { sq(''); sc(x); }} /><label class="busca"><Ic n="buscar" s={18} /><span class="vh">Buscar frase</span><input type="search" value={q} onInput={e => sq(e.target.value)} placeholder="Buscar en español" /></label></div>
    <ul class="frases">{L.map(f => <Frase f={f} grande={sg} key={f[1]} />)}</ul>{!L.length && <p class="nada">Nada con esa palabra.</p>}
    {g && <Hoja t={g[0]} cierra={() => sg(null)} c="gigante"><p class="jgr" lang="ja">{g[1]}</p><p>{g[2]}</p><div class="fila"><button class="boton" onClick={() => habla(g[1])}><Ic n="play" s={18} />Escuchar</button><button class="boton claro" onClick={() => habla(g[1], 1)}>Más lento</button></div></Hoja>}
    {t && <Hoja t={t.n} cierra={() => st(null)} c="gigante tarj"><h3 lang="ja">{t.jt}</h3>{t.j.map(x => <p class="jm" lang="ja">{resalta(x)}</p>)}<p class="esp">{t.e}</p>{t.sin && <p class="dchip vx"><b aria-hidden="true">!</b><span>{nom('pb')} todavía no elige su dieta: por ahora la tarjeta pide todo sin nada del mar.</span></p>}{t.dieta && <a class="d-cam" href="#/dieta/frases">{E.yo === 'pb' ? 'Cambiar mi dieta' : `Ver la dieta de ${nom('pb')}`}</a>}<div class="fila"><button class="boton" onClick={() => habla(t.j.join('').replace(/[【】]/g, ''))}><Ic n="play" s={18} />Escuchar</button><button class="boton claro" onClick={() => copia(t.jt + '\n' + t.j.join('\n').replace(/[【】]/g, ''))}><Ic n="copiar" s={18} />Copiar</button></div></Hoja>}</div>;
}
export { faltan, cuando, enChile, Fichas };
