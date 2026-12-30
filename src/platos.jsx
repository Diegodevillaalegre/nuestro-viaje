// La página donde pb elige qué come del mar, y los avisos que salen de ahí.
import { useState } from 'preact/hooks';
import * as N from './nucleo.js';
import { E, nom, pon, dieta, vale, fecha, cierre, bloques } from './nucleo.js';
import { COSAS, porque, frase, nombre, lista } from './dieta.js';
import { Ic, Ume, Arte, Cabeza, aviso, vibra, ir } from './ui.jsx';
import { S } from './sync.js';

const SG = { 2: ['○', 'Quiero'], 1: ['△', 'Dispuesta'], 0: ['×', 'No'] };
const CARTAS = [
  ['c', 'caldo', 'Caldo de pescado', 'だし', 'La base del miso, el udon, la soba y muchas salsas.'],
  ['a', 'atun', 'Atún', 'まぐろ', 'Onigiri de konbini, sushi y rollos.'],
  ['p', 'pez', 'Otros pescados', '魚', 'Salmón, caballa y huevas, crudos o a la parrilla.'],
  ['m', 'marisco', 'Mariscos', 'えび・たこ・貝', 'Tempura de camarón, takoyaki y almejas.'],
];
const CORTO = { c: 'Caldo', a: 'Atún', p: 'Pescados', m: 'Mariscos' };
const RAPIDO = [['Nada del mar', { c: 0, a: 0, p: 0, m: 0 }], ['Solo el caldo', { c: 2, a: 0, p: 0, m: 0 }], ['De todo', { c: 2, a: 2, p: 2, m: 2 }]];
const ella = () => E.yo === 'pb';
const cl = v => (v < 0 ? 'x' : v);

/* ---------- aviso junto a cada comida ---------- */
// si solo acepta parte de lo que se sirve ahí, dice cuál: "solo el atún"
const PARTE = { c: 'lo que lleva caldo', a: 'el atún', p: 'el pescado', m: 'los mariscos' };
const solo = (q, D, v) => { const A = q.replace('~', '').split('/'), s = A.filter(k => vale(k, D) === v); return v > 0 && s.length < A.length ? 'solo ' + lista(s.filter(k => k !== 'a' || !s.includes('p')).map(k => PARTE[k])) : ''; };
export function ChipD({ q, corto }) {
  const D = dieta(); if (!q || !D) return null;
  const v = vale(q, D), n = nom('pb'), s = { 2: '○', 1: '△', 0: '×', [-1]: '!' }[v];
  const so = solo(q, D, v), yo = ella();
  if (corto) return <span class={'dchico v' + cl(v)} title={porque(q)}><b aria-hidden="true">{s}</b>{yo ? 'Para ti' : n}: {{ 2: so || 'sí', 1: (so && so + ', ') + 'si hace falta', 0: 'no', [-1]: 'con cuidado' }[v]}</span>;
  const t = so ? { 2: `${yo ? 'para ti' : n}, ${so}`, 1: `${yo ? 'para ti' : n}, ${so}, si hace falta` } : yo ? { 2: 'dijiste que sí', 1: 'dijiste que solo si hace falta', 0: 'dijiste que no', [-1]: 'elige con cuidado' } : { 2: `${n} lo come`, 1: `${n}, si hace falta`, 0: `${n} no lo come`, [-1]: `${n}, con cuidado` };
  return <p class={'dchip v' + cl(v)}><b aria-hidden="true">{s}</b><span>{porque(q)}: {t[v]}.</span></p>;
}
export const TiraDieta = ({ D = dieta() }) => D && <span class="d-tira">{CARTAS.map(([k]) => <span class={'v' + D[k]}><b aria-hidden="true">{SG[D[k]][0]}</b>{CORTO[k]}<i class="vh">: {SG[D[k]][1].toLowerCase()}</i></span>)}</span>;
export const LineaDieta = ({ de }) => { const D = dieta(); return <div class="d-linea">{D ? <TiraDieta /> : <span>{ella() ? 'Todavía no eliges qué comes del mar.' : `${nom('pb')} todavía no elige qué come del mar.`}</span>}<a href={'#/dieta/' + de}>{ella() ? D ? 'Cambiar' : 'Elegir' : 'Ver'}</a></div>; };

