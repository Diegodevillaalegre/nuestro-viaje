import { useEffect, useRef, useState, useReducer } from 'preact/hooks';
import { E, suscribe, signo, voto, SIGNOS, yen, aClp, otro, nom, gruta, gembed } from './nucleo.js';
import { uri } from './escenas.js';

export const usaEstado = () => { const [, f] = useReducer(x => x + 1, 0); useEffect(() => suscribe(f), []); return E; };
export const ir = h => { location.hash = h; };
export const vibra = p => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* nada */ } };
export const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- íconos: trazo de 2 en una grilla de 24 ---------- */
const I = {
  avion: 'M3 13l7-2 5-8 2 1-3 7 5-1 2-2 1 1-2 4 0 3-1 0-3-2-5 1 2 5-2 1-5-6-3 1z', tren: 'M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 10h14M8.5 13.5h.01M15.5 13.5h.01M8 17l-2 4M16 17l2 4M10 6h4', shin: 'M2 6h9c5 0 9 4 11 8 .6 1.300-.300 3-2 3H2M2 11h12M15 7.500V11h5M2 20h20', taxi: 'M5 11l2-5h10l2 5M3 11h18v6H3zM6 17v2M18 17v2M7 14h.01M17 14h.01M10 3h4v3h-4z', bus: 'M5 4h14v13H5zM5 11h14M8 14h.01M16 14h.01M7 17v3M17 17v3M9 7h6', pie: 'M13 4.500a1.500 1.500 0 1 0 0-.01M9 21l2-6-2-3 1-5 3 1 2 3 3 1M13 15l2 3 1 3M10 7L7 9l-1 3',
  maleta: 'M9 7V4h6v3M5 7h14v13H5zM9 11v5M15 11v5', control: 'M6 3h12v18H6zM12 7a3 3 0 1 0 .01 0M9 16h6', sofa: 'M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v6H3zM5 18v2M19 18v2', taza: 'M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3', llave: 'M8 12a4 4 0 1 0 .01 0M11 13l9-9M17 7l3 3M14 10l2 2', ticket: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10', juego: 'M7 8h10a5 5 0 0 1 1 9.900c-2 0-2-2.900-4-2.900h-4c-2 0-2 2.900-4 2.900A5 5 0 0 1 7 8zM8 10.500v3M6.500 12h3M15.500 11h.01M17.500 13h.01',
  sol: 'M12 8a4 4 0 1 0 .01 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19', lista: 'M4 6l1.500 1.500L8 5M4 13l1.500 1.500L8 12M4 20l1.500 1.500L8 19M11 6h9M11 13h9M11 20h9', auto: 'M5 12l2-5h10l2 5M3 12h18v5H3zM6 17v2M18 17v2M7 14.500h.01M17 14.500h.01', tarjeta: 'M3 6h18v12H3zM3 10h18M6 15h4', mapa: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', casa: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6', cartas: 'M4 7l9-3 5 13-9 3zM13 4l5 1 2 13-4 .5', comer: 'M4 12h16a8 8 0 0 1-5 7v2H9v-2a8 8 0 0 1-5-7zM13 12l6-9M10 12l5-9', voz: 'M4 5h16v11h-8l-5 4v-4H4zM8 9h8M8 12h5', yen: 'M6 4l6 8 6-8M12 12v8M7 13h10M7 16.500h10', candado: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3M12 15v2', check: 'M5 12.500l4.500 4.500L19 7', mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', izq: 'M15 5l-7 7 7 7', der: 'M9 5l7 7-7 7', abajo: 'M5 9l7 7 7-7', buscar: 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L21 21', reloj: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3.500 2', link: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', copiar: 'M9 9h11v11H9zM5 15H4V4h11v1', enviar: 'M12 16V4M7 8.500L12 4l5 4.500M5 13v7h14v-7', sync: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', bajar: 'M12 4v12M7 11.500l5 4.500 5-4.500M5 20h14', imprimir: 'M7 8V3h10v5M5 8h14v8h-2M7 16H5V8M7 13h10v8H7z', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', ajustes: 'M4 7h10M18 7h2M16 5v4M4 17h2M10 17h10M8 15v4', alerta: 'M12 4L2.500 20h19zM12 10v4M12 17h.01', sos: 'M12 3a9 9 0 1 0 .01 0M12 7.500v9M7.500 12h9', play: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', gps: 'M12 5a7 7 0 1 0 .01 0M12 2v4M12 18v4M2 12h4M18 12h4M12 11a1 1 0 1 0 .01 0', cruz: 'M6 6l12 12M18 6L6 18', regalo: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.500S9.500 2.500 12 7C14.500 2.500 17 3 17 4.500S15 7 12 7', copa: 'M6 3h12l-1 6a5 5 0 0 1-10 0zM12 14v6M8 20h8', gratis: 'M12 21s-8-5-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 6-8 11-8 11z', bolsa: 'M5 8h14l1 13H4zM9 11V7a3 3 0 0 1 6 0v4', app: 'M7 2h10v20H7zM11 18.500h2', ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .01 0', editar: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', dado: 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01', persona: 'M12 4a4 4 0 1 0 .01 0M4 21c0-4 3.500-7 8-7s8 3 8 7', sello: 'M12 3a9 9 0 1 0 .01 0M8 12l3 3 5-6',
};
export const Ic = ({ n, s = 22, c = '' }) => <svg class={'ic ' + c} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={I[n] || I.check} /></svg>;

