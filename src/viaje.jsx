import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import * as N from './nucleo.js';
import { E, yen, aClp, clp, voto, cierre, bloque, bloques, opciones, cerrado, modo, pon, ponVarios, nom, otro, junto, fecha, kanjiFecha, gmaps, gruta, vias, aLugar, avance, diaCerrado, porVotar, signo, vale } from './nucleo.js';
import { porque } from './dieta.js';
import { planDia, aHora, aMin } from './plan.js';
import { Ic, Ume, Arte, Mini, Voto, Notas, Precio, Ext, Plegar, Hoja, aviso, copia, vibra, ir, quieto, Noren, habla, RutaG } from './ui.jsx';
import { svg } from './escenas.js';

/* ---------- plan calculado ---------- */
let pk = -1, pm = new Map();
export const planDe = d => { if (pk !== E.ver) { pk = E.ver; pm = new Map(); } if (!pm.has(d.id)) pm.set(d.id, planDia(d, { red: E.red, bases: E.bases, elegido: N.elegido, modo })); return pm.get(d.id); };
export const dirDe = p => p.bid ? E.D.alojamientos.find(a => a.id === p.bid).dir : p.g || p.n;
const JR = /^(JY|JC|JB|JA|JO|JK|NEX|A|E|D|O|P)$/;
export const Linea = ({ g }) => <span class={'linea ' + (g.op === 'JR' || g.op === 'NEX' ? 'jr' : g.op === 'KyotoBus' ? 'bus' : 'mt')} style={{ '--l': g.c }}>{g.k === 'NEX' ? 'N’EX' : g.k}</span>;
export const modoN = a => a.id === 'pie' ? 'A pie' : a.id === 'taxi' ? 'Taxi' : (() => { const L = a.legs.filter(x => x.m === 'tren'), b = L.some(x => x.op === 'KyotoBus'), t = L.some(x => x.op !== 'KyotoBus'); return b && t ? 'Tren y bus' : b ? 'Bus' : 'Tren'; })();
const costo2 = a => Math.round(a.yen * 2);
export function razon(t) {
  if (t.prefq && t.sel.id.startsWith('tren')) return t.prefq;
  const r = t.rec, tx = t.alts.find(a => a.id === 'taxi'), tr = t.alts.find(a => a.id.startsWith('tren'));
  if (t.tarde && r.id === 'taxi') return 'A esa hora ya no hay trenes.';
  if (r.id === 'pie') return tr ? `Llegan caminando casi en lo mismo que en ${modoN(tr).toLowerCase()} (${tr.min} min).` : 'Está cerca: no vale la pena otra cosa.';
  if (r.id === 'taxi') return tr ? `Ahorra ${Math.max(1, tr.min - r.min)} min frente al ${modoN(tr).toLowerCase()}${t.mal ? ' y van con maletas' : ''}.` : 'Es lo más directo.';
  if (!tx) return r.trans ? 'Es la combinación más corta.' : 'Va directo, sin cambios.';
  const dm = r.min - tx.min, dy = costo2(tx) - costo2(r);
  return (r.trans ? '' : 'Va directo. ') + (dm <= 0 ? `Más rápido que el taxi, y ${yen(dy)} más barato.` : `El taxi ahorra ${dm} min, pero cuesta ${yen(dy)} más.`);
}
export function Pasos({ a, t }) {
  const L = a.legs, out = [];
  if (a.id === 'pie') out.push(<li>Caminen {a.min} min hasta {t.a.n}.</li>);
  else if (a.id === 'taxi') out.push(<li>Pidan un taxi en la app GO o en la calle (letrero 空車 en rojo: libre). Las puertas se abren solas.</li>, <li>Muestren el destino en japonés{t.a.bid ? ': está en Reservas, en el depto.' : t.a.jp ? <>: <b lang="ja">{t.a.jp}</b></> : '.'}</li>);
  else L.forEach((g, i) => {
    if (g.m === 'pie' && i === 0) out.push(<li>Caminen {g.min} min a {L[1] && L[1].op === 'KyotoBus' ? 'la parada' : 'la estación'} <b>{g.a}</b> <span lang="ja">{g.aj}</span>.</li>);
    else if (g.m === 'pie') { if (g.min > 1) out.push(<li>Caminen {g.min} min hasta {t.a.n}.</li>); }
    else if (g.m === 'cambio') out.push(<li>{g.otra ? <>Salgan y caminen {g.min} min a <b>{g.a}</b> <span lang="ja">{g.aj}</span>.</> : <>Cambien de línea en <b>{g.a}</b>, unos {Math.ceil(g.min)} min.</>}</li>);
    else if (g.m === 'tren') {
      const sig = L[i - 1] && L[i - 1].m === 'sigue';
      if (g.op === 'KyotoBus') out.push(<li><Linea g={g} /> Bus {g.k} hasta <b>{g.a}</b> <span lang="ja">{g.aj}</span>, unos {g.min} min. Suban por atrás y paguen al bajar.</li>);
      else out.push(<li><Linea g={g} /> {sig ? <>No se bajen: el tren sigue como {g.n} hasta </> : <>{g.n} hasta </>}<b>{g.a}{g.an ? ` (${g.an})` : ''}</b> <span lang="ja">{g.aj}</span>, {g.min} min{g.par ? `, ${g.par} ${g.par === 1 ? 'estación' : 'estaciones'}` : ''}.{!sig && g.sig !== g.a ? <> En el andén, la próxima parada debe decir {g.sig} <span lang="ja">{g.sigj}</span>.</> : null}</li>);
    }
  });
  return <ol class="pasos">{out}</ol>;
}
const Tira = ({ a }) => <span class="tira">{a.legs.filter(g => g.m === 'tren' || g.m === 'taxi' || (g.m === 'pie' && (g.min > 5 || a.id === 'pie'))).map((g, i) => <>{i > 0 && <i />}{g.m === 'tren' ? <Linea g={g} /> : <Ic n={g.m === 'taxi' ? 'taxi' : 'pie'} s={18} />}</>)}</span>;