// comidas ya acordadas que no calzan con la dieta: se marcan, no se reabren
export const chocan = (D = dieta()) => D ? bloques().filter(b => !N.secreta(b.id)).map(b => ({ b, op: cierre(b).op })).filter(x => x.op && vale(x.op.q, D) === 0) : [];
const Choques = ({ L }) => <>{L.map(({ b, op }, i) => <>{i > 0 && (i === L.length - 1 ? ' y ' : ', ')}<a href={'#/b/' + b.id}>{op.n}</a> ({fecha(b.d.f, 1)})</>)}</>;
export function DietaInicio() {
  const D = dieta(), L = chocan(D), n = nom('pb');
  return <><p class="sint"><Ume s={18} f="var(--kobai)" /><span>{D ? <>{ella() ? 'Tu dieta' : `Dieta de ${n}`}: {frase(D)}. </> : ella() ? 'Falta que elijas qué comes del mar. ' : `${n} todavía no elige qué come del mar. `}<a href="#/dieta">{ella() ? D ? 'Cambiar' : 'Elegir' : 'Ver'}</a></span></p>
    {L.length > 0 && <p class="sint d-ojo"><Ic n="alerta" s={18} /><span>{L.length === 1 ? 'Una comida acordada no calza' : `${L.length} comidas acordadas no calzan`} con esa dieta: <Choques L={L} />.</span></p>}</>;
}

/* ---------- cartas ---------- */
const Carta = ({ x: [k, sc, n, jp, d], v, marca }) => <li class={'d-c' + (v === undefined ? '' : ' n' + v)}>
  <div class="d-g" aria-hidden="true"><span class="d-f"><Arte k={sc} /></span><span class="d-r"><Ume s={56} f="#fffffc" /></span>{v !== undefined && <b class={'d-s v' + v} key={v}>{SG[v][0]}</b>}</div>
  <div class="d-t"><h2>{n} <small lang="ja">{jp}</small></h2><p>{d}</p>
    {marca ? <div class="notas tres" role="radiogroup" aria-label={n}>{[2, 1, 0].map(q => <button role="radio" aria-checked={v === q} class={'nota n' + q + (v === q ? ' si pb' : '')} onClick={() => { vibra(12); marca(k, q); }}><b>{SG[q][0]}</b><span>{SG[q][1]}</span></button>)}</div>
      : v !== undefined && <p class="d-dice">{{ 2: 'Lo quiere', 1: 'Solo si hace falta', 0: 'No lo come' }[v]}</p>}</div></li>;

/* ---------- qué cambia con esa elección ---------- */
function Efecto({ D }) {
  const I = E.D, V = bloques().flatMap(b => b.o.filter(o => o.q !== undefined).map(o => ({ o, v: vale(o.q, D) })));
  const F = [['Restoranes', I.restoranes.map(x => x.q)], ['Izakayas', I.bares.filter(x => x.q !== undefined).map(x => x.q)], ['Cadenas baratas', I.cadenas.map(x => x[3])], ['Konbini', I.konbini.si.map(x => x[3])], ['Comidas por votar', V.map(x => x.o.q)]];
  const L = chocan(D), no = V.filter(x => x.v === 0).map(x => x.o.n), ti = ella() ? 'Te sirven' : `Le sirven a ${nom('pb')}`;
  return <section class="panel d-ef" aria-live="polite"><h2>{nombre(D)}</h2><p>{ti}, de lo que hay en esta página:</p>
    <ul>{F.map(([n, l]) => { const s = l.filter(q => vale(q, D) === 2).length, m = l.filter(q => vale(q, D) === 1).length; return <li><span>{n}</span><span class="d-ba" aria-hidden="true"><i style={{ width: s / l.length * 100 + '%' }} /><i class="m" style={{ width: m / l.length * 100 + '%' }} /></span><b>{s} de {l.length}{m > 0 && <small> y {m} si hace falta</small>}</b></li>; })}</ul>
    {no.length > 0 && <p class="d-no"><b>Del viaje, no {ella() ? 'te' : 'le'} {no.length === 1 ? 'sirve' : 'sirven'}:</b> {no.join('; ')}.</p>}
    {L.length > 0 && <p class="d-no d-ojo"><Ic n="alerta" s={18} /><span>Ya acordaron <Choques L={L} />. No se borra: queda marcado para que lo revisen.</span></p>}</section>;
}