/* ---------- flor de ciruelo: marca de la página ---------- */
const PET = (() => { const o = []; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; o.push([50 + Math.cos(a) * 25, 50 + Math.sin(a) * 25]); } return o; })();
export const Ume = ({ s = 40, f = 'currentColor', c = '', hueco = 'none', st }) => <svg class={'ume ' + c} width={s} height={s} viewBox="0 0 100 100" aria-hidden="true" style={st}>
  {PET.map(([x, y]) => <circle cx={x} cy={y} r="20.500" fill={f} />)}
  <circle cx="50" cy="50" r="15" fill={f} />
  {hueco !== 'none' && <g stroke={hueco} stroke-width="3" stroke-linecap="round">{PET.map(([x, y], i) => { const a = (-54 + i * 72) * Math.PI / 180; return <line x1={50 + Math.cos(a) * 9} y1={50 + Math.sin(a) * 9} x2={50 + Math.cos(a) * 24} y2={50 + Math.sin(a) * 24} />; })}<circle cx="50" cy="50" r="6" fill={hueco} stroke="none" /></g>}
</svg>;

/* ---------- imagen de carta ---------- */
export const Arte = ({ k, c = '', alt = '' }) => <img class={'arte ' + c} src={uri(k)} alt={alt} decoding="async" draggable={false} />;
export const Mini = ({ k, c = '', tapa }) => <span class={'mini ' + c + (tapa ? ' tapa' : '')}>{tapa ? <Ume s={34} f="#fffffc" /> : <Arte k={k} />}</span>;

/* ---------- sello de voto ---------- */
export const Voto = ({ p, v, tapado, onVer, s = '' }) => {
  if (v === undefined) return <span role="img" class={'voto vacio ' + p + ' ' + s} aria-label={nom(p) + ' no ha votado'} title={nom(p) + ' no ha votado'} />;
  if (tapado) return <button class={'voto tapado ' + p + ' ' + s} onClick={onVer} aria-label={`${nom(p)} ya votó. Ver su voto`} title="Ver voto"><Ic n="ojo" s={15} /></button>;
  const g = signo(v, p); return <span role="img" class={'voto ' + p + ' ' + s} aria-label={nom(p) + ': ' + g.n} title={nom(p) + ': ' + g.n}>{g.s}</span>;
};
export const Notas = ({ b, o, onVota, grande }) => { const yo = E.yo, mio = voto(yo, b.id, o.id); return <div class={'notas' + (grande ? ' gr' : '')} role="radiogroup" aria-label={'Tu voto para ' + o.n}>
  {SIGNOS.map(x => <button role="radio" aria-checked={mio === x.v} class={'nota n' + x.v + (mio === x.v ? ' si ' + yo : '')} onClick={() => { vibra(12); onVota(mio === x.v ? null : x.v); }}><b>{x.s}</b><span>{signo(x.v, yo).n}</span></button>)}</div>; };

export const Precio = ({ y, chico }) => y === 0 ? <span class="precio">Gratis</span> : <span class="precio">{yen(y)} <i>{aClp(y)}{chico ? '' : ' los dos'}</i></span>;
export const Ext = ({ u, children, c = '' }) => <a class={'ext ' + c} href={u} target="_blank" rel="noopener noreferrer">{children}<Ic n="link" s={15} /></a>;
export const Plegar = ({ t, children, ab, c = '' }) => <details class={'plegar ' + c} open={ab}><summary><span>{t}</span><Ic n="abajo" s={18} /></summary><div>{children}</div></details>;