// si el traslado va a una carta sorpresa, o sale de ella, dice quién la eligió
export const oculto = x => { const s = N.secreta(x.av) || N.secreta(x.dv); return s ? s.quien : null; };

/* ---------- traslado automático ---------- */
export function Traslado({ t, abierto }) {
  if (t.lejos) return <details class="tras" open={abierto}><summary><span class="th">{aHora(t.sale)}</span><span class="tq"><b>{t.vuelta ? 'Volver' : 'Ir'} {t.vuelta ? 'al depto' : 'a ' + t.a.n.split(':')[0]}</b><small>{Math.floor(t.min / 60)} h {t.min % 60} min, {yen(t.lejos.y)} los dos</small></span><Ic n="abajo" s={18} /></summary><div class="tc"><ol class="pasos">{(t.vuelta ? [...t.lejos.p].reverse().map(x => 'De vuelta: ' + x) : t.lejos.p).map(x => <li>{x}</li>)}</ol><RutaG a={dirDe(t.de)} b={dirDe(t.a)} /></div></details>;
  const s = t.sel;
  return <details class={'tras' + (t.choque ? ' justo' : '')} open={abierto}><summary><span class="th">{aHora(t.sale)}</span><span class="tq"><b>{t.vuelta ? 'Volver al depto' : 'Ir ' + aLugar(t.a.n)}</b><small><Tira a={s} /> {s.min} min{s.yen ? `, ${yen(costo2(s))} los dos` : ''}</small></span><Ic n="abajo" s={18} /></summary>
    <div class="tc">
      <p class="raz"><Ume s={16} f="var(--shu)" /> {t.sel === t.rec ? razon(t) : `Lo recomendado era ${modoN(t.rec).toLowerCase()}: ${razon({ ...t, sel: t.rec })}`}</p>
      {t.alts.length > 1 && <div class="alts" role="radiogroup" aria-label="Cómo ir">{t.alts.map(a => <button role="radio" aria-checked={a === s} class={a === s ? 'si' : ''} onClick={() => pon('t', t.id, a.id)}><b>{a.id === 'tren2' ? 'Con menos cambios' : modoN(a)}</b><span>{a.min} min</span><span>{a.yen ? yen(costo2(a)) : 'gratis'}</span>{a === t.rec && <em>recomendado</em>}</button>)}</div>}
      <Pasos a={s} t={t} />
      <RutaG a={dirDe(t.de)} b={dirDe(t.a)} m={s.id} />
      <p class="nota-c">Tiempos y tarifas calculados sin internet; confirmen la hora exacta del tren en Google Maps.</p>
    </div></details>;
}