/* ---------- página ---------- */
export function PaginaDieta({ primera, de = '', luego }) {
  const G = dieta(), [d, sd] = useState(G || {}), yo = ella(), n = nom('pb'), v = yo ? d : G || {}, faltan = COSAS.filter(k => v[k] === undefined).length;
  const igual = (a, b) => !!b && COSAS.every(k => a[k] === b[k]), sin = !faltan && igual(d, G);
  const guarda = () => { const x = {}; COSAS.forEach(k => { x[k] = d[k]; }); vibra([15, 40, 15]); pon('c', 'dieta', x); if (!primera) ir('#/' + de); setTimeout(() => aviso('Dieta guardada', S.on ? null : [`Avisarle a ${nom('pa')}`, () => ir('#/ajustes')]), 300); };
  const ti = `${n}, ¿qué va en tu plato?`;
  return <div class={'pag dieta' + (primera ? ' primera' : '')}>{primera ? <header class="d-cab"><h1>{ti}</h1><p>Elige qué comes del mar en Japón. Lo puedes cambiar cuando quieras: tus votos y los acuerdos no se borran.</p></header>
    : <Cabeza t={yo ? ti : `Dieta de ${n}`} d={yo ? 'Cámbiala cuando quieras: los votos y acuerdos no se borran.' : G ? 'La elige ella en su perfil. Si la cambia, todo se ajusta solo.' : 'Todavía no la elige.'} k="caldo" col="#6A3F93" atras={'#/' + de} />}
    {!yo && !G && <p class="intro">La página se lo pregunta a {n} apenas entra con su mitad de la cortina. {S.on ? 'Su elección va a aparecer aquí sola.' : <>Para que llegue a este teléfono, <a href="#/ajustes">conéctenlos en Ajustes</a>.</>}</p>}
    {yo && <div class="d-rap" role="group" aria-label="Marcar las cuatro de una vez"><span>Marcar las cuatro de una vez:</span>{RAPIDO.map(([t, x]) => <button class={'chico' + (igual(x, d) ? ' si' : '')} aria-pressed={igual(x, d)} onClick={() => { vibra(12); sd({ ...x }); }}>{t}</button>)}</div>}
    <ul class="d-mesa">{CARTAS.map(x => <Carta x={x} v={v[x[0]]} marca={yo ? (k, q) => sd({ ...d, [k]: q }) : null} key={x[0]} />)}</ul>
    <p class="d-carne"><Ic n="cruz" s={18} />Carne de vacuno, cerdo y pollo, y sus caldos: siempre fuera.</p>
    {!faltan && <Efecto D={v} />}
    {yo && <div class="d-pie"><button class="boton" disabled={faltan > 0 || sin} onClick={guarda}>{faltan ? faltan === 1 ? 'Falta una carta' : `Faltan ${faltan} cartas` : sin ? 'Guardada' : primera ? 'Guardar y entrar' : 'Guardar cambios'}</button>{primera && <button class="d-luego" onClick={luego}>Decidir después</button>}</div>}</div>;
}