/* ---------- ruta real de Google dentro de la página ---------- */
export const MapaG = ({ u, t = 'Ruta en Google Maps' }) => <iframe class="mapag" key={u} title={t} loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowFullScreen src={u} />;
export function RutaG({ a, b, m, children }) {
  const [v, sv] = useState(false);
  return <div class="rutag"><div class="enl cl"><button aria-expanded={v} onClick={() => !v && navigator.onLine === false ? aviso('Sin internet: sigan los pasos de arriba') : sv(!v)}><Ic n="mapa" s={16} />{v ? 'Cerrar el mapa' : 'Ver aquí la ruta de Google'}</button><Ext u={gruta(a, b, m)}>Abrir en Google Maps</Ext>{children}</div>
    {v && <MapaG u={gembed(a, b, m)} />}</div>;
}

/* ---------- capa inferior o ventana ---------- */
export function Hoja({ t, cierra, children, c = '' }) {
  const r = useRef();
  useEffect(() => { const a = document.activeElement; const k = e => { if (e.key === 'Escape') cierra(); }; addEventListener('keydown', k); r.current && r.current.focus(); document.body.classList.add('fijo'); return () => { removeEventListener('keydown', k); document.body.classList.remove('fijo'); a && a.focus && a.focus({ preventScroll: true }); }; }, []);
  return <div class="velo" onClick={e => e.target === e.currentTarget && cierra()}><div class={'hoja ' + c} role="dialog" aria-modal="true" aria-label={t} tabIndex={-1} ref={r}><header><h2>{t}</h2><button class="redondo" onClick={cierra} aria-label="Cerrar"><Ic n="cruz" /></button></header><div class="cuerpo">{children}</div></div></div>;
}

/* ---------- avisos breves ---------- */
let agrega = null;
export const aviso = (m, a) => agrega && agrega({ m, a, id: Math.random() });
export function Avisos() {
  const [l, set] = useState([]);
  useEffect(() => { agrega = x => { set(q => [...q.slice(-1), x]); setTimeout(() => set(q => q.filter(z => z.id !== x.id)), x.a ? 7000 : 3600); }; return () => { agrega = null; }; }, []);
  return <div class="avisos" role="status" aria-live="polite">{l.map(x => <div class="aviso" key={x.id}><span>{x.m}</span>{x.a && <button onClick={() => { x.a[1](); set(q => q.filter(z => z.id !== x.id)); }}>{x.a[0]}</button>}</div>)}</div>;
}
export const copia = async (t, m = 'Copiado') => { try { await navigator.clipboard.writeText(t); aviso(m); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); aviso(m); } catch { aviso('No se pudo copiar'); } a.remove(); } };
export function habla(t, lento) {
  if (!('speechSynthesis' in window)) return aviso('Este navegador no tiene voz');
  const V = speechSynthesis.getVoices(), v = V.find(x => /^ja/i.test(x.lang)); speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; if (v) u.voice = v; u.rate = lento ? .7 : .92; speechSynthesis.speak(u);
  if (V.length && !v) aviso('Falta la voz japonesa: instálenla en Ajustes de Android, Salida de texto a voz');
}

/* ---------- encabezado de sección ---------- */
export const Cabeza = ({ t, d, k, col = '#1C2C5E', tinta = '#fffffc', atras = '#/' }) => <header class="cabeza" style={{ background: col, color: tinta }}>
  <div class="cab-t"><a class="redondo" href={atras} aria-label="Volver"><Ic n="izq" /></a><div><h1>{t}</h1>{d && <p>{d}</p>}</div></div>{k && <div class="cab-a"><Arte k={k} /></div>}</header>;

/* ---------- noren: la cortina que abre la página y la ruta ---------- */
export function Noren({ izq, der, abierto, onIzq, onDer, c = '' }) {
  const flor = <svg viewBox="0 0 100 100" aria-hidden="true">{PET.map(([x, y]) => <circle cx={x} cy={y} r="20.500" fill="#fffffc" />)}<circle cx="50" cy="50" r="15" fill="#fffffc" /><g stroke="#131F47" stroke-width="2.600" stroke-linecap="round">{PET.map((_, i) => { const a = (-54 + i * 72) * Math.PI / 180; return <line x1={50 + Math.cos(a) * 9} y1={50 + Math.sin(a) * 9} x2={50 + Math.cos(a) * 25} y2={50 + Math.sin(a) * 25} />; })}</g><circle cx="50" cy="50" r="6" fill="#131F47" /></svg>;
  const T = onIzq ? 'button' : 'div';
  return <div class={'noren ' + c + (abierto ? ' abierto' : '')}><div class="vara" /><T class="tela i" onClick={onIzq}><span class="flor">{flor}</span><span class="nom">{izq}</span></T><T class="tela d" onClick={onDer}><span class="flor">{flor}</span><span class="nom">{der}</span></T></div>;
}
export { otro };