/* ---------- traslados grandes: los decide cualquiera de los dos ---------- */
export const Via = ({ x }) => <div class={'via' + (x.listo ? ' listo' : '')}><h3>{x.n}</h3>
  {!x.listo && <p>Elijan cómo ir. Lo puede decidir cualquiera de los dos.</p>}
  <div class="viaops" role="radiogroup" aria-label={x.n}>{x.o.map((o, i) => <button role="radio" aria-checked={x.listo && x.sel === o} class={x.listo && x.sel === o ? 'si' : ''} onClick={() => { vibra(15); pon('t', x.id, o.id); }}><Ic n={o.ic} /><span><b>{o.n}</b><small>{o.min} min, {yen(o.y)} los dos{i === 0 ? ', recomendado' : ''}</small></span></button>)}</div>
  <p class="raz"><Ume s={16} f="var(--shu)" /> {x.sel.q}</p>
  <Plegar t="Paso a paso"><ol class="pasos">{x.sel.p.map(p => <li>{p}</li>)}</ol><RutaG a={x.gde} b={x.ga} m={x.sel.ic === 'taxi' ? 'taxi' : ''} /></Plegar></div>;

/* ---------- bloque dentro del día ---------- */
const Sellos = ({ b, o }) => <span class="par"><Voto p="pa" v={voto('pa', b.id, o.id)} /><Voto p="pb" v={voto('pb', b.id, o.id)} /></span>;
export function EnDia({ x }) {
  const b = bloque(x.id), c = cierre(b), yo = E.yo, ops = opciones(b), mios = ops.filter(o => voto(yo, b.id, o.id) !== undefined).length, su = ops.filter(o => voto(otro(yo), b.id, o.id) !== undefined).length;
  const u = '#/b/' + b.id;
  if (c.e === 'sorpresa' && c.quien !== yo) return <a class="blq sorpresa" href={u}><Mini tapa /><span><h3>Carta sorpresa de {nom(c.quien)}</h3><p>{c.pista || 'Confíen: ya está todo pensado.'}</p></span></a>;
  if (c.op) return <a class="blq cerrado" href={u}><Mini k={c.op.sc} /><span class="bt"><small>{b.m}</small><h3>{c.op.n}</h3><p>{c.op.z}{c.op.y !== undefined && <>, <Precio y={c.op.y} chico /></>}</p>{x.movido > 5 && <p class="mov">Empieza {x.movido} min más tarde por el traslado.</p>}{vale(c.op.q) === 0 && <p class="mov d-ojo"><Ic n="alerta" s={16} />{porque(c.op.q)}: no calza con la dieta de {nom('pb')}.</p>}</span><Hanko c={c} /></a>;
  const est = c.e === 'empate' ? 'Empate: desempaten' : c.e === 'choque' ? 'Sin acuerdo: busquen otra idea' : mios === ops.length ? `Falta que vote ${nom(otro(yo))}` : mios ? `Te faltan ${ops.length - mios} de ${ops.length}` : `${ops.length} cartas por votar`;
  return <a class="blq abierto" href={u}><span class="abanico">{ops.slice(0, 5).map((o, i) => <Mini k={o.sc} key={o.id} />)}</span><span class="bt"><h3>{b.m}</h3><p>{est}</p>{su > 0 && mios < ops.length && <p class="mov">{nom(otro(yo))} ya votó {su} {su === 1 ? 'carta' : 'cartas'}.</p>}</span><span class="boton">Elegir</span></a>;
}
export const Hanko = ({ c }) => <span class={'hanko' + (c.perfecto ? ' maru' : '')} title={c.perfecto ? 'Les encanta a los dos' : 'Acordado'}>{c.perfecto ? <Hanamaru /> : <b lang="ja">合</b>}</span>;
export const Hanamaru = ({ s = 52 }) => <svg width={s} height={s} viewBox="0 0 100 100" fill="none" stroke="var(--shu)" stroke-width="5" stroke-linecap="round" aria-label="Les encanta a los dos"><path d="M50 50c4-6 14-1 11 8-3 10-21 9-25-3-5-16 12-30 29-23 20 8 20 35 3 46-20 13-45 2-49-20" /><path d="M19 58c-10 0-14-14-4-18-7-8 1-20 11-16 0-11 14-15 20-6 5-10 20-8 21 3 10-4 19 7 13 16 10 3 11 17 1 21 6 9-2 20-12 17-1 11-15 15-21 6-7 8-21 4-21-7-6 1-10-6-8-16z" /></svg>;

