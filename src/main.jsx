import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import * as N from './nucleo.js';
import { E, lee, guarda, abre, limpiaClave, claveValida, carga, cuandoMatch, porVotar, nom, avance, deB64u } from './nucleo.js';
import { iniciaSync, abrePaquete, S, alSync } from './sync.js';
import { PaginaDieta } from './platos.jsx';
import { crearRed } from './ruta.js';
import { Ic, Ume, Arte, Avisos, aviso, Noren, usaEstado, ir, vibra, quieto } from './ui.jsx';
import { Dia, Tinta } from './viaje.jsx';
import { PaginaBloque, Baraja, Match } from './acuerdo.jsx';
import { RutaFinal, eventos, ics, presupuesto } from './final.jsx';
import { Inicio, Comer, Bares, Gratis, Compras, Yenes, Frases, actualizaCambio, analiza, numero, deKanji } from './secciones.jsx';
import { Listas, Reservas, Salas, Evitar, Guias, Sos, Ajustes } from './practico.jsx';
import { Mapa, MapaDia } from './mapa.jsx';

const usaRuta = () => { const [h, s] = useState(location.hash); useEffect(() => { const f = () => s(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return h.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } }); };
const NAV = [['', 'casa', 'Inicio'], ['viaje', 'cartas', 'Viaje'], ['mapa', 'mapa', 'Mapa'], ['comer', 'comer', 'Comer'], ['frases', 'voz', 'Frases']];
const MAS = [['ruta', 'der', 'Ruta final'], ['yenes', 'yen', 'Yenes'], ['reservas', 'ticket', 'Reservas'], ['listas', 'lista', 'Listas'], ['bares', 'copa', 'Bares'], ['gratis', 'gratis', 'Gratis'], ['compras', 'juego', 'Compras']];
const usaAncho = q => { const m = matchMedia(q), [v, s] = useState(m.matches); useEffect(() => { const f = e => s(e.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return v; };

function App({ instalador }) {
  usaEstado(); const [a, b] = usaRuta(), [m, sm] = useState(null), [ins, si] = useState(instalador.e), ancho = usaAncho('(min-width: 1100px)'), [, rs] = useState(0), [luego, sl] = useState(false);
  useEffect(() => { cuandoMatch(l => setTimeout(() => sm(l), 340)); N.cuandoDieta(() => aviso(`${nom('pb')} eligió su dieta`, ['Ver', () => ir('#/dieta')])); instalador.f = si; return alSync(() => rs(x => x + 1)); }, []);
  useEffect(() => { scrollTo(0, 0); const h = document.querySelector('main h1'); document.title = h ? h.textContent : 'Nuestro viaje'; }, [a, a === 'b' ? b : a === 'viaje' || a === 'ruta' ? b : '']);
  const instalar = ins ? async () => { ins.prompt(); const r = await ins.userChoice; if (r.outcome === 'accepted') si(null); } : null;
  const P = { '': () => <Inicio instalar={instalar} />, viaje: () => <Dia id={b} Mapa={ancho ? MapaDia : null} />, b: () => <PaginaBloque id={b} key={b} />, cartas: () => <Baraja />, ruta: () => <RutaFinal dia={b} />, mapa: () => <Mapa dia={b} />, comer: () => <Comer sub={b} />, bares: () => <Bares />, gratis: () => <Gratis />, compras: () => <Compras />, yenes: () => <Yenes />, frases: () => <Frases sub={b} />, listas: () => <Listas />, reservas: () => <Reservas sub={b} />, salas: () => <Salas />, evitar: () => <Evitar />, guias: () => <Guias />, sos: () => <Sos />, ajustes: () => <Ajustes instalar={instalar} />, dieta: () => <PaginaDieta de={b} key={E.yo} /> };
  if (E.yo === 'pb' && !luego && !N.dieta()) return <div class="app sola"><main id="contenido"><PaginaDieta primera luego={() => { sl(true); scrollTo(0, 0); }} /></main><Avisos /><Tinta /></div>;
  const act = ['b', 'cartas', 'ruta'].includes(a) ? 'viaje' : a, q = porVotar(E.yo).length;
  return <div class={'app s-' + (a || 'inicio')}><a class="salta" href="#contenido" onClick={e => { e.preventDefault(); document.getElementById('contenido').focus(); }}>Ir al contenido</a>
    <nav class="navega" aria-label="Secciones"><a class="perfil-g" href="#/ajustes" aria-label={`Perfil de ${nom(E.yo)}. Ajustes`}><span class={'cara ' + E.yo}>{nom(E.yo)[0]}</span><i class={S.con ? 'on' : S.on ? 'mid' : ''} /></a>{NAV.map(([u, i, n]) => <a href={'#/' + u} class={act === u ? 'act' : ''} aria-current={act === u ? 'page' : undefined}><Ic n={i} s={24} /><span>{n}</span>{u === 'viaje' && q > 0 && <em>{q}</em>}</a>)}<span class="mas-n">{MAS.map(([u, i, n]) => <a href={'#/' + u} class={(u === 'ruta' ? a : act) === u ? 'act' : ''}><Ic n={i} s={22} /><span>{n}</span></a>)}</span></nav>
    <main id="contenido" tabIndex={-1}>{(P[a] || P[''])()}</main>
    {['', 'viaje', 'b', 'ruta'].includes(a) && <a class={'perfil ' + E.yo} href="#/ajustes" aria-label={`Perfil de ${nom(E.yo)}. Ajustes y conexión`}><span class={'cara ' + E.yo}>{nom(E.yo)[0]}</span><i class={S.con ? 'on' : S.on ? 'mid' : ''} /></a>}
    {m && <Match l={m} cierra={() => sm(null)} />}<Avisos /><Tinta /></div>;
}

function Entrada({ onAbre, inicial, error }) {
  const [t, st] = useState(''), [e, se] = useState(error || ''), [oc, so] = useState(!!inicial);
  const prueba = async c => { so(true); se(''); try { const r = await abre(c, window.CARGA); guarda('clave', c); onAbre(r); } catch { so(false); se('Esa clave no abre este viaje. Revísenla en el enlace que se mandaron.'); } };
  useEffect(() => { if (inicial) prueba(inicial); }, []);
  return <div class="entrada"><Noren izq="" der="" /><form onSubmit={x => { x.preventDefault(); const m = t.match(/[#&]k=([^&]+)/); const c = limpiaClave(m ? m[1] : t); claveValida(c) ? prueba(c) : se('La clave tiene 20 letras y números.'); }}><h1>Nuestro viaje</h1><label>Clave para entrar<input value={t} onInput={x => st(x.target.value)} autoComplete="off" autoCapitalize="characters" spellcheck={false} disabled={oc} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" /></label>{e && <p class="mal" role="alert">{e}</p>}<button class="boton" disabled={oc}>{oc ? 'Abriendo' : 'Entrar'}</button></form></div>;
}
function Quien({ listo }) {
  const [ab, sa] = useState(null); const e = p => { if (ab) return; vibra(20); sa(p); E.yo = p; guarda('yo', p); setTimeout(listo, quieto() ? 80 : 1050); };
  return <div class={'quienes' + (ab ? ' sale' : '')}><h1>{E.D.cfg.titulo}</h1><Noren izq={nom('pa')} der={nom('pb')} abierto={!!ab} onIzq={() => e('pa')} onDer={() => e('pb')} /><p>Toca tu mitad de la cortina para entrar.</p></div>;
}
function Raiz({ instalador }) {
  const [f, sf] = useState('entrada'), h = location.hash, mk = h.match(/[#&]k=([^&]+)/), ms = h.match(/[#&]s=([^&]+)/); const [ini] = useState(() => { const c = mk ? limpiaClave(mk[1]) : lee('clave'); return c && claveValida(c) ? c : null; });
  const abreTodo = async r => {
    E.llaves = r; const D = r.datos; carga(D); E.bases = Object.fromEntries(D.alojamientos.map(a => [a.id, a.ll])); E.red = crearRed(D.rail);
    if (mk || ms) history.replaceState(null, '', location.pathname + location.search + '#/');
    if (ms) try { const x = await abrePaquete(deB64u(ms[1])); setTimeout(() => aviso(x.c ? `Llegaron los votos de ${nom(x.p)}` : 'Esos votos ya estaban aquí'), 700); } catch { setTimeout(() => aviso('Ese enlace no corresponde a este viaje'), 700); }
    iniciaSync(); sf(E.yo ? 'app' : 'quien'); const g = lee('fx'); if ((!g || (!g.m && Date.now() - g.t > 43200000)) && navigator.onLine !== false) actualizaCambio(true);
  };
  useEffect(() => { const f = async () => { const m = location.hash.match(/[#&]s=([^&]+)/); if (m && E.llaves) { history.replaceState(null, '', location.pathname + '#/'); try { const x = await abrePaquete(deB64u(m[1])); aviso(x.c ? `Llegaron los votos de ${nom(x.p)}` : 'Esos votos ya estaban aquí'); } catch { aviso('Ese enlace no corresponde a este viaje'); } } }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return f === 'entrada' ? <Entrada onAbre={abreTodo} inicial={ini} /> : f === 'quien' ? <Quien listo={() => sf('app')} /> : <App instalador={instalador} />;
}
const instalador = { e: null, f: null }; addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalador.e = e; instalador.f && instalador.f(e); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
render(<Raiz instalador={instalador} />, document.getElementById('raiz'));
if (window.__PRUEBA) window.VJ = { N, E, S, analiza, numero, deKanji, eventos, ics, presupuesto };