/* ---------- línea de tiempo ---------- */
export function Hilo({ d }) {
  const P = planDe(d), hoy = N.lee('_'), ahora = Date.now();
  return <ol class="hilo">{P.map((x, i) => {
    const h = x.t === 'tras' ? aHora(x.sale) : aHora(x.s);
    if (x.t === 'tras') return <li class="it itras" key={x.id}><span class="nudo"><Ic n={x.lejos ? 'tren' : x.sel.id === 'pie' ? 'pie' : x.sel.id === 'taxi' ? 'taxi' : 'tren'} s={16} /></span>{oculto(x) ? <p class="mist">{nom(oculto(x))} sabe el camino.</p> : <Traslado t={x} />}</li>;
    if (x.t === 'voto') return <li class={'it ivoto' + (cerrado(bloque(x.id)) ? ' ok' : '')} key={x.id}><time>{h}</time><span class="nudo gr">{cerrado(bloque(x.id)) ? <Ic n="check" s={16} /> : null}</span><EnDia x={x} /></li>;
    if (x.t === 'via') return <li class={'it ivia' + (x.listo ? ' ok' : '')} key={x.id}><time>{h}</time><span class="nudo gr">{x.listo ? <Ic n="check" s={16} /> : null}</span><Via x={x} /></li>;
    return <li class="it ifijo" key={x.h}><time>{h}{x.hz && <small>{x.hz}</small>}</time><span class="nudo"><Ic n={x.ic} s={16} /></span><Fijo x={x} d={d} /></li>;
  })}</ol>;
}
export const Fijo = ({ x, d }) => <div class={'fijo-c' + (x.ok ? ' comprado' : '')}><h3>{x.n}{x.ok && <em>Comprado</em>}</h3><p>{x.d}</p>
  {x.tip && <Plegar t="Qué responder" c="osc"><ul>{x.tip.map(t => <li>{t}</li>)}</ul></Plegar>}
  <div class="enl">{x.r && <a href={'#/reservas/' + x.r}><Ic n="ticket" s={16} />{x.ok ? 'Ver entrada' : 'Reservar'}</a>}{x.alo && <a href={'#/reservas/' + x.alo}><Ic n="llave" s={16} />Dirección y claves</a>}{x.ir && <a href={'#/' + x.ir}><Ic n="der" s={16} />{{ salas: 'Salas con sus tarjetas', comer: 'Restoranes cerca' }[x.ir] || 'Ver listas'}</a>}{(x.lk || []).map(([n, u]) => <Ext u={u}>{n}</Ext>)}{x.g && x.ll && !x.alo && <Ext u={gmaps(x)}>Mapa</Ext>}</div></div>;

/* ---------- letrero de estación ---------- */
const HOYID = () => { const D = E.D.dias, t = Date.now(); for (const d of D) { const a = N.instante(d, 0); if (t >= a && t < a + 86400000) return d.id; } return null; };
export const diaHoy = HOYID;
export function Letrero({ d }) {
  const D = E.D.dias, i = D.indexOf(d), a = D[i - 1], s = D[i + 1];
  return <header class="letrero" style={{ '--l': d.c }}>
    <div class="l-cen"><span lang="ja">{kanjiFecha(d.f)}</span><h1>{d.n}</h1><p>{fecha(d.f)}, {d.z}</p>{d.base && (() => { const c = E.D.clima[d.base === 'dep2' ? 'kioto' : 'tokio']; return <p class="l-cl"><Ic n="sol" s={16} />{c[1]}, sol de {c[3]} a {c[4]}</p>; })()}</div>
    <div class="l-banda"><i /></div>
    <nav aria-label="Otros días">{a ? <a href={'#/viaje/' + a.id}><Ic n="izq" s={18} /><span>{a.n}<small>{fecha(a.f, 1)}</small></span></a> : <span />}{s ? <a href={'#/viaje/' + s.id} class="sig"><span>{s.n}<small>{fecha(s.f, 1)}</small></span><Ic n="der" s={18} /></a> : <span />}</nav></header>;
}
export function TiraDias({ id }) {
  const r = useRef(); const h = HOYID();
  useEffect(() => { const e = r.current && r.current.querySelector('.act'); e && r.current.scrollTo({ left: e.offsetLeft - r.current.clientWidth / 2 + 28, behavior: quieto() ? 'auto' : 'smooth' }); }, [id]);
  return <nav class="dias" ref={r} aria-label="Días del viaje">{E.D.dias.map(d => { const ok = diaCerrado(d), v = d.items.some(x => x.t !== 'fijo'); const [w, n] = fecha(d.f, 1).split(' '); return <a href={'#/viaje/' + d.id} class={(d.id === id ? 'act ' : '') + (ok && v ? 'ok ' : '') + (d.id === h ? 'hoy' : '')} aria-current={d.id === id ? 'date' : undefined} title={d.n}><small>{w}</small><b>{n}</b><i /></a>; })}</nav>;
}
const NotaDia = ({ d }) => { const g = junto('n', d.id), [t, set] = useState(g ? g[0] : ''); useEffect(() => { set(g ? g[0] : ''); }, [d.id, g && g[1]]); return <label class="notadia"><span>Notas de los dos para este día</span><textarea rows="2" value={t} placeholder="Claves del depto, antojos, recordatorios" onInput={e => set(e.target.value)} onBlur={() => { if (t !== (g ? g[0] : '')) pon('n', d.id, t); }} /></label>; };

export function Dia({ id, Mapa }) {
  const D = E.D.dias, d = D.find(x => x.id === id) || D.find(x => x.id === HOYID()) || D.find(x => !diaCerrado(x)) || D[0];
  const f = d.items.filter(i => (i.t === 'voto' && !cerrado(bloque(i.id))) || (i.t === 'via' && !modo(i.id))).length;
  return <div class="pag viaje"><TiraDias id={d.id} /><div class="dos"><div><Letrero d={d} />
    {d.ex && <p class="extra"><Ume s={20} f="var(--yama)" />{d.ex}</p>}
    <Hilo d={d} key={d.id} />
    {!f && d.items.some(x => x.t !== 'fijo') && <div class="diaok"><Estampa d={d} s={120} /><p><b>Día listo.</b> Se ganaron el timbre de {d.z}.</p></div>}
    <NotaDia d={d} /></div>{Mapa && <aside class="lado"><Mapa dia={d} /></aside>}</div></div>;
}

/* ---------- timbre de estación ---------- */
export function Estampa({ d, s = 96, gris }) {
  const u = 'e' + d.id; const [an, m, n] = d.f.split('-');
  return <span class={'estampa' + (gris ? ' gris' : '')} style={{ width: s + 'px', height: s + 'px' }}><svg viewBox="0 0 200 200" width={s} height={s} role="img" aria-label={gris ? `Falta el timbre: ${d.n}` : `Timbre: ${d.n}`}>
    <defs><path id={'c' + u} d="M20 100a80 80 0 0 1 160 0" /><path id={'b' + u} d="M8 100a92 92 0 0 0 184 0" /><clipPath id={'k' + u}><circle cx="100" cy="100" r="66" /></clipPath></defs>
    <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-width="5" /><circle cx="100" cy="100" r="69" fill="none" stroke="currentColor" stroke-width="3" />
    {!gris && <g clip-path={`url(#k${u})`} style="filter:url(#tinta)" dangerouslySetInnerHTML={{ __html: `<g transform="translate(20 0) scale(.8)">${svg(d.sc, 'width="200" height="250"')}</g>` }} />}
    <text font-size="17" font-weight="800" fill="currentColor" letter-spacing="1.500"><textPath href={'#c' + u} startOffset="50%" text-anchor="middle">{d.n.length > 24 ? d.z : d.n}</textPath></text>
    <text font-size="15" font-weight="800" fill="currentColor" letter-spacing="2"><textPath href={'#b' + u} startOffset="50%" text-anchor="middle">{`${+n}.${+m}.${an}`}</textPath></text>
    {gris && <text x="100" y="116" font-size="44" font-weight="800" text-anchor="middle" fill="currentColor">{+n}</text>}
  </svg></span>;
}
export const Tinta = () => <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tinta" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .84  0 0 0 0 .18  0 0 0 0 .08  -.55 -1.1 -.15 1.300 0" /><feComponentTransfer><feFuncA type="discrete" tableValues="0 0 .15 1 1 1" /></feComponentTransfer></filter></svg>;
export const Libreta = () => <div class="libreta">{E.D.dias.map(d => { const ok = diaCerrado(d); return <a href={'#/viaje/' + d.id} key={d.id}><Estampa d={d} s={92} gris={!ok} /></a>; })}</div>;
